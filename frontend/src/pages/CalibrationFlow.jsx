import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { COLORS } from "../utils/theme";
import { Card, Badge } from "../components/ui";
import { calibrationAPI } from "../api";
import toast, { Toaster } from "react-hot-toast";

const WIZARD_STEPS = ["System Check", "Biometric Scan", "Typing Warm-up", "Readiness Summary"];

export default function CalibrationFlow() {
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(0);
    const [calibrationId, setCalibrationId] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [systemCheckResult, setSystemCheckResult] = useState(null);
    const [biometricResult, setBiometricResult] = useState(null);
    const [warmupResult, setWarmupResult] = useState(null);
    const [readinessResult, setReadinessResult] = useState(null);

    // Warm-up problem state
    const [warmupCode, setWarmupCode] = useState("def reverse_string(s: str) -> str:\n    # Your solution here\n    pass");
    const [timeSpent, setTimeSpent] = useState(0);

    // Init calibration on mount
    useEffect(() => {
        const initCal = async () => {
            try {
                // Hardcoded demo candidate/assessment IDs
                const res = await calibrationAPI.startSession("cand_123", "assessment_789");
                setCalibrationId(res.calibration_id);
            } catch (err) {
                toast.error("Failed to start calibration session");
            }
        };
        initCal();
    }, []);

    // Timer for warmup
    useEffect(() => {
        let interval;
        if (currentStep === 2) {
            interval = setInterval(() => setTimeSpent(s => s + 1), 1000);
        }
        return () => clearInterval(interval);
    }, [currentStep]);

    const handleNext = async () => {
        if (!calibrationId) return;
        setIsLoading(true);

        try {
            if (currentStep === 0) {
                // System Check
                const res = await calibrationAPI.runSystemCheck(calibrationId, {
                    webcam: true, microphone: true, screen_share: true, resolution: "1920x1080"
                });
                setSystemCheckResult(res);
                if (!res.all_passed) {
                    toast.error("System check failed. Please resolve issues.");
                    setIsLoading(false);
                    return;
                }
                toast.success("System check passed");
            } else if (currentStep === 1) {
                // Biometrics
                await calibrationAPI.captureBiometric(calibrationId, "ecg", [0.1, 0.5, -0.2, 0.8]);
                await calibrationAPI.captureBiometric(calibrationId, "keystroke", [80, 120, 95]);
                const res = await calibrationAPI.captureBiometric(calibrationId, "eeg", [12, 15, 8]);
                setBiometricResult(res);
                toast.success("Biometric baselines captured");
            } else if (currentStep === 2) {
                // Warmup
                const res = await calibrationAPI.submitWarmup(calibrationId, "warmup_q1", warmupCode, timeSpent);
                setWarmupResult(res);

                // Finalize to get Readiness
                const readyRes = await calibrationAPI.completeSession(calibrationId);
                setReadinessResult(readyRes);
                toast.success("Typing norms calibrated");
            } else if (currentStep === 3) {
                // Done
                navigate("/candidate");
                return;
            }
            setCurrentStep(s => s + 1);
        } catch (err) {
            console.error(err);
            toast.error("An error occurred during calibration");
        }
        setIsLoading(false);
    };

    const renderStep = () => {
        switch (currentStep) {
            case 0: return (
                <div style={{ padding: 20 }}>
                    <h2 style={{ color: COLORS.textPrimary, marginBottom: 16 }}>Validating Environment</h2>
                    <p style={{ color: COLORS.textSecondary, marginBottom: 24 }}>Checking webcam, microphone, and browser capabilities for secure proctoring.</p>
                    {["Webcam feed active", "Microphone levels normal", "Browser screen-share supported", "Network latency (<50ms)"].map((item, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                            <div style={{ width: 16, height: 16, borderRadius: '50%', background: COLORS.success, border: `2px solid ${COLORS.bgCard}` }} />
                            <span style={{ color: COLORS.textPrimary }}>{item}</span>
                        </div>
                    ))}
                </div>
            );
            case 1: return (
                <div style={{ padding: 20 }}>
                    <h2 style={{ color: COLORS.textPrimary, marginBottom: 16 }}>Biometric Baseline Scan</h2>
                    <p style={{ color: COLORS.textSecondary, marginBottom: 24 }}>Look straight at the camera. We are establishing your ECG and EEG baselines.</p>

                    <div style={{ display: 'flex', justifyContent: 'center', gap: 40, margin: '40px 0' }}>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ width: 80, height: 80, borderRadius: '50%', border: `4px solid ${COLORS.primary}`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', background: `${COLORS.primary}22` }}>
                                <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1.5 }} style={{ width: 40, height: 40, borderRadius: '50%', background: COLORS.primary }} />
                            </div>
                            <span style={{ color: COLORS.textSecondary, fontSize: 12, letterSpacing: 1 }}>FACE/ECG</span>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ width: 80, height: 80, borderRadius: '50%', border: `4px solid ${COLORS.secondary}`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', background: `${COLORS.secondary}22` }}>
                                <motion.div animate={{ opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 2 }} style={{ width: 40, height: 2, background: COLORS.secondary, rotate: Array.from({ length: 5 }).map((_, i) => i * 20) }} />
                            </div>
                            <span style={{ color: COLORS.textSecondary, fontSize: 12, letterSpacing: 1 }}>EEG SCAN</span>
                        </div>
                    </div>
                </div>
            );
            case 2: return (
                <div style={{ padding: 20 }}>
                    <h2 style={{ color: COLORS.textPrimary, marginBottom: 16 }}>Typing Warm-up Activity</h2>
                    <p style={{ color: COLORS.textSecondary, marginBottom: 24 }}>Please write a simple function. We use this to establish your natural typing cadence and keystroke dynamics.</p>

                    <div style={{ background: '#0d1830', padding: 16, borderRadius: 8, marginBottom: 16, border: `1px solid ${COLORS.border}` }}>
                        <h4 style={{ color: COLORS.textPrimary, marginBottom: 8, fontFamily: "'Space Mono', monospace" }}>Reverse a String</h4>
                        <p style={{ color: COLORS.textSecondary, fontSize: 14 }}>Write a function that reverses a given string without using built-in reverse methods.</p>
                    </div>

                    <textarea
                        value={warmupCode}
                        onChange={(e) => setWarmupCode(e.target.value)}
                        style={{
                            width: '100%', height: 160, background: '#0a1020', border: `1px solid ${COLORS.border}`,
                            color: '#a5d6ff', fontFamily: "'Space Mono', monospace", padding: 16, borderRadius: 8,
                            outline: 'none', resize: 'none'
                        }}
                    />
                </div>
            );
            case 3: return (
                <div style={{ padding: 20, textAlign: 'center' }}>
                    <h2 style={{ color: COLORS.textPrimary, marginBottom: 8 }}>Ready for Assessment</h2>
                    <p style={{ color: COLORS.textSecondary, marginBottom: 32 }}>Your calibration is complete and profiles have been securely stored.</p>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 32 }}>
                        {readinessResult?.modality_scores && Object.entries(readinessResult.modality_scores).map(([modality, data]) => (
                            <div key={modality} style={{ background: '#0d1830', padding: 16, borderRadius: 8, border: `1px solid ${COLORS.border}`, display: 'flex', flexDirection: 'column', gap: 8 }}>
                                <span style={{ color: COLORS.textSecondary, textTransform: 'uppercase', fontSize: 11, letterSpacing: 1 }}>{modality.replace('_', ' ')}</span>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ color: COLORS.textPrimary, fontSize: 24, fontWeight: 700, fontFamily: "'Space Mono', monospace" }}>{data.score}%</span>
                                    <Badge color={data.passed ? 'success' : 'danger'}>{data.passed ? 'PASS' : 'FAIL'}</Badge>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div style={{ borderTop: `1px solid ${COLORS.border}`, paddingTop: 24, paddingBottom: 8 }}>
                        <h1 style={{ color: COLORS.success, fontSize: 48, fontWeight: 900, fontFamily: "'Space Mono', monospace", lineHeight: 1, textShadow: `0 0 20px ${COLORS.success}44` }}>
                            {readinessResult?.overall_score || 100}%
                        </h1>
                        <p style={{ color: COLORS.textSecondary, marginTop: 8, letterSpacing: 2 }}>OVERALL READINESS</p>
                    </div>
                </div>
            );
            default: return null;
        }
    }

    return (
        <div style={{ minHeight: "100vh", padding: "60px 20px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Toaster position="top-right" toastOptions={{ style: { background: COLORS.bgCardHover, color: COLORS.textPrimary, border: `1px solid ${COLORS.border}` } }} />

            <div style={{ maxWidth: 600, width: "100%" }}>
                <div style={{ textAlign: "center", marginBottom: 40 }}>
                    <h1 style={{ color: COLORS.textPrimary, fontSize: 28, fontFamily: "'Space Mono', monospace", letterSpacing: -1, marginBottom: 8 }}>NeuroProctor <span style={{ color: COLORS.primary }}>Pre-Flight</span></h1>
                    <p style={{ color: COLORS.textSecondary }}>Establishing trusted biometric and behavioral baselines</p>
                </div>

                {/* Progress Bar */}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 32, position: 'relative' }}>
                    <div style={{ position: 'absolute', top: 14, left: 0, right: 0, height: 2, background: COLORS.border, zIndex: 0 }} />
                    <motion.div
                        initial={false}
                        animate={{ width: `${(currentStep / (WIZARD_STEPS.length - 1)) * 100}%` }}
                        style={{ position: 'absolute', top: 14, left: 0, height: 2, background: COLORS.primary, zIndex: 1 }}
                        transition={{ duration: 0.5 }}
                    />

                    {WIZARD_STEPS.map((step, i) => (
                        <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, zIndex: 2 }}>
                            <div style={{
                                width: 30, height: 30, borderRadius: '50%',
                                background: i <= currentStep ? COLORS.primary : COLORS.bgCard,
                                border: `2px solid ${i <= currentStep ? COLORS.primary : COLORS.border}`,
                                color: i <= currentStep ? '#000' : COLORS.textSecondary,
                                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700,
                                transition: 'all 0.3s'
                            }}>
                                {i + 1}
                            </div>
                            <span style={{ color: i <= currentStep ? COLORS.textPrimary : COLORS.textSecondary, fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                {step}
                            </span>
                        </div>
                    ))}
                </div>

                <Card>
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentStep}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.3 }}
                        >
                            {renderStep()}
                        </motion.div>
                    </AnimatePresence>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '0 20px', marginTop: 16 }}>
                        <button
                            onClick={handleNext}
                            disabled={isLoading}
                            style={{
                                background: COLORS.primary, color: '#000', border: 'none',
                                padding: '12px 32px', borderRadius: 6, fontWeight: 600, fontSize: 14,
                                cursor: isLoading ? 'not-allowed' : 'pointer', opacity: isLoading ? 0.7 : 1,
                                display: 'flex', alignItems: 'center', gap: 8
                            }}
                        >
                            {isLoading ? "Processing..." : currentStep === 3 ? "Start Assessment" : "Continue"}
                            {!isLoading && <span>→</span>}
                        </button>
                    </div>
                </Card>
            </div>
        </div>
    );
}
