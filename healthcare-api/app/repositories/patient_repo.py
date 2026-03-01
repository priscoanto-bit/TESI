from app.core.supabase_rest import SupabaseRestClient

class PatientRepository:
    def __init__(self, sb: SupabaseRestClient):
        self.sb = sb

    def list_patients(self):
        # versione base (funziona sicuro)
        return self.sb.get(
            "patient",
            params={"select": "*", "limit": "50"}
        )

    def list_patients_with_person(self):
        patients = self.sb.get(
            "patient",
            params={"select": "*", "limit": "50", "order": "accepted_date.desc.nullslast"}
        )

        person_ids = [p["person_id"] for p in patients if p.get("person_id")]
        if not person_ids:
            return []

        ids_csv = ",".join(person_ids)
        people = self.sb.get(
            "person",
            params={
                "select": "id,given_name,family_name,phone,birth_date,gender,codice_fiscale",
                "id": f"in.({ids_csv})"
            }
        )
        people_map = {x["id"]: x for x in people}

        return [{"patient": p, "person": people_map.get(p["person_id"])} for p in patients]

    def create_person(self, payload: dict):
        return self.sb.post("person", payload)

    def create_patient(self, payload: dict):
        return self.sb.post("patient", payload)

    def get_by_person_id(self, person_id: str):
        rows = self.sb.get("patient", params={"select": "*", "person_id": f"eq.{person_id}"})
        return rows[0] if rows else None

    def update_patient(self, person_id: str, payload: dict):
        return self.sb.patch("patient", payload, filters={"person_id": f"eq.{person_id}"})

    def update_person(self, person_id: str, payload: dict):
        return self.sb.patch("person", payload, filters={"id": f"eq.{person_id}"})

    
    
