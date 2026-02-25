"""
NeuroProctor — Pre-Flight Calibration Router
Endpoints for the multi-step candidate calibration flow.
"""

from typing import Dict, List, Any, Optional
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services.calibration_service import (
    create_calibration_session,
    validate_system_requirements,
    process_biometric_baseline,
    analyze_warmup_response,
    compute_readiness_score,
    calibration_store,
)

router = APIRouter(prefix="/calibration", tags=["calibration"])


# ─── REQUEST SCHEMAS ──────────────────────────────────────────────────────────

class CalibrationStartRequest(BaseModel):
    candidate_id: str
    assessment_id: str

class SystemCheckRequest(BaseModel):
    webcam: bool = True
    microphone: bool = True
    screen_share: bool = False
    resolution: str = "1920x1080"
    fps: int = 30
    sample_rate: int = 44100
    cpu_cores: int = 4
    memory_gb: int = 8
    gpu: bool = False

class BiometricBaselineRequest(BaseModel):
    modality: str  # "ecg" | "keystroke" | "eeg"
    samples: List[float] = []
    metadata: Optional[Dict] = {}

class WarmupAnswerRequest(BaseModel):
    question_id: str = "warmup_q1"
    answer: Any = ""
    typing_events: List[Dict] = []
    time_spent_seconds: int = 60


# ─── ENDPOINTS ────────────────────────────────────────────────────────────────

@router.post("/start")
async def start_calibration(request: CalibrationStartRequest):
    """Initiate a new calibration session."""
    session = create_calibration_session(request.candidate_id, request.assessment_id)
    return {
        "calibration_id": session["id"],
        "status": "started",
        "steps": [
            {"step": 1, "name": "System Check", "status": "current"},
            {"step": 2, "name": "Biometric Enrollment", "status": "pending"},
            {"step": 3, "name": "Warm-up Question", "status": "pending"},
            {"step": 4, "name": "Readiness Check", "status": "pending"},
        ],
        "warmup_question": {
            "id": "warmup_q1",
            "type": "coding",
            "title": "Reverse a String",
            "description": "Write a function that reverses a given string without using built-in reverse methods.",
            "starter_code": "def reverse_string(s: str) -> str:\n    # Your solution here\n    pass",
            "time_limit_seconds": 120,
            "purpose": "Establishing your natural typing cadence and problem-solving baseline.",
        },
    }


@router.post("/{calibration_id}/system-check")
async def run_system_check(calibration_id: str, request: SystemCheckRequest):
    """Validate webcam, microphone, and browser capabilities."""
    if calibration_id not in calibration_store:
        raise HTTPException(status_code=404, detail="Calibration session not found")

    result = validate_system_requirements(calibration_id, request.model_dump())
    return result


@router.post("/{calibration_id}/biometric-baseline")
async def capture_biometric_baseline(calibration_id: str, request: BiometricBaselineRequest):
    """Capture biometric baseline for a specific modality (ECG, Keystroke, EEG)."""
    if calibration_id not in calibration_store:
        raise HTTPException(status_code=404, detail="Calibration session not found")

    if request.modality not in ["ecg", "keystroke", "eeg"]:
        raise HTTPException(status_code=400, detail="Invalid modality. Must be: ecg, keystroke, or eeg")

    result = process_biometric_baseline(
        calibration_id, request.modality, request.samples, request.metadata
    )
    return result


@router.post("/{calibration_id}/warmup-answer")
async def submit_warmup_answer(calibration_id: str, request: WarmupAnswerRequest):
    """Submit warm-up question answer and capture typing cadence norms."""
    if calibration_id not in calibration_store:
        raise HTTPException(status_code=404, detail="Calibration session not found")

    result = analyze_warmup_response(
        calibration_id,
        request.question_id,
        request.answer,
        request.typing_events,
        request.time_spent_seconds,
    )
    return result


@router.post("/{calibration_id}/complete")
async def complete_calibration(calibration_id: str):
    """Finalize calibration and return readiness status."""
    if calibration_id not in calibration_store:
        raise HTTPException(status_code=404, detail="Calibration session not found")

    result = compute_readiness_score(calibration_id)
    return result


@router.get("/{calibration_id}")
async def get_calibration_status(calibration_id: str):
    """Get current calibration session state."""
    session = calibration_store.get(calibration_id)
    if not session:
        raise HTTPException(status_code=404, detail="Calibration session not found")
    return session
