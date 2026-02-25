export const MOCK_CANDIDATES = [
    { id: 1, name: "Arjun Mehta", exam: "Python Backend Engineer", suspicion: 82, status: "CRITICAL", time: "00:34:22", cognitive: "Low", biometric: "Mismatch", events: 14 },
    { id: 2, name: "Sarah Chen", exam: "Data Scientist L4", suspicion: 34, status: "NORMAL", time: "01:12:08", cognitive: "High", biometric: "Verified", events: 2 },
    { id: 3, name: "Miguel Torres", exam: "SQL Database Admin", suspicion: 61, status: "REVIEW", time: "00:58:41", cognitive: "Medium", biometric: "Verified", events: 6 },
    { id: 4, name: "Priya Nair", exam: "Java Senior Dev", suspicion: 11, status: "NORMAL", time: "01:45:00", cognitive: "High", biometric: "Verified", events: 0 },
    { id: 5, name: "Omar Al-Rashid", exam: "ML Engineer", suspicion: 95, status: "CRITICAL", time: "00:12:33", cognitive: "Low", biometric: "Failed", events: 23 },
];

export const MOCK_EVENTS = [
    { time: "00:08:14", type: "PASTE_ANOMALY", severity: "HIGH", desc: "Large paste event (847 chars) immediately after copying exam description", contribution: 18 },
    { time: "00:11:52", type: "COGNITIVE_MISMATCH", severity: "CRITICAL", desc: "Cognitive load: LOW during high-complexity DP solution submission", contribution: 31 },
    { time: "00:12:01", type: "TAB_SWITCH", severity: "MEDIUM", desc: "5 rapid tab switches in 3 seconds", contribution: 9 },
    { time: "00:12:19", type: "AUDIO_ANOMALY", severity: "HIGH", desc: "Secondary keyboard typing detected in audio environment", contribution: 22 },
    { time: "00:12:30", type: "BIOMETRIC_FAIL", severity: "CRITICAL", desc: "ECG morphology mismatch — potential proxy tester detected", contribution: 34 },
];

export const suspicionHistory = Array.from({ length: 30 }, (_, i) => ({
    t: `${i * 2}m`, score: Math.min(100, 10 + i * 2.8 + Math.random() * 10)
}));

export const cognitiveData = [
    { t: "0m", load: 65 }, { t: "2m", load: 72 }, { t: "4m", load: 80 },
    { t: "6m", load: 68 }, { t: "8m", load: 15 }, { t: "10m", load: 12 },
    { t: "12m", load: 8 },
];

export const shapData = [
    { feature: "Paste Event", value: 31 }, { feature: "Cognitive Gap", value: 28 },
    { feature: "Audio Anomaly", value: 19 }, { feature: "ECG Mismatch", value: 15 },
    { feature: "Tab Switches", value: 7 },
];

export const radarData = [
    { metric: "Authenticity", score: 12 }, { metric: "Cognitive Load", score: 8 },
    { metric: "Biometric Match", score: 5 }, { metric: "Typing Natural", score: 40 },
    { metric: "Audio Clean", score: 15 }, { metric: "Eye Gaze", score: 60 },
];
