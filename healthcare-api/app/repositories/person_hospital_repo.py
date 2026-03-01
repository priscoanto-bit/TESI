from app.core.supabase_rest import SupabaseRestClient


class PersonHospitalRepository:
    def __init__(self, sb: SupabaseRestClient):
        self.sb = sb

    def list(self, limit: int = 100):
        return self.sb.get(
            "person_hospital",
            params={"select": "*", "limit": str(limit)}
        )

    def get(self, person_id: str, hospital_id: str):
        rows = self.sb.get(
            "person_hospital",
            params={
                "select": "*",
                "person_id": f"eq.{person_id}",
                "hospital_id": f"eq.{hospital_id}",
            }
        )
        return rows[0] if rows else None

    def create(self, payload: dict):
        return self.sb.post("person_hospital", payload)

    def update(self, person_id: str, hospital_id: str, payload: dict):
        return self.sb.patch(
            "person_hospital",
            payload,
            filters={
                "person_id": f"eq.{person_id}",
                "hospital_id": f"eq.{hospital_id}",
            }
        )

    def delete(self, person_id: str, hospital_id: str):
        return self.sb.delete(
            "person_hospital",
            filters={
                "person_id": f"eq.{person_id}",
                "hospital_id": f"eq.{hospital_id}",
            }
        )
