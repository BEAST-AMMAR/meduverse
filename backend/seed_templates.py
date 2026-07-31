import sys
import os

# Add the backend directory to sys.path so we can import app modules
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.firebase import db
import uuid

TEMPLATES = [
    {
        "specialty": "Cardiology",
        "disease_category": "Acute Coronary Syndrome",
        "difficulty": "medium",
        "core_pathology_description": "Patient experiencing an acute myocardial infarction (STEMI or NSTEMI) presenting with classic ischemic chest pain radiating to the left arm/jaw, associated with diaphoresis.",
        "required_clinical_hallmarks": [
            "crushing or pressure-like chest pain",
            "radiation to jaw or left arm",
            "diaphoresis (sweating)",
            "elevated troponin levels",
            "ECG changes (ST elevation or depression)"
        ],
        "acceptable_diagnoses": [
            "Acute Coronary Syndrome",
            "Myocardial Infarction",
            "STEMI",
            "NSTEMI",
            "Heart Attack",
            "ACS",
            "Acute MI"
        ],
        "plausible_differentials": [
            "GERD",
            "Pulmonary Embolism",
            "Costochondritis",
            "Aortic Dissection"
        ],
        "variability_params": {
            "age_range": [45, 75],
            "sex_options": ["Male", "Female"],
            "comorbidity_pool": ["Hypertension", "Type 2 Diabetes", "Smoking history", "Obesity", "Hyperlipidemia"],
            "severity_levels": ["moderate", "severe"]
        },
        "teaching_points": [
            "Classic ACS presents with pressure-like chest pain radiating to the left arm or jaw.",
            "Diaphoresis and nausea are common autonomic symptoms associated with MI.",
            "Immediate ECG and troponin testing are critical to rule in/out STEMI/NSTEMI.",
            "Always consider life-threatening differentials like aortic dissection and pulmonary embolism."
        ]
    },
    {
        "specialty": "Pulmonology",
        "disease_category": "Community-Acquired Pneumonia",
        "difficulty": "easy",
        "core_pathology_description": "Patient presenting with acute onset of fever, productive cough with purulent sputum, pleuritic chest pain, and shortness of breath due to a bacterial lung infection.",
        "required_clinical_hallmarks": [
            "fever",
            "productive cough",
            "pleuritic chest pain (worse on deep breathing)",
            "crackles/crepitations on auscultation",
            "focal consolidation on chest X-ray"
        ],
        "acceptable_diagnoses": [
            "Community-Acquired Pneumonia",
            "Pneumonia",
            "CAP",
            "Bacterial Pneumonia",
            "Lobar Pneumonia"
        ],
        "plausible_differentials": [
            "Acute Bronchitis",
            "Pulmonary Embolism",
            "Congestive Heart Failure",
            "Viral URI"
        ],
        "variability_params": {
            "age_range": [18, 65],
            "sex_options": ["Male", "Female"],
            "comorbidity_pool": ["Asthma", "Smoking history", "None"],
            "severity_levels": ["mild", "moderate"]
        },
        "teaching_points": [
            "Pleuritic chest pain and a productive cough are classic symptoms of pneumonia.",
            "Physical exam often reveals focal crackles and bronchial breath sounds over the consolidated lobe.",
            "A chest X-ray is the standard imaging modality to confirm the presence of an infiltrate."
        ]
    },
    {
        "specialty": "Endocrinology",
        "disease_category": "Diabetic Ketoacidosis (DKA)",
        "difficulty": "hard",
        "core_pathology_description": "Patient with uncontrolled or newly diagnosed Type 1 Diabetes presenting with nausea, vomiting, abdominal pain, polyuria, polydipsia, and a fruity breath odor, progressing to altered mental status due to severe acidosis.",
        "required_clinical_hallmarks": [
            "polyuria and polydipsia",
            "nausea and abdominal pain",
            "Kussmaul respirations (deep, rapid breathing)",
            "hyperglycemia (>250 mg/dL)",
            "high anion gap metabolic acidosis",
            "ketonemia or ketonuria"
        ],
        "acceptable_diagnoses": [
            "Diabetic Ketoacidosis",
            "DKA",
            "Type 1 Diabetes with Ketoacidosis"
        ],
        "plausible_differentials": [
            "Hyperosmolar Hyperglycemic State (HHS)",
            "Acute Gastroenteritis",
            "Appendicitis",
            "Alcoholic Ketoacidosis"
        ],
        "variability_params": {
            "age_range": [12, 40],
            "sex_options": ["Male", "Female"],
            "comorbidity_pool": ["Known Type 1 Diabetes", "Recent viral illness", "None (new onset)"],
            "severity_levels": ["moderate", "severe"]
        },
        "teaching_points": [
            "DKA classically presents with a triad of hyperglycemia, ketosis, and metabolic acidosis.",
            "Abdominal pain and nausea are common and can mimic acute abdomen (surgical conditions).",
            "Kussmaul respirations are a compensatory mechanism to blow off CO2 in the setting of severe metabolic acidosis.",
            "Fluid resuscitation and IV insulin are the cornerstones of acute management."
        ]
    }
]

def seed():
    templates_ref = db.collection('case_templates')
    
    # Simple workaround for mock DB deleting existing ones
    # We will just write them directly.
    # In real firestore, we'd use batch. Here we just set them.
    existing = templates_ref.stream()
    for doc in existing:
        doc.reference.set({}) # not a real delete in mock, but clear it
        pass # mock db doesn't fully support delete easily, we'll just overwrite if needed

    # The Mock client has a simple `add` which generates a new ID.
    count = 0
    for template in TEMPLATES:
        # Generate our own ID for simplicity in both real and mock
        doc_id = str(uuid.uuid4())
        doc_ref = templates_ref.document(doc_id)
        
        data = template.copy()
        data['id'] = doc_id
        doc_ref.set(data)
        count += 1
        
    print(f"Successfully seeded {count} case templates to database.")

if __name__ == "__main__":
    seed()
