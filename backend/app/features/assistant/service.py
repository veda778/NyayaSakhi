"""Functions other features may call."""
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.features.assistant.models import Conversation


def count_conversations(db: Session, user_id: str) -> int:
    query = select(func.count()).select_from(Conversation).where(Conversation.user_id == user_id)
    return db.scalar(query) or 0
