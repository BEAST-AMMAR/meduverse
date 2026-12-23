import os
import time
import httpx
from .base import LLMProvider, LLMResponse

class OpenRouterProvider(LLMProvider):
    def __init__(self, api_key: str, model_name: str = "openai/gpt-4o-mini"):
        self.api_key = api_key
        self.model_name = model_name
        self.base_url = "https://openrouter.ai/api/v1/chat/completions"

    @property
    def provider_name(self) -> str:
        return "openrouter"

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
                raise ValueError("OpenRouter API key not configured")

            messages = []
            if system_prompt:
                messages.append({"role": "system", "content": system_prompt})
            messages.append({"role": "user", "content": prompt})

            payload = {
                "model": self.model_name,
                "messages": messages,
                "temperature": temperature,
                "max_tokens": max_tokens
            }

            headers = {
                "Authorization": f"Bearer {self.api_key}",
                "HTTP-Referer": os.getenv("APP_PUBLIC_URL", "http://localhost:8000"),
                "X-Title": "Meduverse",
                "Content-Type": "application/json"
            }

            async with httpx.AsyncClient(timeout=timeout_s) as client:
                response = await client.post(self.base_url, headers=headers, json=payload)
                response.raise_for_status()
                data = response.json()
                
                text = data["choices"][0]["message"]["content"].strip()
                
                # Handle JSON response formatting if required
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
