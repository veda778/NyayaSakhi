from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    conversation_id: str | None = None
    message: str = Field(min_length=1, max_length=2000)
    language: Literal["en", "hi", "kn", "te", "ta", "mr", "bn", "ml"] = "en"


class Citation(BaseModel):
    title: str
    provision: str
    source_url: str | None = None


class ChatMessage(BaseModel):
    id: str
    role: Literal["user", "assistant"]
    content: str
    citations: list[Citation] | None = None
    created_at: datetime


class ChatResponse(BaseModel):
    conversation_id: str
    message: ChatMessage
