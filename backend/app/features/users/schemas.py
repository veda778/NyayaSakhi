from pydantic import BaseModel, Field

from app.features.auth.schemas import Language


class UpdateProfileRequest(BaseModel):
    full_name: str | None = Field(None, min_length=1, max_length=100)
    phone: str | None = Field(None, max_length=20)
    state: str | None = Field(None, max_length=60)
    preferred_language: Language | None = None


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str = Field(min_length=8, max_length=72)
