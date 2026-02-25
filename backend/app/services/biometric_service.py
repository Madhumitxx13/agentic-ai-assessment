from typing import List, Dict

def simulate_ecg_morphology(enrolled_profile: List[float], current_sample: List[float]) -> Dict:
    """
    Simulate ECG morphological comparison.
    In production: Deep learning bio-signature matcher via Frontiers Digital Health method.
    """
    if not enrolled_profile or not current_sample:
        return {"verified": False, "confidence": 0.0, "reason": "No baseline profile"}
    
    # Compute simple correlation
    n = min(len(enrolled_profile), len(current_sample))
    if n == 0:
        return {"verified": False, "confidence": 0.0, "reason": "Empty samples"}
    
    mean_enrolled = sum(enrolled_profile[:n]) / n
    mean_current = sum(current_sample[:n]) / n
    
    deviation = abs(mean_enrolled - mean_current) / (abs(mean_enrolled) + 0.001)
    confidence = max(0.0, 1.0 - deviation * 2)
    
    return {
        "verified": confidence > 0.85,
        "confidence": round(confidence, 3),
        "deviation_pct": round(deviation * 100, 2),
        "liveness_confirmed": True,  # ECG inherently confirms liveness
        "reason": "ECG morphology verified" if confidence > 0.85 else "P-QRS-T wave morphology mismatch"
    }

def analyze_cognitive_load(eeg_alpha: float, eeg_beta: float, eeg_theta: float) -> str:
    """
    Classify EEG cognitive load state.
    In production: Deep CNN on raw EEG signal.
    """
    # Theta dominant = high working memory load
    # Alpha dominant = relaxed/low load
    # Beta dominant = active thinking
    
    if eeg_theta > 0.5 and eeg_beta > 0.3:
        return "high"
    elif eeg_alpha > 0.6:
        return "low"
    else:
        return "medium"
