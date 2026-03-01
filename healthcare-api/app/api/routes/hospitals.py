from fastapi import APIRouter, HTTPException
from app.core.supabase_rest import SupabaseRestClient
from app.repositories.hospital_repo import HospitalRepository
from app.services.hospital_service import HospitalService

router = APIRouter(prefix="/hospitals", tags=["hospitals"])

@router.get("")
def list_hospitals(limit: int = 100):
    try:
        sb = SupabaseRestClient()
        service = HospitalService(HospitalRepository(sb))
        return service.list(limit=limit)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{hospital_id}")
def get_hospital(hospital_id: str):
    try:
        sb = SupabaseRestClient()
        service = HospitalService(HospitalRepository(sb))
        return service.get(hospital_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("")
def create_hospital(payload: dict):
    try:
        sb = SupabaseRestClient()
        service = HospitalService(HospitalRepository(sb))
        return service.create(payload)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/{hospital_id}")
def update_hospital(hospital_id: str, payload: dict):
    try:
        sb = SupabaseRestClient()
        service = HospitalService(HospitalRepository(sb))
        return service.update(hospital_id, payload)
    except ValueError as e:
        msg = str(e).lower()
        code = 404 if "non trovato" in msg else 400
        raise HTTPException(status_code=code, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/{hospital_id}")
def delete_hospital(hospital_id: str):
    try:
        sb = SupabaseRestClient()
        service = HospitalService(HospitalRepository(sb))
        return service.delete(hospital_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
