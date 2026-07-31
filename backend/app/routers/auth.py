from fastapi import APIRouter, Depends, HTTPException, status
from ..schemas import SyncUserRequest, UserProfileUpdate
from ..firestore_ops import get_user_doc, create_user, update_user, get_progress
from ..main import get_current_user

router = APIRouter()

@router.post("/sync")
def sync_user(request: SyncUserRequest, current_user: dict = Depends(get_current_user)):
    """
    Called after successful Firebase authentication on the frontend.
    Ensures the user document exists in Firestore and returns the user data.
    """
    uid = current_user['uid']
    user_doc = get_user_doc(uid)
    
    if not user_doc.exists:
        # Create new user document
        user_data = {
            "email": request.email,
            "full_name": request.fullName,
            "university": request.university,
            "year_of_study": request.yearOfStudy,
            "requested_role": request.role, # Informational only
            "role": "Student" # Just for UI/DB visibility, real source is token
        }
        create_user(uid, user_data)
        
        # Set custom claim for role
        from ..firebase import set_user_role_claim
        set_user_role_claim(uid, "Student")
        
        user_doc = get_user_doc(uid)
    
    user_data = user_doc.to_dict()
    user_data['uid'] = uid
    return {"message": "User synced successfully", "user": user_data}

@router.get("/me")
def get_me(current_user: dict = Depends(get_current_user)):
    uid = current_user['uid']
    user_doc = get_user_doc(uid)
    
    if not user_doc.exists:
        # Auto-create the user and progress docs for users who didn't go through /sync
        user_data = {
            "email": current_user.get("email", ""),
            "full_name": current_user.get("email", "").split("@")[0].title() if current_user.get("email") else "Student",
            "role": current_user.get("role", "Student")
        }
        create_user(uid, user_data)
        user_doc = get_user_doc(uid)
        
    user_data = user_doc.to_dict()
    user_data['uid'] = uid
    user_data['role'] = current_user.get('role', 'Student')
    return user_data

@router.put("/profile")
def update_profile(profile_data: UserProfileUpdate, current_user: dict = Depends(get_current_user)):
    uid = current_user['uid']
    update_user(uid, {
        "full_name": profile_data.fullName,
        "university": profile_data.university,
        "year_of_study": profile_data.yearOfStudy
    })
    return {"message": "Profile updated successfully"}
