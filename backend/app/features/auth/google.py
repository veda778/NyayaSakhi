import secrets
from datetime import datetime, timedelta, timezone
from urllib.parse import urlencode, urlsplit

import httpx
import jwt
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import RedirectResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import (COOKIE_SECURE, FRONTEND_URL, GOOGLE_CLIENT_ID,
                             GOOGLE_CLIENT_SECRET, SECRET_KEY)
from app.core.database import get_db
from app.core.security import set_session_cookie
from app.features.auth.models import User

router = APIRouter(prefix="/google")

STATE_COOKIE = "google_state"
CALLBACK_URL = f"{FRONTEND_URL}/api/v1/auth/google/callback"


@router.get("/login")
def google_login(redirect_uri: str):
    if not GOOGLE_CLIENT_ID or not GOOGLE_CLIENT_SECRET:
        raise HTTPException(503, "Google sign-in is not configured.")
    # only ever send people back to our own website
    if urlsplit(redirect_uri)[:2] != urlsplit(FRONTEND_URL)[:2]:
        raise HTTPException(400, "Invalid redirect address.")

    state = secrets.token_urlsafe(24)
    expires = datetime.now(timezone.utc) + timedelta(minutes=10)
    saved = jwt.encode({"state": state, "next": redirect_uri, "exp": expires},
                       SECRET_KEY, algorithm="HS256")
    params = urlencode({
        "client_id": GOOGLE_CLIENT_ID,
        "redirect_uri": CALLBACK_URL,
        "response_type": "code",
        "scope": "openid email profile",
        "state": state,
        "prompt": "select_account",
    })
    response = RedirectResponse(f"https://accounts.google.com/o/oauth2/v2/auth?{params}", 302)
    response.set_cookie(STATE_COOKIE, saved, max_age=600, httponly=True,
                        secure=COOKIE_SECURE, samesite="lax", path="/")
    return response


def fetch_profile(code: str) -> dict:
    with httpx.Client(timeout=15) as client:
        token = client.post("https://oauth2.googleapis.com/token", data={
            "code": code,
            "client_id": GOOGLE_CLIENT_ID,
            "client_secret": GOOGLE_CLIENT_SECRET,
            "redirect_uri": CALLBACK_URL,
            "grant_type": "authorization_code",
        })
        token.raise_for_status()
        info = client.get("https://openidconnect.googleapis.com/v1/userinfo",
                          headers={"Authorization": f"Bearer {token.json()['access_token']}"})
        info.raise_for_status()
        return info.json()


def find_or_create_user(db: Session, profile: dict) -> User:
    user = db.scalar(select(User).where(User.google_sub == profile["sub"]))
    if user:
        return user
    email = profile["email"].lower()
    user = db.scalar(select(User).where(User.email == email))
    if user:
        # emails aren't verified at sign-up, so drop the old password when linking
        user.password_hash = None
    else:
        user = User(email=email, full_name=(profile.get("name") or email.split("@")[0])[:100])
        db.add(user)
    user.google_sub = profile["sub"]
    user.auth_provider = "google"
    picture = profile.get("picture")
    user.avatar_url = picture if picture and len(picture) <= 500 else None
    db.commit()
    db.refresh(user)
    return user


@router.get("/callback")
def google_callback(request: Request, state: str = "", code: str = "",
                    db: Session = Depends(get_db)):
    try:
        saved = jwt.decode(request.cookies.get(STATE_COOKIE, ""), SECRET_KEY, algorithms=["HS256"])
    except jwt.InvalidTokenError:
        saved = None
    if not saved or not secrets.compare_digest(saved["state"], state):
        return RedirectResponse(f"{FRONTEND_URL}/auth/callback?error=Sign-in+expired.+Try+again.", 302)

    target = saved["next"]
    failed = RedirectResponse(f"{target}&error=Google+sign-in+failed.", 302)
    if not code:
        return failed
    try:
        profile = fetch_profile(code)
    except (httpx.HTTPError, KeyError, ValueError) as error:
        print("Google sign-in error:", error)
        return failed
    if not profile.get("email_verified"):
        return failed

    user = find_or_create_user(db, profile)
    response = RedirectResponse(target, 302)
    set_session_cookie(response, user.id)
    response.delete_cookie(STATE_COOKIE, path="/")
    return response
