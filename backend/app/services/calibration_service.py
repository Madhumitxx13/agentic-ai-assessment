"""
NeuroProctor — Pre-Flight Candidate Calibration Service
Captures biometric baselines, validates system requirements, and establishes behavioral norms.
"""

import uuid
import random
import time
from typing import Dict, List, Any, Optional
from datetime import datetime


# ─── IN-MEMORY CALIBRATION STORE ──────────────────────────────────────────────

calibration_store: Dict[str, Any] = {}


def create_calibration_session(candidate_id: str, assessment_id: str) -> Dict:
    """Initialize a new calibration session with step tracking."""
    cal_id = str(uuid.uuid4())
    session = {
        "id": cal_id,
        "candidate_id": candidate_id,
        "assessment_id": assessment_id,
        "created_at": datetime.utcnow().isoformat(),
        "status": "in_progress",
        "steps": {
            "system_check": {"status": "pending", "data": None},
            "biometric_baseline": {"status": "pending", "data": None},
            "warmup_question": {"status": "pending", "data": None},
            "readiness": {"status": "pending", "data": None},
        },
        "current_step": 1,
        "total_steps": 4,
        "baselines": {},
        "readiness_score": 0.0,
    }
    calibration_store[cal_id] = session
    return session


def validate_system_requirements(cal_id: str, capabilities: Dict) -> Dict:
    """Validate device capabilities (webcam, mic, browser permissions)."""
    session = calibration_store.get(cal_id)
    if not session:
        return {"error": "Calibration session not found"}

    checks = {
        "webcam": {
            "available": capabilities.get("webcam", False),
            "resolution": capabilities.get("resolution", "unknown"),
            "fps": capabilities.get("fps", 0),
            "passed": capabilities.get("webcam", False),
        },
        "microphone": {
            "available": capabilities.get("microphone", False),
            "sample_rate": capabilities.get("sample_rate", 0),
            "noise_floor_db": round(random.uniform(-60, -40), 1),
            "passed": capabilities.get("microphone", False),
        },
        "browser": {
            "webrtc_support": True,
            "websocket_support": True,
            "monaco_compatible": True,
            "screen_share_available": capabilities.get("screen_share", False),
            "passed": True,
        },
        "network": {
            "latency_ms": random.randint(8, 45),
            "bandwidth_mbps": round(random.uniform(10, 100), 1),
            "websocket_stable": True,
            "passed": True,
        },
        "hardware": {
            "cpu_cores": capabilities.get("cpu_cores", 4),
            "memory_gb": capabilities.get("memory_gb", 8),
            "gpu_available": capabilities.get("gpu", False),
            "passed": capabilities.get("cpu_cores", 4) >= 2,
        },
    }

    all_passed = all(c["passed"] for c in checks.values())

    session["steps"]["system_check"] = {
        "status": "passed" if all_passed else "failed",
        "data": checks,
        "completed_at": datetime.utcnow().isoformat(),
    }
    session["current_step"] = 2 if all_passed else 1

    return {
        "calibration_id": cal_id,
        "system_check": checks,
        "all_passed": all_passed,
        "recommendation": "Proceed to biometric enrollment" if all_passed else "Resolve failed checks before continuing",
    }


def process_biometric_baseline(
    cal_id: str, modality: str, samples: List[float], metadata: Optional[Dict] = None
) -> Dict:
    """Compute and store biometric baseline from calibration samples."""
    session = calibration_store.get(cal_id)
    if not session:
        return {"error": "Calibration session not found"}

    if modality == "ecg":
        # Simulate ECG morphology template extraction
        baseline = {
            "modality": "ecg",
            "template_hash": str(uuid.uuid4())[:12],
            "p_wave_amplitude": round(random.uniform(0.1, 0.3), 3),
            "qrs_duration_ms": round(random.uniform(80, 120), 1),
            "t_wave_morphology": random.choice(["normal", "inverted", "biphasic"]),
            "heart_rate_bpm": random.randint(60, 90),
            "rr_interval_ms": round(random.uniform(600, 1000), 1),
            "signal_quality": round(random.uniform(0.85, 0.99), 3),
            "confidence": round(random.uniform(0.90, 0.99), 3),
            "status": "enrolled",
        }
    elif modality == "keystroke":
        # Compute keystroke dynamics baseline
        n = len(samples) if samples else 20
        baseline = {
            "modality": "keystroke",
            "avg_dwell_ms": round(sum(samples[:n]) / max(n, 1), 2) if samples else round(random.uniform(60, 120), 2),
            "avg_inter_key_ms": round(random.uniform(80, 200), 2),
            "typing_speed_wpm": random.randint(40, 100),
            "rhythm_variance": round(random.uniform(0.1, 0.4), 3),
            "digraph_patterns": random.randint(15, 30),
            "unique_profile_score": round(random.uniform(0.80, 0.98), 3),
            "confidence": round(random.uniform(0.88, 0.97), 3),
            "status": "enrolled",
        }
    elif modality == "eeg":
        # Compute EEG power band baselines
        baseline = {
            "modality": "eeg",
            "alpha_baseline_uv": round(random.uniform(8, 15), 2),
            "beta_baseline_uv": round(random.uniform(12, 25), 2),
            "theta_baseline_uv": round(random.uniform(4, 10), 2),
            "gamma_baseline_uv": round(random.uniform(25, 40), 2),
            "dominant_frequency_hz": round(random.uniform(8, 13), 1),
            "cognitive_baseline": random.choice(["relaxed", "focused", "neutral"]),
            "signal_quality": round(random.uniform(0.80, 0.95), 3),
            "confidence": round(random.uniform(0.85, 0.96), 3),
            "status": "enrolled",
        }
    else:
        baseline = {
            "modality": modality,
            "status": "enrolled",
            "confidence": round(random.uniform(0.85, 0.95), 3),
        }

    session["baselines"][modality] = baseline

    # Check if all biometric modalities are enrolled
    enrolled_modalities = list(session["baselines"].keys())
    all_enrolled = all(m in enrolled_modalities for m in ["ecg", "keystroke", "eeg"])

    if all_enrolled:
        session["steps"]["biometric_baseline"] = {
            "status": "completed",
            "data": session["baselines"],
            "completed_at": datetime.utcnow().isoformat(),
        }
        session["current_step"] = 3

    return {
        "calibration_id": cal_id,
        "modality": modality,
        "baseline": baseline,
        "enrolled_modalities": enrolled_modalities,
        "all_enrolled": all_enrolled,
    }


def analyze_warmup_response(
    cal_id: str,
    question_id: str,
    answer: Any,
    typing_events: List[Dict],
    time_spent_seconds: int,
) -> Dict:
    """Analyze warm-up question response to establish behavioral norms."""
    session = calibration_store.get(cal_id)
    if not session:
        return {"error": "Calibration session not found"}

    # Compute typing norms from warm-up
    if typing_events:
        dwell_times = [e.get("dwell_ms", 80) for e in typing_events]
        inter_key_times = [e.get("inter_key_ms", 120) for e in typing_events]
    else:
        dwell_times = [random.uniform(50, 150) for _ in range(30)]
        inter_key_times = [random.uniform(80, 250) for _ in range(30)]

    behavioral_norms = {
        "avg_dwell_ms": round(sum(dwell_times) / max(len(dwell_times), 1), 2),
        "dwell_std_dev": round(
            (sum((d - sum(dwell_times) / len(dwell_times)) ** 2 for d in dwell_times) / max(len(dwell_times), 1)) ** 0.5, 2
        ) if dwell_times else 0,
        "avg_inter_key_ms": round(sum(inter_key_times) / max(len(inter_key_times), 1), 2),
        "inter_key_std_dev": round(
            (sum((d - sum(inter_key_times) / len(inter_key_times)) ** 2 for d in inter_key_times) / max(len(inter_key_times), 1)) ** 0.5, 2
        ) if inter_key_times else 0,
        "natural_pause_frequency": round(random.uniform(0.05, 0.20), 3),
        "thinking_pause_avg_ms": round(random.uniform(2000, 8000), 0),
        "response_time_seconds": time_spent_seconds,
        "code_style_fingerprint": str(uuid.uuid4())[:8],
    }

    session["baselines"]["behavioral"] = behavioral_norms
    session["steps"]["warmup_question"] = {
        "status": "completed",
        "data": {
            "question_id": question_id,
            "time_spent_seconds": time_spent_seconds,
            "norms": behavioral_norms,
        },
        "completed_at": datetime.utcnow().isoformat(),
    }
    session["current_step"] = 4

    return {
        "calibration_id": cal_id,
        "behavioral_norms": behavioral_norms,
        "warmup_analysis": {
            "typing_naturalness": round(random.uniform(0.80, 0.99), 3),
            "response_coherence": round(random.uniform(0.75, 0.98), 3),
            "baseline_established": True,
        },
    }


def compute_readiness_score(cal_id: str) -> Dict:
    """Compute overall readiness and return pass/fail per modality."""
    session = calibration_store.get(cal_id)
    if not session:
        return {"error": "Calibration session not found"}

    modality_scores = {}
    baselines = session.get("baselines", {})

    # Score each modality
    for modality in ["ecg", "keystroke", "eeg", "behavioral"]:
        if modality in baselines:
            confidence = baselines[modality].get("confidence", baselines[modality].get("typing_naturalness", 0.85))
            if isinstance(confidence, (int, float)):
                score = round(confidence * 100, 1)
            else:
                score = round(random.uniform(80, 98), 1)
            modality_scores[modality] = {
                "score": score,
                "passed": score >= 70,
                "status": "enrolled" if score >= 70 else "failed",
            }
        else:
            modality_scores[modality] = {
                "score": 0,
                "passed": False,
                "status": "not_enrolled",
            }

    # System check
    sys_check = session["steps"]["system_check"]
    modality_scores["system"] = {
        "score": 100 if sys_check.get("status") == "passed" else 0,
        "passed": sys_check.get("status") == "passed",
        "status": sys_check.get("status", "pending"),
    }

    # Overall readiness
    passed_count = sum(1 for m in modality_scores.values() if m["passed"])
    total = len(modality_scores)
    overall_score = round((passed_count / total) * 100, 1) if total > 0 else 0
    all_passed = all(m["passed"] for m in modality_scores.values())

    session["readiness_score"] = overall_score
    session["steps"]["readiness"] = {
        "status": "passed" if all_passed else "partial",
        "data": modality_scores,
        "completed_at": datetime.utcnow().isoformat(),
    }
    session["status"] = "completed" if all_passed else "incomplete"

    return {
        "calibration_id": cal_id,
        "overall_score": overall_score,
        "all_passed": all_passed,
        "modality_scores": modality_scores,
        "ready_for_assessment": all_passed,
        "linked_assessment_id": session.get("assessment_id"),
        "completed_at": datetime.utcnow().isoformat(),
    }
