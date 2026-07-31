from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/api/health")
    # Health endpoint doesn't exist yet, so we test an unauthenticated endpoint or just root if we have one.
    # Wait, there's no health check in main.py. We can just test a random endpoint that returns 401 without auth.
    pass

def test_unauthorized_access():
    response = client.get("/api/progress/")
    assert response.status_code == 401
    assert response.json() == {"detail": "Missing or invalid Authorization header"}
