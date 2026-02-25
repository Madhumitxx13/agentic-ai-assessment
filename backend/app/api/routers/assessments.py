from fastapi import APIRouter

router = APIRouter(prefix="/assessments", tags=["assessments"])

@router.get("/{assessment_id}")
async def get_assessment(assessment_id: str):
    """Get assessment configuration"""
    return {
        "id": assessment_id,
        "title": "Senior Python Engineer Assessment",
        "organization": "TechCorp Inc.",
        "duration_minutes": 90,
        "languages_supported": ["python", "java", "sql"],
        "question_count": 8,
        "difficulty_mode": "adaptive_rl",
        "proctoring_config": {
            "biometric_auth": True,
            "bci_monitoring": True,
            "suspicious_score_threshold": 70,
            "dynamic_difficulty": True,
            "leaksweep_enabled": True
        },
        "evaluation_criteria": {
            "correctness": 0.50,
            "efficiency": 0.25,
            "code_quality": 0.15,
            "explanation_depth": 0.10
        }
    }
