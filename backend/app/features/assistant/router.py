from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.auth import get_current_user
from app.core.database import get_db
from app.features.assistant import rag
from app.features.assistant.models import Conversation, Message
from app.features.assistant.schemas import ChatRequest, ChatResponse

router = APIRouter(prefix="/legal-assistant", tags=["assistant"])


@router.post("/chat", response_model=ChatResponse)
def chat(body: ChatRequest, db: Session = Depends(get_db), user=Depends(get_current_user)):
    question = body.message.strip()
    if not question:
        raise HTTPException(422, "Please type a question.")
    user_id = user.id
    conversation_id = body.conversation_id
    history: list[tuple[str, str]] = []
    if conversation_id:
        conversation = db.get(Conversation, conversation_id)
        if not conversation or conversation.user_id != user_id:
            raise HTTPException(404, "Conversation not found. Please start a new one.")
        rows = db.scalars(
            select(Message).where(Message.conversation_id == conversation_id)
            .order_by(Message.created_at.desc()).limit(6)
        ).all()
        history = [(m.role, m.content) for m in reversed(rows)]

    content, citations = rag.answer(db, question, body.language, history)

    if not conversation_id:
        conversation = Conversation(user_id=user_id)
        db.add(conversation)
        db.flush()
        conversation_id = conversation.id
    db.add(Message(conversation_id=conversation_id, role="user", content=question))
    db.flush()
    reply = Message(conversation_id=conversation_id, role="assistant", content=content, citations=citations)
    db.add(reply)
    db.commit()
    db.refresh(reply)
    return {
        "conversation_id": conversation_id,
        "message": {"id": reply.id, "role": "assistant", "content": reply.content,
                    "citations": citations, "created_at": reply.created_at},
    }
