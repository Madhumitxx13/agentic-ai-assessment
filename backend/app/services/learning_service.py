def adaptive_difficulty(current_score: float, time_pressure: float, cognitive_load: str) -> int:
    """
    Simplified RL-based difficulty adaptation.
    In production: PPO agent with state vector → action mapping.
    """
    # Target candidate in "flow" zone (score around 0.65-0.75)
    performance_gap = current_score - 0.70
    
    if cognitive_load == "high" and current_score > 0.75:
        return min(10, 7)  # Increase difficulty
    elif cognitive_load == "low" and current_score < 0.50:
        return max(1, 3)   # Decrease difficulty
    elif performance_gap > 0.1:
        return min(10, 6)  # Slightly harder
    elif performance_gap < -0.15:
        return max(1, 4)   # Slightly easier
    else:
        return 5  # Maintain current difficulty
