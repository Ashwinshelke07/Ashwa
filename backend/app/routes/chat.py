"""Chat routes — send messages, get history."""

from typing import Optional, List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.user import User
from app.schemas.chat import ChatRequest, ChatResponse, ChatMessageResponse
from app.services.auth import get_current_user
from app.services.ai_chat import get_ai_response, save_message, get_chat_history

router = APIRouter(prefix="/api/chat", tags=["Chat"])


@router.post("/", response_model=ChatResponse)
def send_message(
    data: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Send a message to Ashwa AI and get a response."""
    # Save user message
    save_message(db, current_user.id, "user", data.message, data.mode)

    # Get conversation history for context
    history = get_chat_history(db, current_user.id, data.mode)

    # Get AI response
    reply = get_ai_response(data.message, data.mode, history)

    # Save assistant response
    save_message(db, current_user.id, "assistant", reply, data.mode)

    # Return with recent history
    recent = get_chat_history(db, current_user.id, data.mode, limit=20)

    return ChatResponse(
        reply=reply,
        mode=data.mode,
        history=[ChatMessageResponse.model_validate(m) for m in recent],
    )


@router.get("/history", response_model=List[ChatMessageResponse])
def chat_history(
    mode: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get chat history, optionally filtered by mode."""
    messages = get_chat_history(db, current_user.id, mode)
    return [ChatMessageResponse.model_validate(m) for m in messages]
