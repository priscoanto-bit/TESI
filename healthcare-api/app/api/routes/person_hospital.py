from fastapi import APIRouter, HTTPException
from app.core.supabase_rest import SupabaseRestClient
from app.repositories.person_hospital_repo import PersonHospitalRepository
from app.services.person_hospital_service import PersonHospitalService
from uuid import UUID


router = APIRouter(prefix="/person-hospital", tags=["person_hospital"])


@router.get("")
def list_person_hospital(limit: int = 100):
    try:
        sb = SupabaseRestClient()
        service = PersonHospitalService(PersonHospitalRepository(sb))
        return service.list(limit=limit)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{person_id}/{hospital_id}")
def get_person_hospital(person_id: UUID, hospital_id: UUID):
    try:
        sb = SupabaseRestClient()
        service = PersonHospitalService(PersonHospitalRepository(sb))
        return service.get(str(person_id), str(hospital_id))
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("")
def create_person_hospital(payload: dict):
    try:
        sb = SupabaseRestClient()
        service = PersonHospitalService(PersonHospitalRepository(sb))
        return service.create(payload)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/{person_id}/{hospital_id}")
def update_person_hospital(person_id: UUID, hospital_id: UUID, payload: dict):
    try:
        sb = SupabaseRestClient()
        service = PersonHospitalService(PersonHospitalRepository(sb))
        return service.update(str(person_id), str(hospital_id), payload)
    except ValueError as e:
        msg = str(e).lower()
        code = 404 if "non trovato" in msg else 400
        raise HTTPException(status_code=code, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{person_id}/{hospital_id}")
def delete_person_hospital(person_id: UUID, hospital_id: UUID):
    try:
        sb = SupabaseRestClient()
        service = PersonHospitalService(PersonHospitalRepository(sb))
        return service.delete(str(person_id), str(hospital_id))
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
