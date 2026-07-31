import time
import google.generativeai as genai
from .base import LLMProvider, LLMResponse

class GeminiProvider(LLMProvider):
    def __init__(self, api_key: str, model_name: str = "gemini-2.0-flash"):
        self.api_key = api_key
        self.model_name = model_name
        if self.api_key:
            genai.configure(api_key=self.api_key)

    @property
    def provider_name(self) -> str:
        return "gemini"

    async def generate(
        self, 
        prompt: str, 
        system_prompt: str = "",
        temperature: float = 0.7, 
        response_format: str = "text",
        max_tokens: int = 2048, 
        timeout_s: int = 15
    ) -> LLMResponse:
        start_time = time.time()
        try:
            if not self.api_key:
                raise ValueError("Gemini API key not configured")
                
            model = genai.GenerativeModel(self.model_name)
            
            full_prompt = prompt
            if system_prompt:
                full_prompt = f"{system_prompt}\n\n{prompt}"
                
            generation_config = {
                "temperature": temperature,
                "max_output_tokens": max_tokens
            }
            
            # Gemini Python SDK doesn't natively support async well for basic generate_content
            # so we run it sync for now, though we should ideally use generate_content_async if available
            response = await model.generate_content_async(
                full_prompt, 
                generation_config=generation_config
            )
            
            text = response.text.strip()
            
            # Handle JSON response formatting if required (simple stripping)
            if response_format == "json":
                if text.startswith("```json"):
                    text = text[7:]
                if text.startswith("```"):
                    text = text[3:]
                if text.endswith("```"):
                    text = text[:-3]
                text = text.strip()
                
            latency_ms = int((time.time() - start_time) * 1000)
            return LLMResponse(
                text=text,
                provider=self.provider_name,
                model=self.model_name,
                latency_ms=latency_ms,
                success=True
            )
        except Exception as e:
            latency_ms = int((time.time() - start_time) * 1000)
            return LLMResponse(
                text="",
                provider=self.provider_name,
                model=self.model_name,
                latency_ms=latency_ms,
                success=False,
                error=str(e)
            )
