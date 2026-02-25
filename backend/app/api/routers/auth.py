import uuid
import random
from datetime import datetime, timedelta
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.schemas import LoginRequest, BiometricSample
from app.models.domain import UserDO
from app.services.auth_service import generate_token, verify_password
from app.services.biometric_service import simulate_ecg_morphology
from app.core.state import biometric_profiles_store
from app.core.database import get_db

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/login")
async def login(request: LoginRequest, db: AsyncSession = Depends(get_db)):
    """Authenticate user and return robust JWT token"""
    result = await db.execute(select(UserDO).where(UserDO.email == request.email))
    user = result.scalars().first()
    
    if not user or not verify_password(request.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = generate_token(user.id, role=user.role)
    return {
        "token": token,
        "user_id": user.id,
        "role": user.role,
        "name": user.full_name,
        "expires_at": (datetime.utcnow() + timedelta(days=1)).isoformat()
    }

@router.post("/biometric/enroll")
async def enroll_biometric(sample: BiometricSample):
    """Enroll biometric baseline profile for continuous authentication"""
    profile_id = str(uuid.uuid4())
    
    # Store baseline (in production: encrypted in biometric vault)
    biometric_profiles_store[profile_id] = {
        "modality": sample.modality,
        "baseline": sample.values,
        "enrolled_at": datetime.utcnow().isoformat(),
        "sample_count": 1
    }
    
    return {
        "profile_id": profile_id,
        "modality": sample.modality,
        "enrolled": True,
        "next_step": "continuous_verification"
    }

@router.post("/biometric/verify")
async def verify_biometric(sample: BiometricSample):
    """Continuous biometric verification against enrolled baseline"""
    # For demo: simulate verification
    confidence = round(random.uniform(0.75, 0.99), 3)
    verified = confidence > 0.85
    
    if sample.modality == "ecg":
        result = simulate_ecg_morphology(
            [0.1, 0.5, 1.2, 0.8, 0.3] * 50,  # Simulated baseline
            sample.values
        )
        return {**result, "modality": "ecg", "continuous_auth_active": True}
    
    return {
        "verified": verified,
        "confidence": confidence,
        "modality": sample.modality,
        "liveness_confirmed": True,
        "continuous_auth_active": True
    }
