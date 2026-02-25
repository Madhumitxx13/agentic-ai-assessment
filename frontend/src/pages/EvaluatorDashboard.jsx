import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar } from "recharts";
import { evaluatorAPI, semanticAPI, copilotAPI } from "../api";
import { COLORS } from "../utils/theme";
import { Badge, Card, SuspicionMeter } from "../components/ui";
import { MOCK_EVENTS, suspicionHistory, cognitiveData, shapData, radarData } from "../utils/mockData";
import { useEvaluatorStore } from "../store/useEvaluatorStore";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldAlert, CheckCircle, Home, Settings, Download, Trash2, ShieldX, Activity, MessageSquare, Cpu, GitMerge, Fingerprint } from "lucide-react";
import toast, { Toaster } from 'react-hot-toast';

const EvaluatorDashboard = () => {
    const navigate = useNavigate();
    const { candidates, selectedCandidate, setSelectedCandidate, fetchCandidates } = useEvaluatorStore();
    const [tab, setTab] = useState("timeline");
    const [semanticReport, setSemanticReport] = useState(null);
    const [copilotData, setCopilotData] = useState(null);

    // Fetch new feature data when candidate selected
    useEffect(() => {
        if (selectedCandidate) {
            // In a real app we'd fetch using selectedCandidate.id
            // Using demo calls for now
            semanticAPI.getSessionReport(selectedCandidate.id).then(res => setSemanticReport(res)).catch(() => { });
            copilotAPI.getBriefing(selectedCandidate.id).then(brief => {
                copilotAPI.suggestQuestions(selectedCandidate.id).then(qs => {
                    setCopilotData({ briefing: brief, questions: qs.questions });
                }).catch(() => { });
            }).catch(() => { });
        } else {
            setSemanticReport(null);
            setCopilotData(null);
        }
    }, [selectedCandidate]);

    useEffect(() => {
        fetchCandidates();
        const interval = setInterval(fetchCandidates, 3000); // Poll every 3 seconds
        return () => clearInterval(interval);
    }, [fetchCandidates]);

    const statusColor = s => ({ CRITICAL: COLORS.danger, REVIEW: COLORS.warning, NORMAL: COLORS.success }[s] || COLORS.textSecondary);

    const handleClearSession = () => {
        if (!selectedCandidate) return;
        toast.success(`${selectedCandidate.name}'s session cleared.`, { icon: <CheckCircle size={20} color={COLORS.success} /> });
        setCandidates(candidates.filter(c => c.id !== selectedCandidate.id));
        if (candidates.length > 1) {
            setSelectedCandidate(candidates.filter(c => c.id !== selectedCandidate.id)[0]);
        } else {
            setSelectedCandidate(null);
        }
    };

    const handleFlagSession = () => {
        if (!selectedCandidate) return;
        toast.error(`${selectedCandidate.name}'s session terminated.`, { icon: <ShieldX size={20} color={COLORS.danger} /> });
        setCandidates(candidates.filter(c => c.id !== selectedCandidate.id));
        if (candidates.length > 1) {
            setSelectedCandidate(candidates.filter(c => c.id !== selectedCandidate.id)[0]);
        } else {
            setSelectedCandidate(null);
        }
    };

    return (
        <div style={{ height: "100vh", background: COLORS.bg, color: COLORS.textPrimary, fontFamily: "'DM Sans', sans-serif", display: "flex", flexDirection: "column" }}>
            <Toaster position="top-right" toastOptions={{
                style: { background: COLORS.bgCard, color: COLORS.textPrimary, border: `1px solid ${COLORS.border}`, fontSize: '14px', fontWeight: 600 }
            }} />
            {/* Top bar */}
            <div style={{ padding: "14px 24px", background: COLORS.bgCard, borderBottom: `1px solid ${COLORS.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <div style={{ width: 24, height: 24, background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.secondary})`, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Activity size={16} color="#fff" />
                    </div>
                    <span style={{ fontWeight: 700, fontSize: 15 }}>NeuroProctor</span>
                    <span style={{ color: COLORS.textSecondary, fontSize: 13 }}>Evaluator Dashboard</span>
                    {candidates.filter(c => c.status === "CRITICAL").length > 0 && (
                        <>
                            <div style={{ width: 8, height: 8, borderRadius: "50%", background: COLORS.danger, boxShadow: `0 0 8px ${COLORS.danger}`, animation: "pulse 1.5s infinite" }} />
                            <span style={{ color: COLORS.danger, fontSize: 12, fontWeight: 600 }}>{candidates.filter(c => c.status === "CRITICAL").length} CRITICAL FLAGS</span>
                        </>
                    )}
                </div>
                <div style={{ display: "flex", gap: 12 }}>
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => navigate("/admin")} style={{ background: "transparent", border: `1px solid ${COLORS.border}`, borderRadius: 6, padding: "6px 14px", color: COLORS.textSecondary, cursor: "pointer", fontSize: 12, display: "flex", alignItems: "center", gap: 6 }}>
                        <Settings size={14} /> Admin Hub
                    </motion.button>
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => navigate("/")} style={{ background: "transparent", border: `1px solid ${COLORS.border}`, borderRadius: 6, padding: "6px 14px", color: COLORS.textSecondary, cursor: "pointer", fontSize: 12, display: "flex", alignItems: "center", gap: 6 }}>
                        <Home size={14} /> Home
                    </motion.button>
                </div>
            </div>

            <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
                {/* Triage queue */}
                <div style={{ width: 320, borderRight: `1px solid ${COLORS.border}`, display: "flex", flexDirection: "column", overflow: "hidden" }}>
                    <div style={{ padding: "16px 20px", borderBottom: `1px solid ${COLORS.border}` }}>
                        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>Triage Queue</div>
                        <div style={{ fontSize: 12, color: COLORS.textSecondary }}>{candidates.length} active sessions • sorted by suspicion</div>
                    </div>
                    <div style={{ flex: 1, overflowY: "auto" }}>
                        <AnimatePresence>
                            {candidates.map(c => (
                                <motion.div
                                    key={c.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
                                    onClick={() => setSelectedCandidate(c)}
                                    style={{
                                        padding: "16px 20px", cursor: "pointer", borderBottom: `1px solid ${COLORS.border}`,
                                        background: selectedCandidate?.id === c.id ? COLORS.bgCardHover : "transparent",
                                        borderLeft: `3px solid ${selectedCandidate?.id === c.id ? statusColor(c.status) : "transparent"}`,
                                        transition: "background 0.15s, border-color 0.15s"
                                    }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                                        <div>
                                            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 2 }}>{c.name}</div>
                                            <div style={{ color: COLORS.textSecondary, fontSize: 11 }}>{c.exam}</div>
                                        </div>
                                        <Badge color={c.status === "CRITICAL" ? "danger" : c.status === "REVIEW" ? "warning" : "success"}>{c.status}</Badge>
                                    </div>
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                            <div style={{ width: 80, height: 4, background: COLORS.border, borderRadius: 2 }}>
                                                <div style={{ height: "100%", width: `${Math.min(c.suspicion, 100)}%`, background: statusColor(c.status), borderRadius: 2 }} />
                                            </div>
                                            <span style={{ fontSize: 12, fontWeight: 700, color: statusColor(c.status) }}>{c.suspicion}</span>
                                        </div>
                                        <span style={{ fontSize: 11, color: COLORS.textSecondary, fontFamily: "'Space Mono', monospace" }}>{c.time}</span>
                                    </div>
                                    <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                                        <span style={{ fontSize: 10, color: COLORS.textSecondary }}>BCI: <span style={{ color: c.cognitive === "Low" ? COLORS.danger : COLORS.success }}>{c.cognitive}</span></span>
                                        <span style={{ fontSize: 10, color: COLORS.textSecondary }}>Bio: <span style={{ color: c.biometric === "Verified" ? COLORS.success : COLORS.danger }}>{c.biometric}</span></span>
                                        {c.events > 0 && <span style={{ fontSize: 10, color: COLORS.textSecondary }}>⚠ {c.events}</span>}
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Main analysis area */}
                {selectedCandidate ? (
                    <>
                        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
                            {/* Candidate header */}
                            <div style={{ padding: "16px 24px", borderBottom: `1px solid ${COLORS.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <div>
                                    <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>{selectedCandidate.name}</div>
                                    <div style={{ color: COLORS.textSecondary, fontSize: 13 }}>{selectedCandidate.exam} • Session {selectedCandidate.time}</div>
                                </div>
                                <div style={{ display: "flex", gap: 12 }}>
                                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleClearSession} style={{ display: "flex", alignItems: "center", gap: 6, background: COLORS.successDim, border: `1px solid ${COLORS.success}44`, borderRadius: 8, padding: "10px 20px", color: COLORS.success, fontWeight: 700, cursor: "pointer", fontSize: 13 }}><CheckCircle size={16} /> Clear Session</motion.button>
                                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleFlagSession} style={{ display: "flex", alignItems: "center", gap: 6, background: COLORS.dangerDim, border: `1px solid ${COLORS.danger}44`, borderRadius: 8, padding: "10px 20px", color: COLORS.danger, fontWeight: 700, cursor: "pointer", fontSize: 13 }}><ShieldAlert size={16} /> Flag & Terminate</motion.button>
                                </div>
                            </div>

                            {/* Tabs */}
                            <div style={{ padding: "0 24px", borderBottom: `1px solid ${COLORS.border}`, display: "flex", gap: 4 }}>
                                {["timeline", "suspicion", "semantic", "biometric", "audit"].map(t => (
                                    <button key={t} onClick={() => setTab(t)} style={{
                                        padding: "12px 20px", border: "none", background: "transparent",
                                        color: tab === t ? COLORS.primary : COLORS.textSecondary,
                                        borderBottom: tab === t ? `2px solid ${COLORS.primary}` : "2px solid transparent",
                                        cursor: "pointer", fontSize: 13, fontWeight: tab === t ? 700 : 400,
                                        textTransform: "capitalize"
                                    }}>{t}</button>
                                ))}
                            </div>

                            <div style={{ flex: 1, overflowY: "auto", padding: 24 }}>
                                {tab === "timeline" && (
                                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                                        {/* Suspicion timeline */}
                                        <Card style={{ gridColumn: "1 / -1" }}>
                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                                                <div>
                                                    <div style={{ fontWeight: 700, marginBottom: 4 }}>Suspicion Score Timeline</div>
                                                    <div style={{ color: COLORS.textSecondary, fontSize: 12 }}>Real-time behavioral analysis across session</div>
                                                </div>
                                                <SuspicionMeter score={selectedCandidate.suspicion} />
                                            </div>
                                            <ResponsiveContainer width="100%" height={160}>
                                                <AreaChart data={suspicionHistory}>
                                                    <defs>
                                                        <linearGradient id="suspGrad" x1="0" y1="0" x2="0" y2="1">
                                                            <stop offset="5%" stopColor={COLORS.danger} stopOpacity={0.3} />
                                                            <stop offset="95%" stopColor={COLORS.danger} stopOpacity={0} />
                                                        </linearGradient>
                                                    </defs>
                                                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} />
                                                    <XAxis dataKey="t" stroke={COLORS.textDim} tick={{ fontSize: 10 }} />
                                                    <YAxis domain={[0, 100]} stroke={COLORS.textDim} tick={{ fontSize: 10 }} />
                                                    <Tooltip contentStyle={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 8 }} />
                                                    <Area type="monotone" dataKey="score" stroke={COLORS.danger} fill="url(#suspGrad)" strokeWidth={2} />
                                                </AreaChart>
                                            </ResponsiveContainer>
                                        </Card>

                                        {/* Cognitive load */}
                                        <Card>
                                            <div style={{ fontWeight: 700, marginBottom: 4 }}>Cognitive Load (BCI/EEG)</div>
                                            <div style={{ color: COLORS.textSecondary, fontSize: 12, marginBottom: 16 }}>Working memory intensity signal</div>
                                            <ResponsiveContainer width="100%" height={140}>
                                                <LineChart data={cognitiveData}>
                                                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} />
                                                    <XAxis dataKey="t" stroke={COLORS.textDim} tick={{ fontSize: 10 }} />
                                                    <YAxis stroke={COLORS.textDim} tick={{ fontSize: 10 }} />
                                                    <Tooltip contentStyle={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 8 }} />
                                                    <Line type="monotone" dataKey="load" stroke={COLORS.secondary} strokeWidth={2} dot={false} />
                                                </LineChart>
                                            </ResponsiveContainer>
                                            <div style={{ marginTop: 12, padding: 12, background: COLORS.dangerDim, borderRadius: 8, border: `1px solid ${COLORS.danger}33` }}>
                                                <span style={{ color: COLORS.danger, fontSize: 12, fontWeight: 700 }}>⚠ MISMATCH DETECTED</span>
                                                <div style={{ color: COLORS.textSecondary, fontSize: 11, marginTop: 4 }}>Cognitive load dropped to LOW (8%) while submitting high-complexity DP solution at 8:00m</div>
                                            </div>
                                        </Card>

                                        {/* Events list */}
                                        <Card>
                                            <div style={{ fontWeight: 700, marginBottom: 16 }}>Integrity Events ({MOCK_EVENTS.length})</div>
                                            {MOCK_EVENTS.map((ev, i) => (
                                                <div key={i} style={{ marginBottom: 12, padding: 12, background: "#00000030", borderRadius: 8, borderLeft: `3px solid ${ev.severity === "CRITICAL" ? COLORS.danger : ev.severity === "HIGH" ? COLORS.warning : COLORS.primary}` }}>
                                                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                                                        <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.textSecondary }}>{ev.time}</span>
                                                        <span style={{ fontSize: 10, color: COLORS.danger, fontWeight: 700 }}>+{ev.contribution} pts</span>
                                                    </div>
                                                    <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>{ev.type}</div>
                                                    <div style={{ fontSize: 11, color: COLORS.textSecondary, lineHeight: 1.5 }}>{ev.desc}</div>
                                                </div>
                                            ))}
                                        </Card>
                                    </div>
                                )}

                                {tab === "suspicion" && (
                                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                                        <Card style={{ gridColumn: "1 / -1", display: "flex", gap: 40, alignItems: "center" }}>
                                            <SuspicionMeter score={selectedCandidate.suspicion} />
                                            <div style={{ flex: 1 }}>
                                                <div style={{ fontSize: 24, fontWeight: 800, color: COLORS.danger, marginBottom: 8 }}>CRITICAL — Likely Cheating</div>
                                                <div style={{ color: COLORS.textSecondary, fontSize: 14, lineHeight: 1.6, marginBottom: 16 }}>
                                                    Suspicion score of {selectedCandidate.suspicion}/100 exceeds the critical threshold (70). Multiple corroborating signals detected including ECG mismatch, cognitive load anomaly, paste event timing, and audio environment violations.
                                                </div>
                                                <div style={{ display: "flex", gap: 12 }}>
                                                    <div style={{ padding: "8px 16px", background: COLORS.dangerDim, border: `1px solid ${COLORS.danger}44`, borderRadius: 8, fontSize: 12, color: COLORS.danger, fontWeight: 700 }}>XGBoost: AI-Assisted (94%)</div>
                                                    <div style={{ padding: "8px 16px", background: COLORS.warningDim, border: `1px solid ${COLORS.warning}44`, borderRadius: 8, fontSize: 12, color: COLORS.warning, fontWeight: 700 }}>DNN: Copied (91%)</div>
                                                </div>
                                            </div>
                                        </Card>

                                        {/* SHAP breakdown */}
                                        <Card>
                                            <div style={{ fontWeight: 700, marginBottom: 4 }}>SHAP Feature Attribution</div>
                                            <div style={{ color: COLORS.textSecondary, fontSize: 12, marginBottom: 16 }}>Which behaviors contributed most to suspicion score</div>
                                            {shapData.map((d, i) => (
                                                <div key={i} style={{ marginBottom: 12 }}>
                                                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                                                        <span style={{ fontSize: 12 }}>{d.feature}</span>
                                                        <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.danger }}>+{d.value} pts</span>
                                                    </div>
                                                    <div style={{ height: 6, background: COLORS.border, borderRadius: 3 }}>
                                                        <div style={{ height: "100%", width: `${(d.value / 35) * 100}%`, background: `linear-gradient(90deg, ${COLORS.danger}, ${COLORS.warning})`, borderRadius: 3 }} />
                                                    </div>
                                                </div>
                                            ))}
                                        </Card>

                                        {/* Radar */}
                                        <Card>
                                            <div style={{ fontWeight: 700, marginBottom: 4 }}>LIME Instance Analysis</div>
                                            <div style={{ color: COLORS.textSecondary, fontSize: 12, marginBottom: 16 }}>Candidate profile vs authentic baseline</div>
                                            <ResponsiveContainer width="100%" height={220}>
                                                <RadarChart data={radarData}>
                                                    <PolarGrid stroke={COLORS.border} />
                                                    <PolarAngleAxis dataKey="metric" tick={{ fill: COLORS.textSecondary, fontSize: 11 }} />
                                                    <Radar name="Candidate" dataKey="score" stroke={COLORS.danger} fill={COLORS.danger} fillOpacity={0.2} />
                                                </RadarChart>
                                            </ResponsiveContainer>
                                        </Card>
                                    </div>
                                )}

                                {tab === "semantic" && (
                                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                                        {/* Provenance */}
                                        <Card style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                                            <div style={{ fontWeight: 700 }}>Code Provenance (LeakSweep)</div>
                                            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                                                <div style={{ position: "relative", width: 100, height: 100, display: "flex", alignItems: "center", justifyContent: "center" }}>
                                                    <svg width="100" height="100" style={{ transform: "rotate(-90deg)" }}>
                                                        <circle cx="50" cy="50" r="40" fill="none" stroke={COLORS.border} strokeWidth="8" />
                                                        <circle cx="50" cy="50" r="40" fill="none" stroke={semanticReport?.provenance?.ai_probability > 0.7 ? COLORS.danger : COLORS.success} strokeWidth="8" strokeDasharray={251} strokeDashoffset={251 - (semanticReport?.provenance?.ai_probability || 0) * 251} strokeLinecap="round" />
                                                    </svg>
                                                    <div style={{ position: "absolute", textAlign: "center" }}>
                                                        <div style={{ fontSize: 20, fontWeight: 800, fontFamily: "'Space Mono', monospace" }}>{Math.round((semanticReport?.provenance?.ai_probability || 0) * 100)}%</div>
                                                    </div>
                                                </div>
                                                <div>
                                                    <div style={{ fontSize: 18, fontWeight: 700, color: semanticReport?.provenance?.ai_probability > 0.7 ? COLORS.danger : COLORS.success, marginBottom: 4 }}>{semanticReport?.provenance?.classification?.toUpperCase().replace("_", " ")}</div>
                                                    <div style={{ color: COLORS.textSecondary, fontSize: 13, lineHeight: 1.5 }}>Analysis against 8.4M known AI code patterns. Top match source: <strong style={{ color: COLORS.textPrimary }}>{semanticReport?.provenance?.suspected_source || "N/A"}</strong></div>
                                                </div>
                                            </div>
                                        </Card>

                                        {/* Style consistency */}
                                        <Card>
                                            <div style={{ fontWeight: 700, marginBottom: 16 }}>Style Consistency</div>
                                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                                                <span style={{ fontSize: 12, color: COLORS.textSecondary }}>Baseline Match</span>
                                                <span style={{ fontSize: 12, fontWeight: 700, color: (semanticReport?.style_analysis?.consistency_score || 0) > 0.7 ? COLORS.success : COLORS.warning }}>{Math.round((semanticReport?.style_analysis?.consistency_score || 0) * 100)}%</span>
                                            </div>
                                            <div style={{ height: 6, background: COLORS.border, borderRadius: 3, marginBottom: 16 }}>
                                                <div style={{ height: "100%", width: `${Math.round((semanticReport?.style_analysis?.consistency_score || 0) * 100)}%`, background: (semanticReport?.style_analysis?.consistency_score || 0) > 0.7 ? COLORS.success : COLORS.warning, borderRadius: 3 }} />
                                            </div>
                                            {semanticReport?.style_analysis?.drift_detected && (
                                                <div style={{ padding: 12, background: COLORS.warningDim, border: `1px solid ${COLORS.warning}44`, borderRadius: 8 }}>
                                                    <span style={{ color: COLORS.warning, fontSize: 12, fontWeight: 700 }}>⚠ STYLE DRIFT DETECTED</span>
                                                    <div style={{ color: COLORS.textSecondary, fontSize: 12, marginTop: 4 }}>Mid-session changes in variable naming and comment density.</div>
                                                </div>
                                            )}
                                        </Card>
                                    </div>
                                )}

                                {tab === "biometric" && (
                                    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 20 }}>
                                        {[
                                            { title: "ECG Biometric Authentication", status: "FAILED", color: COLORS.danger, detail: "P-QRS-T wave morphology mismatch detected at 12:30. Current cardiac signature does not match enrolled baseline (87.3% deviation). Biological proxy tester suspected.", score: 5 },
                                            { title: "Keystroke Dynamics", status: "ANOMALOUS", color: COLORS.warning, detail: "Typing cadence shows uniform inter-key intervals (avg 23ms) inconsistent with human typing patterns. No natural pause clusters detected during complex code segments.", score: 31 },
                                            { title: "BCI Cognitive Load", status: "MISMATCH", color: COLORS.danger, detail: "EEG alpha/beta/theta power ratios indicate LOW cognitive load (theta band: 0.8μV²) while submitting dynamic programming solution requiring 3+ hours of human problem-solving effort.", score: 8 },
                                            { title: "Gait Kinematics", status: "VERIFIED", color: COLORS.success, detail: "Spatial motion signature matches enrolled profile. 3-axis accelerometer and joint angle mechanics verified against baseline with 94.2% confidence.", score: 94 },
                                        ].map(({ title, status, color, detail, score }, i) => (
                                            <Card key={i} glow={color}>
                                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                                                    <div style={{ fontWeight: 700, fontSize: 15 }}>{title}</div>
                                                    <Badge color={status === "VERIFIED" ? "success" : status === "ANOMALOUS" ? "warning" : "danger"}>{status}</Badge>
                                                </div>
                                                <div style={{ marginBottom: 16 }}>
                                                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                                                        <span style={{ fontSize: 12, color: COLORS.textSecondary }}>Match confidence</span>
                                                        <span style={{ fontSize: 14, fontWeight: 800, color, fontFamily: "'Space Mono', monospace" }}>{score}%</span>
                                                    </div>
                                                    <div style={{ height: 8, background: COLORS.border, borderRadius: 4 }}>
                                                        <div style={{ height: "100%", width: `${score}%`, background: color, borderRadius: 4, transition: "width 1s ease" }} />
                                                    </div>
                                                </div>
                                                <p style={{ color: COLORS.textSecondary, fontSize: 12, lineHeight: 1.6, margin: 0 }}>{detail}</p>
                                            </Card>
                                        ))}
                                    </div>
                                )}

                                {tab === "audit" && (
                                    <Card>
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                                            <div>
                                                <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 4 }}>Full Audit Trail — {selectedCandidate.name}</div>
                                                <div style={{ color: COLORS.textSecondary, fontSize: 13 }}>SHAP + LIME explainability report • Legally defensible • GDPR compliant</div>
                                            </div>
                                            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => toast.success("Compliance PDF generated successfully!", { icon: <Download size={20} color={COLORS.primary} /> })} style={{ display: "flex", alignItems: "center", gap: 6, background: COLORS.primaryDim, border: `1px solid ${COLORS.primary}44`, borderRadius: 8, padding: "10px 20px", color: COLORS.primary, fontWeight: 700, cursor: "pointer", fontSize: 13 }}><Download size={16} /> Export PDF</motion.button>
                                        </div>
                                        {MOCK_EVENTS.map((ev, i) => (
                                            <div key={i} style={{ marginBottom: 20, padding: 20, background: "#00000030", borderRadius: 12, border: `1px solid ${COLORS.border}` }}>
                                                <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                                                    <div style={{ width: 40, height: 40, borderRadius: 8, background: ev.severity === "CRITICAL" ? COLORS.dangerDim : COLORS.warningDim, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>⚠</div>
                                                    <div style={{ flex: 1 }}>
                                                        <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 8 }}>
                                                            <span style={{ fontWeight: 700 }}>{ev.type}</span>
                                                            <Badge color={ev.severity === "CRITICAL" ? "danger" : ev.severity === "HIGH" ? "warning" : "primary"}>{ev.severity}</Badge>
                                                            <span style={{ color: COLORS.textSecondary, fontSize: 12 }}>{ev.time}</span>
                                                        </div>
                                                        <p style={{ color: COLORS.textSecondary, fontSize: 13, lineHeight: 1.6, margin: "0 0 12px" }}>{ev.desc}</p>
                                                        <div style={{ display: "flex", gap: 12 }}>
                                                            <div style={{ flex: 1, padding: 12, background: COLORS.bgCard, borderRadius: 8, border: `1px solid ${COLORS.border}` }}>
                                                                <div style={{ fontSize: 11, color: COLORS.primary, fontWeight: 700, marginBottom: 6 }}>SHAP EXPLANATION</div>
                                                                <div style={{ fontSize: 12, color: COLORS.textSecondary, lineHeight: 1.5 }}>Feature importance: This event contributed <strong style={{ color: COLORS.textPrimary }}>+{ev.contribution} points</strong> to suspicion score. Primary driver: behavioral pattern deviation from authenticated baseline model.</div>
                                                            </div>
                                                            <div style={{ flex: 1, padding: 12, background: COLORS.bgCard, borderRadius: 8, border: `1px solid ${COLORS.border}` }}>
                                                                <div style={{ fontSize: 11, color: COLORS.secondary, fontWeight: 700, marginBottom: 6 }}>LIME EXPLANATION</div>
                                                                <div style={{ fontSize: 12, color: COLORS.textSecondary, lineHeight: 1.5 }}>Local surrogate model confirms this specific instance crossed threshold with 98.{i + 1}% confidence in localized context window of ±30 seconds.</div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </Card>
                                )}
                            </div>
                        </div>

                        {/* AI Copilot Sidebar */}
                        <div style={{ width: 380, background: COLORS.bgCard, borderLeft: `1px solid ${COLORS.border}`, display: "flex", flexDirection: "column", overflow: "hidden" }}>
                            <div style={{ padding: "16px 20px", borderBottom: `1px solid ${COLORS.border}`, display: "flex", alignItems: "center", gap: 12, background: `linear-gradient(90deg, ${COLORS.primaryDim}, transparent)` }}>
                                <div style={{ width: 32, height: 32, borderRadius: 8, background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.secondary})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                                    <Cpu size={18} color="#000" />
                                </div>
                                <div>
                                    <div style={{ fontWeight: 800, fontSize: 15, color: COLORS.primary }}>AI Copilot Agent</div>
                                    <div style={{ color: COLORS.textSecondary, fontSize: 12 }}>Real-time evaluator assistance</div>
                                </div>
                            </div>

                            <div style={{ flex: 1, overflowY: "auto", padding: 20 }}>
                                {copilotData ? (
                                    <>
                                        {/* Session Briefing */}
                                        <div style={{ marginBottom: 24 }}>
                                            <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.textSecondary, letterSpacing: 1, textTransform: "uppercase", marginBottom: 12 }}>Session Briefing</div>
                                            <div style={{ background: "#0a1020", borderRadius: 8, padding: 16, border: `1px solid ${COLORS.border}` }}>
                                                <p style={{ fontSize: 13, lineHeight: 1.6, margin: 0 }}>{copilotData.briefing?.summary || "Analyzing session data..."}</p>
                                            </div>
                                        </div>

                                        {/* Suggested Areas to Probe */}
                                        <div>
                                            <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.textSecondary, letterSpacing: 1, textTransform: "uppercase", marginBottom: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                                Suggested Questions
                                                <Badge color="primary">{copilotData.questions?.length || 0}</Badge>
                                            </div>

                                            {copilotData.questions?.map((q, i) => (
                                                <div key={i} style={{ background: "#060b14", borderRadius: 8, padding: 14, marginBottom: 12, border: `1px solid ${COLORS.border}`, position: 'relative', overflow: 'hidden' }}>
                                                    <div style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: 3, background: q.severity === "high" ? COLORS.danger : COLORS.warning }} />
                                                    <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6, display: "flex", gap: 8, alignItems: "center" }}>
                                                        <MessageSquare size={14} color={q.severity === "high" ? COLORS.danger : COLORS.warning} />
                                                        {q.focus_area}
                                                    </div>
                                                    <p style={{ fontSize: 13, color: COLORS.textSecondary, lineHeight: 1.5, marginBottom: 12 }}>"{q.question}"</p>
                                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                                        <span style={{ fontSize: 11, color: COLORS.textDim }}>Reason: {q.reason}</span>
                                                        <button onClick={() => {
                                                            navigator.clipboard.writeText(q.question);
                                                            toast.success("Question copied to clipboard");
                                                        }} style={{ background: COLORS.bgCardHover, border: `1px solid ${COLORS.border}`, borderRadius: 4, padding: "4px 8px", color: COLORS.textPrimary, fontSize: 11, cursor: "pointer" }}>Copy</button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Copilot Chat Input (Visual Only) */}
                                        <div style={{ marginTop: 24 }}>
                                            <div style={{ position: "relative" }}>
                                                <input
                                                    type="text"
                                                    placeholder="Ask copilot to analyze..."
                                                    disabled
                                                    style={{ width: "100%", background: "#060b14", border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "12px 14px", color: COLORS.textPrimary, fontSize: 13, outline: "none" }}
                                                />
                                                <div style={{ position: "absolute", right: 10, top: 10, color: COLORS.textDim }}>
                                                    <MessageSquare size={16} />
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", opacity: 0.5 }}>
                                        <div style={{ width: 40, height: 40, border: `3px solid ${COLORS.border}`, borderTopColor: COLORS.primary, borderRadius: "50%", animation: "spin 1s linear infinite" }} />
                                        <div style={{ marginTop: 16, fontSize: 13 }}>Initializing Copilot...</div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                ) : (
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: COLORS.bgCard }}>
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={{ textAlign: "center", color: COLORS.textSecondary }}>
                            <CheckCircle size={64} color={COLORS.success} opacity={0.5} style={{ marginBottom: 16 }} />
                            <div style={{ fontSize: 24, fontWeight: 800, color: COLORS.textPrimary }}>Inbox Zero</div>
                            <div style={{ fontSize: 14 }}>All candidate sessions have been reviewed.</div>
                        </motion.div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default EvaluatorDashboard;
