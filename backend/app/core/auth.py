from fastapi import Depends, HTTPException, Request
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import COOKIE_NAME, read_session
from app.features.auth.models import User


def get_current_user(request: Request, db: Session = Depends(get_db)) -> User:
    user_id = read_session(request.cookies.get(COOKIE_NAME, ""))
    user = db.get(User, user_id) if user_id else None
    if not user:
        raise HTTPException(401, "Please sign in.")
    return user
