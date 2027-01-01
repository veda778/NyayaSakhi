import os

from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL") or "sqlite:///./local.db"
SECRET_KEY = os.getenv("SECRET_KEY", "")
COOKIE_SECURE = os.getenv("COOKIE_SECURE", "false").lower() == "true"

if len(SECRET_KEY) < 32:
    raise RuntimeError("Set SECRET_KEY (32+ characters) in backend/.env")
