import React from "react";
import { COLORS } from "../utils/theme";

export const Badge = ({ children, color = "primary" }) => {
    const colorMap = {
        primary: `${COLORS.primary}22 ${COLORS.primary}`,
        danger: `${COLORS.danger}22 ${COLORS.danger}`,
        warning: `${COLORS.warning}22 ${COLORS.warning}`,
        success: `${COLORS.success}22 ${COLORS.success}`,
        dim: `${COLORS.border} ${COLORS.textSecondary}`,
    };
    const [bg, text] = colorMap[color].split(" ");
    return (
        <span style={{
            background: bg, color: text, padding: "2px 10px",
            borderRadius: 4, fontSize: 10, fontWeight: 700,
            letterSpacing: 1.5, textTransform: "uppercase", border: `1px solid ${text}44`
        }}>
            {children}
        </span>
    );
};

export const Card = ({ children, style = {}, glow = null }) => (
    <div style={{
        background: COLORS.bgCard,
        border: `1px solid ${glow ? `${glow}55` : COLORS.border}`,
        borderRadius: 12,
        padding: "24px",
        boxShadow: glow ? `0 0 30px ${glow}15, inset 0 1px 0 ${glow}10` : "0 2px 20px #00000040",
        ...style
    }}>
        {children}
    </div>
);

export const MetricStat = ({ label, value, unit = "", color = COLORS.primary, sub = "" }) => (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <span style={{ color: COLORS.textSecondary, fontSize: 11, letterSpacing: 1, textTransform: "uppercase" }}>{label}</span>
        <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
            <span style={{ color, fontSize: 32, fontWeight: 800, fontFamily: "'Space Mono', monospace", lineHeight: 1 }}>{value}</span>
            {unit && <span style={{ color: COLORS.textSecondary, fontSize: 14 }}>{unit}</span>}
        </div>
        {sub && <span style={{ color: COLORS.textDim, fontSize: 11 }}>{sub}</span>}
    </div>
);

export const SuspicionMeter = ({ score }) => {
    const color = score > 70 ? COLORS.danger : score > 40 ? COLORS.warning : COLORS.success;
    const circumference = 2 * Math.PI * 44;
    const offset = circumference - (score / 100) * circumference;
    return (
        <div style={{ position: "relative", width: 120, height: 120, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="120" height="120" style={{ position: "absolute", transform: "rotate(-90deg)" }}>
                <circle cx="60" cy="60" r="44" fill="none" stroke={COLORS.border} strokeWidth="8" />
                <circle cx="60" cy="60" r="44" fill="none" stroke={color} strokeWidth="8"
                    strokeDasharray={circumference} strokeDashoffset={offset}
                    strokeLinecap="round" style={{ transition: "stroke-dashoffset 1s ease, stroke 0.5s ease" }} />
            </svg>
            <div style={{ textAlign: "center", position: "relative", zIndex: 1 }}>
                <div style={{ color, fontSize: 26, fontWeight: 900, fontFamily: "'Space Mono', monospace", lineHeight: 1 }}>{score}</div>
                <div style={{ color: COLORS.textSecondary, fontSize: 9, letterSpacing: 1 }}>SUSPICION</div>
            </div>
        </div>
    );
};
