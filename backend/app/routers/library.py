from fastapi import APIRouter, Depends, HTTPException
from ..firestore_ops import db
from ..main import get_current_user
from google.cloud import firestore

router = APIRouter()

@router.get("/resources")
def get_library_resources(query: str = "", category: str = "All", type: str = "All"):
    resources_ref = db.collection("library_resources").stream()
    results = []
    
    for doc in resources_ref:
        data = doc.to_dict()
        data['id'] = doc.id
        
        # Filtering
        if query and query.lower() not in data.get('title', '').lower() and query.lower() not in data.get('description', '').lower():
            continue
        if category != "All" and data.get('category') != category:
            continue
        if type != "All" and data.get('type') != type:
            continue
            
        results.append(data)
        
    return results

@router.post("/resources/{resource_id}/bookmark")
def toggle_bookmark(resource_id: str, current_user: dict = Depends(get_current_user)):
    uid = current_user['uid']
    user_ref = db.collection("users").document(uid)
    user_doc = user_ref.get()
    
    if not user_doc.exists:
        raise HTTPException(status_code=404, detail="User not found")
        
    resource_doc = db.collection("library_resources").document(resource_id).get()
    if not resource_doc.exists:
        raise HTTPException(status_code=404, detail="Resource not found")
        
    bookmarks = user_doc.to_dict().get("bookmarked_resources", [])
    
    if resource_id in bookmarks:
        bookmarks.remove(resource_id)
        action = "removed"
    else:
        bookmarks.append(resource_id)
        action = "added"
        
    user_ref.update({"bookmarked_resources": bookmarks})
    return {"message": f"Bookmark {action}", "bookmarked_resources": bookmarks}
