import random
import uuid
from typing import List, Dict
from datetime import datetime

def compute_suspicion_score(telemetry_events: List[Dict]) -> Dict:
    """
    Simplified suspicion score computation.
    In production: 10-layer DNN + XGBoost ensemble with SHAP explanations.
    """
    score = 0.0
    contributions = []
    
    event_type_weights = {
        "paste_large": 18,
        "tab_switch_rapid": 8,
        "audio_anomaly": 15,
        "eye_deviation_sustained": 12,
        "typing_uniform": 20,
        "cognitive_mismatch": 31,
        "biometric_fail": 34,
        "clipboard_copy_after_desc": 22,
        # Semantic analysis signals
        "semantic_ai_match": 28,
        "style_shift": 16,
        "collusion_detected": 35,
        "leaksweep_alert": 24,
        "naming_convention_change": 10,
        "complexity_spike": 19,
    }
    
    for event in telemetry_events:
        if event["event_type"] in event_type_weights:
            weight = event_type_weights[event["event_type"]]
            # Add some randomness to simulate ML model
            contribution = weight * (0.7 + random.random() * 0.6)
            score += contribution
            contributions.append({
                "feature": event["event_type"],
                "contribution": round(contribution, 2),
                "timestamp_ms": event.get("timestamp_ms", 0),
                "shap_value": round(contribution / 100, 4),
                "lime_confidence": round(0.85 + random.random() * 0.14, 3)
            })
    
    final_score = min(100.0, score)
    
    # Tri-class classification (simulated)
    if final_score < 30:
        classification = "authentic"
        xgboost_probs = {"authentic": 0.90, "ai_assisted": 0.07, "collusion": 0.03}
    elif final_score < 70:
        classification = "ai_assisted"
        xgboost_probs = {"authentic": 0.15, "ai_assisted": 0.72, "collusion": 0.13}
    else:
        classification = "ai_assisted"
        xgboost_probs = {"authentic": 0.03, "ai_assisted": 0.82, "collusion": 0.15}
    
    return {
        "score": round(final_score, 2),
        "classification": classification,
        "xgboost_probabilities": xgboost_probs,
        "dnn_binary": {"authentic": round(1 - final_score/100, 3), "copied": round(final_score/100, 3)},
        "feature_contributions": contributions,
        "shap_global": {c["feature"]: c["shap_value"] for c in contributions},
        "computed_at": datetime.utcnow().isoformat()
    }

def generate_shap_explanation(feature_contributions: List[Dict]) -> Dict:
    """Generate SHAP attribution report"""
    sorted_features = sorted(feature_contributions, key=lambda x: x["contribution"], reverse=True)
    
    return {
        "summary": f"Top contributing factor: {sorted_features[0]['feature'] if sorted_features else 'None'} ({sorted_features[0]['contribution']:.1f} pts)" if sorted_features else "No anomalies",
        "feature_importance": {f["feature"]: f["shap_value"] for f in sorted_features},
        "natural_language": [
            f"• {f['feature'].replace('_', ' ').title()}: contributed {f['contribution']:.1f} points to suspicion score"
            for f in sorted_features[:5]
        ],
        "total_features_analyzed": 47,
        "significant_features": len(sorted_features),
        "framework": "SHAP v0.41 (Shapley Additive Explanations)"
    }

def generate_lime_explanation(event: Dict, suspicion_score: float) -> Dict:
    """Generate LIME instance-level explanation"""
    return {
        "instance_id": event.get("id", str(uuid.uuid4())),
        "event_type": event.get("event_type", "unknown"),
        "local_confidence": round(0.85 + random.random() * 0.14, 3),
        "decision_boundary": 0.70,
        "instance_score": round(suspicion_score / 100, 3),
        "closest_authentic_example": f"dist={round(random.uniform(0.2, 0.8), 3)}",
        "natural_language": f"This specific {event.get('event_type', 'event')} crossed the threshold with high local confidence based on surrounding behavioral context.",
        "framework": "LIME v0.2.0 (Local Interpretable Model-agnostic Explanations)"
    }
