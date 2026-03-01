from app.core.supabase_rest import SupabaseRestClient


class MedicalReportRepository:
    def __init__(self, sb: SupabaseRestClient):
        self.sb = sb
    
    def _attach_person_names(self, reports: list):
        if not reports:
            return []

        person_ids = set()
        for r in reports:
            if r.get("patient_person_id"):
                person_ids.add(r["patient_person_id"])
            if r.get("author_staff_person_id"):
                person_ids.add(r["author_staff_person_id"])

        if not person_ids:
            for r in reports:
                r["patient_name"] = None
                r["staff_name"] = None
            return reports

        ids_csv = ",".join(person_ids)
        people = self.sb.get(
            "person",
            params={
                "select": "id,full_name,given_name,family_name",
                "id": f"in.({ids_csv})",
            },
        )
        people_map = {p["id"]: p for p in people}

        def _name(p: dict | None):
            if not p:
                return None
            full = (p.get("full_name") or "").strip()
            if full:
                return full
            given = (p.get("given_name") or "").strip()
            family = (p.get("family_name") or "").strip()
            name = f"{given} {family}".strip()
            return name or None

        for r in reports:
            patient = people_map.get(r.get("patient_person_id"))
            staff = people_map.get(r.get("author_staff_person_id"))
            r["patient_name"] = _name(patient)
            r["staff_name"] = _name(staff)

        return reports

    def find_person_ids_by_codice_fiscale(self, codice_fiscale: str):
        rows = self.sb.get(
            "person",
            params={"select": "id", "codice_fiscale": f"ilike.{codice_fiscale}"},
        )
        return [r["id"] for r in rows if r.get("id")]

    def get_by_id(self, report_id: str):
        rows = self.sb.get(
            "medical_report",
            params={"select": "*", "id": f"eq.{report_id}"}
        )
        return rows[0] if rows else None

    def list_all(self, params: dict):
        base = {"select": "*"}
        base.update(params)
        reports = self.sb.get("medical_report", params=base)
        return self._attach_person_names(reports)

    def list_by_patient(self, patient_person_id: str, params: dict):
        base = {
            "select": "*",
            "patient_person_id": f"eq.{patient_person_id}",
        }
        base.update(params)
        reports = self.sb.get("medical_report", params=base)
        return self._attach_person_names(reports)

    def list_by_appointment(self, appointment_id: str, params: dict):
        base = {
            "select": "*",
            "appointment_id": f"eq.{appointment_id}",
        }
        base.update(params)
        reports = self.sb.get("medical_report", params=base)
        return self._attach_person_names(reports)

    def list_by_staff(self, staff_person_id: str, params: dict):
        base = {
            "select": "*",
            "author_staff_person_id": f"eq.{staff_person_id}",
        }
        base.update(params)
        reports = self.sb.get("medical_report", params=base)
        return self._attach_person_names(reports)

    def update(self, report_id: str, payload: dict):
        return self.sb.patch("medical_report", payload, filters={"id": f"eq.{report_id}"})

    def create(self, payload: dict):
        return self.sb.post("medical_report", payload)
