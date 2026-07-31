import pytest
from app.services.llm.base import LLMResponse
from app.services.llm.router import LLMRouter

class MockProvider:
    def __init__(self, name, should_succeed=True, text="mock response"):
        self.name = name
        self.should_succeed = should_succeed
        self.text = text

    @property
    def provider_name(self):
        return self.name

    async def generate(self, **kwargs):
        if self.should_succeed:
            return LLMResponse(
                text=self.text,
                provider=self.name,
                model="mock-model",
                latency_ms=10,
                success=True
            )
        else:
            return LLMResponse(
                text="",
                provider=self.name,
                model="mock-model",
                latency_ms=10,
                success=False,
                error="mock error"
            )

@pytest.mark.asyncio
async def test_llm_router_success():
    provider1 = MockProvider("prov1")
    router = LLMRouter([provider1], use_case="test")
    
    res = await router.generate(prompt="hello")
    assert res.success == True
    assert res.provider == "prov1"
    assert res.text == "mock response"

@pytest.mark.asyncio
async def test_llm_router_fallback():
    provider1 = MockProvider("prov1", should_succeed=False)
    provider2 = MockProvider("prov2", should_succeed=True, text="fallback response")
    router = LLMRouter([provider1, provider2], use_case="test")
    
    res = await router.generate(prompt="hello")
    assert res.success == True
    assert res.provider == "prov2"
    assert res.text == "fallback response"

@pytest.mark.asyncio
async def test_llm_router_all_fail():
    provider1 = MockProvider("prov1", should_succeed=False)
    router = LLMRouter([provider1], use_case="test")
    
    res = await router.generate(prompt="hello")
    assert res.success == False
    assert res.error == "all_providers_failed"

@pytest.mark.asyncio
async def test_llm_router_circuit_breaker():
    provider1 = MockProvider("prov1", should_succeed=False)
    # Configure router to break after 1 failure
    router = LLMRouter([provider1], use_case="test", max_failures=1, cooldown_s=60)
    
    res1 = await router.generate(prompt="hello")
    assert res1.success == False
    
    # Should trip circuit breaker now
    res2 = await router.generate(prompt="hello")
    assert res2.success == False
    assert res2.error == "all_providers_failed"
    
    # Manually check failures dict to confirm it tracked the failure
    assert router.failures["prov1"]["count"] == 1
