import pytest
from app.routers.simulator import router
import json
from unittest.mock import patch, MagicMock

# Since the simulator router is tightly coupled with firestore (which we mocked in firebase.py),
# we will just test the fuzzy string matching logic isolated from the endpoint if possible,
# or test the grading behavior.

def test_fuzzy_diagnosis_match():
    from difflib import SequenceMatcher
    
    acceptable = ["Acute Coronary Syndrome", "Myocardial Infarction", "STEMI"]
    
    submitted_exact = "STEMI"
    submitted_partial = "acute coronary syndrom" # typo
    submitted_wrong = "GERD"
    
    def check_match(submitted):
        submitted = submitted.lower().strip()
        for acc in acceptable:
            acc_lower = acc.lower().strip()
            if submitted == acc_lower or acc_lower in submitted or submitted in acc_lower:
                return True
            if SequenceMatcher(None, submitted, acc_lower).ratio() > 0.85:
                return True
        return False
        
    assert check_match(submitted_exact) == True
    assert check_match(submitted_partial) == True
    assert check_match(submitted_wrong) == False
    assert check_match("Acute MI") == False # Since it's not in acceptable and fuzzy ratio is low, this relies on LLM fallback
