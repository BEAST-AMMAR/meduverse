from .firebase import db
from datetime import datetime
from google.cloud import firestore

def get_user_doc(uid: str):
    doc_ref = db.collection("users").document(uid)
    return doc_ref.get()

def create_user(uid: str, data: dict):
    doc_ref = db.collection("users").document(uid)
    # Default stats
    default_data = {
        "xp": 0,
        "level": 1,
        "streak": 0,
        "performance_score": 0,
        "join_date": firestore.SERVER_TIMESTAMP,
        "earned_badges": [],
        "bookmarked_resources": []
    }
    default_data.update(data)
    doc_ref.set(default_data)

    # Initialize progress doc
    progress_ref = db.collection("progress").document(uid)
    progress_ref.set({
        "study_hours": 0,
        "cases_solved": 0,
        "questions_attempted": 0,
        "mastered_topics": 0,
        "subject_scores": {
            "anatomy": 0,
            "physiology": 0,
            "pharmacology": 0,
            "pathology": 0,
            "microbiology": 0,
            "biochemistry": 0,
            "surgery": 0,
            "medicine": 0
        }
    })

def update_user(uid: str, update_data: dict):
    doc_ref = db.collection("users").document(uid)
    doc_ref.update(update_data)

def get_progress(uid: str):
    return db.collection("progress").document(uid).get()

def update_progress(uid: str, update_data: dict):
    db.collection("progress").document(uid).update(update_data)

def add_notification(uid: str, title: str, message: str, notif_type: str):
    db.collection("notifications").add({
        "userId": uid,
        "title": title,
        "message": message,
        "type": notif_type,
        "read": False,
        "created_at": firestore.SERVER_TIMESTAMP
    })

def get_active_attempt(uid: str):
    query = db.collection("case_attempts").where("userId", "==", uid).where("status", "==", "active").limit(1).stream()
    for doc in query:
        return doc
    return None

def create_attempt(uid: str, case_id: str):
    _, doc_ref = db.collection("case_attempts").add({
        "userId": uid,
        "caseId": case_id,
        "status": "active",
        "ordered_tests": [],
        "messages": [],
        "diagnosis_submitted": None,
        "scores": None,
        "is_correct": None,
        "created_at": firestore.SERVER_TIMESTAMP
    })
    return doc_ref

def get_static_collection(collection_name: str):
    docs = db.collection(collection_name).stream()
    return [{"id": doc.id, **doc.to_dict()} for doc in docs]
