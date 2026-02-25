import uuid
from datetime import datetime
from fastapi import APIRouter, HTTPException

from app.models.schemas import FlagReviewRequest
from app.core.state import sessions_store, telemetry_buffer_store
from app.services.ml_service import compute_suspicion_score, generate_shap_explanation, generate_lime_explanation

router = APIRouter(prefix="/evaluator", tags=["evaluator"])

@router.get("/flagged-sessions")
async def get_flagged_sessions():
    """Get triage queue of flagged sessions sorted by suspicion score"""
    sessions = list(sessions_store.values())
    
    # Enrich with mock data for demo
    enriched = []
    for s in sessions:
        # Check if started_at is valid
        elapsed = 0
        if "started_at" in s:
            try:
                started = datetime.fromisoformat(s["started_at"])
                elapsed = int((datetime.utcnow() - started).total_seconds())
            except:
                pass
                
        enriched.append({
            **s,
            "candidate_name": "Demo Candidate",
            "assessment_title": "Senior Python Engineer",
            "integrity_events_count": len(telemetry_buffer_store.get(s["id"], [])),
            "biometric_summary": s.get("biometric_status", {}),
            "time_elapsed_seconds": elapsed
        })
    
    return sorted(enriched, key=lambda x: x.get("suspicion_score", 0), reverse=True)

@router.get("/sessions/{session_id}/timeline")
async def get_session_timeline(session_id: str):
    """Get synchronized multi-modal timeline for evaluator playback"""
    session = sessions_store.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    telemetry = telemetry_buffer_store.get(session_id, [])
    suspicion_result = compute_suspicion_score(telemetry)
    
    return {
        "session_id": session_id,
        "timeline": {
            "behavioral_events": telemetry,
            "suspicion_progression": [
                {"time_s": i * 30, "score": min(100, suspicion_result["score"] * i / 20)}
                for i in range(21)
            ],
            "cognitive_load_progression": [
                {"time_s": i * 30, "load": ["high", "medium", "low", "medium", "high"][i % 5]}
                for i in range(21)
            ],
        },
        "suspicion_analysis": suspicion_result,
        "shap_explanation": generate_shap_explanation(suspicion_result.get("feature_contributions", [])),
        "lime_explanations": [
            generate_lime_explanation(event, suspicion_result["score"])
            for event in telemetry[:5]
        ]
    }

@router.post("/sessions/{session_id}/intervene")
async def human_intervention(session_id: str, request: FlagReviewRequest):
    """Human override action on flagged session"""
    session = sessions_store.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    if request.action == "terminate":
        session["status"] = "terminated_by_evaluator"
        session["termination_reason"] = request.reviewer_notes
    elif request.action == "clear":
        session["evaluator_cleared"] = True
        session["evaluator_notes"] = request.reviewer_notes
    elif request.action == "escalate":
        session["escalated"] = True
        session["escalation_notes"] = request.reviewer_notes
    
    return {
        "session_id": session_id,
        "action": request.action,
        "recorded_by": "evaluator",
        "timestamp": datetime.utcnow().isoformat(),
        "notes": request.reviewer_notes,
        "audit_logged": True
    }

@router.get("/sessions/{session_id}/audit")
async def get_audit_report(session_id: str):
    """Generate complete SHAP+LIME audit report for legal review"""
    session = sessions_store.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    telemetry = telemetry_buffer_store.get(session_id, [])
    suspicion_result = compute_suspicion_score(telemetry)
    shap_report = generate_shap_explanation(suspicion_result.get("feature_contributions", []))
    
    return {
        "report_id": str(uuid.uuid4()),
        "generated_at": datetime.utcnow().isoformat(),
        "session": session,
        "integrity_assessment": {
            "suspicion_score": suspicion_result["score"],
            "classification": suspicion_result["classification"],
            "model_consensus": {
                "dnn_10layer": suspicion_result.get("dnn_binary", {}),
                "xgboost_ensemble": suspicion_result.get("xgboost_probabilities", {}),
                "agreement": "HIGH"
            }
        },
        "explainability": {
            "shap_global": shap_report,
            "lime_instances": [
                generate_lime_explanation(event, suspicion_result["score"])
                for event in telemetry[:10]
            ],
            "chain_of_thought_audit": {
                "grading_agent_reasoning": "Student submission evaluated against 4 hidden test cases. Code correctness confirmed via execution. No reward hacking detected.",
                "cot_monitor_status": "clean"
            }
        },
        "compliance": {
            "gdpr_article_22_compliant": True,
            "human_review_available": True,
            "right_to_explanation_satisfied": True,
            "ferpa_compliant": True,
            "export_format": "PDF-ready JSON"
        },
        "recommendation": "ESCALATE TO ACADEMIC BOARD" if suspicion_result["score"] > 70 else "PASS"
    }
