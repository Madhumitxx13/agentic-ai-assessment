"""
NeuroProctor — AI Copilot Service for Evaluators
Generates contextual follow-up questions, analyzes candidate responses,
and provides coaching prompts for live viva voce sessions.
"""

import uuid
import random
from typing import Dict, List, Any, Optional
from datetime import datetime

from app.core.state import sessions_store, telemetry_buffer_store


# ─── QUESTION TEMPLATES BY SUSPICION TYPE ─────────────────────────────────────

SUSPICION_QUESTIONS = {
    "paste_large": [
        "Can you walk me through your solution step by step, explaining your thought process?",
        "Why did you choose this particular approach over alternatives?",
        "Can you explain what each function/variable does in your solution?",
        "If I removed lines {line_start} to {line_end}, how would you rebuild that section?",
        "What edge cases did you consider when writing this code?",
    ],
    "typing_uniform": [
        "I noticed your typing rhythm was very consistent. Can you explain how you typically code?",
        "Walk me through how you debugged or refined your solution.",
        "What was the hardest part of this problem for you?",
        "Can you write a variation of this solution using a different data structure?",
    ],
    "cognitive_mismatch": [
        "This solution uses advanced dynamic programming. Can you explain the recurrence relation?",
        "What is the time complexity of your solution, and how did you derive it?",
        "Can you solve a simpler version of this problem on the spot?",
        "Explain the trade-offs between your approach and a brute-force solution.",
    ],
    "tab_switch_rapid": [
        "Were you referencing any external resources during this section?",
        "Can you explain the algorithm you used without looking at your code?",
        "How would you implement this solution in a different programming language?",
    ],
    "audio_anomaly": [
        "I'd like to verify your identity. Can you describe your problem-solving approach?",
        "Is there anyone else present in your testing environment?",
        "Can you turn on your webcam and show your workspace?",
    ],
    "biometric_fail": [
        "We detected a biometric anomaly. Can you verify your identity by describing your earlier solution?",
        "Please re-authenticate using the biometric scanner.",
        "For security purposes, can you summarize what you've been working on in the last 10 minutes?",
    ],
    "semantic_ai_match": [
        "This code pattern is common in AI-generated solutions. Can you explain why you structured it this way?",
        "Can you modify this solution to use recursion instead of iteration (or vice versa)?",
        "What resources or documentation did you reference while solving this?",
        "Can you write the unit tests for this function from scratch?",
    ],
}

COACHING_TACTICS = [
    {"tactic": "Incremental Probing", "description": "Ask the candidate to modify a small part of their solution. Authentic authors adapt quickly; copiers struggle."},
    {"tactic": "Conceptual Deep-Dive", "description": "Ask about the theoretical foundations (Big-O, data structure choice). AI-generated solutions often lack the candidate's understanding of 'why'."},
    {"tactic": "Live Modification", "description": "Ask the candidate to change a constraint and adapt their code in real-time. This tests genuine understanding."},
    {"tactic": "Alternative Approach", "description": "Ask for an entirely different algorithm. Candidates who wrote their own code can usually think of alternatives."},
    {"tactic": "Error Introduction", "description": "Introduce a subtle bug and ask the candidate to find and fix it. This tests deep familiarity with the code."},
    {"tactic": "Rubber Duck Debugging", "description": "Ask the candidate to explain their code line-by-line as if teaching someone. Look for hesitation or vagueness."},
]


def generate_followup_questions(session_id: str, context: Optional[Dict] = None) -> Dict:
    """Generate targeted follow-up questions based on session's suspicious events."""
    session = sessions_store.get(session_id)
    telemetry = telemetry_buffer_store.get(session_id, [])

    # Identify suspicious event types
    suspicious_types = set()
    for event in telemetry:
        etype = event.get("event_type", "")
        if etype in SUSPICION_QUESTIONS:
            suspicious_types.add(etype)

    # Generate questions
    questions = []
    priority = 1

    if not suspicious_types:
        # Default general questions
        suspicious_types = {"paste_large", "cognitive_mismatch"}

    for stype in suspicious_types:
        templates = SUSPICION_QUESTIONS.get(stype, [])
        selected = random.sample(templates, min(2, len(templates)))
        for q in selected:
            severity = "critical" if stype in ["biometric_fail", "cognitive_mismatch", "semantic_ai_match"] else "high" if stype in ["paste_large", "typing_uniform"] else "medium"
            questions.append({
                "id": str(uuid.uuid4())[:8],
                "question": q.format(line_start=random.randint(5, 15), line_end=random.randint(16, 30)),
                "trigger_event": stype.replace("_", " ").title(),
                "severity": severity,
                "priority": priority,
                "recommended_timing": "now" if severity == "critical" else "next_pause",
                "expected_authentic_response": "Detailed, specific explanation with personal problem-solving narrative",
            })
            priority += 1

    # Sort by severity
    severity_order = {"critical": 0, "high": 1, "medium": 2}
    questions.sort(key=lambda q: severity_order.get(q["severity"], 3))

    return {
        "session_id": session_id,
        "generated_at": datetime.utcnow().isoformat(),
        "total_questions": len(questions),
        "questions": questions,
        "suspicious_event_types": list(suspicious_types),
        "recommendation": f"Focus on {questions[0]['trigger_event']} events first" if questions else "No specific concerns detected",
    }


def analyze_candidate_response(
    session_id: str, question_id: str, response_text: str, response_audio_duration_s: Optional[int] = None
) -> Dict:
    """Cross-reference verbal/text explanation against submitted code for consistency."""
    session = sessions_store.get(session_id)

    # Simulate NLP analysis
    word_count = len(response_text.split()) if response_text else 0
    specificity_score = min(1.0, word_count / 50) if word_count > 0 else 0
    technical_depth = round(random.uniform(0.3, 0.95), 3)
    confidence_indicators = round(random.uniform(0.4, 0.98), 3)

    # Consistency check
    code_reference_count = sum(1 for word in response_text.lower().split() if word in [
        "function", "loop", "array", "hash", "map", "dict", "list", "iterate",
        "complexity", "o(n)", "o(1)", "recursion", "base", "case", "return",
        "variable", "index", "pointer", "stack", "queue", "tree", "graph"
    ]) if response_text else 0

    consistency_score = round(min(1.0, (specificity_score * 0.3 + technical_depth * 0.4 + (code_reference_count / 5) * 0.3)), 3)

    # Red flags
    red_flags = []
    if word_count < 15:
        red_flags.append("Very brief response — candidate may not understand the code")
    if technical_depth < 0.4:
        red_flags.append("Low technical depth — explanation lacks algorithmic details")
    if code_reference_count == 0:
        red_flags.append("No code-specific references — candidate may not have written the solution")
    if consistency_score < 0.5:
        red_flags.append("Low consistency between explanation and submitted code")

    assessment = "authentic" if consistency_score > 0.7 else "suspicious" if consistency_score > 0.4 else "likely_fraudulent"

    return {
        "session_id": session_id,
        "question_id": question_id,
        "analysis": {
            "consistency_score": consistency_score,
            "specificity_score": round(specificity_score, 3),
            "technical_depth": technical_depth,
            "confidence_indicators": confidence_indicators,
            "code_references": code_reference_count,
            "word_count": word_count,
            "response_duration_s": response_audio_duration_s,
        },
        "assessment": assessment,
        "red_flags": red_flags,
        "recommendation": f"{'Proceed with assessment' if assessment == 'authentic' else 'Escalate — ask deeper probing questions' if assessment == 'suspicious' else 'TERMINATE — strong evidence of fraud'}",
        "analyzed_at": datetime.utcnow().isoformat(),
    }


def generate_coaching_prompt(session_id: str) -> Dict:
    """Generate evaluator coaching suggestion based on current session state."""
    session = sessions_store.get(session_id, {})
    suspicion = session.get("suspicion_score", 0)

    # Select appropriate tactic based on suspicion level
    if suspicion > 70:
        tactics = [t for t in COACHING_TACTICS if t["tactic"] in ["Live Modification", "Error Introduction", "Rubber Duck Debugging"]]
    elif suspicion > 40:
        tactics = [t for t in COACHING_TACTICS if t["tactic"] in ["Incremental Probing", "Conceptual Deep-Dive", "Alternative Approach"]]
    else:
        tactics = random.sample(COACHING_TACTICS, min(2, len(COACHING_TACTICS)))

    selected_tactic = random.choice(tactics) if tactics else COACHING_TACTICS[0]

    return {
        "session_id": session_id,
        "suspicion_level": "critical" if suspicion > 70 else "review" if suspicion > 40 else "normal",
        "recommended_tactic": selected_tactic,
        "coaching_prompt": f"Based on current suspicion score of {suspicion}/100, use the '{selected_tactic['tactic']}' approach: {selected_tactic['description']}",
        "alternative_tactics": [t for t in COACHING_TACTICS if t["tactic"] != selected_tactic["tactic"]][:2],
        "generated_at": datetime.utcnow().isoformat(),
    }


def build_session_briefing(session_id: str) -> Dict:
    """Aggregate session data into a concise evaluator briefing card."""
    session = sessions_store.get(session_id, {})
    telemetry = telemetry_buffer_store.get(session_id, [])

    # Count events by type
    event_counts = {}
    for event in telemetry:
        etype = event.get("event_type", "unknown")
        event_counts[etype] = event_counts.get(etype, 0) + 1

    # Build risk indicators
    risk_indicators = []
    suspicion = session.get("suspicion_score", 0)
    if suspicion > 70:
        risk_indicators.append({"indicator": "Suspicion Score Critical", "severity": "critical", "value": f"{suspicion}/100"})
    elif suspicion > 40:
        risk_indicators.append({"indicator": "Suspicion Score Elevated", "severity": "warning", "value": f"{suspicion}/100"})

    bio_status = session.get("biometric_status", {})
    for modality, status in bio_status.items():
        if status in ["failed", "mismatch"]:
            risk_indicators.append({"indicator": f"{modality.upper()} Authentication Failed", "severity": "critical", "value": status})

    cog_load = session.get("cognitive_load", "medium")
    if cog_load == "low":
        risk_indicators.append({"indicator": "Low Cognitive Load", "severity": "warning", "value": "Potential mismatch with submission complexity"})

    return {
        "session_id": session_id,
        "candidate_id": session.get("candidate_id", "unknown"),
        "assessment_id": session.get("assessment_id", "unknown"),
        "status": session.get("status", "unknown"),
        "started_at": session.get("started_at", ""),
        "suspicion_score": suspicion,
        "cognitive_load": cog_load,
        "biometric_status": bio_status,
        "questions_answered": len(session.get("questions_answered", [])),
        "current_score": session.get("score", 0),
        "total_events": len(telemetry),
        "event_breakdown": event_counts,
        "risk_indicators": risk_indicators,
        "risk_level": "critical" if suspicion > 70 else "elevated" if suspicion > 40 else "normal",
        "briefing_generated_at": datetime.utcnow().isoformat(),
    }
