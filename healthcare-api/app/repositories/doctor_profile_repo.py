from app.core.supabase_rest import SupabaseRestClient

class DoctorProfileRepository:
    def __init__(self, sb: SupabaseRestClient):
        self.sb = sb

    def list(self, limit: int = 100):
        return self.sb.get(
            "doctor_profile",
            params={"select": "*", "limit": str(limit)}
        )

    def get_by_staff_id(self, staff_person_id: str):
        rows = self.sb.get(
            "doctor_profile",
            params={"select": "*", "staff_person_id": f"eq.{staff_person_id}"}
        )
        return rows[0] if rows else None

    def create(self, payload: dict):
        return self.sb.post("doctor_profile", payload)

    def update(self, staff_person_id: str, payload: dict):
        return self.sb.patch("doctor_profile", payload, filters={"staff_person_id": f"eq.{staff_person_id}"})

    def delete(self, staff_person_id: str):
        return self.sb.delete("doctor_profile", filters={"staff_person_id": f"eq.{staff_person_id}"})
