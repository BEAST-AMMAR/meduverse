from fastapi import APIRouter, Depends
from ..schemas import ChatMessageRequest, GenerateQuizRequest
from ..main import get_current_user
from ..services.llm.config import get_tutor_llm_router, get_quiz_llm_router
from ..services.llm.router import LLMRouter
import random
import json
import time

router = APIRouter()

@router.post("/ask")
async def ask_tutor(
    request: ChatMessageRequest, 
    current_user: dict = Depends(get_current_user),
    llm_router: LLMRouter = Depends(get_tutor_llm_router)
):
    msg = request.message.strip()
    
    prompt = f"""You are Meduverse's AI Medical Tutor.
A medical student asks: "{msg}"
Provide a clear, accurate, and educational response appropriate for a medical student.
Keep it concise but informative (max 3 short paragraphs).
Format the response nicely using markdown if helpful."""

    response = await llm_router.generate(prompt=prompt, temperature=0.7)
    
    if response.success:
        return {"response": response.text.strip(), "type": "explanation", "source": response.provider}
            
    # Simple keyword-based fallback if LLM is unavailable
    msg_lower = msg.lower()
    if "heart" in msg_lower or "cardio" in msg_lower:
        response_text = "The heart is a muscular organ that pumps blood. It consists of 4 chambers..."
    elif "lung" in msg_lower or "asthma" in msg_lower:
        response_text = "Asthma is a chronic respiratory condition characterized by airway inflammation..."
    elif "brain" in msg_lower or "neuro" in msg_lower:
        response_text = "The brain is the control center of the nervous system. The Circle of Willis..."
    elif "liver" in msg_lower or "hepatitis" in msg_lower:
        response_text = "The liver performs detoxification, protein synthesis, and digestion..."
    else:
        response_text = "I am currently in offline fallback mode. I can help you study medical concepts if you ask me about the heart, lungs, brain, or liver!"
        
    return {"response": response_text, "type": "explanation", "is_fallback": True, "source": "offline_fallback"}


@router.post("/generate_quiz")
async def generate_quiz(
    request: GenerateQuizRequest, 
    current_user: dict = Depends(get_current_user),
    llm_router: LLMRouter = Depends(get_quiz_llm_router)
):
    """
    Generate multiple-choice questions for the specified system using LLM provider chain.
    """
    system_name = request.system_name
    difficulty = getattr(request, 'difficulty', 'medium')
    
    # Map difficulty to question count and style
    difficulty_config = {
        'easy': {
            'count': 5,
            'level_desc': 'basic first-year medical student level',
            'focus': 'fundamental anatomy, basic physiology, and simple clinical correlations',
            'style': 'straightforward recall-based questions',
        },
        'medium': {
            'count': 7,
            'level_desc': 'second/third-year MBBS level',
            'focus': 'applied anatomy, pathophysiology, clinical presentations, and differential diagnosis',
            'style': 'application-based questions requiring understanding of mechanisms',
        },
        'hard': {
            'count': 8,
            'level_desc': 'final-year MBBS / USMLE Step 1 level',
            'focus': 'complex clinical scenarios, surgical anatomy, pharmacology interactions, and integrated multi-system pathology',
            'style': 'clinical vignette-style questions with patient presentations requiring multi-step reasoning',
        },
        'expert': {
            'count': 10,
            'level_desc': 'postgraduate / USMLE Step 2-3 / NEET PG level',
            'focus': 'advanced clinical management, rare conditions, surgical decision-making, evidence-based medicine, and cutting-edge research',
            'style': 'complex multi-step clinical scenarios with subtle differentiating features and management dilemmas',
        },
    }
    
    config = difficulty_config.get(difficulty, difficulty_config['medium'])
    
    # Robust fallback bank organized by difficulty
    fallback_banks = {
        'easy': [
            {"question": f"Which organ is the primary functional unit of the {system_name}?", "options": ["Heart", "Brain", "Liver", "Lung"], "answer": "Heart", "rationale": "The heart is a key organ, though the answer depends on the specific system.", "difficulty": "easy"},
            {"question": f"How many chambers does the human heart have?", "options": ["2", "3", "4", "5"], "answer": "4", "rationale": "The human heart has 4 chambers: 2 atria and 2 ventricles.", "difficulty": "easy"},
            {"question": f"Which of the following is part of the {system_name}?", "options": ["Cardiac tissue", "Neural tissue", "Epithelial tissue", "Connective tissue"], "answer": "Cardiac tissue", "rationale": "Different organ systems have specialized tissue types.", "difficulty": "easy"},
            {"question": f"What is the basic structural unit of muscle tissue?", "options": ["Sarcomere", "Nephron", "Alveolus", "Neuron"], "answer": "Sarcomere", "rationale": "The sarcomere is the basic contractile unit of skeletal and cardiac muscle.", "difficulty": "easy"},
            {"question": f"Which blood vessel carries blood away from the heart?", "options": ["Artery", "Vein", "Capillary", "Venule"], "answer": "Artery", "rationale": "Arteries carry blood away from the heart, while veins return blood to the heart.", "difficulty": "easy"},
        ],
        'medium': [
            {"question": f"Which of the following is a primary disorder associated with the {system_name}?", "options": ["Infection", "Ischemia", "Autoimmune degradation", "Neoplasia"], "answer": "Infection", "rationale": "Infection is a common physiological challenge across many organ systems.", "difficulty": "medium"},
            {"question": f"Tissue sampling from the {system_name} would typically reveal which functional adaptation?", "options": ["High metabolic rate", "Extensive fibrosis", "Keratinization", "Calcification"], "answer": "High metabolic rate", "rationale": "Most vital organ systems maintain a high metabolic demand to sustain homeostasis.", "difficulty": "medium"},
            {"question": f"What is the fundamental functional unit of the {system_name} responsible for its primary physiological role?", "options": ["Secretory epithelium", "Contractile fibers", "Filtering glomeruli", "Nerve pathways"], "answer": "Secretory epithelium", "rationale": "Many organ systems rely on specialized epithelial cells for their core functions.", "difficulty": "medium"},
            {"question": f"Which neurotransmitter primarily modulates the {system_name}?", "options": ["Acetylcholine", "Dopamine", "Serotonin", "GABA"], "answer": "Acetylcholine", "rationale": "Acetylcholine is a major neurotransmitter in the autonomic nervous system.", "difficulty": "medium"},
            {"question": f"What imaging modality is most useful for evaluating the {system_name}?", "options": ["MRI", "X-ray", "Ultrasound", "CT scan"], "answer": "MRI", "rationale": "MRI provides excellent soft tissue contrast for detailed anatomical evaluation.", "difficulty": "medium"},
        ],
        'hard': [
            {"question": f"A patient presents with dysfunction of the {system_name}. Which investigation is most specific?", "options": ["Biopsy with immunohistochemistry", "CT scan", "Blood culture", "ECG"], "answer": "Biopsy with immunohistochemistry", "rationale": "Tissue biopsy with IHC provides definitive diagnosis for many organ-specific pathologies.", "difficulty": "hard"},
            {"question": f"In embryological development, the {system_name} derives primarily from which germ layer?", "options": ["Mesoderm", "Ectoderm", "Endoderm", "Neural crest"], "answer": "Mesoderm", "rationale": "The mesoderm gives rise to muscle, bone, and connective tissue in most organ systems.", "difficulty": "hard"},
            {"question": f"Which genetic mutation most commonly affects the {system_name}?", "options": ["Point mutation in structural protein", "Trinucleotide repeat expansion", "Chromosomal deletion", "Translocation"], "answer": "Point mutation in structural protein", "rationale": "Point mutations in structural proteins can lead to significant organ dysfunction.", "difficulty": "hard"},
        ],
        'expert': [
            {"question": f"A 45-year-old presents with progressive {system_name} failure. Which molecular pathway is most likely dysregulated?", "options": ["mTOR signaling", "Wnt/β-catenin", "JAK-STAT", "Hedgehog pathway"], "answer": "mTOR signaling", "rationale": "mTOR pathway dysregulation is implicated in multiple organ system failures and cellular stress responses.", "difficulty": "expert"},
            {"question": f"In the context of precision medicine, which biomarker panel best predicts prognosis in {system_name} disorders?", "options": ["Genomic methylation profile", "Serum electrolytes", "Complete blood count", "Basic metabolic panel"], "answer": "Genomic methylation profile", "rationale": "Epigenomic profiling provides the most precise prognostic information in complex disease management.", "difficulty": "expert"},
        ],
    }
    
    prompt = f"""You are an expert medical educator creating a quiz for medical students.

Generate exactly {config['count']} multiple-choice questions about the '{system_name}' at {config['level_desc']}.

DIFFICULTY: {difficulty.upper()}
FOCUS: {config['focus']}
STYLE: {config['style']}

IMPORTANT RULES:
1. Each question MUST have exactly 4 options
2. Questions must be clinically relevant and anatomically precise
3. Include a concise, educational rationale for the correct answer
4. Each question must include a "difficulty" field set to "{difficulty}"
5. Questions should progressively build in complexity
6. For hard/expert: Use clinical vignette format with patient presentations
7. Ensure all options are plausible to prevent guessing
8. Cover diverse topics within the system (anatomy, physiology, pathology, pharmacology, clinical)

Ensure you generate a completely unique, randomized set of questions each time. Use this random seed for variety: {random.randint(1, 1000000)} - {time.time()}

Return ONLY valid JSON in this exact format (no markdown, no code fences):
{{
  "questions": [
    {{
      "question": "Question text here...",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": "The exact text of the correct option",
      "rationale": "Educational explanation of why this is correct.",
      "difficulty": "{difficulty}"
    }}
  ]
}}"""
        
    response = await llm_router.generate(
        prompt=prompt, 
        temperature=0.9,
        response_format="json"
    )
    
    if response.success:
        try:
            quiz_data = json.loads(response.text)
            
            if "questions" in quiz_data and isinstance(quiz_data["questions"], list) and len(quiz_data["questions"]) > 0:
                sampled_questions = quiz_data["questions"]
                
                # Ensure difficulty field is set
                for q in sampled_questions:
                    if "difficulty" not in q:
                        q["difficulty"] = difficulty
                    # Shuffle options
                    if "options" in q and isinstance(q["options"], list):
                        random.shuffle(q["options"])
                        
                return {
                    "questions": sampled_questions, 
                    "difficulty": difficulty, 
                    "system": system_name,
                    "source": response.provider
                }
        except Exception as e:
            print(f"Error parsing quiz JSON from {response.provider}: {e}")
            # Fall through to the fallback bank
    
    # Fallback: use offline bank for the requested difficulty
    bank = fallback_banks.get(difficulty, fallback_banks['medium'])
    count = min(config['count'], len(bank))
    sampled_questions = random.sample(bank, count)
    
    # Shuffle options
    for q in sampled_questions:
        if "options" in q and isinstance(q["options"], list):
            random.shuffle(q["options"])
            
    return {
        "questions": sampled_questions, 
        "difficulty": difficulty, 
        "system": system_name, 
        "is_fallback": True,
        "source": "offline_fallback"
    }
