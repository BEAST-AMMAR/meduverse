from fastapi import APIRouter, Depends, HTTPException
from ..firestore_ops import db
from ..main import get_current_user, require_role

router = APIRouter()

# For simplicity in mock environment, we'll return all students or simulated students
# In a real app, there would be a cohorts collection.
@router.get("/students")
def get_my_students(current_user: dict = Depends(require_role("Faculty", "Admin"))):
    users = db.collection("users").where("role", "==", "Student").stream()
    result = []
    
    for doc in users:
        data = doc.to_dict()
        data["uid"] = doc.id
        
        # Get progress to show on dashboard
        prog_doc = db.collection("progress").document(doc.id).get()
        if prog_doc.exists:
            data["progress"] = prog_doc.to_dict()
            
        result.append(data)
        
    return result

@router.get("/assignments")
def get_assignments(current_user: dict = Depends(require_role("Faculty", "Admin"))):
    # Dummy implementation for UI
    return [
        {"id": "a1", "title": "Cardiology Case Study", "dueDate": "2026-07-15", "completedCount": 12, "totalCount": 20},
        {"id": "a2", "title": "Pharmacology Quiz 1", "dueDate": "2026-07-20", "completedCount": 5, "totalCount": 20},
    ]

@router.post("/assignments")
def create_assignment(assignment: dict, current_user: dict = Depends(require_role("Faculty", "Admin"))):
    return {"message": "Assignment created successfully", "id": "new_id"}
