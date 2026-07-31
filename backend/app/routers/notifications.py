from fastapi import APIRouter, Depends
from ..firestore_ops import db
from ..main import get_current_user

router = APIRouter()

@router.get("/")
def get_notifications(current_user: dict = Depends(get_current_user)):
    uid = current_user['uid']
    from google.cloud import firestore
    notifs_ref = db.collection("notifications").where("userId", "==", uid).order_by("created_at", direction=firestore.Query.DESCENDING).limit(50).stream()
    
    result = []
    for doc in notifs_ref:
        data = doc.to_dict()
        data['id'] = doc.id
        # Convert timestamp to string if needed
        if "created_at" in data and hasattr(data["created_at"], "isoformat"):
            data["created_at"] = data["created_at"].isoformat()
        result.append(data)
        
    # Sort in memory descending by created_at
    result.sort(key=lambda x: x.get("created_at", ""), reverse=True)
        
    return result

@router.post("/{notification_id}/read")
def mark_read(notification_id: str, current_user: dict = Depends(get_current_user)):
    uid = current_user['uid']
    doc_ref = db.collection("notifications").document(notification_id)
    doc = doc_ref.get()
    
    if doc.exists and doc.to_dict().get("userId") == uid:
        doc_ref.update({"read": True})
        
    return {"message": "Notification marked as read"}

@router.post("/read-all")
def mark_all_read(current_user: dict = Depends(get_current_user)):
    uid = current_user['uid']
    # Firestore doesn't have an updateAll, so we query and batch update
    notifs_ref = db.collection("notifications").where("userId", "==", uid).where("read", "==", False).stream()
    
    batch = db.batch()
    count = 0
    for doc in notifs_ref:
        batch.update(doc.reference, {"read": True})
        count += 1
        
    if count > 0:
        batch.commit()
        
    return {"message": f"{count} notifications marked as read"}
