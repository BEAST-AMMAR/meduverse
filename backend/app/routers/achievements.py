from fastapi import APIRouter, Depends
from ..firestore_ops import db
from ..main import get_current_user

router = APIRouter()

@router.get("/badges")
def get_badges(current_user: dict = Depends(get_current_user)):
    uid = current_user['uid']
    user_doc = db.collection("users").document(uid).get()
    earned_badges = user_doc.to_dict().get("earned_badges", []) if user_doc.exists else []
    
    badges_ref = db.collection("badges").stream()
    result = []
    
    for doc in badges_ref:
        badge = doc.to_dict()
        badge['id'] = doc.id
        badge['earned'] = doc.id in earned_badges
        result.append(badge)
        
    return result

@router.get("/leaderboard")
def get_leaderboard(current_user: dict = Depends(get_current_user)):
    uid = current_user['uid']
    from google.cloud import firestore
    
    users_ref = db.collection("users").order_by("xp", direction=firestore.Query.DESCENDING).limit(50).stream()
    
    leaderboard = []
    for doc in users_ref:
        data = doc.to_dict()
        user_id = doc.id
        leaderboard.append({
            "name": data.get("full_name", data.get("fullName", "User")),
            "xp": data.get("xp", 0),
            "level": data.get("level", 1),
            "avatar": '🧑‍⚕️',
            "streak": data.get("streak", 0),
            "isCurrentUser": user_id == uid
        })
        
    # Re-assign ranks based on index
    for i, user in enumerate(leaderboard):
        user["rank"] = i + 1
        
    return {
        "leaderboard": leaderboard,
        "seeded": len(leaderboard) >= 5
    }
