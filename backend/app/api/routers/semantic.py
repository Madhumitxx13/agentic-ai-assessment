"""
NeuroProctor — Semantic Analysis Router
Endpoints for context-aware semantic suspicion detection including
code provenance, style analysis, LeakSweep, and collusion detection.
"""

from typing import Optional
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services.semantic_detection_service import (
    analyze_code_provenance,
    detect_style_anomaly,
    compute_semantic_similarity,
    detect_collusion_patterns,
    generate_semantic_timeline,
)
from app.core.state import sessions_store

router = APIRouter(prefix="/semantic", tags=["semantic"])


# ─── REQUEST SCHEMAS ──────────────────────────────────────────────────────────

class AnalyzeCodeRequest(BaseModel):
    code: str
    session_id: Optional[str] = ""
    language: str = "python"

class LeakSweepRequest(BaseModel):
    code: str
    reference_type: str = "ai_templates"


# ─── ENDPOINTS ────────────────────────────────────────────────────────────────

@router.post("/analyze-code")
async def analyze_code(request: AnalyzeCodeRequest):
    """Run full semantic analysis on submitted code (provenance + style + similarity)."""
    provenance = analyze_code_provenance(request.code, request.session_id)
    style = detect_style_anomaly(request.code)
    similarity = compute_semantic_similarity(request.code)

    # Composite semantic risk score
    ai_prob = provenance.get("ai_probability", 0)
    style_anomaly = 1 - style.get("consistency_score", 1)
    max_sim = similarity.get("max_similarity", 0)
    composite_risk = round((ai_prob * 0.4 + style_anomaly * 0.25 + max_sim * 0.35) * 100, 1)

    return {
        "session_id": request.session_id,
        "composite_risk_score": composite_risk,
        "risk_level": "critical" if composite_risk > 70 else "elevated" if composite_risk > 40 else "normal",
        "provenance": provenance,
        "style_analysis": style,
        "similarity": similarity,
        "recommendation": (
            "IMMEDIATE REVIEW — Multiple semantic indicators suggest AI-generated code"
            if composite_risk > 70
            else "MONITOR — Some suspicious patterns detected"
            if composite_risk > 40
            else "PASS — Code appears human-authored"
        ),
    }


@router.get("/session/{session_id}/report")
async def get_semantic_report(session_id: str):
    """Return complete semantic analysis report for a session."""
    session = sessions_store.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    # Get code from session answers
    code = ""
    for qid, answer_data in session.get("answers", {}).items():
        if isinstance(answer_data.get("answer"), str):
            code += answer_data["answer"] + "\n"

    # If no code in answers, use a demo snippet
    if not code:
        code = "def two_sum(nums, target):\n    seen = {}\n    for i, num in enumerate(nums):\n        complement = target - num\n        if complement in seen:\n            return [seen[complement], i]\n        seen[num] = i\n    return []\n"

    provenance = analyze_code_provenance(code, session_id)
    style = detect_style_anomaly(code)
    similarity = compute_semantic_similarity(code)
    collusion = detect_collusion_patterns(session_id, code)
    timeline = generate_semantic_timeline(session_id)

    composite_risk = round(
        (provenance.get("ai_probability", 0) * 0.3
         + (1 - style.get("consistency_score", 1)) * 0.2
         + similarity.get("max_similarity", 0) * 0.25
         + collusion.get("collusion_probability", 0) * 0.25) * 100, 1
    )

    return {
        "session_id": session_id,
        "composite_risk_score": composite_risk,
        "risk_level": "critical" if composite_risk > 70 else "elevated" if composite_risk > 40 else "normal",
        "provenance": provenance,
        "style_analysis": style,
        "similarity": similarity,
        "collusion": collusion,
        "timeline": timeline,
    }


@router.get("/session/{session_id}/timeline")
async def get_semantic_timeline(session_id: str):
    """Return semantic risk timeline for a session."""
    if session_id not in sessions_store:
        raise HTTPException(status_code=404, detail="Session not found")

    return generate_semantic_timeline(session_id)


@router.post("/leaksweep")
async def run_leaksweep(request: LeakSweepRequest):
    """Run LeakSweep similarity check against known AI code pattern database."""
    provenance = analyze_code_provenance(request.code)
    similarity = compute_semantic_similarity(request.code, request.reference_type)

    return {
        "leaksweep_score": provenance.get("leaksweep_score", 0),
        "ai_probability": provenance.get("ai_probability", 0),
        "classification": provenance.get("classification", "unknown"),
        "matched_patterns": provenance.get("matched_patterns", []),
        "similarity_comparisons": similarity.get("comparisons", []),
        "highest_match": similarity.get("highest_match_source", "unknown"),
        "alert_level": similarity.get("alert_level", "info"),
    }
