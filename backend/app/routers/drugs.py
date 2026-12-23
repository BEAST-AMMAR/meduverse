from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, StringConstraints, ValidationError
from typing import Annotated, Literal
import json
import logging
import re

from ..firestore_ops import db
from ..main import get_current_user
from ..services.llm.config import get_tutor_llm_router
from ..services.llm.router import LLMRouter

logger = logging.getLogger("meduverse")
router = APIRouter()

DrugName = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True,
        min_length=2,
        max_length=80,
        pattern=r"^[A-Za-z0-9\s\-\/()]+$",
    ),
]


class DrugInteractionResponse(BaseModel):
    drugA: str
    drugB: str
    severity: Literal["Safe", "Minor", "Moderate", "Severe", "Dangerous"]
    mechanism: str
    effects: str
    precautions: str
    contraindications: str


def _safe_doc_key(*parts: str) -> str:
    """Build a Firestore-safe document ID from sorted, normalized drug names."""
    normalized = sorted(p.strip().lower().replace("/", "_") for p in parts)
    return "__".join(normalized)


@router.get("/")
def get_drugs():
    drugs_ref = db.collection("drugs").stream()
    return [{"id": doc.id, **doc.to_dict()} for doc in drugs_ref]


@router.get("/interactions", response_model=DrugInteractionResponse)
async def check_interaction(
    drugA: DrugName,
    drugB: DrugName,
    current_user: dict = Depends(get_current_user),
    llm_router: LLMRouter = Depends(get_tutor_llm_router),
):
    key = _safe_doc_key(drugA, drugB)

    # 1. Check cache / local DB BEFORE calling LLM
    cached = db.collection("drug_interactions").document(key).get()
    if cached.exists:
        return cached.to_dict()

    prompt = f"""You are an expert clinical pharmacist. 
Analyze the potential drug-drug interaction between {drugA} and {drugB}.
Return ONLY valid JSON in this exact format (no markdown, no code fences):
{{
  "drugA": "{drugA}",
  "drugB": "{drugB}",
  "severity": "Safe", // Must be one of: "Safe", "Minor", "Moderate", "Severe"
  "mechanism": "Explanation of pharmacological mechanism...",
  "effects": "Clinical effects of this interaction...",
  "precautions": "What should the clinician do?",
  "contraindications": "Are there absolute contraindications?"
}}
If there is no known interaction, set severity to "Safe" and explain that no significant interaction is documented.
"""

    response = await llm_router.generate(prompt=prompt, temperature=0.2, response_format="json")

    if response.success:
        try:
            text = response.text
            match = re.search(r'(\{.*\})', text, re.DOTALL)
            if match:
                text = match.group(1)
            raw_data = json.loads(text)
            validated = DrugInteractionResponse.model_validate(raw_data).model_dump()

            try:
                db.collection("drug_interactions").document(key).set(validated)
            except Exception as cache_err:
                logger.warning(f"Failed to cache drug interaction for {key}: {cache_err}")

            return validated
        except (json.JSONDecodeError, ValidationError, Exception) as e:
            logger.warning(f"Error parsing/validating drug interaction JSON: {e}")

    # Fail closed: never report 'Safe' when LLM and DB both fail
    raise HTTPException(
        status_code=503,
        detail={
            "drugA": drugA,
            "drugB": drugB,
            "severity": "Unknown",
            "message": "Interaction service temporarily unavailable. Consult an authoritative clinical reference.",
        },
    )


@router.get("/food-interactions")
async def check_food_interaction(
    drug: DrugName,
    current_user: dict = Depends(get_current_user),
    llm_router: LLMRouter = Depends(get_tutor_llm_router),
):
    prompt = f"""You are an expert clinical pharmacist. 
Analyze any significant food-drug interactions for {drug}.
Return ONLY a valid JSON array of objects in this exact format (no markdown, no code fences):
[
  {{
    "drug": "{drug}",
    "food": "Name of food or beverage",
    "effect": "Explanation of the interaction",
    "recommendation": "What should the patient do?"
  }}
]
If there are no known significant food interactions, return an empty array: []
"""
    response = await llm_router.generate(prompt=prompt, temperature=0.2, response_format="json")
    if response.success:
        try:
            text = response.text
            match = re.search(r'(\[.*\])', text, re.DOTALL)
            if match:
                text = match.group(1)
            return json.loads(text)
        except Exception as e:
            print(f"Error parsing food interaction JSON: {e}")
            
    # Fallback to DB
    docs = db.collection("food_drug_interactions").stream()
    results = []
    for doc in docs:
        data = doc.to_dict()
        if data.get("drug", "").lower() == drug.strip().lower():
            results.append(data)
            
    if len(results) > 0:
        return results
        
    return []

@router.get("/pregnancy-warnings")
async def check_pregnancy_warnings(
    drug: DrugName,
    current_user: dict = Depends(get_current_user),
    llm_router: LLMRouter = Depends(get_tutor_llm_router),
):
    prompt = f"""You are an expert clinical pharmacist. 
Analyze the pregnancy warnings and FDA category for {drug}.
Return ONLY a valid JSON array of objects in this exact format (no markdown, no code fences):
[
  {{
    "drug": "{drug}",
    "category": "A, B, C, D, or X",
    "warning": "Detailed pregnancy warning and clinical advice..."
  }}
]
If there is no specific pregnancy warning, return an empty array: []
"""
    response = await llm_router.generate(prompt=prompt, temperature=0.2, response_format="json")
    if response.success:
        try:
            text = response.text
            match = re.search(r'(\[.*\])', text, re.DOTALL)
            if match:
                text = match.group(1)
            return json.loads(text)
        except Exception as e:
            print(f"Error parsing pregnancy warnings JSON: {e}")
            
    # Fallback to DB
    docs = db.collection("pregnancy_warnings").stream()
    results = []
    for doc in docs:
        data = doc.to_dict()
        if data.get("drug", "").lower() == drug.strip().lower():
            results.append(data)
            
    if len(results) > 0:
        return results
        
    return []
