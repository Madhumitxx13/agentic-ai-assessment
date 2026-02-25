"""
NeuroProctor — Context-Aware Semantic Suspicion Detection Service
Deep semantic analysis for detecting AI-generated code, style anomalies,
peer collusion, and code provenance through fingerprinting.
"""

import uuid
import random
import hashlib
from typing import Dict, List, Any, Optional
from datetime import datetime


# ─── AI CODE PATTERN DATABASE (Simulated Vector DB) ──────────────────────────

AI_CODE_PATTERNS = [
    {"pattern": "list comprehension with enumerate", "source": "ChatGPT", "frequency": 0.73},
    {"pattern": "hashmap two-pass solution", "source": "GitHub Copilot", "frequency": 0.81},
    {"pattern": "sliding window with deque", "source": "Claude", "frequency": 0.67},
    {"pattern": "recursive with memoization decorator", "source": "ChatGPT", "frequency": 0.79},
    {"pattern": "dp table bottom-up fill", "source": "GitHub Copilot", "frequency": 0.85},
    {"pattern": "binary search with bisect", "source": "Gemini", "frequency": 0.62},
    {"pattern": "defaultdict with lambda", "source": "ChatGPT", "frequency": 0.71},
    {"pattern": "generator expression chain", "source": "Claude", "frequency": 0.58},
]

STYLE_MARKERS = {
    "ai_generated": [
        "Overly consistent variable naming (camelCase throughout)",
        "Verbose docstrings with parameter types inline",
        "No debugging artifacts (no commented-out code or print statements)",
        "Perfect PEP-8 compliance without any linting errors",
        "Use of advanced stdlib functions uncommon in interview settings",
    ],
    "human_authored": [
        "Mixed naming conventions",
        "Sparse or absent documentation",
        "Debugging remnants present",
        "Minor style inconsistencies",
        "Iterative refinement visible in code structure",
    ],
}


def analyze_code_provenance(code: str, session_id: str = "") -> Dict:
    """
    Simulate vector similarity against known AI-generated code patterns (LeakSweep).
    In production: Pinecone/Weaviate vector search against AI code fingerprint database.
    """
    if not code:
        return {"error": "No code provided"}

    code_hash = hashlib.sha256(code.encode()).hexdigest()[:16]
    code_length = len(code)

    # Simulate pattern matching
    matched_patterns = []
    for pattern in AI_CODE_PATTERNS:
        # Simulate similarity score based on code characteristics
        similarity = round(random.uniform(0.15, 0.95), 3)
        if similarity > 0.60:
            matched_patterns.append({
                "pattern": pattern["pattern"],
                "suspected_source": pattern["source"],
                "similarity_score": similarity,
                "confidence": round(similarity * 0.95, 3),
            })

    matched_patterns.sort(key=lambda p: p["similarity_score"], reverse=True)

    # Overall provenance scoring
    if matched_patterns:
        max_similarity = matched_patterns[0]["similarity_score"]
        avg_similarity = sum(p["similarity_score"] for p in matched_patterns) / len(matched_patterns)
    else:
        max_similarity = 0
        avg_similarity = 0

    ai_probability = round(min(1.0, max_similarity * 0.7 + avg_similarity * 0.3), 3)

    return {
        "session_id": session_id,
        "code_fingerprint": code_hash,
        "code_length": code_length,
        "ai_probability": ai_probability,
        "classification": "ai_generated" if ai_probability > 0.7 else "possibly_ai" if ai_probability > 0.4 else "likely_human",
        "matched_patterns": matched_patterns[:5],
        "leaksweep_score": round(ai_probability * 100, 1),
        "suspected_source": matched_patterns[0]["suspected_source"] if matched_patterns else "unknown",
        "vector_db_matches": len(matched_patterns),
        "analyzed_at": datetime.utcnow().isoformat(),
    }


def detect_style_anomaly(code: str, baseline_style: Optional[Dict] = None) -> Dict:
    """
    Check if code style suddenly shifts mid-session.
    In production: AST-based style fingerprinting with temporal drift detection.
    """
    if not code:
        return {"error": "No code provided"}

    lines = code.strip().split("\n")
    total_lines = len(lines)

    # Simulated style analysis
    style_features = {
        "naming_convention": random.choice(["snake_case", "camelCase", "mixed"]),
        "avg_line_length": round(sum(len(l) for l in lines) / max(total_lines, 1), 1),
        "blank_line_ratio": round(sum(1 for l in lines if not l.strip()) / max(total_lines, 1), 3),
        "comment_ratio": round(sum(1 for l in lines if l.strip().startswith("#")) / max(total_lines, 1), 3),
        "has_docstrings": any('"""' in l or "'''" in l for l in lines),
        "has_type_hints": any("->" in l or ": " in l for l in lines),
        "indentation_style": "4_spaces",
        "max_nesting_depth": random.randint(1, 5),
        "function_count": sum(1 for l in lines if l.strip().startswith("def ")),
        "import_count": sum(1 for l in lines if l.strip().startswith("import ") or l.strip().startswith("from ")),
    }

    # Detect anomaly markers
    detected_markers = []
    style_type = random.choice(["ai_generated", "human_authored"])
    markers = STYLE_MARKERS[style_type]
    detected_markers = random.sample(markers, min(3, len(markers)))

    # Style consistency score (0 = completely different from baseline, 1 = identical)
    consistency_score = round(random.uniform(0.3, 0.95), 3)

    # Temporal drift segments
    segments = []
    segment_size = max(total_lines // 4, 1)
    for i in range(min(4, total_lines)):
        segments.append({
            "segment": f"lines_{i * segment_size + 1}_to_{(i + 1) * segment_size}",
            "style_fingerprint": hashlib.md5(f"seg_{i}_{code[:50]}".encode()).hexdigest()[:8],
            "consistency_with_baseline": round(random.uniform(0.4, 0.99), 3),
            "drift_detected": random.random() > 0.7,
        })

    drift_points = [s for s in segments if s["drift_detected"]]

    return {
        "style_features": style_features,
        "detected_markers": detected_markers,
        "predicted_authorship": style_type.replace("_", " ").title(),
        "consistency_score": consistency_score,
        "segments": segments,
        "drift_detected": len(drift_points) > 0,
        "drift_points": drift_points,
        "anomaly_level": "high" if consistency_score < 0.5 else "medium" if consistency_score < 0.7 else "low",
        "analyzed_at": datetime.utcnow().isoformat(),
    }


def compute_semantic_similarity(code: str, reference_type: str = "ai_templates") -> Dict:
    """
    Compute similarity score between candidate's code and known AI templates.
    In production: Sentence-BERT/CodeBERT embeddings with cosine similarity.
    """
    if not code:
        return {"error": "No code provided"}

    # Simulated similarity computations
    comparisons = [
        {"source": "ChatGPT-4 Pattern Library", "similarity": round(random.uniform(0.20, 0.92), 3), "matched_snippets": random.randint(0, 5)},
        {"source": "GitHub Copilot Fingerprints", "similarity": round(random.uniform(0.15, 0.88), 3), "matched_snippets": random.randint(0, 4)},
        {"source": "Claude Code Templates", "similarity": round(random.uniform(0.10, 0.85), 3), "matched_snippets": random.randint(0, 3)},
        {"source": "Stack Overflow Top Answers", "similarity": round(random.uniform(0.25, 0.78), 3), "matched_snippets": random.randint(0, 6)},
        {"source": "LeetCode Solution Database", "similarity": round(random.uniform(0.30, 0.95), 3), "matched_snippets": random.randint(1, 8)},
    ]

    comparisons.sort(key=lambda c: c["similarity"], reverse=True)
    max_similarity = comparisons[0]["similarity"]

    return {
        "code_length": len(code),
        "reference_type": reference_type,
        "comparisons": comparisons,
        "max_similarity": max_similarity,
        "highest_match_source": comparisons[0]["source"],
        "alert_level": "critical" if max_similarity > 0.80 else "warning" if max_similarity > 0.60 else "info",
        "embedding_model": "CodeBERT-base (microsoft/codebert-base)",
        "vector_dimensions": 768,
        "analyzed_at": datetime.utcnow().isoformat(),
    }


def detect_collusion_patterns(session_id: str, code: str) -> Dict:
    """
    Cross-reference code across concurrent sessions for structural similarity.
    In production: AST-diff and structural hash comparison across live sessions.
    """
    # Simulated concurrent sessions
    concurrent_sessions = [
        {"session_id": f"sess_{uuid.uuid4().hex[:8]}", "candidate": "Candidate A", "structural_similarity": round(random.uniform(0.05, 0.45), 3)},
        {"session_id": f"sess_{uuid.uuid4().hex[:8]}", "candidate": "Candidate B", "structural_similarity": round(random.uniform(0.02, 0.38), 3)},
        {"session_id": f"sess_{uuid.uuid4().hex[:8]}", "candidate": "Candidate C", "structural_similarity": round(random.uniform(0.01, 0.55), 3)},
        {"session_id": f"sess_{uuid.uuid4().hex[:8]}", "candidate": "Candidate D", "structural_similarity": round(random.uniform(0.03, 0.30), 3)},
        {"session_id": f"sess_{uuid.uuid4().hex[:8]}", "candidate": "Candidate E", "structural_similarity": round(random.uniform(0.08, 0.62), 3)},
    ]

    concurrent_sessions.sort(key=lambda s: s["structural_similarity"], reverse=True)

    # Flag high-similarity pairs
    collusion_suspects = [s for s in concurrent_sessions if s["structural_similarity"] > 0.40]

    # Build collusion matrix data
    matrix_data = []
    names = ["Current"] + [s["candidate"] for s in concurrent_sessions]
    for i, name_i in enumerate(names):
        row = {"candidate": name_i}
        for j, name_j in enumerate(names):
            if i == j:
                row[name_j] = 1.0
            elif i == 0:
                row[name_j] = concurrent_sessions[j - 1]["structural_similarity"]
            elif j == 0:
                row[name_j] = concurrent_sessions[i - 1]["structural_similarity"]
            else:
                row[name_j] = round(random.uniform(0.02, 0.25), 3)
        matrix_data.append(row)

    return {
        "session_id": session_id,
        "concurrent_sessions_analyzed": len(concurrent_sessions),
        "comparisons": concurrent_sessions,
        "collusion_detected": len(collusion_suspects) > 0,
        "collusion_suspects": collusion_suspects,
        "collusion_probability": round(max(s["structural_similarity"] for s in concurrent_sessions), 3),
        "matrix_data": matrix_data,
        "analysis_method": "AST structural hashing + Tree-edit distance",
        "analyzed_at": datetime.utcnow().isoformat(),
    }


def generate_semantic_timeline(session_id: str) -> Dict:
    """Produce a temporal map of semantic risk events."""
    events = []
    for i in range(random.randint(5, 12)):
        minute = i * random.randint(2, 5)
        event_type = random.choice([
            "style_shift", "ai_pattern_match", "complexity_spike",
            "semantic_similarity_alert", "naming_convention_change",
            "import_style_change", "comment_density_shift"
        ])
        severity = random.choice(["low", "medium", "high", "critical"])
        events.append({
            "time_offset_s": minute * 60,
            "time_label": f"{minute}:00",
            "event_type": event_type,
            "severity": severity,
            "description": _semantic_event_description(event_type),
            "confidence": round(random.uniform(0.65, 0.98), 3),
            "semantic_score_delta": round(random.uniform(-5, 25), 1),
        })

    events.sort(key=lambda e: e["time_offset_s"])

    return {
        "session_id": session_id,
        "total_events": len(events),
        "timeline": events,
        "peak_risk_time": max(events, key=lambda e: e["semantic_score_delta"])["time_label"] if events else "N/A",
        "overall_semantic_risk": round(sum(e["semantic_score_delta"] for e in events) / max(len(events), 1), 1),
        "generated_at": datetime.utcnow().isoformat(),
    }


def _semantic_event_description(event_type: str) -> str:
    """Generate descriptive text for a semantic event."""
    descriptions = {
        "style_shift": "Coding style shifted significantly — variable naming convention changed from snake_case to camelCase",
        "ai_pattern_match": "Code segment matched known AI-generated pattern with high confidence (CodeBERT embedding similarity > 0.85)",
        "complexity_spike": "Algorithmic complexity jumped from O(n²) brute force to optimal O(n) solution without visible iteration",
        "semantic_similarity_alert": "Submitted code has high semantic overlap with ChatGPT-4 training output for this problem class",
        "naming_convention_change": "Variable naming shifted from abbreviated (e.g., 'n', 'arr') to descriptive (e.g., 'num_elements', 'sorted_array')",
        "import_style_change": "Import pattern changed from individual imports to wildcard imports mid-session",
        "comment_density_shift": "Code section has 3x higher comment density than previous sections — inconsistent with single-author patterns",
    }
    return descriptions.get(event_type, f"Semantic anomaly detected: {event_type}")
