from typing import Literal

from pydantic import BaseModel, Field


class EligibilityProfile(BaseModel):
    age: int = Field(ge=0, le=120)
    gender: Literal["female", "male", "other"]
    state: str = Field(max_length=60)
    annual_income: float = Field(ge=0)
    category: Literal["general", "obc", "sc", "st", "ews"]
    occupation: str = Field(max_length=40)
    marital_status: Literal["single", "married", "widowed", "divorced", "separated"]
    is_pregnant_or_lactating: bool
    has_disability: bool
    is_student: bool
    is_rural: bool


class Scheme(BaseModel):
    id: str
    name: str
    ministry: str
    category: Literal["financial", "education", "health", "housing", "livelihood", "safety"]
    summary: str
    benefits: list[str]
    documents_required: list[str]
    official_url: str
    match_score: int
    match_reasons: list[str]


class EligibilityResponse(BaseModel):
    schemes: list[Scheme]
    total: int
