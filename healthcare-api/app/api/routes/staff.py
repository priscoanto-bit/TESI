from fastapi import APIRouter, HTTPException
from app.core.supabase_rest import SupabaseRestClient
from app.repositories.staff_repo import StaffRepository
from app.services.staff_service import StaffService
from app.repositories.medical_report_repo import MedicalReportRepository
from app.services.medical_report_service import MedicalReportService
import requests
from uuid import UUID

router = APIRouter(prefix="/staff", tags=["staff"])


@router.get("")
def list_staff(limit: int = 100):
    try:
        sb = SupabaseRestClient()
        service = StaffService(StaffRepository(sb))
        return service.list(limit=limit)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ✅ ROUTE STATICA PRIMA
@router.get("/with-person")
def list_staff_with_person(limit: int = 100):
    try:
        sb = SupabaseRestClient()
        service = StaffService(StaffRepository(sb))
        return service.list_with_person(limit=limit)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{staff_person_id}/medical-reports")
def list_staff_medical_reports(staff_person_id: UUID, limit: int = 50, offset: int = 0):
    try:
        sb = SupabaseRestClient()
        service = MedicalReportService(MedicalReportRepository(sb))
        return service.list_by_staff(str(staff_person_id), limit=limit, offset=offset)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{person_id}")
def get_staff(person_id: UUID):
    try:
        sb = SupabaseRestClient()
        service = StaffService(StaffRepository(sb))
        return service.get(str(person_id))
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("")
def create_staff(payload: dict):
    try:
        sb = SupabaseRestClient()
        service = StaffService(StaffRepository(sb))
        return service.create(payload)

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    except requests.exceptions.HTTPError as e:
        resp = getattr(e, "response", None)
        detail = resp.text if resp is not None else str(e)
        status = resp.status_code if resp is not None else 400
        raise HTTPException(status_code=status, detail=detail)

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/{person_id}")
def update_staff(person_id: UUID, payload: dict):
    try:
        sb = SupabaseRestClient()
        service = StaffService(StaffRepository(sb))
        return service.update(str(person_id), payload)
    except ValueError as e:
        msg = str(e).lower()
        code = 404 if "non trovato" in msg else 400
        raise HTTPException(status_code=code, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{person_id}")
def delete_staff(person_id: UUID):
    try:
        sb = SupabaseRestClient()
        service = StaffService(StaffRepository(sb))
        return service.delete(str(person_id))
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
