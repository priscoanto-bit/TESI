from app.core.supabase_rest import SupabaseRestClient

class HospitalRepository:
    def __init__(self, sb: SupabaseRestClient):
        self.sb = sb

    def list(self, limit: int = 100):
        return self.sb.get(
            "hospital",
            params={"select": "*", "limit": str(limit), "order": "created_at.desc"}
        )

    def get_by_id(self, hospital_id: str):
        rows = self.sb.get(
            "hospital",
            params={"select": "*", "id": f"eq.{hospital_id}"}
        )
        return rows[0] if rows else None

    def create(self, payload: dict):
        return self.sb.post("hospital", payload)

    def update(self, hospital_id: str, payload: dict):
        return self.sb.patch("hospital", payload, filters={"id": f"eq.{hospital_id}"})

    def delete(self, hospital_id: str):
        return self.sb.delete("hospital", filters={"id": f"eq.{hospital_id}"})
