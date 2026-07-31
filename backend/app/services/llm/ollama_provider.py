import time
import httpx
from .base import LLMProvider, LLMResponse

class OllamaProvider(LLMProvider):
    def __init__(self, model_name: str = "llama3", base_url: str = "http://localhost:11434"):
        self.model_name = model_name
        self.base_url = base_url

    @property
    def provider_name(self) -> str:
        return "ollama"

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
            payload = {
                "model": self.model_name,
                "prompt": prompt,
                "system": system_prompt,
                "stream": False,
                "options": {
                    "temperature": temperature,
                    "num_predict": max_tokens
                }
            }
            
            if response_format == "json":
                payload["format"] = "json"

            async with httpx.AsyncClient(timeout=timeout_s) as client:
                response = await client.post(f"{self.base_url}/api/generate", json=payload)
                response.raise_for_status()
                data = response.json()
                
                text = data.get("response", "").strip()
                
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
