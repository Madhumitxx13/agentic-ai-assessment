from sqlalchemy import Column, String, Float, Integer, JSON, DateTime
from datetime import datetime
import uuid
from app.core.database import Base

class UserDO(Base):
    """Domain object for Users (Candidates, Evaluators, Admins)"""
    __tablename__ = "users"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    full_name = Column(String)
    role = Column(String, default="candidate")

class SessionDO(Base):
    """Domain object for Assessment Sessions"""
    __tablename__ = "sessions"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    candidate_id = Column(String, index=True)
    assessment_id = Column(String)
    status = Column(String, default="in_progress")
    started_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)
    suspicion_score = Column(Float, default=0.0)
    score = Column(Float, default=0.0)
    audit_trail_data = Column(JSON, nullable=True)
    biometric_status = Column(JSON, nullable=True)

class TelemetryEventDO(Base):
    """Domain object for persistent Telemetry Storage"""
    __tablename__ = "telemetry_events"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    session_id = Column(String, index=True)
    event_type = Column(String, index=True)
    timestamp_ms = Column(Integer)
    data = Column(JSON)
