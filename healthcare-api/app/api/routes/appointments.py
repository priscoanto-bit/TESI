from fastapi import APIRouter, HTTPException
from app.core.supabase_rest import SupabaseRestClient
from app.repositories.appointment_repo import AppointmentRepository
from app.services.appointment_service import AppointmentService
from app.repositories.medical_report_repo import MedicalReportRepository
from app.services.medical_report_service import MedicalReportService
from uuid import UUID

router = APIRouter(prefix="/appointments", tags=["appointments"])


@router.get("")
def list_appointments(limit: int = 50):
    try:
        sb = SupabaseRestClient()
        service = AppointmentService(AppointmentRepository(sb))
        return service.list(limit=limit)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ✅ ROUTES STATICHE PRIMA (altrimenti vengono interpretate come {appt_id})
@router.get("/with-names")
def list_appointments_with_names(limit: int = 50):
    try:
        sb = SupabaseRestClient()
        service = AppointmentService(AppointmentRepository(sb))
        return service.list_with_names(limit=limit)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/with-details")
def list_appointments_with_details(limit: int = 50):
    try:
        sb = SupabaseRestClient()
        service = AppointmentService(AppointmentRepository(sb))
        return service.list_with_details(limit=limit)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{appointment_id}/medical-reports")
def list_appointment_medical_reports(appointment_id: UUID, limit: int = 50, offset: int = 0):
    try:
        sb = SupabaseRestClient()
        service = MedicalReportService(MedicalReportRepository(sb))
        return service.list_by_appointment(str(appointment_id), limit=limit, offset=offset)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ✅ ROTTA DINAMICA DOPO
@router.get("/{appt_id}")
def get_appointment(appt_id: UUID):
    try:
        sb = SupabaseRestClient()
        service = AppointmentService(AppointmentRepository(sb))
        return service.get(str(appt_id))
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("")
def create_appointment(payload: dict):
    try:
        sb = SupabaseRestClient()
        service = AppointmentService(AppointmentRepository(sb))
        return service.create(payload)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/{appt_id}")
def update_appointment(appt_id: UUID, payload: dict):
    try:
        sb = SupabaseRestClient()
        service = AppointmentService(AppointmentRepository(sb))
        return service.update(str(appt_id), payload)
    except ValueError as e:
        msg = str(e).lower()
        code = 404 if "non trovato" in msg else 400
        raise HTTPException(status_code=code, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{appt_id}")
def delete_appointment(appt_id: UUID):
    try:
        sb = SupabaseRestClient()
        service = AppointmentService(AppointmentRepository(sb))
        return service.delete(str(appt_id))
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
