import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { COLORS } from "../utils/theme";
import { Badge } from "../components/ui";

const LandingPage = () => {
    const navigate = useNavigate();
    const [hovered, setHovered] = useState(null);

    const features = [
        { icon: "⚡", title: "Multi-Agent AI Mesh", desc: "9 specialized autonomous agents orchestrate every aspect of assessment in real-time" },
        { icon: "🧠", title: "BCI Cognitive Monitoring", desc: "EEG-based working memory load detection catches AI-assisted cheating at the neural level" },
        { icon: "❤️", title: "Continuous ECG Auth", desc: "Cardiac morphology provides absolute liveness detection — deepfake-proof identity verification" },
        { icon: "🎯", title: "97.7% Detection Accuracy", desc: "XGBoost + 10-layer DNN ensemble classifies authentic vs AI-assisted vs collusion" },
        { icon: "📊", title: "SHAP/LIME Explainability", desc: "Every flag is legally defensible with mathematical SHAP attribution and LIME instance explanations" },
        { icon: "🔄", title: "RL Dynamic Difficulty", desc: "PPO reinforcement learning keeps candidates in psychological flow state throughout assessment" },
    ];

    return (
        <div style={{ minHeight: "100vh", background: COLORS.bg, color: COLORS.textPrimary, fontFamily: "'DM Sans', sans-serif" }}>
            {/* Animated background grid */}
            <div style={{
                position: "fixed", inset: 0, zIndex: 0,
                backgroundImage: `linear-gradient(${COLORS.border} 1px, transparent 1px), linear-gradient(90deg, ${COLORS.border} 1px, transparent 1px)`,
                backgroundSize: "60px 60px", opacity: 0.3
            }} />
            <div style={{
                position: "fixed", inset: 0, zIndex: 0,
                background: `radial-gradient(ellipse 80% 50% at 50% -10%, ${COLORS.primary}15, transparent)`
            }} />

            {/* Nav */}
            <nav style={{ position: "relative", zIndex: 10, padding: "20px 60px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${COLORS.border}` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 32, height: 32, background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.secondary})`, borderRadius: 8 }} />
                    <span style={{ fontWeight: 800, fontSize: 18, letterSpacing: -0.5 }}>NeuroProctor</span>
                    <Badge color="primary">2050</Badge>
                </div>
                <div style={{ display: "flex", gap: 32, alignItems: "center" }}>
                    {["Platform", "Solutions", "Research", "Pricing"].map(item => (
                        <span key={item} style={{ color: COLORS.textSecondary, cursor: "pointer", fontSize: 14 }}>{item}</span>
                    ))}
                    <button onClick={() => navigate("/evaluator")} style={{
                        background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.secondary})`,
                        border: "none", borderRadius: 8, padding: "10px 24px",
                        color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: 14
                    }}>Request Demo</button>
                </div>
            </nav>

            {/* Hero */}
            <div style={{ position: "relative", zIndex: 1, textAlign: "center", padding: "100px 60px 80px" }}>
                <div style={{ display: "inline-block", marginBottom: 24 }}>
                    <Badge color="primary">AGENTIC AI PROCTORING PLATFORM</Badge>
                </div>
                <h1 style={{ fontSize: 72, fontWeight: 900, lineHeight: 1.05, margin: "0 0 24px", letterSpacing: -2, fontFamily: "'DM Sans', sans-serif" }}>
                    Assessment integrity<br />
                    <span style={{ background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.secondary})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                        at the neural level
                    </span>
                </h1>
                <p style={{ color: COLORS.textSecondary, fontSize: 20, maxWidth: 640, margin: "0 auto 48px", lineHeight: 1.6 }}>
                    The world's first continuous biometric + BCI proctoring platform.
                    97.7% cheating detection accuracy. Every decision is explainable, auditable, and legally defensible.
                </p>
                <div style={{ display: "flex", gap: 16, justifyContent: "center" }}>
                    <button onClick={() => navigate("/candidate")} style={{
                        background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.secondary})`,
                        border: "none", borderRadius: 10, padding: "16px 36px",
                        color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: 16,
                        boxShadow: `0 0 40px ${COLORS.primary}40`
                    }}>
                        Try Candidate Portal →
                    </button>
                    <button onClick={() => navigate("/evaluator")} style={{
                        background: "transparent", border: `1px solid ${COLORS.border}`,
                        borderRadius: 10, padding: "16px 36px", color: COLORS.textPrimary,
                        fontWeight: 600, cursor: "pointer", fontSize: 16
                    }}>
                        View Evaluator Dashboard
                    </button>
                </div>
            </div>

            {/* Stats bar */}
            <div style={{ position: "relative", zIndex: 1, margin: "0 60px 80px", padding: "32px 48px", background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 16, display: "flex", justifyContent: "space-around" }}>
                {[
                    { v: "97.7%", l: "Detection Accuracy" }, { v: "96%", l: "Biometric Auth Rate" },
                    { v: "<2s", l: "Code Execution Latency" }, { v: "100K+", l: "Concurrent Sessions" }, { v: "0", l: "Deepfake Vulnerabilities" },
                ].map(({ v, l }) => (
                    <div key={l} style={{ textAlign: "center" }}>
                        <div style={{ fontSize: 36, fontWeight: 900, color: COLORS.primary, fontFamily: "'Space Mono', monospace" }}>{v}</div>
                        <div style={{ color: COLORS.textSecondary, fontSize: 12, marginTop: 4 }}>{l}</div>
                    </div>
                ))}
            </div>

            {/* Features grid */}
            <div style={{ position: "relative", zIndex: 1, padding: "0 60px 100px" }}>
                <h2 style={{ textAlign: "center", fontSize: 40, fontWeight: 800, marginBottom: 48, letterSpacing: -1 }}>Platform capabilities</h2>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
                    {features.map((f, i) => (
                        <div key={i}
                            onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)}
                            onClick={() => navigate(i < 3 ? "/candidate" : "/evaluator")}
                            style={{
                                background: hovered === i ? COLORS.bgCardHover : COLORS.bgCard,
                                border: `1px solid ${hovered === i ? COLORS.primary + "44" : COLORS.border}`,
                                borderRadius: 16, padding: "32px", cursor: "pointer",
                                transition: "all 0.2s ease",
                                boxShadow: hovered === i ? `0 0 30px ${COLORS.primary}10` : "none"
                            }}>
                            <div style={{ fontSize: 32, marginBottom: 16 }}>{f.icon}</div>
                            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12, letterSpacing: -0.3 }}>{f.title}</h3>
                            <p style={{ color: COLORS.textSecondary, fontSize: 14, lineHeight: 1.7, margin: 0 }}>{f.desc}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* CTA */}
            <div style={{ position: "relative", zIndex: 1, textAlign: "center", padding: "60px", background: COLORS.bgCard, borderTop: `1px solid ${COLORS.border}` }}>
                <h2 style={{ fontSize: 36, fontWeight: 800, marginBottom: 16 }}>Three portals. One integrated platform.</h2>
                <p style={{ color: COLORS.textSecondary, marginBottom: 32, fontSize: 16 }}>Experience each interface built for different stakeholders</p>
                <div style={{ display: "flex", gap: 16, justifyContent: "center" }}>
                    {[
                        { label: "Candidate Portal", route: "/candidate", color: COLORS.primary },
                        { label: "Evaluator Dashboard", route: "/evaluator", color: COLORS.secondary },
                        { label: "Admin Hub", route: "/admin", color: COLORS.success },
                    ].map(({ label, route, color }) => (
                        <button key={route} onClick={() => navigate(route)} style={{
                            background: `${color}15`, border: `1px solid ${color}44`,
                            borderRadius: 10, padding: "14px 28px", color,
                            fontWeight: 700, cursor: "pointer", fontSize: 14, transition: "all 0.2s"
                        }}>{label}</button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default LandingPage;
