from fastapi import APIRouter, Depends, HTTPException
from ..schemas import QuizSubmitRequest
from ..firestore_ops import db, update_progress, update_user
from ..main import get_current_user
from google.cloud import firestore

router = APIRouter()

@router.get("/quizzes/{subject}")
def get_quiz(subject: str):
    doc = db.collection("quizzes").document(subject).get()
    if not doc.exists:
        return []
    return doc.to_dict().get("questions", [])

@router.post("/quizzes/{subject}/submit")
def submit_quiz(subject: str, request: QuizSubmitRequest, current_user: dict = Depends(get_current_user)):
    uid = current_user['uid']
    
    if request.total <= 0 or request.score < 0 or request.score > request.total:
        raise HTTPException(status_code=400, detail="Invalid score or total")
        
    percentage = int((request.score / request.total) * 100)
    
    # We will use optimistic increment where possible to avoid race conditions.
    # For subject_scores and mastered_topics, a transaction is best, but since mock db
    # lacks transactions, we'll do read-modify-write for the complex logic, and use 
    # firestore.Increment for xp and questions_attempted which are simple counters.
    
    prog_ref = db.collection("progress").document(uid)
    prog_doc = prog_ref.get()
    
    if prog_doc.exists:
        data = prog_doc.to_dict()
        scores = data.get("subject_scores", {})
        
        current_score = scores.get(subject, 0)
        new_score = max(current_score, percentage)
        
        update_data = {
            f"subject_scores.{subject}": new_score,
            "questions_attempted": firestore.Increment(request.total)
        }
        
        if current_score < 80 and new_score >= 80:
            update_data["mastered_topics"] = firestore.Increment(1)
            
        prog_ref.update(update_data)
        
    # Update user XP safely using Increment
    xp_gained = request.score * 10
    user_ref = db.collection("users").document(uid)
    user_ref.update({
        "xp": firestore.Increment(xp_gained)
    })
    
    return {
        "message": "Quiz submitted",
        "score_percentage": percentage,
        "xp_gained": xp_gained
    }
