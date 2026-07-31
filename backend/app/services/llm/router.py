import time
from typing import List
from .base import LLMProvider, LLMResponse

class LLMRouter:
    def __init__(self, chain: List[LLMProvider], use_case: str, max_failures: int = 3, cooldown_s: int = 60):
        self.chain = chain
        self.use_case = use_case
        self.max_failures = max_failures
        self.cooldown_s = cooldown_s
        
        # Track failures for circuit breaker pattern: provider_name -> {"count": int, "last_failure": float}
        self.failures = {}

    def _is_provider_available(self, provider_name: str) -> bool:
        if provider_name not in self.failures:
            return True
            
        record = self.failures[provider_name]
        if record["count"] >= self.max_failures:
            if time.time() - record["last_failure"] < self.cooldown_s:
                return False
            else:
                # Reset after cooldown
                self.failures[provider_name] = {"count": 0, "last_failure": 0}
                return True
        return True
        
    def _record_failure(self, provider_name: str):
        if provider_name not in self.failures:
            self.failures[provider_name] = {"count": 0, "last_failure": 0}
        
        self.failures[provider_name]["count"] += 1
        self.failures[provider_name]["last_failure"] = time.time()

    def _record_success(self, provider_name: str):
        if provider_name in self.failures:
            self.failures[provider_name] = {"count": 0, "last_failure": 0}

    def _log_llm_call(self, response: LLMResponse):
        # In a real production system, this would write to a structured log or Firestore usage collection
        print(f"[LLM LOG] UseCase: {self.use_case} | Provider: {response.provider} | Model: {response.model} | Success: {response.success} | Latency: {response.latency_ms}ms")
        
    def _log_llm_failure(self, provider: LLMProvider, error: str):
        print(f"[LLM ERROR] UseCase: {self.use_case} | Provider: {provider.provider_name} | Error: {error}")

    async def generate(self, **kwargs) -> LLMResponse:
        for provider in self.chain:
            if not self._is_provider_available(provider.provider_name):
                print(f"[LLM CIRCUIT BREAKER] Skipping {provider.provider_name} due to recent failures")
                continue
                
            try:
                response = await provider.generate(**kwargs)
                if response.success:
                    self._record_success(provider.provider_name)
                    self._log_llm_call(response)
                    return response
                else:
                    self._record_failure(provider.provider_name)
                    self._log_llm_failure(provider, response.error)
            except Exception as e:
                self._record_failure(provider.provider_name)
                self._log_llm_failure(provider, str(e))
                continue  # try next provider in chain
                
        # All providers failed
        print(f"[LLM ALL FAILED] UseCase: {self.use_case} exhausted all providers.")
        return LLMResponse(
            text="", 
            provider="none", 
            model="none", 
            latency_ms=0, 
            success=False, 
            error="all_providers_failed"
        )
