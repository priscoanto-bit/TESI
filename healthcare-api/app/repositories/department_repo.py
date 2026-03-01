from app.core.supabase_rest import SupabaseRestClient

class DepartmentRepository:
    def __init__(self, sb: SupabaseRestClient):
        self.sb = sb

    def list(self, limit: int = 100):
        return self.sb.get(
            "department",
            params={"select": "*", "limit": str(limit), "order": "created_at.desc"}
        )

    def get_by_id(self, dept_id: str):
        rows = self.sb.get(
            "department",
            params={"select": "*", "id": f"eq.{dept_id}"}
        )
        return rows[0] if rows else None

    def create(self, payload: dict):
        return self.sb.post("department", payload)

    def update(self, dept_id: str, payload: dict):
        return self.sb.patch("department", payload, filters={"id": f"eq.{dept_id}"})

    def delete(self, dept_id: str):
        return self.sb.delete("department", filters={"id": f"eq.{dept_id}"})
