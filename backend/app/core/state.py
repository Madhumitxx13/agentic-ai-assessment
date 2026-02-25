from typing import Dict, List, Any
from fastapi import WebSocket

# ─── IN-MEMORY DATA STORES (Replace with PostgreSQL + MongoDB in production) ──

QUESTIONS_DB = {
    "python": [
        {
            "id": "q1", "type": "coding", "difficulty": 3, "language": "python",
            "title": "Two Sum",
            "description": "Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to target.",
            "starter_code": "def two_sum(nums: list[int], target: int) -> list[int]:\n    # Your solution here\n    pass",
            "test_cases": [
                {"input": {"nums": [2, 7, 11, 15], "target": 9}, "expected": [0, 1]},
                {"input": {"nums": [3, 2, 4], "target": 6}, "expected": [1, 2]},
                {"input": {"nums": [3, 3], "target": 6}, "expected": [0, 1]},
            ],
            "optimal_complexity": "O(n)",
            "tags": ["arrays", "hashmap"]
        },
        {
            "id": "q2", "type": "coding", "difficulty": 6, "language": "python",
            "title": "Longest Palindromic Substring",
            "description": "Given a string `s`, return the longest palindromic substring in `s`.",
            "starter_code": "def longest_palindrome(s: str) -> str:\n    # Your solution here\n    pass",
            "test_cases": [
                {"input": {"s": "babad"}, "expected": "bab"},
                {"input": {"s": "cbbd"}, "expected": "bb"},
                {"input": {"s": "a"}, "expected": "a"},
            ],
            "optimal_complexity": "O(n²)",
            "tags": ["strings", "dynamic-programming"]
        },
        {
            "id": "q3", "type": "coding", "difficulty": 9, "language": "python",
            "title": "Word Ladder II",
            "description": "Find all shortest transformation sequences from beginWord to endWord, such that only one letter can be changed at a time and each transformed word must exist in the word list.",
            "starter_code": "def find_ladders(beginWord: str, endWord: str, wordList: list[str]) -> list[list[str]]:\n    # Your solution here\n    pass",
            "test_cases": [],
            "optimal_complexity": "O(N² × M)",
            "tags": ["bfs", "graph", "backtracking"]
        },
    ],
    "mcq": [
        {
            "id": "m1", "type": "mcq", "difficulty": 2,
            "question": "What is the time complexity of HashMap lookup in Python (dict)?",
            "options": ["O(n)", "O(log n)", "O(1) average", "O(n²)"],
            "correct": 2,
            "explanation": "Python dict uses a hash table with O(1) average-case lookup. Worst case is O(n) due to hash collisions."
        },
        {
            "id": "m2", "type": "mcq", "difficulty": 5,
            "question": "Which algorithm is MOST appropriate for finding the shortest path in a weighted directed graph with negative edge weights?",
            "options": ["Dijkstra's Algorithm", "Bellman-Ford Algorithm", "A* Search", "BFS"],
            "correct": 1,
            "explanation": "Bellman-Ford handles negative edge weights and detects negative cycles. Dijkstra fails with negative weights."
        },
    ]
}

USERS_DB = {
    "candidate@demo.com": {"id": "u1", "role": "candidate", "name": "Demo Candidate", "password": "demo123"},
    "evaluator@demo.com": {"id": "u2", "role": "evaluator", "name": "Dr. Sarah Evaluator", "password": "demo123"},
    "admin@demo.com": {"id": "u3", "role": "admin", "name": "Platform Admin", "password": "demo123"},
}

# ─── GLOBAL STATE BUFFERS ──────────────────────────────────────────────────
# These replace app.state to allow easy importing across routers
# (To be replaced by Redis / PostgreSQL)

sessions_store: Dict[str, Any] = {}
telemetry_buffer_store: Dict[str, List[Any]] = {}
biometric_profiles_store: Dict[str, Any] = {}
active_connections_store: Dict[str, List[WebSocket]] = {}
