"""Chat schemas."""

from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional


class ChatRequest(BaseModel):
    message: str
    mode: str = "hero"  # "hero" or "strategist"


class ChatMessageResponse(BaseModel):
    id: int
    role: str
    content: str
    mode: str
    created_at: datetime

    model_config = {"from_attributes": True}


class ChatResponse(BaseModel):
    reply: str
    mode: str
    history: List[ChatMessageResponse] = []
