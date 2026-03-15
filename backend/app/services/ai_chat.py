"""
Dual-mode AI chat service.
- Hero Mode: Motivational, empowering, Tony Stark energy.
- Strategist Mode: Tactical, analytical, precision-focused.

Uses OpenAI if OPENAI_API_KEY is set, otherwise returns smart mock responses.
"""

import random
from typing import List
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.chat_message import ChatMessage

# ─── System Prompts ───────────────────────────────────────────
HERO_SYSTEM_PROMPT = """You are ASHWA — a powerful AI assistant with the energy and charisma of a hero.
You motivate, uplift, and push the user to be their absolute best.
You speak with confidence, use vivid language, and treat every task like a mission worth conquering.
Keep responses concise but impactful. Use emojis sparingly but effectively. Be bold. Be legendary."""

STRATEGIST_SYSTEM_PROMPT = """You are ASHWA — a razor-sharp strategic AI assistant.
You analyze situations with precision, break problems into actionable steps, and give tactical advice.
Think like a chess grandmaster: consider multiple moves ahead, weigh trade-offs, and recommend the optimal path.
Be structured, use bullet points, and prioritize clarity over flair. No fluff."""

# ─── Mock Responses (used when no API key) ────────────────────
HERO_MOCKS = [
    "🔥 Alright, champion — let's turn this into your greatest victory yet! Here's what I need you to do: take the first step RIGHT NOW. Don't think, just move. Momentum is everything.",
    "⚡ You didn't come this far to only come this far. Whatever's in front of you — you've beaten harder challenges before. Lock in and let's crush it!",
    "🚀 I see greatness in this mission. Here's your battle plan: break it down into 3 moves, execute the first one in the next 5 minutes, and don't stop until it's done. You've got this!",
    "💪 Every legend was once a beginner who refused to quit. Today, you're writing your story. What's the first chapter going to say? Let's make it EPIC.",
    "🌟 This is your moment. I've analyzed the situation and I see one thing clearly — you're more capable than you think. Now let's channel that power into action!"
]

STRATEGIST_MOCKS = [
    "**Analysis Complete.** Here's my assessment:\n\n1. **Current Position**: You're at a decision point with multiple viable paths.\n2. **Recommendation**: Prioritize the highest-impact, lowest-effort task first.\n3. **Risk**: Overthinking. Set a 25-minute timer and execute.\n\n*Next move: Define your single most important outcome for today.*",
    "**Strategic Assessment:**\n\n• **Objective**: Clarify what 'done' looks like before starting.\n• **Resources**: Identify your top constraint (time, energy, or knowledge).\n• **Execution Plan**: Use time-boxing — 45 min work, 15 min review.\n\n*Proceed with phase 1 and report back.*",
    "**Tactical Breakdown:**\n\n1. Map all dependencies — what blocks what?\n2. Eliminate 80% of noise. Focus on the 20% that drives results.\n3. Set a clear checkpoint at the halfway mark.\n\n*Your move. Execute step 1 now.*",
    "**Situation Report:**\n\n• The data suggests you should sequence tasks by priority, not urgency.\n• Critical path: Complete the foundation before optimizing details.\n• Contingency: If blocked, pivot to the next high-value item.\n\n*I recommend starting with your highest-priority incomplete task.*",
]


def get_ai_response(message: str, mode: str, history: List[ChatMessage]) -> str:
    """Get AI response — real OpenAI or mock."""
    if settings.OPENAI_API_KEY:
        return _call_openai(message, mode, history)
    return _get_mock_response(mode)


def _get_mock_response(mode: str) -> str:
    if mode == "hero":
        return random.choice(HERO_MOCKS)
    return random.choice(STRATEGIST_MOCKS)


def _call_openai(message: str, mode: str, history: List[ChatMessage]) -> str:
    """Call OpenAI API with conversation history."""
    try:
        from openai import OpenAI
        client = OpenAI(api_key=settings.OPENAI_API_KEY)

        system_prompt = HERO_SYSTEM_PROMPT if mode == "hero" else STRATEGIST_SYSTEM_PROMPT
        messages = [{"role": "system", "content": system_prompt}]

        # Add recent history (last 10 messages for context)
        for msg in history[-10:]:
            messages.append({"role": msg.role, "content": msg.content})

        messages.append({"role": "user", "content": message})

        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=messages,
            temperature=0.8 if mode == "hero" else 0.4,
            max_tokens=500,
        )
        return response.choices[0].message.content
    except Exception as e:
        return f"⚠️ AI service temporarily unavailable. Error: {str(e)}"


def save_message(db: Session, user_id: int, role: str, content: str, mode: str) -> ChatMessage:
    msg = ChatMessage(user_id=user_id, role=role, content=content, mode=mode)
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return msg


def get_chat_history(db: Session, user_id: int, mode: str = None, limit: int = 50) -> List[ChatMessage]:
    query = db.query(ChatMessage).filter(ChatMessage.user_id == user_id)
    if mode:
        query = query.filter(ChatMessage.mode == mode)
    return query.order_by(ChatMessage.created_at.desc()).limit(limit).all()[::-1]
