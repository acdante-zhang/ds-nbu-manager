"""Pydantic Schemas - Authentication"""
from pydantic import BaseModel
from typing import Optional, List


class LoginRequest(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int


class RefreshRequest(BaseModel):
    refresh_token: str


class UserInfo(BaseModel):
    id: int
    username: str
    real_name: str
    email: Optional[str] = None
    role: str
    permissions: List[str]

    class Config:
        from_attributes = True
