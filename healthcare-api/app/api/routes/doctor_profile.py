from fastapi import APIRouter, HTTPException
from app.core.supabase_rest import SupabaseRestClient
from app.repositories.doctor_profile_repo import DoctorProfileRepository
from app.services.doctor_profile_service import DoctorProfileService

router = APIRouter(prefix="/doctor-profile", tags=["doctor_profile"])

@router.get("")
def list_doctor_profiles(limit: int = 100):
    try:
        sb = SupabaseRestClient()
        service = DoctorProfileService(DoctorProfileRepository(sb))
        return service.list(limit=limit)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{staff_person_id}")
def get_doctor_profile(staff_person_id: str):
    try:
        sb = SupabaseRestClient()
        service = DoctorProfileService(DoctorProfileRepository(sb))
        return service.get(staff_person_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("")
def create_doctor_profile(payload: dict):
    try:
        sb = SupabaseRestClient()
        service = DoctorProfileService(DoctorProfileRepository(sb))
        return service.create(payload)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/{staff_person_id}")
def update_doctor_profile(staff_person_id: str, payload: dict):
    try:
        sb = SupabaseRestClient()
        service = DoctorProfileService(DoctorProfileRepository(sb))
        return service.update(staff_person_id, payload)
    except ValueError as e:
        msg = str(e).lower()
        code = 404 if "non trovato" in msg else 400
        raise HTTPException(status_code=code, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/{staff_person_id}")
def delete_doctor_profile(staff_person_id: str):
    try:
        sb = SupabaseRestClient()
        service = DoctorProfileService(DoctorProfileRepository(sb))
        return service.delete(staff_person_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
