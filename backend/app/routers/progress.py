from fastapi import APIRouter, Depends, HTTPException
from ..firestore_ops import get_progress, update_progress, update_user
from ..main import get_current_user
from pydantic import BaseModel, Field
from typing import Optional
from google.cloud import firestore as fs

router = APIRouter()

class RecordActivityRequest(BaseModel):
    activity_type: str = Field(..., description="Type: quiz, case, study_time")
    subject: Optional[str] = None
    score: Optional[int] = Field(default=None, ge=0)
    total: Optional[int] = Field(default=None, gt=0)
    minutes: Optional[int] = Field(default=None, ge=0, le=1440)
    xp_earned: Optional[int] = Field(default=None, ge=0, le=5000)

@router.get("/")
def get_user_progress(current_user: dict = Depends(get_current_user)):
    uid = current_user['uid']
    progress_doc = get_progress(uid)
    
    if not progress_doc.exists:
        from ..firestore_ops import create_user, get_user_doc
        user_doc = get_user_doc(uid)
        if not user_doc.exists:
            create_user(uid, {
                "email": current_user.get("email", ""),
                "full_name": current_user.get("email", "").split("@")[0].title() if current_user.get("email") else "Student",
                "role": current_user.get("role", "Student")
            })
        else:
            from ..firebase import db
            db.collection("progress").document(uid).set({
                "study_hours": 0, "cases_solved": 0, "questions_attempted": 0, "mastered_topics": 0,
                "subject_scores": {}
            })
        progress_doc = get_progress(uid)
        
    return progress_doc.to_dict()

@router.get("/weak-areas")
def get_weak_areas(current_user: dict = Depends(get_current_user)):
    uid = current_user['uid']
    progress_doc = get_progress(uid)
    
    if not progress_doc.exists:
        return []
        
    data = progress_doc.to_dict()
    scores = data.get("subject_scores", {})
    
    weak_areas = []
    for subject, score in scores.items():
        if score < 60:
            weak_areas.append({"subject": subject, "score": score})
            
    # Sort by score ascending
    weak_areas.sort(key=lambda x: x["score"])
    return weak_areas

@router.post("/record-activity")
def record_activity(req: RecordActivityRequest, current_user: dict = Depends(get_current_user)):
    """
    Record a learning activity (quiz, case, study time) and update 
    the user's progress and XP in real-time.
    """
    uid = current_user['uid']
    progress_doc = get_progress(uid)
    
    if not progress_doc.exists:
        # Auto-create the user and progress if missing
        from ..firestore_ops import create_user, get_user_doc
        user_doc = get_user_doc(uid)
        if not user_doc.exists:
            create_user(uid, {
                "email": current_user.get("email", ""),
                "full_name": current_user.get("email", "").split("@")[0].title() if current_user.get("email") else "Student",
                "role": current_user.get("role", "Student")
            })
        else:
            from ..firebase import db
            db.collection("progress").document(uid).set({
                "study_hours": 0, "cases_solved": 0, "questions_attempted": 0, "mastered_topics": 0,
                "subject_scores": {}
            })
        progress_doc = get_progress(uid)
    
    progress_data = progress_doc.to_dict()
    updates = {}
    user_updates = {}
    xp_to_add = req.xp_earned or 0
    
    if req.activity_type == "quiz":
        # Update questions attempted
        updates["questions_attempted"] = progress_data.get("questions_attempted", 0) + (req.total or 0)
        
        # Update subject score if subject provided
        if req.subject and req.score is not None and req.total:
            subject_key = req.subject.lower().strip()
            subject_scores = progress_data.get("subject_scores", {})
            old_score = subject_scores.get(subject_key, 0)
            new_score_pct = round((req.score / req.total) * 100)
            # Running average: weight new score 40%, old 60% (so score changes meaningfully)
            blended = round(old_score * 0.6 + new_score_pct * 0.4) if old_score > 0 else new_score_pct
            updates[f"subject_scores.{subject_key}"] = min(100, blended)
        
        # XP for quiz: 10 per correct answer
        if not xp_to_add and req.score:
            xp_to_add = req.score * 10
            
    elif req.activity_type == "case":
        updates["cases_solved"] = progress_data.get("cases_solved", 0) + 1
        
        # Update subject score for case if provided
        if req.subject and req.score is not None:
            subject_key = req.subject.lower().strip()
            subject_scores = progress_data.get("subject_scores", {})
            old_score = subject_scores.get(subject_key, 0)
            blended = round(old_score * 0.6 + req.score * 0.4) if old_score > 0 else req.score
            updates[f"subject_scores.{subject_key}"] = min(100, blended)
        
        # XP for case completion
        if not xp_to_add:
            xp_to_add = 50
            
    elif req.activity_type == "study_time":
        if req.minutes:
            hours_to_add = round(req.minutes / 60, 1)
            updates["study_hours"] = round(progress_data.get("study_hours", 0) + hours_to_add, 1)
        
        # XP for study time: 5 per 10 minutes
        if not xp_to_add and req.minutes:
            xp_to_add = (req.minutes // 10) * 5
    
    # Apply progress updates
    if updates:
        update_progress(uid, updates)
    
    # Update user XP, level, and performance score
    if xp_to_add > 0:
        user_updates["xp"] = fs.Increment(xp_to_add)
        
    from ..firestore_ops import get_user_doc
    user_doc = get_user_doc(uid)
    if user_doc.exists:
        # Recalculate level
        if xp_to_add > 0:
            current_xp = user_doc.to_dict().get("xp", 0) + xp_to_add
            level_thresholds = [0, 200, 500, 1000, 1600, 2400, 3200, 4000, 5000, 6200, 7500, 9000, 11000, 13500, 16500]
            new_level = 1
            for i, threshold in enumerate(level_thresholds):
                if current_xp >= threshold:
                    new_level = i + 1
            user_updates["level"] = new_level
            
        # Recalculate performance score
        merged_scores = progress_data.get("subject_scores", {}).copy()
        for key, val in updates.items():
            if key.startswith("subject_scores."):
                subject = key.split(".", 1)[1]
                merged_scores[subject] = val
                
        valid_scores = [score for score in merged_scores.values() if isinstance(score, (int, float)) and score > 0]
        if valid_scores:
            user_updates["performance_score"] = round(sum(valid_scores) / len(valid_scores))

    if user_updates:
        update_user(uid, user_updates)
    
    return {"message": "Activity recorded", "xp_earned": xp_to_add, "updates": {k: v for k, v in updates.items() if not k.startswith("subject_scores.")}}

@router.get("/leaderboard")
def get_leaderboard(current_user: dict = Depends(get_current_user)):
    from ..firestore_ops import db
    users_ref = db.collection('users')
    query = users_ref.order_by('xp', direction=fs.Query.DESCENDING).limit(10)
    docs = query.stream()
    
    leaderboard = []
    rank = 1
    for doc in docs:
        data = doc.to_dict()
        leaderboard.append({
            "rank": rank,
            "name": data.get("full_name", data.get("fullName", "Unknown")),
            "xp": data.get("xp", 0),
            "streak": data.get("streak", 0),
            "level": data.get("level", 1),
            "avatar": "🧑‍⚕️"
        })
        rank += 1
        
    return leaderboard
