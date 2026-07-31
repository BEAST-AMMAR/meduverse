export const libraryResources = [
  { id: 1, title: "Gray's Anatomy", author: 'Henry Gray', category: 'Anatomy', type: 'Book', year: 2020, rating: 4.8, bookmarks: 1240, pages: 1616, readingTime: '~80 hrs', description: 'The classic reference for human anatomy, updated with modern imaging.',
    content: {
      overview: "Gray's Anatomy is the definitive anatomical reference, first published in 1858. The 42nd edition includes over 1,000 detailed anatomical illustrations alongside modern clinical imaging, making it indispensable for medical students and practitioners.",
      tableOfContents: ['1. Cells, Tissues & Systems Overview', '2. Embryology & Development', '3. Neuroanatomy', '4. Back & Spinal Cord', '5. Upper Limb', '6. Thorax', '7. Abdomen & Pelvis', '8. Lower Limb', '9. Head & Neck'],
      keyConcepts: ['Anatomical planes and terminology', 'Surface anatomy landmarks', 'Vascular territories and anastomoses', 'Nerve plexuses and dermatomes', 'Lymphatic drainage patterns', 'Cross-sectional anatomy for imaging'],
      clinicalPearls: ['The anatomical snuffbox contains the radial artery – used for Allen test', 'McBurney\'s point (1/3 from ASIS to umbilicus) localizes the appendix', 'The recurrent laryngeal nerve loops around the subclavian (R) and aortic arch (L)'],
    }
  },
  { id: 2, title: "Guyton & Hall Textbook of Medical Physiology", author: 'John E. Hall', category: 'Physiology', type: 'Book', year: 2021, rating: 4.9, bookmarks: 980, pages: 1152, readingTime: '~60 hrs', description: 'Comprehensive physiology textbook covering all organ systems.',
    content: {
      overview: "The gold standard physiology text used by medical students worldwide. Known for clear explanations of complex physiological mechanisms with clinical correlations throughout.",
      tableOfContents: ['1. General Physiology & Cell Function', '2. Membrane Physiology & Action Potentials', '3. Cardiac Physiology', '4. Circulation & Hemodynamics', '5. Respiratory Physiology', '6. Renal Physiology', '7. GI Physiology', '8. Endocrinology', '9. Neurophysiology'],
      keyConcepts: ['Frank-Starling mechanism of cardiac output', 'Oxygen-hemoglobin dissociation curve', 'Glomerular filtration and tubular reabsorption', 'Acid-base balance and Henderson-Hasselbalch equation', 'Hormonal feedback loops', 'Autonomic nervous system regulation'],
      clinicalPearls: ['A right shift in the O2-Hb curve (↑temp, ↑CO2, ↑2,3-DPG, ↓pH) promotes O2 unloading', 'GFR is normally ~125 mL/min or 180 L/day', 'Cardiac output = Heart Rate × Stroke Volume (~5 L/min at rest)'],
    }
  },
  { id: 3, title: "Goodman & Gilman's Pharmacological Basis of Therapeutics", author: 'Brunton et al.', category: 'Pharmacology', type: 'Book', year: 2023, rating: 4.7, bookmarks: 756, pages: 1440, readingTime: '~75 hrs', description: 'The gold standard pharmacology reference.',
    content: {
      overview: "The most authoritative pharmacology reference covering pharmacokinetics, pharmacodynamics, and clinical therapeutics for all drug classes.",
      tableOfContents: ['1. Pharmacokinetics & Pharmacodynamics', '2. Autonomic Pharmacology', '3. CNS Pharmacology', '4. Cardiovascular Drugs', '5. Anti-inflammatory & Immunomodulators', '6. Antimicrobials', '7. Anticancer Drugs', '8. Endocrine Pharmacology', '9. Toxicology'],
      keyConcepts: ['Volume of distribution and clearance', 'CYP450 enzyme interactions', 'Receptor theory: agonists, antagonists, partial agonists', 'Therapeutic index and safety margin', 'Drug metabolism phases I and II', 'Pharmacogenomics'],
      clinicalPearls: ['Warfarin has a narrow therapeutic index – monitor INR closely', 'CYP3A4 metabolizes ~50% of all drugs – watch for interactions', 'Loading dose = Vd × target concentration / bioavailability'],
    }
  },
  { id: 4, title: "Robbins & Cotran Pathologic Basis of Disease", author: 'Kumar, Abbas, Aster', category: 'Pathology', type: 'Book', year: 2021, rating: 4.9, bookmarks: 1100, pages: 1392, readingTime: '~70 hrs', description: 'Essential pathology text with clinical correlations.',
    content: {
      overview: "The most widely used pathology textbook worldwide. Integrates morphologic changes with pathogenic mechanisms and clinical significance.",
      tableOfContents: ['1. Cell Injury, Death & Adaptation', '2. Inflammation & Repair', '3. Hemodynamic Disorders', '4. Genetic Disorders', '5. Neoplasia', '6. Infectious Diseases', '7. Cardiovascular Pathology', '8. Respiratory Pathology', '9. GI & Hepatobiliary', '10. Renal & Urinary'],
      keyConcepts: ['Types of necrosis: coagulative, liquefactive, caseous, fat, fibrinoid', 'Apoptosis vs necrosis pathways', 'Metaplasia → dysplasia → carcinoma sequence', 'Tumor markers and grading systems', 'Amyloidosis classification', 'Granulomatous inflammation'],
      clinicalPearls: ['Caseous necrosis = think TB until proven otherwise', 'Reed-Sternberg cells are pathognomonic for Hodgkin lymphoma', 'Auer rods in blast cells = Acute Myeloid Leukemia (AML)'],
    }
  },
  { id: 5, title: "Harrison's Principles of Internal Medicine", author: 'Kasper et al.', category: 'Medicine', type: 'Book', year: 2022, rating: 4.8, bookmarks: 890, pages: 3528, readingTime: '~150 hrs', description: 'The definitive internal medicine reference.',
    content: {
      overview: "The bible of internal medicine, providing comprehensive coverage of every medical condition with evidence-based diagnostic and therapeutic approaches.",
      tableOfContents: ['1. Cardinal Manifestations of Disease', '2. Genetics & Disease', '3. Oncology & Hematology', '4. Infectious Diseases', '5. Cardiology', '6. Pulmonology', '7. Nephrology', '8. Gastroenterology', '9. Endocrinology', '10. Rheumatology & Immunology'],
      keyConcepts: ['Systematic approach to differential diagnosis', 'Evidence-based treatment algorithms', 'Screening guidelines and preventive medicine', 'Interpretation of laboratory and imaging studies', 'Pharmacotherapy principles'],
      clinicalPearls: ['JVP elevation + bilateral crackles + peripheral edema = heart failure triad', 'Troponin I peaks 12-24 hrs after MI, remains elevated 7-10 days', 'CURB-65 score guides pneumonia management: inpatient vs outpatient'],
    }
  },
  { id: 6, title: "Schwartz's Principles of Surgery", author: 'Brunicardi et al.', category: 'Surgery', type: 'Book', year: 2019, rating: 4.6, bookmarks: 650, pages: 2048, readingTime: '~100 hrs', description: 'Comprehensive surgical principles and techniques.',
    content: {
      overview: "The leading surgery textbook covering fundamental surgical science, trauma, critical care, and all surgical specialties with detailed operative techniques.",
      tableOfContents: ['1. Systemic Response to Injury', '2. Fluid & Electrolyte Management', '3. Hemostasis & Transfusion', '4. Wound Healing', '5. Trauma & Critical Care', '6. Burns', '7. Surgical Oncology', '8. Transplantation', '9. GI Surgery'],
      keyConcepts: ['Wound classification: clean, clean-contaminated, contaminated, dirty', 'Fluid resuscitation in burns: Parkland formula', 'ATLS primary and secondary survey', 'Surgical margins in oncology', 'Anastomotic leak prevention'],
      clinicalPearls: ['Parkland formula: 4mL × %TBSA × kg over 24hrs (half in first 8hrs)', 'Rule of 2s for Meckel diverticulum: 2% prevalence, 2 feet from ileocecal valve, 2 inches long', 'Charcot triad (pain, fever, jaundice) = cholangitis'],
    }
  },
  { id: 7, title: 'WHO Hypertension Guidelines 2023', author: 'WHO', category: 'Medicine', type: 'Clinical Guidelines', year: 2023, rating: 4.5, bookmarks: 430, pages: 84, readingTime: '~3 hrs', description: 'Updated WHO guidelines on diagnosis and management of hypertension.',
    content: {
      overview: "Evidence-based clinical guidelines for the diagnosis, risk stratification, and step-wise pharmacological management of hypertension in adults, issued by the World Health Organization.",
      tableOfContents: ['1. Epidemiology of Hypertension', '2. Blood Pressure Measurement Standards', '3. Diagnostic Criteria & Classification', '4. Cardiovascular Risk Assessment', '5. Non-Pharmacological Interventions', '6. Pharmacological Treatment Algorithm', '7. Special Populations'],
      keyConcepts: ['Hypertension defined as ≥140/90 mmHg (WHO) or ≥130/80 (ACC/AHA)', 'Step-wise approach: lifestyle → monotherapy → combination therapy', 'First-line agents: ACEi/ARB, CCB, or thiazide diuretic', 'Target BP <130/80 in high-risk patients', 'ABPM for white-coat hypertension'],
      clinicalPearls: ['ACEi + ARB dual therapy is NOT recommended (ONTARGET trial)', 'ACEi → dry cough? Switch to ARB', 'Hypertensive emergency: >180/120 with end-organ damage → IV labetalol or nitroprusside'],
    }
  },
  { id: 8, title: 'CRISPR Gene Therapy in Sickle Cell Disease', author: 'Frangoul et al.', category: 'Medicine', type: 'Research Paper', year: 2024, rating: 4.9, bookmarks: 320, pages: 12, readingTime: '~45 min', description: 'Landmark paper on CRISPR-based treatment for sickle cell disease.',
    content: {
      overview: "This landmark NEJM paper reports the results of CRISPR-Cas9 gene editing (exagamglogene autotemcel) in patients with severe sickle cell disease, achieving transfusion independence in the majority of patients.",
      tableOfContents: ['Abstract', 'Introduction & Background', 'Methods: CRISPR-Cas9 editing of BCL11A', 'Patient Selection & Study Design', 'Results: Fetal Hemoglobin Induction', 'Safety & Adverse Events', 'Discussion & Future Directions'],
      keyConcepts: ['CRISPR-Cas9 mechanism: guide RNA directs Cas9 nuclease to target DNA', 'BCL11A gene silencing reactivates fetal hemoglobin (HbF)', 'Autologous HSC transplant after ex vivo editing', 'HbF >20% prevents sickling', 'Myeloablative conditioning required'],
      clinicalPearls: ['Sickle cell is caused by a Glu→Val substitution at position 6 of β-globin (HbS)', 'HbF (α2γ2) inhibits HbS polymerization', 'First FDA-approved CRISPR therapy: Casgevy (Dec 2023)'],
    }
  },
  { id: 9, title: 'Netter\'s Atlas of Human Anatomy', author: 'Frank H. Netter', category: 'Anatomy', type: 'Book', year: 2019, rating: 4.9, bookmarks: 1500, pages: 672, readingTime: '~40 hrs', description: 'Beautifully illustrated atlas of human anatomy.',
    content: {
      overview: "Dr. Frank Netter's masterpiece featuring over 500 hand-painted anatomical illustrations. The gold standard visual anatomy reference, organized by region.",
      tableOfContents: ['1. Head & Neck', '2. Back & Spinal Cord', '3. Thorax', '4. Abdomen', '5. Pelvis & Perineum', '6. Upper Limb', '7. Lower Limb'],
      keyConcepts: ['Regional anatomy organization', 'Surgical approaches and anatomical relationships', 'Vascular and nerve supply illustrations', 'Cross-sectional correlation with CT/MRI', 'Surface anatomy landmarks'],
      clinicalPearls: ['The brachial plexus: Roots-Trunks-Divisions-Cords-Branches', 'Inguinal canal boundaries are critical for hernia surgery', 'Triangle of Calot contains the cystic artery – key landmark in cholecystectomy'],
    }
  },
  { id: 10, title: 'Cardiac Auscultation Masterclass', author: 'MeduVerse', category: 'Medicine', type: 'Video', year: 2024, rating: 4.7, bookmarks: 280, pages: null, readingTime: '~2 hrs', description: 'Video series on heart sounds and murmurs.',
    content: {
      overview: "A comprehensive video masterclass covering normal and abnormal heart sounds, with high-fidelity audio recordings and clinical correlation for each murmur type.",
      tableOfContents: ['Module 1: Normal Heart Sounds (S1, S2)', 'Module 2: S3 & S4 Gallops', 'Module 3: Systolic Murmurs', 'Module 4: Diastolic Murmurs', 'Module 5: Continuous Murmurs', 'Module 6: Prosthetic Valve Sounds', 'Module 7: Clinical Cases & Practice'],
      keyConcepts: ['S1 = mitral & tricuspid valve closure (lub)', 'S2 = aortic & pulmonic valve closure (dub)', 'S3 gallop = volume overload (HF)', 'S4 gallop = stiff ventricle (HTN, HCM)', 'Systolic murmurs: AS, MR, VSD, flow murmur', 'Diastolic murmurs: AR, MS'],
      clinicalPearls: ['Aortic stenosis: crescendo-decrescendo systolic murmur radiating to carotids', 'Mitral regurgitation: holosystolic murmur at apex radiating to axilla', 'Austin Flint murmur = functional MS due to severe AR jet hitting anterior mitral leaflet'],
    }
  },
  { id: 11, title: 'Rapid Review: Biochemistry', author: 'Pelley & Goljan', category: 'Pathology', type: 'Notes', year: 2022, rating: 4.4, bookmarks: 560, pages: 256, readingTime: '~12 hrs', description: 'High-yield biochemistry review notes.',
    content: {
      overview: "Concise, high-yield biochemistry review designed for board preparation. Focuses on clinically relevant biochemistry with pathology correlations.",
      tableOfContents: ['1. Amino Acids & Proteins', '2. Enzymes & Kinetics', '3. Carbohydrate Metabolism', '4. Lipid Metabolism', '5. Nucleotide Metabolism', '6. Molecular Biology (DNA/RNA)', '7. Nutrition & Vitamins', '8. Metabolic Disorders'],
      keyConcepts: ['Glycolysis, TCA cycle, and oxidative phosphorylation', 'Rate-limiting enzymes for each metabolic pathway', 'Inborn errors of metabolism', 'Vitamin deficiency syndromes', 'Enzyme inhibition: competitive vs non-competitive'],
      clinicalPearls: ['PKU: deficiency of phenylalanine hydroxylase → musty odor, intellectual disability', 'Wernicke encephalopathy: thiamine (B1) deficiency → confusion, ataxia, ophthalmoplegia', 'Rate-limiting enzyme of cholesterol synthesis: HMG-CoA reductase (target of statins)'],
    }
  },
  { id: 12, title: 'Pediatric Emergency Protocols', author: 'AAP', category: 'Pediatrics', type: 'Clinical Guidelines', year: 2023, rating: 4.6, bookmarks: 210, pages: 148, readingTime: '~6 hrs', description: 'Evidence-based emergency management in pediatrics.',
    content: {
      overview: "AAP guidelines for management of pediatric emergencies including PALS algorithms, neonatal resuscitation, status epilepticus, anaphylaxis, and DKA protocols.",
      tableOfContents: ['1. Pediatric Assessment Triangle', '2. PALS Algorithms', '3. Neonatal Resuscitation (NRP)', '4. Pediatric Sepsis', '5. Status Epilepticus', '6. Anaphylaxis', '7. DKA Management', '8. Poisoning & Ingestions'],
      keyConcepts: ['Pediatric Assessment Triangle: Appearance, Work of Breathing, Circulation', 'Weight-based drug dosing', 'Broselow tape for emergency sizing', 'Defibrillation: 2 J/kg → 4 J/kg', 'Fluid bolus: 20 mL/kg NS, reassess'],
      clinicalPearls: ['Pediatric cardiac arrest is usually respiratory, not cardiac, in origin', 'Neonatal resuscitation: dry, stimulate, suction, PPV before intubation', 'DKA in children: 10 mL/kg NS bolus, then insulin 0.1 U/kg/hr – watch for cerebral edema'],
    }
  },
  { id: 13, title: 'Chest X-ray Interpretation Guide', author: 'MeduVerse', category: 'Radiology', type: 'Video', year: 2024, rating: 4.8, bookmarks: 390, pages: null, readingTime: '~1.5 hrs', description: 'Systematic approach to reading chest radiographs.',
    content: {
      overview: "Video guide teaching a systematic approach to chest X-ray interpretation using the ABCDE method, with 50+ real clinical images covering normal variants and common pathologies.",
      tableOfContents: ['Module 1: ABCDE Systematic Approach', 'Module 2: Normal CXR Anatomy', 'Module 3: Consolidation & Pneumonia', 'Module 4: Pleural Effusion & Pneumothorax', 'Module 5: Cardiomegaly & Heart Failure', 'Module 6: Lung Masses & Nodules', 'Module 7: Trauma CXR'],
      keyConcepts: ['ABCDE: Airway, Breathing, Cardiac, Diaphragm, Everything else', 'Silhouette sign for localization', 'Air bronchogram = alveolar consolidation', 'Cardiothoracic ratio >0.5 = cardiomegaly', 'Meniscus sign = pleural effusion'],
      clinicalPearls: ['Tension pneumothorax: tracheal deviation AWAY from affected side – needle decompression before CXR', 'Kerley B lines = interstitial pulmonary edema (heart failure)', 'Sail sign on lateral CXR = thymoma/thymic mass'],
    }
  },
  { id: 14, title: 'Antimicrobial Stewardship Guidelines', author: 'IDSA', category: 'Pharmacology', type: 'Clinical Guidelines', year: 2023, rating: 4.5, bookmarks: 180, pages: 96, readingTime: '~4 hrs', description: 'Best practices for antibiotic prescribing.',
    content: {
      overview: "IDSA guidelines on antimicrobial stewardship principles, optimal empiric therapy selection, de-escalation strategies, and combating antimicrobial resistance.",
      tableOfContents: ['1. Principles of Antimicrobial Stewardship', '2. Empiric vs Targeted Therapy', '3. Common Infection Protocols', '4. De-escalation Strategies', '5. Duration of Therapy', '6. Special Populations', '7. Antimicrobial Resistance Patterns'],
      keyConcepts: ['Empiric → targeted therapy based on culture & sensitivity', 'Narrow-spectrum preferred over broad-spectrum when possible', 'Biomarker-guided therapy (procalcitonin)', 'Antibiotic time-outs at 48-72 hours', 'IV to oral switch criteria'],
      clinicalPearls: ['Community-acquired pneumonia: amoxicillin (mild) or amoxicillin-clavulanate + macrolide (moderate)', 'MRSA coverage: vancomycin or linezolid', 'C. diff risk increases with fluoroquinolones, clindamycin, and cephalosporins'],
    }
  },
  { id: 15, title: 'Clinical Anatomy of the Abdomen', author: 'MeduVerse', category: 'Anatomy', type: 'Notes', year: 2024, rating: 4.6, bookmarks: 340, pages: 48, readingTime: '~3 hrs', description: 'Concise notes on abdominal anatomy with clinical correlations.',
    content: {
      overview: "High-yield review of abdominal anatomy covering the 9-region and 4-quadrant systems, peritoneal cavity, GI tract, hepatobiliary system, and retroperitoneal structures with surgical relevance.",
      tableOfContents: ['1. Abdominal Wall & Regions', '2. Peritoneal Cavity & Mesenteries', '3. Esophagus & Stomach', '4. Small & Large Intestine', '5. Liver, Gallbladder & Biliary System', '6. Pancreas & Spleen', '7. Kidneys & Ureters', '8. Abdominal Vasculature'],
      keyConcepts: ['9 abdominal regions and their contents', 'Peritoneal vs retroperitoneal organs (SAD PUCKER)', 'Portal-systemic anastomoses', 'Blood supply: celiac trunk, SMA, IMA', 'Referred pain patterns'],
      clinicalPearls: ['SAD PUCKER retroperitoneal organs: Suprarenal, Aorta/IVC, Duodenum (2-4), Pancreas, Ureters, Colon (asc/desc), Kidneys, Esophagus, Rectum', 'Kehr sign: left shoulder pain from splenic rupture (referred via phrenic nerve)', 'Rovsing sign: RLQ pain upon LLQ palpation = appendicitis'],
    }
  },
];

export const categories = ['All', 'Anatomy', 'Physiology', 'Pharmacology', 'Pathology', 'Surgery', 'Medicine', 'Pediatrics', 'Radiology'];
export const resourceTypes = ['All', 'Book', 'Research Paper', 'Clinical Guidelines', 'Notes', 'Video'];
