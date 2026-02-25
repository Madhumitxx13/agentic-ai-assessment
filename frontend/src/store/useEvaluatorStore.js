import { create } from 'zustand';
import { evaluatorAPI } from '../api';
import { MOCK_CANDIDATES } from '../utils/mockData';

export const useEvaluatorStore = create((set, get) => ({
    candidates: MOCK_CANDIDATES,
    selectedCandidate: MOCK_CANDIDATES[0],
    isLoading: false,
    error: null,

    fetchCandidates: async () => {
        set({ isLoading: true });
        try {
            const res = await evaluatorAPI.getFlaggedSessions();
            if (res && res.length > 0) {
                const mapped = res.map(apiCand => ({
                    id: apiCand.id,
                    name: apiCand.candidate_name,
                    exam: apiCand.assessment_title,
                    suspicion: Math.round(apiCand.suspicion_score || 0),
                    status: (apiCand.suspicion_score > 70) ? "CRITICAL" : (apiCand.suspicion_score > 40 ? "REVIEW" : "NORMAL"),
                    time: new Date(apiCand.time_elapsed_seconds * 1000).toISOString().substr(11, 8),
                    biometric: apiCand.biometric_summary?.ecg === "verified" ? "Verified" : "Failed",
                    cognitive: apiCand.cognitive_load === "low" ? "Low" : "High",
                    events: `${apiCand.integrity_events_count} anomalies`
                }));

                set((state) => {
                    let selected = state.selectedCandidate;
                    // Only update selected candidate if it's currently a mock OR the selected one is no longer in the list
                    if (!selected || selected.id.toString().startsWith("c")) {
                        selected = mapped[0];
                    } else {
                        const stillExists = mapped.find(c => c.id === selected.id);
                        selected = stillExists || mapped[0];
                    }
                    return { candidates: mapped, selectedCandidate: selected, isLoading: false, error: null };
                });
            }
        } catch (err) {
            console.error("Failed to fetch real candidates, using mock data.", err);
            set({ error: err.message, isLoading: false });
        }
    },

    setSelectedCandidate: (candidate) => set({ selectedCandidate: candidate }),
}));
