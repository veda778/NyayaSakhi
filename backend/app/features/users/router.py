from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy import delete
from sqlalchemy.orm import Session

from app.core.auth import get_current_user
from app.core.database import get_db
from app.core.security import COOKIE_NAME, hash_password, verify_password
from app.features.auth.models import User
from app.features.auth.schemas import UserOut
from app.features.emergency.models import TrustedContact
from app.features.users.schemas import ChangePasswordRequest, UpdateProfileRequest

router = APIRouter(prefix="/users", tags=["users"])


@router.patch("/me", response_model=UserOut)
def update_profile(body: UpdateProfileRequest, user: User = Depends(get_current_user),
                   db: Session = Depends(get_db)):
    for field, value in body.model_dump(exclude_unset=True).items():
        # name and language can't be cleared; phone and state can
        if value is None and field in ("full_name", "preferred_language"):
            continue
        setattr(user, field, value)
    db.commit()
    db.refresh(user)
    return user


@router.post("/me/change-password", status_code=204)
def change_password(body: ChangePasswordRequest, user: User = Depends(get_current_user),
                    db: Session = Depends(get_db)):
    if not user.password_hash or not verify_password(body.current_password, user.password_hash):
        raise HTTPException(400, "Current password is incorrect.")
    if len(body.new_password.encode()) > 72:
        raise HTTPException(400, "New password is too long.")
    user.password_hash = hash_password(body.new_password)
    db.commit()


@router.delete("/me", status_code=204)
def delete_account(response: Response, user: User = Depends(get_current_user),
                   db: Session = Depends(get_db)):
    db.execute(delete(TrustedContact).where(TrustedContact.user_id == user.id))
    db.delete(user)
    db.commit()
    response.delete_cookie(COOKIE_NAME, path="/")
