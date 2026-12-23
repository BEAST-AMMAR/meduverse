from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict, Any, Literal

class UserProfileUpdate(BaseModel):
    fullName: str = Field(..., max_length=100)
    university: str = Field(..., max_length=150)
    yearOfStudy: str = Field(..., max_length=50)

class SyncUserRequest(BaseModel):
    email: EmailStr
    fullName: str = Field(..., max_length=100)
    university: str = Field(..., max_length=150)
    yearOfStudy: str = Field(..., max_length=50)
    role: Literal["Medical Student", "Faculty"]

class StartCaseRequest(BaseModel):
    caseId: str = Field(..., max_length=100)

class ChatMessageRequest(BaseModel):
    message: str = Field(..., max_length=1000)

class OrderTestRequest(BaseModel):
    test_name: str = Field(..., max_length=200)

class DiagnoseRequest(BaseModel):
    diagnosis: str = Field(..., max_length=200)

class QuizSubmitRequest(BaseModel):
    score: int = Field(..., ge=0)
    total: int = Field(..., gt=0)

class BookmarkRequest(BaseModel):
    pass  # No body needed for toggle

class GenerateQuizRequest(BaseModel):
    system_name: str = Field(..., max_length=50)
    difficulty: Literal["easy", "medium", "hard", "expert"] = "medium"
