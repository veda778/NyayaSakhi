from fastapi import FastAPI

from app.core.database import Base, engine
from app.features.assistant.router import router as assistant
from app.features.auth.router import router as auth
from app.features.dashboard.router import router as dashboard
from app.features.documents.router import router as documents
from app.features.emergency.router import router as emergency
from app.features.schemes.router import router as schemes
from app.features.users.router import router as users

# Creates any missing tables for the models imported above
Base.metadata.create_all(engine)

app = FastAPI(title="NyayaSakhi API")

for router in (auth, users, emergency, documents, dashboard, assistant, schemes):
    app.include_router(router, prefix="/api/v1")


@app.get("/health")
def health():
    return {"status": "ok"}
