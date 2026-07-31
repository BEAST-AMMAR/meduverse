from fastapi import FastAPI, Depends, HTTPException, status, Request
from fastapi.middleware.cors import CORSMiddleware
from .firebase import verify_token
import traceback
import logging
from datetime import datetime
import json

# Setup basic structured logging
logging.basicConfig(level=logging.INFO, format='{"time": "%(asctime)s", "level": "%(levelname)s", "message": "%(message)s"}')
logger = logging.getLogger("meduverse")

app = FastAPI(title="Meduverse API")

import os

# Configure CORS for the frontend
allowed_origins_env = os.environ.get("ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:5174,http://localhost:3000,http://localhost:80,http://localhost")
allowed_origins = [origin.strip() for origin in allowed_origins_env.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Authentication Dependency
def get_current_user(request: Request):
    auth_header = request.headers.get('Authorization')
    if not auth_header or not auth_header.startswith('Bearer '):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid Authorization header",
            headers={"WWW-Authenticate": "Bearer"},
        )
    token = auth_header.split(" ")[1]
    try:
        decoded_token = verify_token(token)
        return decoded_token
    except Exception as e:
        import logging
        logging.warning(f"Token verification failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token",
            headers={"WWW-Authenticate": "Bearer"},
        )

def require_role(*roles: str):
    def role_checker(current_user: dict = Depends(get_current_user)):
        user_role = current_user.get("role", "Student")
        if user_role not in roles:
            raise HTTPException(status_code=403, detail=f"Insufficient permissions. Required one of: {', '.join(roles)}")
        return current_user
    return role_checker

# Import routers
from .routers import auth, progress, simulator, library, anatomy, drugs, tutor, assessments, achievements, notifications, admin, educator

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(progress.router, prefix="/api/progress", tags=["progress"])
app.include_router(simulator.router, prefix="/api/simulator", tags=["simulator"])
app.include_router(library.router, prefix="/api/library", tags=["library"])
app.include_router(anatomy.router, prefix="/api/anatomy", tags=["anatomy"])
app.include_router(drugs.router, prefix="/api/drugs", tags=["drugs"])
app.include_router(tutor.router, prefix="/api/tutor", tags=["tutor"])
app.include_router(assessments.router, prefix="/api/assessments", tags=["assessments"])
app.include_router(achievements.router, prefix="/api/achievements", tags=["achievements"])
app.include_router(notifications.router, prefix="/api/notifications", tags=["notifications"])
app.include_router(admin.router, prefix="/api/admin", tags=["admin"])
app.include_router(educator.router, prefix="/api/educator", tags=["educator"])

@app.get("/")
def read_root():
    return {"message": "Welcome to Meduverse API"}

@app.get("/health", tags=["system"])
def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}

from fastapi.responses import JSONResponse

import uuid

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    error_id = str(uuid.uuid4())
    logger.error(f"Global Exception [{error_id}]: {str(exc)} | Path: {request.url.path}")
    traceback.print_exc()
    return JSONResponse(status_code=500, content={"detail": "Internal server error", "error_id": error_id})
