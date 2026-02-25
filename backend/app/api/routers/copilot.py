"""
NeuroProctor — AI Copilot Router for Evaluators
Endpoints for generating follow-up questions, analyzing responses,
and providing coaching prompts during live questioning sessions.
"""

from typing import Dict, Optional, List
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services.copilot_service import (
    generate_followup_questions,
    analyze_candidate_response,
    generate_coaching_prompt,
    build_session_briefing,
)
from app.core.state import sessions_store

router = APIRouter(prefix="/copilot", tags=["copilot"])


# ─── REQUEST SCHEMAS ──────────────────────────────────────────────────────────

class SuggestQuestionsRequest(BaseModel):
    session_id: str
    focus_areas: Optional[List[str]] = []
    max_questions: int = 5

class AnalyzeResponseRequest(BaseModel):
    session_id: str
    question_id: str
    response_text: str
    response_audio_duration_s: Optional[int] = None

class CoachingPromptRequest(BaseModel):
    session_id: str


# ─── ENDPOINTS ────────────────────────────────────────────────────────────────

@router.post("/suggest-questions")
async def suggest_questions(request: SuggestQuestionsRequest):
    """Generate AI-powered follow-up viva voce questions based on session context."""
    if request.session_id not in sessions_store:
        raise HTTPException(status_code=404, detail="Session not found")

    result = generate_followup_questions(request.session_id, {"focus_areas": request.focus_areas})

    # Limit to max_questions
    if result.get("questions"):
        result["questions"] = result["questions"][:request.max_questions]
        result["total_questions"] = len(result["questions"])

    return result


@router.post("/analyze-response")
async def analyze_response(request: AnalyzeResponseRequest):
    """Analyze a candidate's verbal/text response for consistency with submitted code."""
    if request.session_id not in sessions_store:
        raise HTTPException(status_code=404, detail="Session not found")

    result = analyze_candidate_response(
        request.session_id,
        request.question_id,
        request.response_text,
        request.response_audio_duration_s,
    )
    return result


@router.post("/coaching-prompt")
async def get_coaching_prompt(request: CoachingPromptRequest):
    """Generate evaluator coaching suggestion based on current session state."""
    if request.session_id not in sessions_store:
        raise HTTPException(status_code=404, detail="Session not found")

    result = generate_coaching_prompt(request.session_id)
    return result


@router.get("/session/{session_id}/briefing")
async def get_session_briefing(session_id: str):
    """Get a pre-built briefing card for the evaluator."""
    if session_id not in sessions_store:
        raise HTTPException(status_code=404, detail="Session not found")

    result = build_session_briefing(session_id)
    return result
