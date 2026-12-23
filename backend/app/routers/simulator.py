from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
import json
import random

from ..schemas import StartCaseRequest, ChatMessageRequest, OrderTestRequest, DiagnoseRequest
from ..firestore_ops import db
from ..main import get_current_user
from google.cloud import firestore
from ..services.llm.config import get_simulator_llm_router, get_grading_llm_router
from ..services.llm.router import LLMRouter

router = APIRouter()

class StartNewCaseRequest(BaseModel):
    templateId: Optional[str] = None
    difficulty: Optional[str] = None

@router.get("/templates")
def get_templates():
    templates_ref = db.collection("case_templates").stream()
    templates = []
    for doc in templates_ref:
        data = doc.to_dict()
        templates.append({
            "id": doc.id,
            "specialty": data.get("specialty"),
            "disease_category": data.get("disease_category"),
            "difficulty": data.get("difficulty")
        })
    return templates

def get_random_static_case():
    cases = list(db.collection("patient_cases").stream())
    if not cases:
        return None
    doc = random.choice(cases)
    return {"id": doc.id, **doc.to_dict()}

@router.post("/cases/start")
async def start_case(
    request: StartNewCaseRequest, 
    current_user: dict = Depends(get_current_user),
    llm_router: LLMRouter = Depends(get_simulator_llm_router)
):
    uid = current_user['uid']
    
    # Check active attempts and abandon them
    active_query = db.collection("case_attempts").where("userId", "==", uid).where("status", "==", "active").limit(1).stream()
    for doc in active_query:
        doc.reference.update({"status": "abandoned"})
        
    template_data = None
    if request.templateId:
        doc = db.collection("case_templates").document(request.templateId).get()
        if doc.exists:
            template_data = {"id": doc.id, **doc.to_dict()}

    if not template_data and request.templateId:
        # Static fallback if the requested template was not found
        static_case = get_random_static_case()
        if not static_case:
            raise HTTPException(status_code=404, detail="No cases available")
        
        _, doc_ref = db.collection("case_attempts").add({
            "userId": uid,
            "mode": "static_fallback",
            "caseId": static_case["id"],
            "status": "active",
            "ordered_tests": [],
            "messages": [],
            "diagnosis_submitted": None,
            "created_at": firestore.SERVER_TIMESTAMP,
            "public_presentation": {
                "demographics": {"age": static_case.get("age", 45), "sex": static_case.get("gender", "Unknown")},
                "chief_complaint": static_case.get("chief_complaint", "Unknown"),
                "initial_vitals": static_case.get("initialVitals", {})
            }
        })
        return {"message": "Case started (static fallback)", "attemptId": doc_ref.id}

    # Generate Case via LLM
    schema = '''{
    "diagnosis": "string",
    "acceptable_diagnoses": ["string"],
    "demographics": {"age": 0, "sex": "string"},
    "chief_complaint": "string",
    "hpi": "string",
    "pmh": ["string"],
    "medications": ["string"],
    "allergies": ["string"],
    "social_history": "string",
    "vitals": {"bp": "string", "hr": 0, "rr": 0, "temp": 0.0, "spo2": 0},
    "physical_exam_findings": ["string"],
    "test_bank": {"testName": "resultString"},
    "teaching_points": ["string"]
}'''

    random_gender = random.choice(["Male", "Female"])
    
    if template_data:
        system_prompt = f"""You are a clinical case generator for medical education. Given a disease template,
generate ONE unique, medically plausible patient instance. The patient MUST be {random_gender}. Vary demographics, exact symptom
wording, vital sign values, and included distractor/irrelevant findings, while preserving all
required_clinical_hallmarks so the diagnosis remains gettable. Output ONLY valid JSON matching
this schema: {schema}. Do not include any diagnosis-revealing language in fields that will be
shown to the student (chief_complaint, demographics, vitals).

Template: {template_data.get('core_pathology_description')}
Required hallmarks: {template_data.get('required_clinical_hallmarks')}
Variability parameters: {template_data.get('variability_params')}"""
    else:
        random_age = random.randint(18, 85)
        system_prompt = f"""You are a clinical case generator for medical education. 
Generate ONE unique, medically plausible patient instance. The disease MUST be chosen COMPLETELY AT RANDOM from ANY medical specialty (e.g. Cardiology, Pulmonology, Gastroenterology, Neurology, Infectious Disease, Endocrine, Rheumatology, Surgery, Psychiatry). Do NOT just use common diseases. 
The patient MUST be a {random_age}-year-old {random_gender}. 
Output ONLY valid JSON matching this schema: {schema}. 
Make the case realistic, challenging, and unambiguous when all clues are gathered. Do not include any diagnosis-revealing language in fields that will be shown to the student (chief_complaint, demographics, vitals)."""

    response = await llm_router.generate(
        prompt="Generate the patient instance as JSON.", 
        system_prompt=system_prompt,
        temperature=0.8,
        response_format="json"
    )

    generated_case = None
    if response.success:
        try:
            generated_case = json.loads(response.text)
        except Exception:
            pass

    if not generated_case:
        # Fallback to static case
        static_case = get_random_static_case()
        if not static_case:
            raise HTTPException(status_code=404, detail="No cases available")
        public_presentation = {
            "demographics": {"age": static_case.get("age", 45), "sex": static_case.get("gender", "Unknown")},
            "chief_complaint": static_case.get("chief_complaint", "Unknown"),
            "initial_vitals": static_case.get("initialVitals", {})
        }
        _, doc_ref = db.collection("case_attempts").add({
            "userId": uid,
            "mode": "static_fallback",
            "caseId": static_case["id"],
            "status": "active",
            "ordered_tests": [],
            "messages": [],
            "diagnosis_submitted": None,
            "created_at": firestore.SERVER_TIMESTAMP,
            "public_presentation": public_presentation
        })
        return {"message": "Case started (static fallback)", "attemptId": doc_ref.id, "public_presentation": public_presentation}
    
    # Store the generated case
    public_presentation = {
        "demographics": generated_case.get("demographics", {}),
        "chief_complaint": generated_case.get("chief_complaint", ""),
        "initial_vitals": generated_case.get("vitals", {})
    }
    _, doc_ref = db.collection("case_attempts").add({
        "userId": uid,
        "templateId": template_data["id"] if template_data else "random",
        "mode": "template_guided",
        "generated_case": generated_case,
        "public_presentation": public_presentation,
        "status": "active",
        "ordered_tests": [],
        "messages": [],
        "diagnosis_submitted": None,
        "created_at": firestore.SERVER_TIMESTAMP
    })
    
    return {"message": "Case started", "attemptId": doc_ref.id, "public_presentation": public_presentation}

@router.get("/attempts/active")
def get_active(current_user: dict = Depends(get_current_user)):
    uid = current_user['uid']
    query = db.collection("case_attempts").where("userId", "==", uid).where("status", "==", "active").limit(1).stream()
    for doc in query:
        data = doc.to_dict()
        data.pop("generated_case", None) # Never leak answer key
        return {"id": doc.id, **data}
    return None

@router.post("/attempts/{attempt_id}/message")
async def send_message(
    attempt_id: str, 
    request: ChatMessageRequest, 
    current_user: dict = Depends(get_current_user),
    llm_router: LLMRouter = Depends(get_simulator_llm_router)
):
    uid = current_user['uid']
    attempt_doc = db.collection("case_attempts").document(attempt_id).get()
    
    if not attempt_doc.exists or attempt_doc.to_dict().get("userId") != uid:
        raise HTTPException(status_code=404, detail="Attempt not found")
        
    attempt_data = attempt_doc.to_dict()
    mode = attempt_data.get("mode", "static_fallback")
    messages = attempt_data.get("messages", [])
    
    if mode == "static_fallback":
        # Legacy static keyword logic
        case_id = attempt_data.get("caseId")
        case_doc = db.collection("patient_cases").document(case_id).get()
        responses = case_doc.to_dict().get("chatResponses", {})
        msg_lower = request.message.lower()
        response_text = responses.get("default", "I'm not sure how to answer that, doctor.")
        for key, text in responses.items():
            if key in msg_lower:
                response_text = text
                break
    else:
        # Agentic logic
        generated_case = attempt_data.get("generated_case", {})
        context = json.dumps({
            "demographics": generated_case.get("demographics"),
            "chief_complaint": generated_case.get("chief_complaint"),
            "hpi": generated_case.get("hpi"),
            "pmh": generated_case.get("pmh"),
            "medications": generated_case.get("medications"),
            "allergies": generated_case.get("allergies"),
            "social_history": generated_case.get("social_history")
        })
        
        hist = ""
        for m in messages[-5:]:
            sender = "Doctor" if m["sender"] == "user" else "Patient"
            hist += f"{sender}: {m['text']}\n"
            
        system_prompt = f"""You are role-playing as the patient in this clinical scenario. Stay strictly in
character — first person, appropriate tone for your condition/severity, age-appropriate
language. Only reveal information when the student's question would reasonably surface it —
do not volunteer the full history unprompted. Never mention you are an AI, never reveal the
diagnosis, never break character. If asked something outside a patient's plausible knowledge
(e.g. lab interpretation), respond as a patient would ("I don't know, doctor, you tell me").

Ground Truth Patient Information:
{context}

Conversation history:
{hist}"""

        response = await llm_router.generate(prompt=request.message, system_prompt=system_prompt, temperature=0.7)
        if response.success:
            response_text = response.text
        else:
            response_text = "I'm sorry doctor, I'm not feeling well enough to answer right now."

    messages.append({"sender": "user", "text": request.message})
    messages.append({"sender": "patient", "text": response_text})
    attempt_doc.reference.update({"messages": messages})
    return {"response": response_text}

@router.post("/attempts/{attempt_id}/test")
async def order_test(
    attempt_id: str, 
    request: OrderTestRequest, 
    current_user: dict = Depends(get_current_user),
    llm_router: LLMRouter = Depends(get_simulator_llm_router)
):
    uid = current_user['uid']
    attempt_doc = db.collection("case_attempts").document(attempt_id).get()
    if not attempt_doc.exists or attempt_doc.to_dict().get("userId") != uid:
        raise HTTPException(status_code=404, detail="Attempt not found")
        
    attempt_data = attempt_doc.to_dict()
    ordered_tests = attempt_data.get("ordered_tests", [])
    mode = attempt_data.get("mode", "static_fallback")
    
    test_name = request.test_name
    
    if mode == "static_fallback":
        case_id = attempt_data.get("caseId")
        case_doc = db.collection("patient_cases").document(case_id).get()
        result = case_doc.to_dict().get("testResults", {}).get(test_name, "Test not available.")
    else:
        generated_case = attempt_data.get("generated_case", {})
        test_bank = generated_case.get("test_bank", {})
        
        # Case insensitive match
        found = False
        for k, v in test_bank.items():
            if k.lower() == test_name.lower():
                result = v
                found = True
                break
                
        if not found:
            # Generate test result dynamically
            system = "You are a laboratory/imaging system. Given a patient's clinical state, generate a concise, realistic result for the requested test. If the test is irrelevant, return an unremarkable/normal result."
            prompt = f"Patient context: {json.dumps(generated_case)}\nRequested Test: {test_name}\nReturn only the result string, no conversational filler."
            res = await llm_router.generate(prompt=prompt, system_prompt=system, temperature=0.4)
            result = res.text.strip() if res.success else "Result pending or unavailable."
            
            # Cache it
            test_bank[test_name] = result
            generated_case["test_bank"] = test_bank
            attempt_doc.reference.update({"generated_case": generated_case})

    if test_name not in ordered_tests:
        ordered_tests.append(test_name)
        attempt_doc.reference.update({"ordered_tests": ordered_tests})
        
    return {"test": test_name, "result": result}

@router.post("/attempts/{attempt_id}/diagnose")
async def submit_diagnosis(
    attempt_id: str, 
    request: DiagnoseRequest, 
    current_user: dict = Depends(get_current_user),
    grading_router: LLMRouter = Depends(get_grading_llm_router)
):
    uid = current_user['uid']
    attempt_doc = db.collection("case_attempts").document(attempt_id).get()
    
    if not attempt_doc.exists or attempt_doc.to_dict().get("userId") != uid:
        raise HTTPException(status_code=404, detail="Attempt not found")
        
    attempt_data = attempt_doc.to_dict()
    if attempt_data.get("status") == "completed":
        # already completed
        return {
            "scores": attempt_data.get("scores"), 
            "is_correct": attempt_data.get("is_correct"), 
            "correct_diagnosis": attempt_data.get("correct_diagnosis"), 
            "xp_gained": 0,
            "feedback": attempt_data.get("feedback", {}),
            "message": "Attempt already completed"
        }
        
    mode = attempt_data.get("mode", "static_fallback")
    
    if mode == "static_fallback":
        case_id = attempt_data.get("caseId")
        case_doc = db.collection("patient_cases").document(case_id).get()
        case_data = case_doc.to_dict()
        correct_diag = case_data.get("correctDiagnosis", "")
        acceptable = case_data.get("acceptable_diagnoses", [correct_diag])
        relevant_tests = case_data.get("relevant_tests", [])
        irrelevant_tests = case_data.get("irrelevant_tests", [])
        teaching_points = case_data.get("teaching_points", [])
    else:
        generated_case = attempt_data.get("generated_case", {})
        correct_diag = generated_case.get("diagnosis", "")
        acceptable = generated_case.get("acceptable_diagnoses", [correct_diag])
        # We need to approximate relevant tests for generated case
        template_doc = db.collection("case_templates").document(attempt_data.get("templateId")).get()
        template_data = template_doc.to_dict() if template_doc.exists else {}
        teaching_points = template_data.get("teaching_points", generated_case.get("teaching_points", []))
        relevant_tests = []
        irrelevant_tests = []

    submitted = request.diagnosis.lower().strip()
    is_correct = False
    explanation = ""
    
    from difflib import SequenceMatcher
    for acc in acceptable:
        acc_lower = acc.lower().strip()
        if submitted == acc_lower or acc_lower in submitted or submitted in acc_lower:
            is_correct = True
            break
        if SequenceMatcher(None, submitted, acc_lower).ratio() > 0.85:
            is_correct = True
            break

    if not is_correct and mode == "template_guided":
        # AI grading fallback
        prompt = f"""Evaluate this diagnosis submission.
Student's Diagnosis: "{submitted}"
Acceptable Diagnoses: {acceptable}
Is the student's diagnosis medically synonymous or sufficiently correct?
Return a JSON: {{"verdict": "correct" or "partial" or "incorrect", "explanation": "Brief explanation"}}"""
        res = await grading_router.generate(prompt=prompt, response_format="json")
        if res.success:
            try:
                grading_res = json.loads(res.text)
                if grading_res.get("verdict") == "correct":
                    is_correct = True
                explanation = grading_res.get("explanation", "")
            except:
                pass
                
    accuracy_score = 100 if is_correct else 0
    total_score = accuracy_score # Simplified scoring for this implementation
    
    scores = {
        "accuracy": accuracy_score,
        "total": total_score
    }
    
    feedback = {
        "explanation": explanation,
        "teaching_points": teaching_points
    }
    
    attempt_doc.reference.update({
        "status": "completed",
        "diagnosis_submitted": request.diagnosis,
        "is_correct": is_correct,
        "correct_diagnosis": correct_diag,
        "scores": scores,
        "feedback": feedback
    })
    
    xp_gained = total_score * 2
    
    # Record activity to ensure Progress Tracker & Dashboard update in real-time
    from .progress import record_activity, RecordActivityRequest
    
    subject = "medicine"
    if mode == "template_guided":
        template_doc = db.collection("case_templates").document(attempt_data.get("templateId")).get()
        if template_doc.exists:
            subject = template_doc.to_dict().get("specialty", "medicine")
            
    activity_req = RecordActivityRequest(
        activity_type="case",
        subject=subject,
        score=accuracy_score,
        total=100, # Total max score
        xp_earned=xp_gained
    )
    
    try:
        record_activity(activity_req, current_user=current_user)
    except Exception as e:
        print(f"Error recording case activity: {e}")
    
    return {
        "scores": scores, 
        "is_correct": is_correct, 
        "correct_diagnosis": correct_diag, 
        "xp_gained": xp_gained,
        "feedback": feedback
    }
