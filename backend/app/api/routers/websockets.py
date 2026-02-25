import time
import uuid
import random
import asyncio
from typing import Dict
from datetime import datetime
from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.core.state import active_connections_store, telemetry_buffer_store, sessions_store
from app.services.ml_service import compute_suspicion_score
from app.services.learning_service import adaptive_difficulty
from app.services.biometric_service import simulate_ecg_morphology, analyze_cognitive_load

router = APIRouter(prefix="/ws", tags=["websockets"])

async def broadcast_alert(session_id: str, alert: Dict):
    """Broadcast alert to all connected evaluators for a session"""
    connections = active_connections_store.get(session_id, [])
    dead = []
    for ws in connections:
        try:
            await ws.send_json(alert)
        except:
            dead.append(ws)
    for ws in dead:
        connections.remove(ws)

@router.websocket("/telemetry/{session_id}")
async def telemetry_websocket(websocket: WebSocket, session_id: str):
    """
    Real-time bidirectional telemetry stream.
    """
    await websocket.accept()
    
    # Register connection
    if session_id not in active_connections_store:
        active_connections_store[session_id] = []
    active_connections_store[session_id].append(websocket)
    
    try:
        while True:
            raw = await asyncio.wait_for(websocket.receive_json(), timeout=30.0)
            
            event = {
                "id": str(uuid.uuid4()),
                "session_id": session_id,
                "event_type": raw.get("type", "unknown"),
                "timestamp_ms": raw.get("ts", int(time.time() * 1000)),
                "data": raw.get("data", {})
            }
            
            if session_id not in telemetry_buffer_store:
                telemetry_buffer_store[session_id] = []
            telemetry_buffer_store[session_id].append(event)
            
            suspicion = compute_suspicion_score(telemetry_buffer_store[session_id])
            
            session = sessions_store.get(session_id, {})
            if session:
                session["suspicion_score"] = suspicion["score"]
            
            response = {
                "ack": True,
                "event_id": event["id"],
                "difficulty_signal": adaptive_difficulty(
                    session.get("score", 0.5),
                    0.5,
                    session.get("cognitive_load", "medium")
                ),
                "hint_available": random.random() > 0.8
            }
            
            await websocket.send_json(response)
            
    except asyncio.TimeoutError:
        pass
    except WebSocketDisconnect:
        pass
    finally:
        if session_id in active_connections_store:
            try:
                active_connections_store[session_id].remove(websocket)
            except:
                pass


@router.websocket("/biometric/{session_id}")
async def biometric_websocket(websocket: WebSocket, session_id: str):
    """
    Real-time biometric stream.
    Receives: ECG, EEG, gait samples
    Sends: continuous auth status, cognitive load classification
    """
    await websocket.accept()
    
    try:
        while True:
            raw = await asyncio.wait_for(websocket.receive_json(), timeout=5.0)
            
            modality = raw.get("modality", "unknown")
            values = raw.get("values", [])
            
            if modality == "eeg":
                n = len(values) // 3 if values else 1
                alpha = sum(values[:n]) / n if values else 0.5
                beta = sum(values[n:2*n]) / n if values else 0.3
                theta = sum(values[2*n:]) / n if values else 0.4
                
                cognitive_load = analyze_cognitive_load(alpha, beta, theta)
                
                session = sessions_store.get(session_id, {})
                if session:
                    session["cognitive_load"] = cognitive_load
                
                await websocket.send_json({
                    "type": "cognitive_update",
                    "cognitive_load": cognitive_load,
                    "bci_active": True
                })
            
            elif modality == "ecg":
                baseline = [0.1 * i for i in range(len(values))]
                auth = simulate_ecg_morphology(baseline, values)
                
                session = sessions_store.get(session_id, {})
                if session and "biometric_status" in session:
                    session["biometric_status"]["ecg"] = "verified" if auth["verified"] else "failed"
                
                await websocket.send_json({
                    "type": "biometric_update",
                    "modality": "ecg",
                    "verified": auth["verified"],
                    "confidence": auth["confidence"]
                })
            else:
                await websocket.send_json({"type": "ack", "modality": modality})
                
    except asyncio.TimeoutError:
        pass
    except WebSocketDisconnect:
        pass


@router.websocket("/evaluator/{evaluator_id}")
async def evaluator_websocket(websocket: WebSocket, evaluator_id: str):
    """
    Evaluator real-time alert stream.
    """
    await websocket.accept()
    
    try:
        while True:
            await asyncio.sleep(2)
            
            critical = [
                {"session_id": sid, "suspicion_score": s.get("suspicion_score", 0), "candidate_id": s.get("candidate_id")}
                for sid, s in sessions_store.items()
                if s.get("suspicion_score", 0) > 70
            ]
            
            await websocket.send_json({
                "type": "heartbeat",
                "critical_count": len(critical),
                "critical_sessions": critical,
                "timestamp": datetime.utcnow().isoformat()
            })
    except WebSocketDisconnect:
        pass
