from pydantic import BaseModel, Field
from typing import Any, Dict, List, Optional

class LoginRequest(BaseModel):
    email: str
    password: str

class SessionCreateRequest(BaseModel):
    assessment_id: str
    candidate_id: str

class AnswerSubmission(BaseModel):
    question_id: str
    answer_type: str  # "mcq" | "code"
    answer: Any
    time_spent_seconds: int

class TelemetryEvent(BaseModel):
    session_id: str
    event_type: str
    timestamp_ms: int
    data: Dict[str, Any]

class BiometricSample(BaseModel):
    session_id: str
    modality: str  # "ecg" | "eeg" | "keystroke" | "gait"
    values: List[float]
    metadata: Optional[Dict] = {}

class FlagReviewRequest(BaseModel):
    session_id: str
    flag_id: str
    action: str  # "clear" | "escalate" | "terminate"
    reviewer_notes: str
