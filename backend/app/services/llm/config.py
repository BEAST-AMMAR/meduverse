import os
from typing import List
from dotenv import load_dotenv
from .base import LLMProvider
from .gemini_provider import GeminiProvider
from .openrouter_provider import OpenRouterProvider
from .ollama_provider import OllamaProvider
from .router import LLMRouter

load_dotenv()

def parse_chain_config(config_str: str) -> List[LLMProvider]:
    """
    Parses a string like 'gemini,openrouter:openai/gpt-4o-mini,ollama:llama3'
    into a list of instantiated LLMProviders.
    """
    if not config_str:
        return []
        
    providers = []
    parts = config_str.split(',')
    
    for part in parts:
        part = part.strip()
        if not part:
            continue
            
        if ":" in part:
            provider_name, model_name = part.split(':', 1)
        else:
            provider_name = part
            model_name = None
            
        provider_name = provider_name.lower()
        
        if provider_name == "gemini":
            api_key = os.getenv("GEMINI_API_KEY")
            if api_key:
                model = model_name or "gemini-2.0-flash"
                providers.append(GeminiProvider(api_key=api_key, model_name=model))
        elif provider_name == "openrouter":
            api_key = os.getenv("OPENROUTER_API_KEY")
            if api_key:
                model = model_name or "openai/gpt-4o-mini"
                providers.append(OpenRouterProvider(api_key=api_key, model_name=model))
        elif provider_name == "ollama":
            model = model_name or "llama3"
            base_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
            providers.append(OllamaProvider(model_name=model, base_url=base_url))
            
    return providers

# Default configurations if env vars are missing
DEFAULT_CHAIN = "gemini,openrouter:openai/gpt-4o-mini"
LOW_STAKES_CHAIN = "ollama:llama3,gemini"

# Instantiate routers
quiz_chain_str = os.getenv("LLM_CHAIN_QUIZ", DEFAULT_CHAIN)
tutor_chain_str = os.getenv("LLM_CHAIN_TUTOR", DEFAULT_CHAIN)
simulator_chain_str = os.getenv("LLM_CHAIN_PATIENT_SIM", DEFAULT_CHAIN)
grading_chain_str = os.getenv("LLM_CHAIN_GRADING", DEFAULT_CHAIN)
low_stakes_chain_str = os.getenv("LLM_CHAIN_LOW_STAKES", LOW_STAKES_CHAIN)

quiz_llm_router = LLMRouter(chain=parse_chain_config(quiz_chain_str), use_case="quiz")
tutor_llm_router = LLMRouter(chain=parse_chain_config(tutor_chain_str), use_case="tutor")
simulator_llm_router = LLMRouter(chain=parse_chain_config(simulator_chain_str), use_case="simulator")
grading_llm_router = LLMRouter(chain=parse_chain_config(grading_chain_str), use_case="grading")
low_stakes_llm_router = LLMRouter(chain=parse_chain_config(low_stakes_chain_str), use_case="low_stakes")

def get_quiz_llm_router() -> LLMRouter:
    return quiz_llm_router

def get_tutor_llm_router() -> LLMRouter:
    return tutor_llm_router

def get_simulator_llm_router() -> LLMRouter:
    return simulator_llm_router

def get_grading_llm_router() -> LLMRouter:
    return grading_llm_router

def get_low_stakes_llm_router() -> LLMRouter:
    return low_stakes_llm_router
