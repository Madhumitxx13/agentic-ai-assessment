import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import CandidatePortal from "./pages/CandidatePortal";
import EvaluatorDashboard from "./pages/EvaluatorDashboard";
import AdminHub from "./pages/AdminHub";
import CalibrationFlow from "./pages/CalibrationFlow";

export default function App() {
  return (
    <Router>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800;900&family=Space+Mono:wght@400;700&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #040812; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #040812; }
        ::-webkit-scrollbar-thumb { background: #1a2840; border-radius: 3px; }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
      `}</style>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/candidate" element={<CandidatePortal />} />
        <Route path="/calibration" element={<CalibrationFlow />} />
        <Route path="/evaluator" element={<EvaluatorDashboard />} />
        <Route path="/admin" element={<AdminHub />} />
      </Routes>
    </Router>
  );
}
