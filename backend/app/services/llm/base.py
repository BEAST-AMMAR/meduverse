from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import Optional

@dataclass
class LLMResponse:
    text: str
    provider: str
    model: str
    latency_ms: int
    success: bool
    error: Optional[str] = None

class LLMProvider(ABC):
    @property
    @abstractmethod
    def provider_name(self) -> str:
        pass

    @abstractmethod
    async def generate(
        self, 
        prompt: str, 
        system_prompt: str = "",
        temperature: float = 0.7, 
        response_format: str = "text",
        max_tokens: int = 2048, 
        timeout_s: int = 15
    ) -> LLMResponse:
        pass
