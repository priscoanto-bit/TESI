from app.core.supabase_rest import SupabaseRestClient

class AppointmentRepository:
    def __init__(self, sb: SupabaseRestClient):
        self.sb = sb

    def list(self, limit: int = 50):
        return self.sb.get(
            "appointment",
            params={
                "select": "*",
                "limit": str(limit),
                "order": "start_at.desc"
            }
        )

    def get_by_id(self, appt_id: str):
        rows = self.sb.get(
            "appointment",
            params={"select": "*", "id": f"eq.{appt_id}"}
        )
        return rows[0] if rows else None

    def create(self, payload: dict):
        return self.sb.post("appointment", payload)

    def update(self, appt_id: str, payload: dict):
        return self.sb.patch("appointment", payload, filters={"id": f"eq.{appt_id}"})

    def delete(self, appt_id: str):
        return self.sb.delete("appointment", filters={"id": f"eq.{appt_id}"})


    def list_with_names(self, limit: int = 50):
        appts = self.sb.get(
            "appointment",
            params={
                "select": "*",
                "limit": str(limit),
                "order": "start_at.desc"
            }
        )

        # raccogliamo tutti i person_id (patient + staff)
        person_ids = set()
        for a in appts:
            if a.get("patient_person_id"):
                person_ids.add(a["patient_person_id"])
            if a.get("staff_person_id"):
                person_ids.add(a["staff_person_id"])

        if not person_ids:
            return [{"appointment": a, "patient": None, "staff": None} for a in appts]

        ids_csv = ",".join(person_ids)

        people = self.sb.get(
            "person",
            params={
                "select": "id,given_name,family_name,phone,gender,birth_date,full_name,codice_fiscale",
                "id": f"in.({ids_csv})"
            }
        )
        people_map = {p["id"]: p for p in people}

        # merge: mettiamo dentro "patient" e "staff"
        result = []
        for a in appts:
            result.append({
                "appointment": a,
                "patient": people_map.get(a.get("patient_person_id")),
                "staff": people_map.get(a.get("staff_person_id")) if a.get("staff_person_id") else None,
            })
        return result
    
    def list_with_details(self, limit: int = 50):
        appts = self.sb.get(
            "appointment",
            params={"select": "*", "limit": str(limit), "order": "start_at.desc"}
        )

        # 1) people (patient + staff)
        person_ids = set()
        dept_ids = set()
        hosp_ids = set()

        for a in appts:
            if a.get("patient_person_id"):
                person_ids.add(a["patient_person_id"])
            if a.get("staff_person_id"):
                person_ids.add(a["staff_person_id"])
            if a.get("department_id"):
                dept_ids.add(a["department_id"])
            if a.get("hospital_id"):
                hosp_ids.add(a["hospital_id"])

        people_map = {}
        if person_ids:
            ids_csv = ",".join(person_ids)
            people = self.sb.get(
                "person",
                params={"select": "id,given_name,family_name,full_name,phone,gender,codice_fiscale", "id": f"in.({ids_csv})"}
            )
            people_map = {p["id"]: p for p in people}

        dept_map = {}
        if dept_ids:
            dept_csv = ",".join(dept_ids)
            depts = self.sb.get(
                "department",
                params={"select": "id,name,hospital_id", "id": f"in.({dept_csv})"}
            )
            dept_map = {d["id"]: d for d in depts}

        hosp_map = {}
        if hosp_ids:
            hosp_csv = ",".join(hosp_ids)
            hosps = self.sb.get(
                "hospital",
                params={"select": "id,name,phone,address", "id": f"in.({hosp_csv})"}
            )
            hosp_map = {h["id"]: h for h in hosps}

        result = []
        for a in appts:
            result.append({
                "appointment": a,
                "patient": people_map.get(a.get("patient_person_id")),
                "staff": people_map.get(a.get("staff_person_id")) if a.get("staff_person_id") else None,
                "department": dept_map.get(a.get("department_id")) if a.get("department_id") else None,
                "hospital": hosp_map.get(a.get("hospital_id")) if a.get("hospital_id") else None,
            })
        return result

