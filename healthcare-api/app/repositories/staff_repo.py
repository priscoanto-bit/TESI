from app.core.supabase_rest import SupabaseRestClient

class StaffRepository:
    def __init__(self, sb: SupabaseRestClient):
        self.sb = sb

    # --- STAFF table ---
    def list_staff(self, limit: int = 100):
        return self.sb.get(
            "staff",
            params={"select": "*", "limit": str(limit)}
        )

    def get_staff(self, person_id: str):
        rows = self.sb.get(
            "staff",
            params={"select": "*", "person_id": f"eq.{person_id}"}
        )
        return rows[0] if rows else None

    def create_staff(self, payload: dict):
        return self.sb.post("staff", payload)

    def update_staff(self, person_id: str, payload: dict):
        return self.sb.patch("staff", payload, filters={"person_id": f"eq.{person_id}"})

    def delete_staff(self, person_id: str):
        return self.sb.delete("staff", filters={"person_id": f"eq.{person_id}"})

    # --- PERSON table (per creare lo staff completo) ---
    def create_person(self, payload: dict):
        return self.sb.post("person", payload)
    
    def list_with_person(self, limit: int = 100):
        staff_rows = self.sb.get(
            "staff",
            params={"select": "*", "limit": str(limit)}
        )

        person_ids = [s["person_id"] for s in staff_rows if s.get("person_id")]
        if not person_ids:
            return []

        ids_csv = ",".join(person_ids)

        people = self.sb.get(
            "person",
            params={
                "select": "id,given_name,family_name,full_name,phone,gender,birth_date",
                "id": f"in.({ids_csv})"
            }
        )
        people_map = {p["id"]: p for p in people}

        # department name (opzionale)
        dept_ids = [s["department_id"] for s in staff_rows if s.get("department_id")]
        dept_map = {}
        if dept_ids:
            dept_csv = ",".join(list(set(dept_ids)))
            depts = self.sb.get(
                "department",
                params={"select": "id,name,hospital_id", "id": f"in.({dept_csv})"}
            )
            dept_map = {d["id"]: d for d in depts}

        result = []
        for s in staff_rows:
            result.append({
                "staff": s,
                "person": people_map.get(s["person_id"]),
                "department": dept_map.get(s.get("department_id")) if s.get("department_id") else None,
            })
        return result

