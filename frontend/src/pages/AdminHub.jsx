import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { COLORS } from "../utils/theme";
import { Badge, Card } from "../components/ui";
import { motion } from "framer-motion";
import { Settings, Home, Activity, ShieldCheck, Download, Server, Cpu, Layers } from "lucide-react";
import toast, { Toaster } from 'react-hot-toast';

const AdminHub = () => {
    const navigate = useNavigate();
    const [threshold, setThreshold] = useState(70);
    const [difficultyMode, setDifficultyMode] = useState("adaptive");

    const cohortData = Array.from({ length: 7 }, (_, i) => ({
        day: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i],
        sessions: Math.floor(Math.random() * 200 + 100),
        flagged: Math.floor(Math.random() * 30 + 5),
        completed: Math.floor(Math.random() * 180 + 90),
    }));

    const handleSaveConfig = () => {
        toast.promise(
            new Promise(resolve => setTimeout(resolve, 800)),
            {
                loading: 'Saving configuration...',
                success: 'Platform configuration updated!',
                error: 'Failed to save configuration.',
            }
        );
    };

    const handleExport = (reportName) => {
        toast.success(`Exporting ${reportName}...`, {
            icon: <Download size={20} color={COLORS.primary} />
        });
    };

    return (
        <div style={{ minHeight: "100vh", background: COLORS.bg, color: COLORS.textPrimary, fontFamily: "'DM Sans', sans-serif" }}>
            <Toaster position="top-right" toastOptions={{
                style: { background: COLORS.bgCard, color: COLORS.textPrimary, border: `1px solid ${COLORS.border}`, fontSize: '14px', fontWeight: 600 }
            }} />

            {/* Top bar */}
            <div style={{ padding: "14px 24px", background: COLORS.bgCard, borderBottom: `1px solid ${COLORS.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <div style={{ width: 24, height: 24, background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.secondary})`, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <ShieldCheck size={16} color="#fff" />
                    </div>
                    <span style={{ fontWeight: 700, fontSize: 15 }}>NeuroProctor</span>
                    <span style={{ color: COLORS.textSecondary, fontSize: 13 }}>Governance & Configuration Hub</span>
                </div>
                <div style={{ display: "flex", gap: 12 }}>
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => navigate("/evaluator")} style={{ background: "transparent", border: `1px solid ${COLORS.border}`, borderRadius: 6, padding: "6px 14px", color: COLORS.textSecondary, cursor: "pointer", fontSize: 12, display: "flex", alignItems: "center", gap: 6 }}>
                        <Activity size={14} /> Evaluator
                    </motion.button>
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => navigate("/")} style={{ background: "transparent", border: `1px solid ${COLORS.border}`, borderRadius: 6, padding: "6px 14px", color: COLORS.textSecondary, cursor: "pointer", fontSize: 12, display: "flex", alignItems: "center", gap: 6 }}>
                        <Home size={14} /> Home
                    </motion.button>
                </div>
            </div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} style={{ padding: 32, maxWidth: 1400, margin: "0 auto" }}>
                {/* KPI row */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 20, marginBottom: 32 }}>
                    {[
                        { label: "Active Sessions", value: "2,847", color: COLORS.primary, trend: "+12% today" },
                        { label: "Flagged Sessions", value: "234", color: COLORS.danger, trend: "8.2% flag rate" },
                        { label: "Completed Today", value: "1,203", color: COLORS.success, trend: "+8% vs yesterday" },
                        { label: "Avg Suspicion", value: "18.4", color: COLORS.warning, trend: "Within normal range" },
                    ].map(({ label, value, color, trend }, i) => (
                        <motion.div key={label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                            <Card glow={color}>
                                <div style={{ color: COLORS.textSecondary, fontSize: 11, letterSpacing: 1, textTransform: "uppercase", marginBottom: 12 }}>{label}</div>
                                <div style={{ fontSize: 40, fontWeight: 900, fontFamily: "'Space Mono', monospace", color, lineHeight: 1, marginBottom: 8 }}>{value}</div>
                                <div style={{ fontSize: 12, color: COLORS.textSecondary }}>{trend}</div>
                            </Card>
                        </motion.div>
                    ))}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 24, marginBottom: 24 }}>
                    {/* Sessions chart */}
                    <Card>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                            <Layers size={18} color={COLORS.primary} />
                            <div style={{ fontWeight: 700 }}>Weekly Session Analytics</div>
                        </div>
                        <div style={{ color: COLORS.textSecondary, fontSize: 12, marginBottom: 20, paddingLeft: 26 }}>Sessions, completions, and flags over last 7 days</div>
                        <ResponsiveContainer width="100%" height={220}>
                            <AreaChart data={cohortData}>
                                <defs>
                                    <linearGradient id="sessGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.2} />
                                        <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} />
                                <XAxis dataKey="day" stroke={COLORS.textDim} tick={{ fontSize: 11 }} />
                                <YAxis stroke={COLORS.textDim} tick={{ fontSize: 11 }} />
                                <Tooltip contentStyle={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 8 }} />
                                <Area type="monotone" dataKey="sessions" stroke={COLORS.primary} fill="url(#sessGrad)" strokeWidth={2} name="Total Sessions" />
                                <Area type="monotone" dataKey="completed" stroke={COLORS.success} fill="none" strokeWidth={2} strokeDasharray="5 5" name="Completed" />
                                <Area type="monotone" dataKey="flagged" stroke={COLORS.danger} fill="none" strokeWidth={2} name="Flagged" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </Card>

                    {/* Platform config */}
                    <Card>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
                            <Settings size={18} color={COLORS.secondary} />
                            <div style={{ fontWeight: 700 }}>Platform Configuration</div>
                        </div>

                        <div style={{ marginBottom: 20 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                                <span style={{ fontSize: 13, color: COLORS.textSecondary }}>Critical Threshold</span>
                                <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.danger }}>{threshold}</span>
                            </div>
                            <input type="range" min="50" max="90" value={threshold} onChange={e => setThreshold(+e.target.value)}
                                style={{ width: "100%", accentColor: COLORS.danger }} />
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: COLORS.textDim, marginTop: 4 }}>
                                <span>50 (Strict)</span><span>90 (Lenient)</span>
                            </div>
                        </div>

                        <div style={{ marginBottom: 24 }}>
                            <div style={{ fontSize: 13, color: COLORS.textSecondary, marginBottom: 10 }}>Difficulty Mode</div>
                            {["adaptive", "fixed-medium", "fixed-hard"].map(mode => (
                                <motion.div key={mode} whileHover={{ x: 4 }} onClick={() => setDifficultyMode(mode)} style={{
                                    padding: "10px 14px", marginBottom: 6, borderRadius: 8,
                                    border: `1px solid ${difficultyMode === mode ? COLORS.primary + "44" : COLORS.border}`,
                                    background: difficultyMode === mode ? COLORS.primaryDim : "transparent",
                                    cursor: "pointer", fontSize: 13, color: difficultyMode === mode ? COLORS.primary : COLORS.textSecondary,
                                    display: "flex", alignItems: "center", gap: 10
                                }}>
                                    <div style={{ width: 14, height: 14, borderRadius: "50%", border: `2px solid ${difficultyMode === mode ? COLORS.primary : COLORS.textDim}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                                        {difficultyMode === mode && <motion.div layoutId="activeMode" style={{ width: 6, height: 6, borderRadius: "50%", background: COLORS.primary }} />}
                                    </div>
                                    {mode === "adaptive" ? "RL Adaptive (Recommended)" : mode === "fixed-medium" ? "Fixed Medium" : "Fixed Hard"}
                                </motion.div>
                            ))}
                        </div>

                        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleSaveConfig} style={{ width: "100%", background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.secondary})`, border: "none", borderRadius: 8, padding: "12px", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                            <Settings size={16} /> Save Configuration
                        </motion.button>
                    </Card>
                </div>

                {/* Compliance & integrations */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20 }}>
                    <Card style={{ display: "flex", flexDirection: "column" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                            <ShieldCheck size={18} color={COLORS.primary} />
                            <div style={{ fontWeight: 700 }}>Compliance Export</div>
                        </div>
                        <div style={{ flex: 1 }}>
                            {["GDPR Audit Report", "FERPA Compliance", "Academic Review Board PDF", "SOC 2 Evidence"].map((rep, i) => (
                                <motion.div key={rep} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: `1px solid ${COLORS.border}` }}>
                                    <span style={{ fontSize: 13, fontWeight: 500 }}>{rep}</span>
                                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => handleExport(rep)} style={{ background: COLORS.primaryDim, border: `1px solid ${COLORS.primary}33`, borderRadius: 6, padding: "6px 12px", color: COLORS.primary, fontSize: 11, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
                                        <Download size={14} /> Export
                                    </motion.button>
                                </motion.div>
                            ))}
                        </div>
                    </Card>

                    <Card style={{ display: "flex", flexDirection: "column" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                            <Server size={18} color={COLORS.secondary} />
                            <div style={{ fontWeight: 700 }}>API Integrations</div>
                        </div>
                        <div style={{ flex: 1 }}>
                            {[
                                { name: "Workday ATS", status: "Connected" },
                                { name: "Greenhouse", status: "Connected" },
                                { name: "Canvas LMS", status: "Pending" },
                                { name: "SAP SuccessFactors", status: "Not configured" },
                            ].map(({ name, status }, i) => (
                                <motion.div key={name} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: `1px solid ${COLORS.border}` }}>
                                    <span style={{ fontSize: 13, fontWeight: 500 }}>{name}</span>
                                    <Badge color={status === "Connected" ? "success" : status === "Pending" ? "warning" : "dim"}>{status}</Badge>
                                </motion.div>
                            ))}
                        </div>
                    </Card>

                    <Card style={{ display: "flex", flexDirection: "column" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                            <Cpu size={18} color={COLORS.warning} />
                            <div style={{ fontWeight: 700 }}>Model Performance</div>
                        </div>
                        <div style={{ flex: 1 }}>
                            {[
                                { name: "DNN Classifier", acc: "96.9%", status: "Production" },
                                { name: "XGBoost Ensemble", acc: "97.7%", status: "Production" },
                                { name: "BCI Load Detector", acc: "91.2%", status: "Production" },
                                { name: "Biometric Auth", acc: "96.0%", status: "Production" },
                            ].map(({ name, acc, status }, i) => (
                                <motion.div key={name} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }} style={{ padding: "10px 0", borderBottom: `1px solid ${COLORS.border}` }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                                        <span style={{ fontSize: 13, fontWeight: 500 }}>{name}</span>
                                        <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.success, fontFamily: "'Space Mono', monospace" }}>{acc}</span>
                                    </div>
                                    <div style={{ fontSize: 11, color: COLORS.textSecondary }}>{status}</div>
                                </motion.div>
                            ))}
                        </div>
                    </Card>
                </div>
            </motion.div>
        </div>
    );
};

export default AdminHub;
