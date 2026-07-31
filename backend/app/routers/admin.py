from fastapi import APIRouter, Depends, HTTPException
from ..firestore_ops import db
from ..main import get_current_user, require_role
from google.cloud import firestore

router = APIRouter()

@router.get("/stats/overview")
def get_admin_stats(current_user: dict = Depends(require_role("Admin"))):
    # For a real scalable app, we'd read a singleton doc updated by a Cloud Function.
    # For now, we'll do simple counts using len(list(stream)) since the mock db doesn't fully support .count() aggregation.
    
    users = list(db.collection("users").stream())
    total_users = len(users)
    
    attempts = list(db.collection("case_attempts").stream())
    total_attempts = len(attempts)
    
    quizzes = list(db.collection("progress").stream())
    total_quizzes = sum([q.to_dict().get("questions_attempted", 0) for q in quizzes])
    
    # Calculate average accuracy
    total_score = 0
    scored_attempts = 0
    for a in attempts:
        data = a.to_dict()
        if data.get("status") == "completed" and data.get("scores"):
            total_score += data["scores"].get("total", 0)
            scored_attempts += 1
            
    avg_accuracy = int(total_score / scored_attempts) if scored_attempts > 0 else 0
    
    return {
        "totalUsers": total_users,
        "activeUsers": total_users, # simplified
        "totalCasesAttempted": total_attempts,
        "totalQuizzesTaken": total_quizzes,
        "averageAccuracy": avg_accuracy
    }

@router.get("/users")
def get_users(query: str = "", current_user: dict = Depends(require_role("Admin"))):
    users = db.collection("users").stream()
    result = []
    
    for doc in users:
        data = doc.to_dict()
        if query and query.lower() not in data.get("full_name", "").lower() and query.lower() not in data.get("email", "").lower():
            continue
        data["uid"] = doc.id
        result.append(data)
        
    return result

@router.put("/users/{target_uid}/role")
def update_user_role(target_uid: str, role_update: dict, current_user: dict = Depends(require_role("Admin"))):
    new_role = role_update.get("role")
    if new_role not in ["Student", "Faculty", "Admin"]:
        raise HTTPException(status_code=400, detail="Invalid role")
        
    user_ref = db.collection("users").document(target_uid)
    if not user_ref.get().exists:
        raise HTTPException(status_code=404, detail="User not found")
        
    # Update DB for UI reflection
    user_ref.update({"role": new_role})
    
    # Update custom claim
    from ..firebase import set_user_role_claim
    set_user_role_claim(target_uid, new_role)
    
    return {"message": f"User role updated to {new_role}"}
