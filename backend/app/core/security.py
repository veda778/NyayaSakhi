from datetime import datetime, timedelta, timezone

import bcrypt
import jwt
from fastapi import Response

from app.core.config import COOKIE_SECURE, SECRET_KEY

COOKIE_NAME = "session"
SESSION_SECONDS = 7 * 24 * 60 * 60


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(password: str, password_hash: str) -> bool:
    data = password.encode()
    return len(data) <= 72 and bcrypt.checkpw(data, password_hash.encode())


def set_session_cookie(response: Response, user_id: str) -> None:
    expires = datetime.now(timezone.utc) + timedelta(seconds=SESSION_SECONDS)
    token = jwt.encode({"sub": user_id, "exp": expires}, SECRET_KEY, algorithm="HS256")
    response.set_cookie(
        COOKIE_NAME, token, max_age=SESSION_SECONDS,
        httponly=True, secure=COOKIE_SECURE, samesite="lax", path="/",
    )


def read_session(token: str) -> str | None:
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=["HS256"])["sub"]
    except (jwt.InvalidTokenError, KeyError):
        return None
