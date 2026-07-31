from fastapi import APIRouter, Depends
from ..firestore_ops import db
from ..services.llm.config import get_tutor_llm_router
from ..services.llm.router import LLMRouter
import json
import re

router = APIRouter()

@router.get("/")
def get_drugs():
    drugs_ref = db.collection("drugs").stream()
    return [{"id": doc.id, **doc.to_dict()} for doc in drugs_ref]

@router.get("/interactions")
async def check_interaction(
    drugA: str, 
    drugB: str,
    llm_router: LLMRouter = Depends(get_tutor_llm_router)
):
    key = "__".join(sorted([drugA.strip().lower(), drugB.strip().lower()]))
        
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
            interaction_data = json.loads(text)
            
            # Optionally cache to DB to save future LLM calls
            # db.collection("drug_interactions").document(key).set(interaction_data)
            
            return interaction_data
        except Exception as e:
            print(f"Error parsing drug interaction JSON: {e}")

    # Fallback to local database if LLM fails
    doc = db.collection("drug_interactions").document(key).get()
    
    if doc.exists:
        return doc.to_dict()

    return {
        "drugA": drugA,
        "drugB": drugB,
        "severity": "Safe",
        "mechanism": "No documented interaction found (Fallback).",
        "effects": "None",
        "precautions": "Standard monitoring",
        "contraindications": "None"
    }

@router.get("/food-interactions")
async def check_food_interaction(
    drug: str,
    llm_router: LLMRouter = Depends(get_tutor_llm_router)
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
    drug: str,
    llm_router: LLMRouter = Depends(get_tutor_llm_router)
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
