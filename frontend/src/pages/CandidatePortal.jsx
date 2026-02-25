import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Editor from "@monaco-editor/react";
import { sessionAPI, TelemetrySocket } from "../api";
import { COLORS } from "../utils/theme";
import { Badge } from "../components/ui";
import { motion, AnimatePresence } from "framer-motion";
import toast, { Toaster } from 'react-hot-toast';
import { ShieldAlert } from "lucide-react";

const CandidatePortal = () => {
    const navigate = useNavigate();
    const [code, setCode] = useState(`def two_sum(nums: list[int], target: int) -> list[int]:
    """
    Find two numbers that add up to target.
    Return their indices.
    """
    # Your solution here
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []

# Example usage:
# two_sum([2, 7, 11, 15], 9) → [0, 1]`);
    const [output, setOutput] = useState("");
    const [running, setRunning] = useState(false);
    const [timeLeft, setTimeLeft] = useState(3600);
    const [suspicion, setSuspicion] = useState(8);
    const [cogLoad, setCogLoad] = useState("HIGH");
    const [biometric, setBiometric] = useState("VERIFIED");
    const [testFinished, setTestFinished] = useState(false);
    const [needsCalibration, setNeedsCalibration] = useState(true);
    const [activeQ, setActiveQ] = useState(0);
    const [answers, setAnswers] = useState({});
    const wsRef = useRef(null);
    const sessionId = "demo-session-uuid"; // Fake session ID for demo

    useEffect(() => {
        const timer = setInterval(() => setTimeLeft(t => Math.max(0, t - 1)), 1000);

        // Connect telemetry socket on component mount
        const ws = new TelemetrySocket(
            sessionId,
            (score) => setSuspicion(Math.round(score)),
            (diff) => {
                setCogLoad(diff === "increasing" ? "CRITICAL" : diff === "high" ? "HIGH" : "NORMAL");
                // Simulate biometric failure if suspicion gets too high
                if (diff === "increasing") {
                    setBiometric("FAILED");
                }
            }
        );
        ws.connect();
        wsRef.current = ws;

        return () => {
            clearInterval(timer);
            ws.disconnect();
        };
    }, []);

    const formatTime = s => `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

    const runCode = async () => {
        setRunning(true);
        setOutput("⏳ Executing remotely in secure sandbox container...\n");
        const execPromise = sessionAPI.compile(sessionId, code, "python");

        toast.promise(
            execPromise,
            {
                loading: 'Executing code...',
                success: 'Execution complete',
                error: 'Execution failed',
            }
        );

        try {
            const res = await execPromise;
            let outStr = "";
            if (res.status === "success") {
                outStr += `✅ Execution Successful\n`;
            } else {
                outStr += `❌ Execution Terminated\n`;
            }
            outStr += `⚡ Latency: ${res.execution_time_ms}ms\n\nCompiler Output:\n`;
            outStr += res.output;
            setOutput(outStr);
        } catch (err) {
            setOutput(`⚠️ API Connection Error: ${err.message}\nEnsure the FastAPI backend is running!`);
        } finally {
            setRunning(false);
        }
    };

    const handleEditorChange = (value, ev) => {
        setCode(value || "");
        if (wsRef.current) {
            const isPaste = ev.changes.some(c => c.text.length > 50);
            if (isPaste) {
                wsRef.current.sendPasteEvent(value.length, "code_editor");
            }
            wsRef.current.sendKeystroke("typing", 50, 100);
        }
    };

    const allQuestions = [
        { type: "coding", title: "Two Sum", difficulty: "MEDIUM", tags: ["ARRAYS", "HASHMAP"] },
        { type: "mcq", q: "What is the time complexity of the HashMap-based solution to Two Sum?", opts: ["O(n²)", "O(n log n)", "O(n)", "O(1)"] },
        { type: "mcq", q: "Which data structure would you use to implement a LRU Cache?", opts: ["Array", "LinkedList + HashMap", "Binary Tree", "Stack"] },
        { type: "mcq", q: "What is the worst-case time complexity of Quicksort?", opts: ["O(n log n)", "O(n)", "O(n²)", "O(log n)"] },
        { type: "mcq", q: "Which HTTP method is idempotent?", opts: ["POST", "PATCH", "PUT", "CONNECT"] },
        { type: "mcq", q: "In Python, what is the Global Interpreter Lock (GIL)?", opts: ["A database lock", "A mechanism to prevent multiple native threads from executing Python bytecodes at once", "A type of garbage collection", "A security feature"] },
        { type: "mcq", q: "What does ACID stand for in databases?", opts: ["Atomicity, Consistency, Isolation, Durability", "Asynchronous, Concurrent, Isolated, Distributed", "Automated, Consistent, Indexed, Dynamic", "Atomic, Calculated, Inferenced, Directed"] },
        { type: "mcq", q: "Which design pattern restricts the instantiation of a class to one single instance?", opts: ["Factory Method", "Singleton", "Observer", "Decorator"] }
    ];

    const handleFinishTest = () => {
        toast.success("Assessment submitted successfully");
        setTestFinished(true);
    };

    if (testFinished) {
        return (
            <div style={{ height: "100vh", background: COLORS.bg, color: COLORS.textPrimary, fontFamily: "'DM Sans', sans-serif", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <div style={{ textAlign: "center", maxWidth: 600 }}>
                    <div style={{ width: 64, height: 64, borderRadius: "50%", background: COLORS.successDim, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}>
                        <span style={{ fontSize: 32 }}>✓</span>
                    </div>
                    <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 16 }}>Assessment Completed</h1>
                    <p style={{ color: COLORS.textSecondary, fontSize: 16, lineHeight: 1.6, marginBottom: 32 }}>
                        Your responses and behavioral telemetry have been securely transmitted to the evaluator. You may now close this window or return to the landing page.
                    </p>
                    <button onClick={() => navigate("/")} style={{ background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.secondary})`, border: "none", borderRadius: 8, padding: "12px 24px", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: 14 }}>
                        Return to Home
                    </button>
                </div>
            </div>
        );
    }

    if (needsCalibration) {
        return (
            <div style={{ height: "100vh", background: COLORS.bg, fontFamily: "'DM Sans', sans-serif", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <div style={{ textAlign: "center", maxWidth: 400, padding: 32, background: COLORS.bgCard, borderRadius: 12, border: `1px solid ${COLORS.border}`, boxShadow: `0 0 40px ${COLORS.warning}15` }}>
                    <ShieldAlert size={48} color={COLORS.warning} style={{ marginBottom: 16 }} />
                    <h2 style={{ color: COLORS.textPrimary, marginBottom: 12 }}>Calibration Required</h2>
                    <p style={{ color: COLORS.textSecondary, marginBottom: 24, fontSize: 14, lineHeight: 1.5 }}>You must complete the pre-flight biometric and behavioral calibration before starting the security assessment.</p>
                    <button onClick={() => navigate("/calibration")} style={{ background: COLORS.primary, color: "#000", border: "none", padding: "12px 20px", borderRadius: 6, fontWeight: 700, cursor: "pointer", width: "100%", marginBottom: 12 }}>Start Calibration Sequence</button>
                    <motion.button whileHover={{ color: COLORS.textPrimary }} onClick={() => setNeedsCalibration(false)} style={{ background: "transparent", color: COLORS.textDim, border: "none", cursor: "pointer", fontSize: 13, textDecoration: "underline" }}>Skip for demo</motion.button>
                </div>
            </div>
        );
    }

    return (
        <div style={{ height: "100vh", background: COLORS.bg, color: COLORS.textPrimary, fontFamily: "'DM Sans', sans-serif", display: "flex", flexDirection: "column" }}>
            <Toaster position="top-right" toastOptions={{
                style: { background: COLORS.bgCard, color: COLORS.textPrimary, border: `1px solid ${COLORS.border}`, fontSize: '14px', fontWeight: 600 }
            }} />
            {/* Top bar */}
            <div style={{ padding: "12px 24px", background: COLORS.bgCard, borderBottom: `1px solid ${COLORS.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <div style={{ width: 24, height: 24, background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.secondary})`, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Shield size={16} color="#fff" />
                    </div>
                    <span style={{ fontWeight: 700, fontSize: 15 }}>NeuroProctor</span>
                    <span style={{ color: COLORS.textSecondary, fontSize: 13 }}>/ Senior Python Engineer Assessment</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                    {/* Biometric status */}
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 8, height: 8, borderRadius: "50%", background: biometric === "VERIFIED" ? COLORS.success : COLORS.danger, boxShadow: `0 0 8px ${biometric === "VERIFIED" ? COLORS.success : COLORS.danger}` }} />
                        <span style={{ color: biometric === "VERIFIED" ? COLORS.success : COLORS.danger, fontSize: 12, fontWeight: 600 }}>ECG {biometric}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 8, height: 8, borderRadius: "50%", background: cogLoad === "HIGH" ? COLORS.primary : cogLoad === "CRITICAL" ? COLORS.danger : COLORS.success, boxShadow: `0 0 8px ${cogLoad === "HIGH" ? COLORS.primary : cogLoad === "CRITICAL" ? COLORS.danger : COLORS.success}` }} />
                        <span style={{ color: cogLoad === "HIGH" ? COLORS.primary : cogLoad === "CRITICAL" ? COLORS.danger : COLORS.success, fontSize: 12, fontWeight: 600 }}>BCI {cogLoad}</span>
                    </div>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 18, fontWeight: 700, color: timeLeft < 300 ? COLORS.danger : COLORS.warning }}>
                        {formatTime(timeLeft)}
                    </div>
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => navigate("/")} style={{ background: "transparent", border: `1px solid ${COLORS.border}`, borderRadius: 6, padding: "6px 14px", color: COLORS.textSecondary, cursor: "pointer", fontSize: 12, display: "flex", alignItems: "center", gap: 6 }}>
                        <LogOut size={14} /> Exit
                    </motion.button>
                </div>
            </div>

            {/* Progress bar */}
            <div style={{ height: 3, background: COLORS.border }}>
                <div style={{ height: "100%", width: "35%", background: `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.secondary})`, transition: "width 0.5s" }} />
            </div>

            <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
                {/* Left: Question panel */}
                <div style={{ width: 340, background: COLORS.bgCard, borderRight: `1px solid ${COLORS.border}`, display: "flex", flexDirection: "column", overflow: "hidden" }}>
                    {/* Question nav */}
                    <div style={{ padding: "16px", borderBottom: `1px solid ${COLORS.border}` }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.textSecondary, marginBottom: 12 }}>QUESTIONS</div>
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
                            {allQuestions.map((q, i) => {
                                const isAnswered = q.type === "coding" ? code.length > 200 : answers[i] !== undefined;
                                const isActive = activeQ === i;
                                return (
                                    <div key={i} onClick={() => setActiveQ(i)} style={{
                                        width: 32, height: 32, borderRadius: 6,
                                        border: `1px solid ${isActive ? COLORS.primary : isAnswered ? COLORS.success + "66" : COLORS.border}`,
                                        background: isActive ? COLORS.primaryDim : isAnswered ? COLORS.successDim : "transparent",
                                        display: "flex", alignItems: "center", justifyContent: "center",
                                        fontSize: 12, fontWeight: 600,
                                        color: isActive ? COLORS.primary : isAnswered ? COLORS.success : COLORS.textSecondary,
                                        cursor: "pointer", transition: "all 0.2s"
                                    }}>{i + 1}</div>
                                );
                            })}
                        </div>
                    </div>

                    <div style={{ flex: 1, overflowY: "auto", padding: "20px", position: "relative" }}>
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeQ}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.2 }}
                            >
                                {allQuestions[activeQ].type === "coding" ? (
                                    <>
                                        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                                            <Badge color="warning">{allQuestions[activeQ].difficulty}</Badge>
                                            <Badge color="primary">{allQuestions[activeQ].tags.join(" · ")}</Badge>
                                        </div>
                                        <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12, lineHeight: 1.4 }}>{allQuestions[activeQ].title}</h3>
                                        <p style={{ color: COLORS.textSecondary, fontSize: 14, lineHeight: 1.7, marginBottom: 16 }}>
                                            Given an array of integers <code style={{ color: COLORS.primary, background: COLORS.primaryDim, padding: "1px 6px", borderRadius: 4 }}>nums</code> and an integer <code style={{ color: COLORS.primary, background: COLORS.primaryDim, padding: "1px 6px", borderRadius: 4 }}>target</code>, return indices of the two numbers such that they add up to target.
                                        </p>
                                        <div style={{ background: "#00000040", borderRadius: 8, padding: 16, marginBottom: 16, fontSize: 13, fontFamily: "'Space Mono', monospace" }}>
                                            <div style={{ color: COLORS.textSecondary, marginBottom: 8 }}>Example:</div>
                                            <div style={{ color: COLORS.success }}>Input: nums = [2,7,11,15], target = 9</div>
                                            <div style={{ color: COLORS.primary }}>Output: [0,1]</div>
                                        </div>
                                        <div style={{ color: COLORS.textSecondary, fontSize: 13, marginBottom: 24 }}>
                                            <div style={{ marginBottom: 8 }}>Constraints:</div>
                                            <ul style={{ paddingLeft: 16, lineHeight: 2 }}>
                                                <li>2 ≤ nums.length ≤ 10⁴</li>
                                                <li>-10⁹ ≤ nums[i] ≤ 10⁹</li>
                                                <li>Only one valid answer exists</li>
                                            </ul>
                                        </div>
                                    </>
                                ) : (
                                    <div>
                                        <div style={{ marginBottom: 16 }}>
                                            <Badge color="primary">MULTIPLE CHOICE</Badge>
                                        </div>
                                        <p style={{ fontSize: 16, lineHeight: 1.6, marginBottom: 24 }}>{allQuestions[activeQ].q}</p>
                                        {allQuestions[activeQ].opts.map((opt, i) => {
                                            const isSelected = answers[activeQ] === i;
                                            return (
                                                <div key={i} onClick={() => {
                                                    setAnswers(prev => ({ ...prev, [activeQ]: i }));
                                                    if (activeQ < allQuestions.length - 1) setTimeout(() => setActiveQ(a => a + 1), 300);
                                                }} style={{
                                                    padding: "14px 16px", marginBottom: 10, borderRadius: 8,
                                                    border: `1px solid ${isSelected ? COLORS.primary : COLORS.border}`, cursor: "pointer",
                                                    background: isSelected ? COLORS.primaryDim : "transparent", color: COLORS.textPrimary,
                                                    fontSize: 14, transition: "all 0.2s"
                                                }}
                                                    onMouseEnter={e => { if (!isSelected) { e.currentTarget.style.background = COLORS.bgHover; e.currentTarget.style.borderColor = COLORS.primary + "44"; } }}
                                                    onMouseLeave={e => { if (!isSelected) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = COLORS.border; } }}>
                                                    <span style={{ color: isSelected ? COLORS.primary : COLORS.textSecondary, marginRight: 12, fontWeight: 700 }}>{String.fromCharCode(65 + i)}.</span>
                                                    {opt}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </motion.div>
                        </AnimatePresence>

                        <div style={{ marginTop: 20, paddingTop: 20, borderTop: `1px solid ${COLORS.border}`, display: "flex", justifyContent: "space-between" }}>
                            <motion.button
                                whileHover={{ scale: activeQ === 0 ? 1 : 1.05 }}
                                whileTap={{ scale: activeQ === 0 ? 1 : 0.95 }}
                                onClick={() => setActiveQ(a => Math.max(0, a - 1))}
                                disabled={activeQ === 0}
                                style={{ background: "transparent", border: `1px solid ${COLORS.border}`, borderRadius: 6, padding: "8px 16px", color: activeQ === 0 ? COLORS.textDim : COLORS.textPrimary, cursor: activeQ === 0 ? "not-allowed" : "pointer", fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
                                <ChevronLeft size={16} /> Previous
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => { if (activeQ < allQuestions.length - 1) setActiveQ(a => a + 1); else handleFinishTest(); }}
                                style={{ background: activeQ === allQuestions.length - 1 ? COLORS.successDim : COLORS.primaryDim, border: `1px solid ${activeQ === allQuestions.length - 1 ? COLORS.success : COLORS.primary}44`, borderRadius: 6, padding: "8px 16px", color: activeQ === allQuestions.length - 1 ? COLORS.success : COLORS.primary, cursor: "pointer", fontSize: 13, fontWeight: 700, display: "flex", alignItems: "center", gap: 6 }}>
                                {activeQ === allQuestions.length - 1 ? <>Finish Test <CheckCircle size={16} /></> : <>Next <ChevronRight size={16} /></>}
                            </motion.button>
                        </div>
                    </div>
                </div>

                {/* Center: Editor */}
                {allQuestions[activeQ].type === "coding" ? (
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
                        {/* Editor toolbar */}
                        <div style={{ padding: "10px 20px", borderBottom: `1px solid ${COLORS.border}`, display: "flex", gap: 12, alignItems: "center" }}>
                            {["Python", "Java", "SQL"].map(lang => (
                                <span key={lang} style={{
                                    fontSize: 12, fontWeight: 600, padding: "4px 12px", borderRadius: 6,
                                    background: lang === "Python" ? COLORS.primaryDim : "transparent",
                                    color: lang === "Python" ? COLORS.primary : COLORS.textSecondary,
                                    cursor: "pointer", border: lang === "Python" ? `1px solid ${COLORS.primary}44` : "1px solid transparent"
                                }}>{lang}</span>
                            ))}
                            <span style={{ marginLeft: "auto", color: COLORS.textSecondary, fontSize: 12 }}>Cognitive Load: </span>
                            <span style={{ color: cogLoad === "HIGH" ? COLORS.primary : cogLoad === "CRITICAL" ? COLORS.danger : COLORS.success, fontSize: 12, fontWeight: 700 }}>{cogLoad} ●</span>
                        </div>

                        {/* Code editor (Monaco) */}
                        <div style={{ flex: 1, overflow: "hidden", position: "relative" }}>
                            <Editor
                                height="100%"
                                language="python"
                                theme="vs-dark"
                                value={code}
                                onChange={handleEditorChange}
                                options={{
                                    minimap: { enabled: false },
                                    fontSize: 14,
                                    fontFamily: "'Space Mono', monospace",
                                    fontLigatures: true,
                                    scrollBeyondLastLine: false,
                                    smoothScrolling: true,
                                    cursorBlinking: "smooth",
                                    cursorSmoothCaretAnimation: "on",
                                    formatOnPaste: true,
                                }}
                            />
                        </div>

                        {/* Output */}
                        <div style={{ height: 160, borderTop: `1px solid ${COLORS.border}`, background: "#020810", padding: "12px 20px", overflow: "auto" }}>
                            <div style={{ display: "flex", gap: 12, marginBottom: 10 }}>
                                <button onClick={runCode} disabled={running} style={{
                                    background: running ? COLORS.border : `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.secondary})`,
                                    border: "none", borderRadius: 6, padding: "8px 20px",
                                    color: "#fff", fontWeight: 700, cursor: running ? "default" : "pointer", fontSize: 13
                                }}>
                                    {running ? "⏳ Running..." : "▶ Run Code"}
                                </button>
                                <span style={{ color: COLORS.textSecondary, fontSize: 12, alignSelf: "center" }}>Isolated sandbox • Python 3.12 • 5s timeout</span>
                            </div>
                            <pre style={{ margin: 0, fontFamily: "'Space Mono', monospace", fontSize: 12, color: output.includes("✅") ? COLORS.success : COLORS.textPrimary, lineHeight: 1.6 }}>
                                {output || "// Output will appear here after running code"}
                            </pre>
                        </div>
                    </div>
                ) : (
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#020810" }}>
                        <div style={{ textAlign: "center", opacity: 0.5 }}>
                            <div style={{ fontSize: 64, marginBottom: 16 }}>📝</div>
                            <div style={{ fontSize: 18, fontWeight: 700 }}>Multiple Choice Question</div>
                            <div style={{ color: COLORS.textSecondary, fontSize: 14, marginTop: 8 }}>Select the best answer from the left panel.</div>
                        </div>
                    </div>
                )}

                {/* Right: Status panel */}
                <div style={{ width: 280, background: COLORS.bgCard, borderLeft: `1px solid ${COLORS.border}`, padding: "20px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 20 }}>
                    {/* Biometric status */}
                    <div>
                        <div style={{ color: COLORS.textSecondary, fontSize: 11, letterSpacing: 1, marginBottom: 12, textTransform: "uppercase" }}>Continuous Auth</div>
                        {[
                            { label: "ECG Biometric", status: biometric, color: biometric === "VERIFIED" ? COLORS.success : COLORS.danger },
                            { label: "Keystroke Dynamics", status: suspicion > 70 ? "FAILED" : suspicion > 40 ? "ANOMALOUS" : "VERIFIED", color: suspicion > 70 ? COLORS.danger : suspicion > 40 ? COLORS.warning : COLORS.success },
                            { label: "BCI / EEG", status: cogLoad, color: cogLoad === "CRITICAL" ? COLORS.danger : COLORS.primary },
                            { label: "Facial Landmarks", status: "Active", color: COLORS.primary },
                        ].map(({ label, status, color }) => (
                            <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10, padding: "8px 12px", background: `${color}08`, borderRadius: 8, border: `1px solid ${color}22` }}>
                                <span style={{ fontSize: 12, color: COLORS.textSecondary }}>{label}</span>
                                <span style={{ fontSize: 11, fontWeight: 700, color }}>{status}</span>
                            </div>
                        ))}
                    </div>

                    {/* Progress */}
                    <div>
                        <div style={{ color: COLORS.textSecondary, fontSize: 11, letterSpacing: 1, marginBottom: 12, textTransform: "uppercase" }}>Progress</div>
                        <div style={{ marginBottom: 8 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                                <span style={{ fontSize: 12, color: COLORS.textSecondary }}>Questions</span>
                                <span style={{ fontSize: 12, color: COLORS.textPrimary, fontWeight: 600 }}>{Object.keys(answers).length + (code.length > 200 ? 1 : 0)} / {allQuestions.length}</span>
                            </div>
                            <div style={{ height: 4, background: COLORS.border, borderRadius: 2 }}>
                                <div style={{ height: "100%", width: `${((Object.keys(answers).length + (code.length > 200 ? 1 : 0)) / allQuestions.length) * 100}%`, background: `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.secondary})`, transition: "width 0.3s", borderRadius: 2 }} />
                            </div>
                        </div>
                        <div>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                                <span style={{ fontSize: 12, color: COLORS.textSecondary }}>Current Score</span>
                                <span style={{ fontSize: 12, color: COLORS.success, fontWeight: 600 }}>78%</span>
                            </div>
                            <div style={{ height: 4, background: COLORS.border, borderRadius: 2 }}>
                                <div style={{ height: "100%", width: "78%", background: COLORS.success, borderRadius: 2 }} />
                            </div>
                        </div>
                    </div>

                    {/* AI tutor note */}
                    <div style={{ background: `${COLORS.secondary}10`, border: `1px solid ${COLORS.secondary}33`, borderRadius: 10, padding: 14 }}>
                        <div style={{ fontSize: 11, color: COLORS.secondary, fontWeight: 700, marginBottom: 8 }}>🤖 AI TUTOR</div>
                        <p style={{ fontSize: 12, color: COLORS.textSecondary, lineHeight: 1.6, margin: 0 }}>
                            Good solution! Your HashMap approach has O(n) time complexity. Consider the edge case where the same element can't be used twice.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CandidatePortal;
