from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

Language = Literal["en", "hi", "kn", "te", "ta", "mr", "bn", "ml"]


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8)
    preferred_language: Language = "en"

    @field_validator("password")
    @classmethod
    def not_too_long(cls, value: str) -> str:
        if len(value.encode()) > 72:
            raise ValueError("Password is too long.")
        return value


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    full_name: str
    email: str | None
    phone: str | None
    state: str | None
    preferred_language: Language
    avatar_url: str | None
    auth_provider: str
    created_at: datetime


class AuthResponse(BaseModel):
    user: UserOut
