from fastapi import APIRouter, HTTPException
from ..firestore_ops import db

router = APIRouter()

@router.get("/systems")
def get_anatomy_systems():
    systems_ref = db.collection("anatomy_systems").stream()
    return [{"id": doc.id, **doc.to_dict()} for doc in systems_ref]

@router.get("/systems/{system_id}")
def get_system(system_id: str):
    doc = db.collection("anatomy_systems").document(system_id).get()
    if not doc.exists:
        raise HTTPException(status_code=404, detail="System not found")
    return {"id": doc.id, **doc.to_dict()}
