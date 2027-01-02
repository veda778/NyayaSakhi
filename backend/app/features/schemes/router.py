from fastapi import APIRouter, HTTPException

from app.features.schemes import service
from app.features.schemes.schemas import EligibilityProfile, EligibilityResponse, Scheme

router = APIRouter(prefix="/schemes", tags=["schemes"])


@router.post("/eligibility", response_model=EligibilityResponse)
def eligibility(profile: EligibilityProfile):
    schemes = service.match(profile)
    return {"schemes": schemes, "total": len(schemes)}


@router.get("/{scheme_id}", response_model=Scheme)
def detail(scheme_id: str):
    for scheme in service.SCHEMES:
        if scheme["id"] == scheme_id:
            return {**scheme, "match_score": 0, "match_reasons": []}
    raise HTTPException(404, "Scheme not found.")
