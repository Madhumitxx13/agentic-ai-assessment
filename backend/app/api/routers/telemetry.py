import time
import uuid
from fastapi import APIRouter, HTTPException, BackgroundTasks

from app.models.schemas import TelemetryEvent, BiometricSample
from app.core.state import sessions_store, telemetry_buffer_store, active_connections_store
from app.services.ml_service import compute_suspicion_score
from app.services.biometric_service import simulate_ecg_morphology, analyze_cognitive_load
# Need to import broadcast_alert, we'll implement it shortly in another module
from app.api.routers.websockets import broadcast_alert

router = APIRouter(prefix="/telemetry", tags=["telemetry"])

@router.post("/event")
async def log_telemetry_event(event: TelemetryEvent, background_tasks: BackgroundTasks):
    """Log a behavioral telemetry event and update suspicion score"""
    session = sessions_store.get(event.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    event_record = {
        "id": str(uuid.uuid4()),
        "session_id": event.session_id,
        "event_type": event.event_type,
        "timestamp_ms": event.timestamp_ms,
        "data": event.data
    }
    
    if event.session_id not in telemetry_buffer_store:
        telemetry_buffer_store[event.session_id] = []
        
    telemetry_buffer_store[event.session_id].append(event_record)
    
    # Recompute suspicion score
    suspicion_result = compute_suspicion_score(telemetry_buffer_store[event.session_id])
    session["suspicion_score"] = suspicion_result["score"]
    
    # Broadcast to evaluator WebSocket if critical
    if suspicion_result["score"] > 70:
        background_tasks.add_task(
            broadcast_alert,
            event.session_id,
            {"type": "critical_flag", "score": suspicion_result["score"], "event": event_record}
        )
    
    return {
        "logged": True,
        "suspicion_score": suspicion_result["score"],
        "classification": suspicion_result["classification"]
    }

@router.post("/biometric")
async def log_biometric_sample(sample: BiometricSample):
    """Process incoming biometric data stream"""
    session = sessions_store.get(sample.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    if sample.modality == "ecg":
        auth_result = simulate_ecg_morphology(
            [0.1 * i for i in range(50)],  # Simulated baseline
            sample.values
        )
        if "biometric_status" not in session:
            session["biometric_status"] = {}
            
        session["biometric_status"]["ecg"] = "verified" if auth_result["verified"] else "failed"
        
        if not auth_result["verified"]:
            # Inject critical event
            alert_event = {
                "event_type": "biometric_fail",
                "timestamp_ms": int(time.time() * 1000),
                "data": {"modality": "ecg", "confidence": auth_result["confidence"]}
            }
            if sample.session_id not in telemetry_buffer_store:
                telemetry_buffer_store[sample.session_id] = []
            telemetry_buffer_store[sample.session_id].append(alert_event)
        
        return auth_result
    
    elif sample.modality == "eeg":
        alpha = sum(sample.values[:len(sample.values)//3]) / (len(sample.values)//3 + 0.001)
        beta = sum(sample.values[len(sample.values)//3:2*len(sample.values)//3]) / (len(sample.values)//3 + 0.001)
        theta = sum(sample.values[2*len(sample.values)//3:]) / (len(sample.values)//3 + 0.001)
        
        cognitive_load = analyze_cognitive_load(alpha, beta, theta)
        session["cognitive_load"] = cognitive_load
        
        return {
            "cognitive_load": cognitive_load,
            "eeg_bands": {"alpha": round(alpha, 4), "beta": round(beta, 4), "theta": round(theta, 4)},
            "bci_active": True
        }
    
    return {"modality": sample.modality, "processed": True}
