export const patientCases = [
  {
    id: 1,
    patient: { name: 'John Williams', age: 55, gender: 'Male' },
    symptoms: ['Crushing chest pain radiating to left arm', 'Shortness of breath', 'Diaphoresis', 'Nausea'],
    history: ['Hypertension for 10 years', 'Type 2 Diabetes', 'Smoker (20 pack-years)', 'Family history of CAD'],
    vitals: { bp: '160/95 mmHg', hr: '110 bpm', rr: '22/min', temp: '37.1°C', spo2: '94%' },
    availableTests: ['ECG', 'Troponin I', 'Chest X-ray', 'CBC', 'BMP', 'Echocardiogram'],
    testResults: {
      'ECG': 'ST elevation in leads II, III, aVF – Inferior STEMI',
      'Troponin I': '8.5 ng/mL (markedly elevated)',
      'Chest X-ray': 'Mild cardiomegaly, no pulmonary edema',
      'CBC': 'WBC 11,200, Hb 14.2, Plt 245,000',
      'BMP': 'Na 140, K 4.2, Cr 1.1, Glucose 210',
      'Echocardiogram': 'Inferior wall hypokinesis, EF 45%',
    },
    correctDiagnosis: 'Acute Inferior STEMI',
    differentials: ['Unstable Angina', 'Aortic Dissection', 'Pulmonary Embolism', 'Pericarditis'],
    criticalFindings: ['ST elevation in inferior leads', 'Elevated troponin', 'Risk factors for CAD'],
    key_history_topics: [
      { topic: "medications", keywords: ["medicine","meds","prescribed","taking","amlodipine","metformin"], weight: 20 },
      { topic: "allergies", keywords: ["allergic","allergy","reaction"], weight: 10 },
      { topic: "family history", keywords: ["family","father","brother"], weight: 20 },
      { topic: "social history", keywords: ["smoke","smoking","alcohol","drink"], weight: 20 },
      { topic: "onset", keywords: ["start","started","when","how long","onset"], weight: 30 }
    ],
    relevant_tests: ["ECG", "Troponin I", "Chest X-ray", "CBC", "BMP", "Echocardiogram"],
    irrelevant_tests: [],
    acceptable_diagnoses: ["Acute Inferior STEMI", "Inferior STEMI", "STEMI - Inferior Wall", "STEMI", "Myocardial Infarction", "Acute Myocardial Infarction", "Heart Attack"],
    critical_missed_penalty: 20,
    chatResponses: {
      'chest pain': 'Heavy pressure, like an elephant on my chest. Started about 2 hours ago while I was watching TV. It\'s radiating to my left arm and jaw.',
      'pain': 'It\'s a crushing, squeezing pain right here in the center of my chest. Probably an 8 out of 10. Nothing like I\'ve felt before.',
      'breathing': 'Having trouble catching my breath since the pain started. Feels like I can\'t get enough air in.',
      'medications': 'I take Amlodipine 5mg for blood pressure and Metformin 500mg twice daily for my sugar. I sometimes forget to take them though.',
      'smoke': 'Yeah, I\'ve been smoking about a pack a day for 20 years. I know I should quit but it\'s hard.',
      'family': 'My father had a heart attack when he was 52, and my older brother had bypass surgery at 58. Runs in the family I guess.',
      'allergies': 'No known drug allergies. I had a mild reaction to shellfish once but nothing serious.',
      'alcohol': 'I drink socially — maybe 2-3 beers on weekends. Nothing excessive.',
      'exercise': 'Not much anymore. I used to walk but gained weight and my knees started hurting. Mostly sedentary now.',
      'nausea': 'I feel really nauseous. Almost threw up earlier. My wife had to drive me because I was too dizzy.',
      'sweat': 'I\'m drenched in sweat. My shirt is soaked. Started right when the chest pain hit.',
      'previous': 'I\'ve never had chest pain like this before. Occasionally felt some tightness after climbing stairs but it went away with rest.',
      'onset': 'It started suddenly about 2 hours ago. I was just sitting on the couch and it hit me like a ton of bricks.',
      'exam': 'Doctor, it hurts when you press on my chest area. I feel clammy and anxious. Can you tell me what\'s happening?',
      'diet': 'I eat a lot of fast food and fried stuff. My wife keeps telling me to eat healthier but old habits die hard.',
      'stress': 'Work has been pretty stressful lately. I\'m a truck driver and the long hours are tough.',
      'default': 'I\'m really scared, doctor. The pain is getting worse. Am I having a heart attack?',
    },
  },
  {
    id: 2,
    patient: { name: 'Emma Rodriguez', age: 28, gender: 'Female' },
    symptoms: ['Severe headache for 3 days', 'Neck stiffness', 'Photophobia', 'Fever 39.5°C'],
    history: ['No significant PMH', 'Recent URTI 1 week ago'],
    vitals: { bp: '130/80', hr: '105 bpm', rr: '20/min', temp: '39.5°C', spo2: '97%' },
    availableTests: ['Lumbar Puncture', 'CT Head', 'Blood Cultures', 'CBC', 'CRP', 'ECG', 'Chest X-ray'],
    testResults: {
      'Lumbar Puncture': 'WBC 1200 (90% neutrophils), protein 180, glucose 25, Gram+ diplococci',
      'CT Head': 'No mass, no midline shift',
      'Blood Cultures': 'S. pneumoniae (pending)',
      'CBC': 'WBC 18,500 with left shift',
      'CRP': '185 mg/L (elevated)',
      'ECG': 'Normal sinus rhythm',
      'Chest X-ray': 'Clear'
    },
    correctDiagnosis: 'Bacterial Meningitis (S. pneumoniae)',
    differentials: ['Viral Meningitis', 'SAH', 'Migraine', 'Encephalitis'],
    criticalFindings: ['Meningism', 'CSF findings', 'Gram-positive diplococci'],
    key_history_topics: [
      { topic: "headache onset", keywords: ["headache","when","start","onset","how long"], weight: 25 },
      { topic: "photophobia", keywords: ["light","bother","eyes","bright"], weight: 15 },
      { topic: "neck stiffness", keywords: ["neck","stiff","move"], weight: 20 },
      { topic: "recent illness", keywords: ["sick","cold","fever","recent","urti"], weight: 20 },
      { topic: "medications", keywords: ["medicine","meds","taking","tylenol"], weight: 20 }
    ],
    relevant_tests: ["Lumbar Puncture", "CT Head", "Blood Cultures", "CBC", "CRP"],
    irrelevant_tests: ["ECG", "Chest X-ray"],
    acceptable_diagnoses: ["Bacterial Meningitis", "Meningitis", "S. pneumoniae Meningitis", "Pneumococcal Meningitis", "Acute Bacterial Meningitis"],
    critical_missed_penalty: 30,
    chatResponses: {
      'headache': 'Worst headache of my life. It\'s throbbing, all over my head. Light makes it so much worse. It started mildly 3 days ago and has been getting worse every day.',
      'head': 'My whole head is pounding. The pain is constant, intense, and feels like it might explode. I\'ve never had migraines before.',
      'neck': 'My neck is extremely stiff. I can barely move it. Trying to touch my chin to my chest is very painful.',
      'fever': 'I\'ve had a really high fever since yesterday. Took Tylenol but it barely made a dent. I\'ve also been having chills and sweating at night.',
      'light': 'The light is really bothering me. Can you please dim the lights? Even the screen on my phone hurts my eyes.',
      'rash': 'I haven\'t noticed any rash, but I\'ve been so focused on the headache I might have missed something.',
      'nausea': 'Yes, I\'ve been very nauseous. I\'ve vomited twice today. Can\'t keep anything down.',
      'cold': 'I had a bad cold about a week ago — runny nose, sore throat, mild cough. I thought it had gone away but then this headache started.',
      'medications': 'I only take birth control pills. No other medications. I\'ve been taking Tylenol for the headache.',
      'allergies': 'No known allergies to any medications.',
      'travel': 'I haven\'t traveled recently. I\'m a graduate student and have been on campus.',
      'contact': 'My roommate had a cold recently too, but nothing this severe. No one else around me has been this sick.',
      'confusion': 'I\'ve been feeling a bit foggy and confused. My roommate said I wasn\'t making sense earlier when she found me in bed.',
      'seizure': 'No, I haven\'t had any seizures. But I\'ve been feeling very irritable and sensitive to sounds too.',
      'exam': '(Positive Kernig and Brudzinski signs on examination. Patient winces when neck is flexed.)',
      'default': 'I feel terrible, doctor. The light is really bothering me. Everything hurts. Please help me.',
    },
  },
  {
    id: 3,
    patient: { name: 'Robert Chen', age: 42, gender: 'Male' },
    symptoms: ['Severe RLQ abdominal pain', 'Nausea/vomiting', 'Anorexia', 'Low-grade fever'],
    history: ['No prior surgeries', 'Social drinker'],
    vitals: { bp: '125/82', hr: '95 bpm', rr: '18/min', temp: '38.2°C', spo2: '98%' },
    availableTests: ['CT Abdomen', 'Ultrasound', 'CBC', 'CRP', 'Urinalysis', 'Lipase', 'ECG', 'Chest X-ray'],
    testResults: {
      'CT Abdomen': 'Dilated appendix 12mm with fecalith and fat stranding',
      'Ultrasound': 'Non-compressible tubular structure in RLQ, 13mm',
      'CBC': 'WBC 15,800 with neutrophilia',
      'CRP': '95 mg/L',
      'Urinalysis': 'Normal',
      'Lipase': 'Normal (42 U/L)',
      'ECG': 'Normal',
      'Chest X-ray': 'Normal'
    },
    correctDiagnosis: 'Acute Appendicitis',
    differentials: ['Mesenteric Lymphadenitis', 'Ureteral Colic', 'Crohn\'s Disease'],
    criticalFindings: ['McBurney point tenderness', 'Elevated WBC', 'CT findings'],
    key_history_topics: [
      { topic: "pain migration", keywords: ["pain","move","started","belly button","navel","shift"], weight: 30 },
      { topic: "appetite", keywords: ["eat","food","appetite","hungry"], weight: 20 },
      { topic: "nausea/vomiting", keywords: ["nausea","vomit","throw up","sick"], weight: 20 },
      { topic: "fever", keywords: ["fever","temp","hot"], weight: 10 },
      { topic: "bowel/urine", keywords: ["bowel","poop","urine","pee","diarrhea"], weight: 20 }
    ],
    relevant_tests: ["CT Abdomen", "Ultrasound", "CBC", "CRP", "Urinalysis", "Lipase"],
    irrelevant_tests: ["ECG", "Chest X-ray"],
    acceptable_diagnoses: ["Acute Appendicitis", "Appendicitis", "Ruptured Appendix", "Inflamed Appendix"],
    critical_missed_penalty: 25,
    chatResponses: {
      'pain': 'The pain started around my belly button yesterday morning. By the evening, it moved to my lower right side. Now it\'s sharp and constant, maybe 7 out of 10.',
      'belly': 'My lower right belly is really sore. Even walking makes it worse. Every bump in the car ride here was agony.',
      'stomach': 'It started as a dull ache near my belly button, then shifted to the right lower side over about 12 hours.',
      'eating': 'I haven\'t eaten anything since yesterday. The thought of food makes me nauseous. I vomited once this morning.',
      'nausea': 'Yes, I feel nauseous. I threw up once — it was mostly bile since I haven\'t eaten.',
      'fever': 'I\'ve had a low-grade fever since last night. Around 38 degrees. Took some ibuprofen but it didn\'t help the pain.',
      'bowel': 'I had a normal bowel movement yesterday morning before the pain started. Nothing since then. No diarrhea.',
      'urine': 'Urination has been normal. No burning or blood. I\'ve been going normally.',
      'medications': 'I don\'t take any regular medications. Just the ibuprofen I took today for the pain.',
      'allergies': 'No drug allergies that I know of.',
      'alcohol': 'I drink socially — maybe wine with dinner a few times a week. Nothing heavy.',
      'surgery': 'I\'ve never had any surgery before. This is my first time in a hospital actually.',
      'family': 'No family history of bowel diseases or cancer. My parents are both healthy.',
      'move': 'It hurts when I move, cough, or even take deep breaths. I\'ve been trying to lie very still.',
      'exam': '(Tenderness at McBurney\'s point. Positive rebound tenderness. Positive Rovsing sign — RLQ pain with LLQ palpation. Guarding present.)',
      'default': 'The pain gets worse when I move or cough. It\'s really concentrated in this one spot on my lower right side.',
    },
  },
  {
    id: 4,
    patient: { name: 'Maria Santos', age: 65, gender: 'Female' },
    symptoms: ['Progressive SOB', 'Bilateral leg swelling', 'Orthopnea', 'Weight gain 5kg/2wks'],
    history: ['HTN 20 years', 'MI 3 years ago', 'T2DM', 'AFib'],
    vitals: { bp: '145/90', hr: '92 bpm (irreg)', rr: '24/min', temp: '36.8°C', spo2: '91%' },
    availableTests: ['Chest X-ray', 'BNP', 'Echocardiogram', 'ECG', 'CBC', 'BMP', 'CT Abdomen', 'Lumbar Puncture'],
    testResults: {
      'Chest X-ray': 'Bilateral pleural effusions, cardiomegaly, pulmonary congestion',
      'BNP': '1850 pg/mL (markedly elevated)',
      'Echocardiogram': 'EF 25%, global hypokinesis, moderate MR',
      'ECG': 'AFib rate 92, old inferior Q waves',
      'CBC': 'Hb 11.2',
      'BMP': 'Na 132, K 4.8, Cr 1.6',
      'CT Abdomen': 'Not indicated',
      'Lumbar Puncture': 'Not indicated'
    },
    correctDiagnosis: 'Acute Decompensated Heart Failure',
    differentials: ['PE', 'COPD Exacerbation', 'Nephrotic Syndrome'],
    criticalFindings: ['Elevated BNP', 'EF 25%', 'Fluid overload signs'],
    key_history_topics: [
      { topic: "breathing/orthopnea", keywords: ["breathe","breath","flat","sleep","pillow","night"], weight: 25 },
      { topic: "swelling", keywords: ["swell","swelling","legs","ankles","edema"], weight: 20 },
      { topic: "weight gain", keywords: ["weight","gain","heavy"], weight: 15 },
      { topic: "medication adherence", keywords: ["meds","medicine","furosemide","water pill","stop","run out"], weight: 20 },
      { topic: "diet", keywords: ["diet","salt","salty","food"], weight: 20 }
    ],
    relevant_tests: ["Chest X-ray", "BNP", "Echocardiogram", "ECG", "CBC", "BMP"],
    irrelevant_tests: ["CT Abdomen", "Lumbar Puncture"],
    acceptable_diagnoses: ["Acute Decompensated Heart Failure", "Congestive Heart Failure", "Heart Failure Exacerbation", "CHF", "ADHF", "Heart Failure", "Left Sided Heart Failure"],
    critical_missed_penalty: 30,
    chatResponses: {
      'breathing': 'I can\'t breathe lying flat at all. I need at least 3 pillows to sleep. Even walking to the bathroom leaves me completely winded.',
      'breath': 'It\'s been getting worse over the past 2 weeks. I used to be able to walk around the block, now I can barely make it to the kitchen.',
      'swelling': 'My legs have been swelling terribly for about 2 weeks. My ankles are huge. My shoes don\'t fit anymore. I\'ve noticed my rings are tight too.',
      'weight': 'I\'ve gained about 5 kilograms in just 2 weeks. My clothes are all tight. My daughter noticed my face looks puffy too.',
      'cough': 'I have a dry cough, especially at night when I try to lie down. Sometimes I produce a little bit of pinkish frothy sputum.',
      'medications': 'I take Ramipril, Metoprolol, Warfarin for my AFib, Metformin, and Furosemide. But honestly, I ran out of Furosemide about 10 days ago and didn\'t refill it.',
      'heart attack': 'Yes, I had a heart attack 3 years ago. They put in two stents. I was doing okay until recently.',
      'sleep': 'I can\'t sleep lying flat — I wake up gasping for air. I\'ve been sleeping in my recliner for the past week. Sometimes I wake up suddenly in the middle of the night unable to breathe.',
      'chest pain': 'No chest pain right now, but I feel a heaviness in my chest. It\'s more like pressure from not being able to breathe.',
      'diet': 'I\'ll be honest, I\'ve been eating a lot of salty foods lately. My daughter brought me some canned soups and I\'ve been having those regularly.',
      'urine': 'I\'ve actually been urinating less than usual. Much less. And the urine is quite dark.',
      'fatigue': 'I\'m exhausted all the time. I have no energy to do anything. Even simple tasks tire me out completely.',
      'allergies': 'I\'m allergic to sulfa drugs — I get a rash. No other allergies.',
      'family': 'My mother had heart problems too. She passed from heart failure at 72.',
      'exam': '(Elevated JVP, bilateral pitting edema to mid-shin, bibasilar crackles, S3 gallop on auscultation, hepatojugular reflux positive.)',
      'default': 'I\'m so tired all the time, doctor. I can barely do anything without getting completely breathless. I\'m scared something is really wrong.',
    },
  },
  {
    id: 5,
    patient: { name: 'James O\'Brien', age: 8, gender: 'Male' },
    symptoms: ['Wheezing', 'Cough 2 days', 'Difficulty breathing', 'Chest tightness'],
    history: ['Asthmatic since age 4', 'Allergic to dust mites/pollen', 'Uses salbutamol PRN'],
    vitals: { bp: '100/65', hr: '120 bpm', rr: '32/min', temp: '37.4°C', spo2: '92%' },
    availableTests: ['Chest X-ray', 'Peak Flow', 'ABG', 'CBC', 'CT Chest', 'Echocardiogram'],
    testResults: {
      'Chest X-ray': 'Hyperinflated lungs, no consolidation',
      'Peak Flow': '45% predicted (severe obstruction)',
      'ABG': 'pH 7.38, pCO2 42, pO2 68',
      'CBC': 'WBC 9,200 (eosinophils 8%)',
      'CT Chest': 'Not indicated',
      'Echocardiogram': 'Not indicated'
    },
    correctDiagnosis: 'Acute Severe Asthma Exacerbation',
    differentials: ['Bronchiolitis', 'Foreign Body', 'Pneumonia', 'Croup'],
    criticalFindings: ['Peak flow <50%', 'SpO2 <93%', 'Normal pCO2 in acute asthma'],
    key_history_topics: [
      { topic: "inhaler use", keywords: ["inhaler","salbutamol","pump","puff","albuterol"], weight: 30 },
      { topic: "triggers", keywords: ["trigger","outside","pollen","dust","allergy","play"], weight: 20 },
      { topic: "previous attacks", keywords: ["before","hospital","er","previous","history"], weight: 20 },
      { topic: "symptoms", keywords: ["cough","wheeze","sound","night"], weight: 30 }
    ],
    relevant_tests: ["Chest X-ray", "Peak Flow", "ABG", "CBC"],
    irrelevant_tests: ["CT Chest", "Echocardiogram"],
    acceptable_diagnoses: ["Acute Severe Asthma Exacerbation", "Asthma Exacerbation", "Acute Asthma", "Asthma Attack", "Severe Asthma"],
    critical_missed_penalty: 20,
    chatResponses: {
      'breathing': '(Uses accessory muscles, speaks in short phrases) It\'s... hard... to breathe... (visible intercostal retractions)',
      'breath': '(Tripod position, nasal flaring) I can\'t... get enough... air...',
      'cough': '(Parent speaks) He\'s been coughing a lot for 2 days, especially at night. It\'s a dry, hacking cough. It got much worse this morning.',
      'wheeze': '(Audible wheeze even without stethoscope) You can hear it, doctor — that whistling sound when he breathes out.',
      'inhaler': '(Parent) He\'s been using his blue inhaler — salbutamol — but it\'s not helping anymore. He used it 6 times today already.',
      'trigger': '(Parent) He was playing outside yesterday and it\'s spring — lots of pollen. He\'s allergic to pollen and dust mites. His room was also recently vacuumed.',
      'medications': '(Parent) He normally just uses his salbutamol inhaler when needed. He was supposed to start a preventer inhaler but we never got around to it.',
      'allergies': '(Parent) He\'s allergic to dust mites and pollen. No drug allergies. He gets eczema sometimes too.',
      'asthma': '(Parent) He was diagnosed with asthma at age 4. Usually it\'s mild and controlled with the rescue inhaler. He\'s never been this bad before.',
      'fever': '(Parent) He had a slight fever this morning — 37.4. He\'s been a bit under the weather with a cold for a few days.',
      'previous': '(Parent) He\'s been to the ER once before for asthma, about 2 years ago, but it wasn\'t this severe. They gave him a nebulizer and he was fine.',
      'eat': '(Parent) He hasn\'t eaten much today. He\'s too focused on breathing. He drank some water this morning.',
      'school': '(Parent) He missed school today because he couldn\'t stop coughing. His teacher called us because he was struggling in class yesterday.',
      'sleep': '(Parent) He barely slept last night. Kept waking up coughing. He ended up sitting upright in bed propped with pillows.',
      'exam': '(Widespread bilateral expiratory wheeze, prolonged expiratory phase, tachypnea 32/min, SpO2 92% on room air, using accessory muscles, unable to speak in full sentences)',
      'default': '(Anxious, sitting upright, tripod position, speaking in short phrases) Can I... have water... please?',
    },
  },,

  {
    "id": 6,
    "patient": {
      "name": "Patient 6",
      "age": 40,
      "gender": "Female"
    },
    "symptoms": [
      "Sudden SOB",
      "Pleuritic chest pain"
    ],
    "history": [
      "Recent surgery",
      "Immobilization"
    ],
    "vitals": {
      "bp": "120/80",
      "hr": "80 bpm",
      "rr": "16/min",
      "temp": "37.0\u00b0C",
      "spo2": "98%"
    },
    "availableTests": [
      "CT Pulmonary Angiogram",
      "CBC",
      "BMP",
      "ECG"
    ],
    "testResults": {
      "CT Pulmonary Angiogram": "Diagnostic for Pulmonary Embolism",
      "CBC": "Normal",
      "BMP": "Normal",
      "ECG": "Normal"
    },
    "correctDiagnosis": "Pulmonary Embolism",
    "differentials": [
      "Other Condition"
    ],
    "criticalFindings": [
      "Classic symptoms",
      "Positive CT Pulmonary Angiogram"
    ],
    "key_history_topics": [
      {
        "topic": "symptoms",
        "keywords": [
          "pain",
          "feel",
          "when",
          "start"
        ],
        "weight": 50
      },
      {
        "topic": "history",
        "keywords": [
          "history",
          "past",
          "family"
        ],
        "weight": 50
      }
    ],
    "relevant_tests": [
      "CT Pulmonary Angiogram"
    ],
    "irrelevant_tests": [
      "ECG"
    ],
    "acceptable_diagnoses": [
      "Pulmonary Embolism",
      "pulmonary embolism"
    ],
    "critical_missed_penalty": 10,
    "chatResponses": {
      "pain": "It hurts a lot.",
      "feel": "I feel terrible.",
      "when": "It started a few days ago.",
      "history": "Nothing major in my past.",
      "default": "I need help."
    }
  },
  {
    "id": 7,
    "patient": {
      "name": "Patient 7",
      "age": 41,
      "gender": "Male"
    },
    "symptoms": [
      "Heartburn",
      "Regurgitation"
    ],
    "history": [
      "Obesity",
      "Smoking"
    ],
    "vitals": {
      "bp": "120/80",
      "hr": "80 bpm",
      "rr": "16/min",
      "temp": "37.0\u00b0C",
      "spo2": "98%"
    },
    "availableTests": [
      "Endoscopy",
      "CBC",
      "BMP",
      "ECG"
    ],
    "testResults": {
      "Endoscopy": "Diagnostic for Gastroesophageal Reflux Disease",
      "CBC": "Normal",
      "BMP": "Normal",
      "ECG": "Normal"
    },
    "correctDiagnosis": "Gastroesophageal Reflux Disease",
    "differentials": [
      "Other Condition"
    ],
    "criticalFindings": [
      "Classic symptoms",
      "Positive Endoscopy"
    ],
    "key_history_topics": [
      {
        "topic": "symptoms",
        "keywords": [
          "pain",
          "feel",
          "when",
          "start"
        ],
        "weight": 50
      },
      {
        "topic": "history",
        "keywords": [
          "history",
          "past",
          "family"
        ],
        "weight": 50
      }
    ],
    "relevant_tests": [
      "Endoscopy"
    ],
    "irrelevant_tests": [
      "ECG"
    ],
    "acceptable_diagnoses": [
      "Gastroesophageal Reflux Disease",
      "gastroesophageal reflux disease"
    ],
    "critical_missed_penalty": 10,
    "chatResponses": {
      "pain": "It hurts a lot.",
      "feel": "I feel terrible.",
      "when": "It started a few days ago.",
      "history": "Nothing major in my past.",
      "default": "I need help."
    }
  },
  {
    "id": 8,
    "patient": {
      "name": "Patient 8",
      "age": 42,
      "gender": "Female"
    },
    "symptoms": [
      "Fatigue",
      "Weight gain",
      "Cold intolerance"
    ],
    "history": [
      "Family history"
    ],
    "vitals": {
      "bp": "120/80",
      "hr": "80 bpm",
      "rr": "16/min",
      "temp": "37.0\u00b0C",
      "spo2": "98%"
    },
    "availableTests": [
      "TSH",
      "CBC",
      "BMP",
      "ECG"
    ],
    "testResults": {
      "TSH": "Diagnostic for Hypothyroidism",
      "CBC": "Normal",
      "BMP": "Normal",
      "ECG": "Normal"
    },
    "correctDiagnosis": "Hypothyroidism",
    "differentials": [
      "Other Condition"
    ],
    "criticalFindings": [
      "Classic symptoms",
      "Positive TSH"
    ],
    "key_history_topics": [
      {
        "topic": "symptoms",
        "keywords": [
          "pain",
          "feel",
          "when",
          "start"
        ],
        "weight": 50
      },
      {
        "topic": "history",
        "keywords": [
          "history",
          "past",
          "family"
        ],
        "weight": 50
      }
    ],
    "relevant_tests": [
      "TSH"
    ],
    "irrelevant_tests": [
      "ECG"
    ],
    "acceptable_diagnoses": [
      "Hypothyroidism",
      "hypothyroidism"
    ],
    "critical_missed_penalty": 10,
    "chatResponses": {
      "pain": "It hurts a lot.",
      "feel": "I feel terrible.",
      "when": "It started a few days ago.",
      "history": "Nothing major in my past.",
      "default": "I need help."
    }
  },
  {
    "id": 9,
    "patient": {
      "name": "Patient 9",
      "age": 43,
      "gender": "Male"
    },
    "symptoms": [
      "Palpitations",
      "Weight loss",
      "Heat intolerance"
    ],
    "history": [
      "No significant history"
    ],
    "vitals": {
      "bp": "120/80",
      "hr": "80 bpm",
      "rr": "16/min",
      "temp": "37.0\u00b0C",
      "spo2": "98%"
    },
    "availableTests": [
      "TSH",
      "CBC",
      "BMP",
      "ECG"
    ],
    "testResults": {
      "TSH": "Diagnostic for Hyperthyroidism",
      "CBC": "Normal",
      "BMP": "Normal",
      "ECG": "Normal"
    },
    "correctDiagnosis": "Hyperthyroidism",
    "differentials": [
      "Other Condition"
    ],
    "criticalFindings": [
      "Classic symptoms",
      "Positive TSH"
    ],
    "key_history_topics": [
      {
        "topic": "symptoms",
        "keywords": [
          "pain",
          "feel",
          "when",
          "start"
        ],
        "weight": 50
      },
      {
        "topic": "history",
        "keywords": [
          "history",
          "past",
          "family"
        ],
        "weight": 50
      }
    ],
    "relevant_tests": [
      "TSH"
    ],
    "irrelevant_tests": [
      "ECG"
    ],
    "acceptable_diagnoses": [
      "Hyperthyroidism",
      "hyperthyroidism"
    ],
    "critical_missed_penalty": 10,
    "chatResponses": {
      "pain": "It hurts a lot.",
      "feel": "I feel terrible.",
      "when": "It started a few days ago.",
      "history": "Nothing major in my past.",
      "default": "I need help."
    }
  },
  {
    "id": 10,
    "patient": {
      "name": "Patient 10",
      "age": 44,
      "gender": "Female"
    },
    "symptoms": [
      "Polyuria",
      "Polydipsia",
      "Weight loss"
    ],
    "history": [
      "Young age"
    ],
    "vitals": {
      "bp": "120/80",
      "hr": "80 bpm",
      "rr": "16/min",
      "temp": "37.0\u00b0C",
      "spo2": "98%"
    },
    "availableTests": [
      "HbA1c",
      "CBC",
      "BMP",
      "ECG"
    ],
    "testResults": {
      "HbA1c": "Diagnostic for Type 1 Diabetes Mellitus",
      "CBC": "Normal",
      "BMP": "Normal",
      "ECG": "Normal"
    },
    "correctDiagnosis": "Type 1 Diabetes Mellitus",
    "differentials": [
      "Other Condition"
    ],
    "criticalFindings": [
      "Classic symptoms",
      "Positive HbA1c"
    ],
    "key_history_topics": [
      {
        "topic": "symptoms",
        "keywords": [
          "pain",
          "feel",
          "when",
          "start"
        ],
        "weight": 50
      },
      {
        "topic": "history",
        "keywords": [
          "history",
          "past",
          "family"
        ],
        "weight": 50
      }
    ],
    "relevant_tests": [
      "HbA1c"
    ],
    "irrelevant_tests": [
      "ECG"
    ],
    "acceptable_diagnoses": [
      "Type 1 Diabetes Mellitus",
      "type 1 diabetes mellitus"
    ],
    "critical_missed_penalty": 10,
    "chatResponses": {
      "pain": "It hurts a lot.",
      "feel": "I feel terrible.",
      "when": "It started a few days ago.",
      "history": "Nothing major in my past.",
      "default": "I need help."
    }
  },
  {
    "id": 11,
    "patient": {
      "name": "Patient 11",
      "age": 45,
      "gender": "Male"
    },
    "symptoms": [
      "Fatigue",
      "Pallor"
    ],
    "history": [
      "Heavy menses"
    ],
    "vitals": {
      "bp": "120/80",
      "hr": "80 bpm",
      "rr": "16/min",
      "temp": "37.0\u00b0C",
      "spo2": "98%"
    },
    "availableTests": [
      "CBC",
      "CBC",
      "BMP",
      "ECG"
    ],
    "testResults": {
      "CBC": "Normal",
      "BMP": "Normal",
      "ECG": "Normal"
    },
    "correctDiagnosis": "Iron Deficiency Anemia",
    "differentials": [
      "Other Condition"
    ],
    "criticalFindings": [
      "Classic symptoms",
      "Positive CBC"
    ],
    "key_history_topics": [
      {
        "topic": "symptoms",
        "keywords": [
          "pain",
          "feel",
          "when",
          "start"
        ],
        "weight": 50
      },
      {
        "topic": "history",
        "keywords": [
          "history",
          "past",
          "family"
        ],
        "weight": 50
      }
    ],
    "relevant_tests": [
      "CBC"
    ],
    "irrelevant_tests": [
      "ECG"
    ],
    "acceptable_diagnoses": [
      "Iron Deficiency Anemia",
      "iron deficiency anemia"
    ],
    "critical_missed_penalty": 10,
    "chatResponses": {
      "pain": "It hurts a lot.",
      "feel": "I feel terrible.",
      "when": "It started a few days ago.",
      "history": "Nothing major in my past.",
      "default": "I need help."
    }
  },
  {
    "id": 12,
    "patient": {
      "name": "Patient 12",
      "age": 46,
      "gender": "Female"
    },
    "symptoms": [
      "Low mood",
      "Anhedonia",
      "Insomnia"
    ],
    "history": [
      "Previous episodes"
    ],
    "vitals": {
      "bp": "120/80",
      "hr": "80 bpm",
      "rr": "16/min",
      "temp": "37.0\u00b0C",
      "spo2": "98%"
    },
    "availableTests": [
      "PHQ-9",
      "CBC",
      "BMP",
      "ECG"
    ],
    "testResults": {
      "PHQ-9": "Diagnostic for Major Depressive Disorder",
      "CBC": "Normal",
      "BMP": "Normal",
      "ECG": "Normal"
    },
    "correctDiagnosis": "Major Depressive Disorder",
    "differentials": [
      "Other Condition"
    ],
    "criticalFindings": [
      "Classic symptoms",
      "Positive PHQ-9"
    ],
    "key_history_topics": [
      {
        "topic": "symptoms",
        "keywords": [
          "pain",
          "feel",
          "when",
          "start"
        ],
        "weight": 50
      },
      {
        "topic": "history",
        "keywords": [
          "history",
          "past",
          "family"
        ],
        "weight": 50
      }
    ],
    "relevant_tests": [
      "PHQ-9"
    ],
    "irrelevant_tests": [
      "ECG"
    ],
    "acceptable_diagnoses": [
      "Major Depressive Disorder",
      "major depressive disorder"
    ],
    "critical_missed_penalty": 10,
    "chatResponses": {
      "pain": "It hurts a lot.",
      "feel": "I feel terrible.",
      "when": "It started a few days ago.",
      "history": "Nothing major in my past.",
      "default": "I need help."
    }
  },
  {
    "id": 13,
    "patient": {
      "name": "Patient 13",
      "age": 47,
      "gender": "Male"
    },
    "symptoms": [
      "Joint pain",
      "Stiffness"
    ],
    "history": [
      "Age > 60"
    ],
    "vitals": {
      "bp": "120/80",
      "hr": "80 bpm",
      "rr": "16/min",
      "temp": "37.0\u00b0C",
      "spo2": "98%"
    },
    "availableTests": [
      "X-ray",
      "CBC",
      "BMP",
      "ECG"
    ],
    "testResults": {
      "X-ray": "Diagnostic for Osteoarthritis",
      "CBC": "Normal",
      "BMP": "Normal",
      "ECG": "Normal"
    },
    "correctDiagnosis": "Osteoarthritis",
    "differentials": [
      "Other Condition"
    ],
    "criticalFindings": [
      "Classic symptoms",
      "Positive X-ray"
    ],
    "key_history_topics": [
      {
        "topic": "symptoms",
        "keywords": [
          "pain",
          "feel",
          "when",
          "start"
        ],
        "weight": 50
      },
      {
        "topic": "history",
        "keywords": [
          "history",
          "past",
          "family"
        ],
        "weight": 50
      }
    ],
    "relevant_tests": [
      "X-ray"
    ],
    "irrelevant_tests": [
      "ECG"
    ],
    "acceptable_diagnoses": [
      "Osteoarthritis",
      "osteoarthritis"
    ],
    "critical_missed_penalty": 10,
    "chatResponses": {
      "pain": "It hurts a lot.",
      "feel": "I feel terrible.",
      "when": "It started a few days ago.",
      "history": "Nothing major in my past.",
      "default": "I need help."
    }
  },
  {
    "id": 14,
    "patient": {
      "name": "Patient 14",
      "age": 48,
      "gender": "Female"
    },
    "symptoms": [
      "Symmetrical joint swelling",
      "Morning stiffness"
    ],
    "history": [
      "Autoimmune disease"
    ],
    "vitals": {
      "bp": "120/80",
      "hr": "80 bpm",
      "rr": "16/min",
      "temp": "37.0\u00b0C",
      "spo2": "98%"
    },
    "availableTests": [
      "Rheumatoid Factor",
      "CBC",
      "BMP",
      "ECG"
    ],
    "testResults": {
      "Rheumatoid Factor": "Diagnostic for Rheumatoid Arthritis",
      "CBC": "Normal",
      "BMP": "Normal",
      "ECG": "Normal"
    },
    "correctDiagnosis": "Rheumatoid Arthritis",
    "differentials": [
      "Other Condition"
    ],
    "criticalFindings": [
      "Classic symptoms",
      "Positive Rheumatoid Factor"
    ],
    "key_history_topics": [
      {
        "topic": "symptoms",
        "keywords": [
          "pain",
          "feel",
          "when",
          "start"
        ],
        "weight": 50
      },
      {
        "topic": "history",
        "keywords": [
          "history",
          "past",
          "family"
        ],
        "weight": 50
      }
    ],
    "relevant_tests": [
      "Rheumatoid Factor"
    ],
    "irrelevant_tests": [
      "ECG"
    ],
    "acceptable_diagnoses": [
      "Rheumatoid Arthritis",
      "rheumatoid arthritis"
    ],
    "critical_missed_penalty": 10,
    "chatResponses": {
      "pain": "It hurts a lot.",
      "feel": "I feel terrible.",
      "when": "It started a few days ago.",
      "history": "Nothing major in my past.",
      "default": "I need help."
    }
  },
  {
    "id": 15,
    "patient": {
      "name": "Patient 15",
      "age": 49,
      "gender": "Male"
    },
    "symptoms": [
      "Diarrhea",
      "Weight loss",
      "Bloating"
    ],
    "history": [
      "Family history"
    ],
    "vitals": {
      "bp": "120/80",
      "hr": "80 bpm",
      "rr": "16/min",
      "temp": "37.0\u00b0C",
      "spo2": "98%"
    },
    "availableTests": [
      "Tissue Transglutaminase IgA",
      "CBC",
      "BMP",
      "ECG"
    ],
    "testResults": {
      "Tissue Transglutaminase IgA": "Diagnostic for Celiac Disease",
      "CBC": "Normal",
      "BMP": "Normal",
      "ECG": "Normal"
    },
    "correctDiagnosis": "Celiac Disease",
    "differentials": [
      "Other Condition"
    ],
    "criticalFindings": [
      "Classic symptoms",
      "Positive Tissue Transglutaminase IgA"
    ],
    "key_history_topics": [
      {
        "topic": "symptoms",
        "keywords": [
          "pain",
          "feel",
          "when",
          "start"
        ],
        "weight": 50
      },
      {
        "topic": "history",
        "keywords": [
          "history",
          "past",
          "family"
        ],
        "weight": 50
      }
    ],
    "relevant_tests": [
      "Tissue Transglutaminase IgA"
    ],
    "irrelevant_tests": [
      "ECG"
    ],
    "acceptable_diagnoses": [
      "Celiac Disease",
      "celiac disease"
    ],
    "critical_missed_penalty": 10,
    "chatResponses": {
      "pain": "It hurts a lot.",
      "feel": "I feel terrible.",
      "when": "It started a few days ago.",
      "history": "Nothing major in my past.",
      "default": "I need help."
    }
  },
  {
    "id": 16,
    "patient": {
      "name": "Patient 16",
      "age": 50,
      "gender": "Female"
    },
    "symptoms": [
      "Unilateral throbbing headache",
      "Photophobia"
    ],
    "history": [
      "Family history"
    ],
    "vitals": {
      "bp": "120/80",
      "hr": "80 bpm",
      "rr": "16/min",
      "temp": "37.0\u00b0C",
      "spo2": "98%"
    },
    "availableTests": [
      "Clinical Diagnosis",
      "CBC",
      "BMP",
      "ECG"
    ],
    "testResults": {
      "Clinical Diagnosis": "Diagnostic for Migraine",
      "CBC": "Normal",
      "BMP": "Normal",
      "ECG": "Normal"
    },
    "correctDiagnosis": "Migraine",
    "differentials": [
      "Other Condition"
    ],
    "criticalFindings": [
      "Classic symptoms",
      "Positive Clinical Diagnosis"
    ],
    "key_history_topics": [
      {
        "topic": "symptoms",
        "keywords": [
          "pain",
          "feel",
          "when",
          "start"
        ],
        "weight": 50
      },
      {
        "topic": "history",
        "keywords": [
          "history",
          "past",
          "family"
        ],
        "weight": 50
      }
    ],
    "relevant_tests": [
      "Clinical Diagnosis"
    ],
    "irrelevant_tests": [
      "ECG"
    ],
    "acceptable_diagnoses": [
      "Migraine",
      "migraine"
    ],
    "critical_missed_penalty": 10,
    "chatResponses": {
      "pain": "It hurts a lot.",
      "feel": "I feel terrible.",
      "when": "It started a few days ago.",
      "history": "Nothing major in my past.",
      "default": "I need help."
    }
  },
  {
    "id": 17,
    "patient": {
      "name": "Patient 17",
      "age": 51,
      "gender": "Male"
    },
    "symptoms": [
      "Dysuria",
      "Frequency",
      "Urgency"
    ],
    "history": [
      "Female"
    ],
    "vitals": {
      "bp": "120/80",
      "hr": "80 bpm",
      "rr": "16/min",
      "temp": "37.0\u00b0C",
      "spo2": "98%"
    },
    "availableTests": [
      "Urinalysis",
      "CBC",
      "BMP",
      "ECG"
    ],
    "testResults": {
      "Urinalysis": "Diagnostic for Urinary Tract Infection",
      "CBC": "Normal",
      "BMP": "Normal",
      "ECG": "Normal"
    },
    "correctDiagnosis": "Urinary Tract Infection",
    "differentials": [
      "Other Condition"
    ],
    "criticalFindings": [
      "Classic symptoms",
      "Positive Urinalysis"
    ],
    "key_history_topics": [
      {
        "topic": "symptoms",
        "keywords": [
          "pain",
          "feel",
          "when",
          "start"
        ],
        "weight": 50
      },
      {
        "topic": "history",
        "keywords": [
          "history",
          "past",
          "family"
        ],
        "weight": 50
      }
    ],
    "relevant_tests": [
      "Urinalysis"
    ],
    "irrelevant_tests": [
      "ECG"
    ],
    "acceptable_diagnoses": [
      "Urinary Tract Infection",
      "urinary tract infection"
    ],
    "critical_missed_penalty": 10,
    "chatResponses": {
      "pain": "It hurts a lot.",
      "feel": "I feel terrible.",
      "when": "It started a few days ago.",
      "history": "Nothing major in my past.",
      "default": "I need help."
    }
  },
  {
    "id": 18,
    "patient": {
      "name": "Patient 18",
      "age": 52,
      "gender": "Female"
    },
    "symptoms": [
      "Unilateral leg swelling",
      "Pain"
    ],
    "history": [
      "Recent travel"
    ],
    "vitals": {
      "bp": "120/80",
      "hr": "80 bpm",
      "rr": "16/min",
      "temp": "37.0\u00b0C",
      "spo2": "98%"
    },
    "availableTests": [
      "Venous Doppler Ultrasound",
      "CBC",
      "BMP",
      "ECG"
    ],
    "testResults": {
      "Venous Doppler Ultrasound": "Diagnostic for Deep Vein Thrombosis",
      "CBC": "Normal",
      "BMP": "Normal",
      "ECG": "Normal"
    },
    "correctDiagnosis": "Deep Vein Thrombosis",
    "differentials": [
      "Other Condition"
    ],
    "criticalFindings": [
      "Classic symptoms",
      "Positive Venous Doppler Ultrasound"
    ],
    "key_history_topics": [
      {
        "topic": "symptoms",
        "keywords": [
          "pain",
          "feel",
          "when",
          "start"
        ],
        "weight": 50
      },
      {
        "topic": "history",
        "keywords": [
          "history",
          "past",
          "family"
        ],
        "weight": 50
      }
    ],
    "relevant_tests": [
      "Venous Doppler Ultrasound"
    ],
    "irrelevant_tests": [
      "ECG"
    ],
    "acceptable_diagnoses": [
      "Deep Vein Thrombosis",
      "deep vein thrombosis"
    ],
    "critical_missed_penalty": 10,
    "chatResponses": {
      "pain": "It hurts a lot.",
      "feel": "I feel terrible.",
      "when": "It started a few days ago.",
      "history": "Nothing major in my past.",
      "default": "I need help."
    }
  },
  {
    "id": 19,
    "patient": {
      "name": "Patient 19",
      "age": 53,
      "gender": "Male"
    },
    "symptoms": [
      "Productive cough",
      "Fever",
      "SOB"
    ],
    "history": [
      "No recent hospitalization"
    ],
    "vitals": {
      "bp": "120/80",
      "hr": "80 bpm",
      "rr": "16/min",
      "temp": "37.0\u00b0C",
      "spo2": "98%"
    },
    "availableTests": [
      "Chest X-ray",
      "CBC",
      "BMP",
      "ECG"
    ],
    "testResults": {
      "Chest X-ray": "Diagnostic for Community Acquired Pneumonia",
      "CBC": "Normal",
      "BMP": "Normal",
      "ECG": "Normal"
    },
    "correctDiagnosis": "Community Acquired Pneumonia",
    "differentials": [
      "Other Condition"
    ],
    "criticalFindings": [
      "Classic symptoms",
      "Positive Chest X-ray"
    ],
    "key_history_topics": [
      {
        "topic": "symptoms",
        "keywords": [
          "pain",
          "feel",
          "when",
          "start"
        ],
        "weight": 50
      },
      {
        "topic": "history",
        "keywords": [
          "history",
          "past",
          "family"
        ],
        "weight": 50
      }
    ],
    "relevant_tests": [
      "Chest X-ray"
    ],
    "irrelevant_tests": [
      "ECG"
    ],
    "acceptable_diagnoses": [
      "Community Acquired Pneumonia",
      "community acquired pneumonia"
    ],
    "critical_missed_penalty": 10,
    "chatResponses": {
      "pain": "It hurts a lot.",
      "feel": "I feel terrible.",
      "when": "It started a few days ago.",
      "history": "Nothing major in my past.",
      "default": "I need help."
    }
  },
  {
    "id": 20,
    "patient": {
      "name": "Patient 20",
      "age": 54,
      "gender": "Female"
    },
    "symptoms": [
      "RUQ pain",
      "Fever",
      "Nausea"
    ],
    "history": [
      "Gallstones"
    ],
    "vitals": {
      "bp": "120/80",
      "hr": "80 bpm",
      "rr": "16/min",
      "temp": "37.0\u00b0C",
      "spo2": "98%"
    },
    "availableTests": [
      "Abdominal Ultrasound",
      "CBC",
      "BMP",
      "ECG"
    ],
    "testResults": {
      "Abdominal Ultrasound": "Diagnostic for Acute Cholecystitis",
      "CBC": "Normal",
      "BMP": "Normal",
      "ECG": "Normal"
    },
    "correctDiagnosis": "Acute Cholecystitis",
    "differentials": [
      "Other Condition"
    ],
    "criticalFindings": [
      "Classic symptoms",
      "Positive Abdominal Ultrasound"
    ],
    "key_history_topics": [
      {
        "topic": "symptoms",
        "keywords": [
          "pain",
          "feel",
          "when",
          "start"
        ],
        "weight": 50
      },
      {
        "topic": "history",
        "keywords": [
          "history",
          "past",
          "family"
        ],
        "weight": 50
      }
    ],
    "relevant_tests": [
      "Abdominal Ultrasound"
    ],
    "irrelevant_tests": [
      "ECG"
    ],
    "acceptable_diagnoses": [
      "Acute Cholecystitis",
      "acute cholecystitis"
    ],
    "critical_missed_penalty": 10,
    "chatResponses": {
      "pain": "It hurts a lot.",
      "feel": "I feel terrible.",
      "when": "It started a few days ago.",
      "history": "Nothing major in my past.",
      "default": "I need help."
    }
  }

];
