/**
 * NeuroProctor 2050 — Frontend API Client
 * Connects React frontend to FastAPI backend
 */

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";
const WS_BASE = import.meta.env.VITE_WS_URL || "ws://localhost:8000";

// ─── HTTP CLIENT ──────────────────────────────────────────────────────────────

class APIClient {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
    localStorage.setItem("np_token", token);
  }

  getToken(): string | null {
    return this.token || localStorage.getItem("np_token");
  }

  private async request<T>(
    method: string,
    path: string,
    body?: unknown
  ): Promise<T> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    const token = this.getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!res.ok) {
      const error = await res.json().catch(() => ({ detail: "Unknown error" }));
      throw new Error(error.detail || `HTTP ${res.status}`);
    }

    return res.json();
  }

  get = <T>(path: string) => this.request<T>("GET", path);
  post = <T>(path: string, body?: unknown) => this.request<T>("POST", path, body);
  patch = <T>(path: string, body?: unknown) => this.request<T>("PATCH", path, body);
}

export const api = new APIClient();

// ─── AUTH ─────────────────────────────────────────────────────────────────────

export interface LoginResponse {
  token: string;
  user_id: string;
  role: "candidate" | "evaluator" | "admin";
  name: string;
  expires_at: string;
}

export const authAPI = {
  login: (email: string, password: string) =>
    api.post<LoginResponse>("/auth/login", { email, password }),

  enrollBiometric: (session_id: string, modality: string, values: number[]) =>
    api.post("/auth/biometric/enroll", { session_id, modality, values }),

  verifyBiometric: (session_id: string, modality: string, values: number[]) =>
    api.post("/auth/biometric/verify", { session_id, modality, values }),
  logout: () => api.post('/auth/logout'),
};

// ─── CALIBRATION ──────────────────────────────────────────────────────────────
export const calibrationAPI = {
  startSession: (candidateId: string, assessmentId: string) =>
    api.post('/calibration/start', { candidate_id: candidateId, assessment_id: assessmentId }),
  runSystemCheck: (calId: string, capabilities: unknown) =>
    api.post(`/calibration/${calId}/system-check`, capabilities),
  captureBiometric: (calId: string, modality: string, samples: unknown[] = [], metadata: Record<string, unknown> = {}) =>
    api.post(`/calibration/${calId}/biometric-baseline`, { modality, samples, metadata }),
  submitWarmup: (calId: string, questionId: string, answer: unknown, timeSpent: number) =>
    api.post(`/calibration/${calId}/warmup-answer`, { question_id: questionId, answer, time_spent_seconds: timeSpent, typing_events: [] }),
  completeSession: (calId: string) =>
    api.post(`/calibration/${calId}/complete`),
  getStatus: (calId: string) =>
    api.get(`/calibration/${calId}`),
};

// ─── COPILOT ──────────────────────────────────────────────────────────────────
export const copilotAPI = {
  suggestQuestions: (sessionId: string, max: number = 5) =>
    api.post('/copilot/suggest-questions', { session_id: sessionId, max_questions: max }),
  analyzeResponse: (sessionId: string, questionId: string, text: string) =>
    api.post('/copilot/analyze-response', { session_id: sessionId, question_id: questionId, response_text: text }),
  getCoachingPrompt: (sessionId: string) =>
    api.post('/copilot/coaching-prompt', { session_id: sessionId }),
  getBriefing: (sessionId: string) =>
    api.get(`/copilot/session/${sessionId}/briefing`),
};

// ─── SEMANTIC ─────────────────────────────────────────────────────────────────
export const semanticAPI = {
  analyzeCode: (code: string, sessionId: string = "") =>
    api.post('/semantic/analyze-code', { code, session_id: sessionId }),
  getSessionReport: (sessionId: string) =>
    api.get(`/semantic/session/${sessionId}/report`),
  getTimeline: (sessionId: string) =>
    api.get(`/semantic/session/${sessionId}/timeline`),
  runLeakSweep: (code: string) =>
    api.post('/semantic/leaksweep', { code, reference_type: "ai_templates" }),
};

// ─── SESSIONS ─────────────────────────────────────────────────────────────────

export const sessionAPI = {
  create: (assessment_id: string, candidate_id: string) =>
    api.post("/sessions", { assessment_id, candidate_id }),

  get: (session_id: string) => api.get(`/sessions/${session_id}`),

  getNextQuestion: (session_id: string) =>
    api.get(`/sessions/${session_id}/next-question`),

  submitAnswer: (
    session_id: string,
    payload: {
      question_id: string;
      answer_type: "mcq" | "code";
      answer: unknown;
      time_spent_seconds: number;
    }
  ) => api.post(`/sessions/${session_id}/submit-answer`, payload),

  compile: (
    session_id: string,
    code: string,
    language: string = "python"
  ) =>
    api.post(`/sessions/${session_id}/compile`, { code, language }),

  complete: (session_id: string) =>
    api.patch(`/sessions/${session_id}/complete`),
};

// ─── EVALUATOR ────────────────────────────────────────────────────────────────

export const evaluatorAPI = {
  getFlaggedSessions: () => api.get("/evaluator/flagged-sessions"),

  getTimeline: (session_id: string) =>
    api.get(`/evaluator/sessions/${session_id}/timeline`),

  intervene: (
    session_id: string,
    flag_id: string,
    action: "clear" | "escalate" | "terminate",
    reviewer_notes: string
  ) =>
    api.post(`/evaluator/sessions/${session_id}/intervene`, {
      session_id,
      flag_id,
      action,
      reviewer_notes,
    }),

  getAuditReport: (session_id: string) =>
    api.get(`/evaluator/sessions/${session_id}/audit`),
};

// ─── ADMIN ────────────────────────────────────────────────────────────────────

export const adminAPI = {
  getCohortAnalytics: () => api.get("/admin/analytics/cohort"),

  updateConfig: (config: Record<string, unknown>) =>
    api.post("/admin/config", config),

  exportCompliance: (report_type: string) =>
    api.get(`/admin/compliance/export?report_type=${report_type}`),
};

// ─── WEBSOCKET MANAGER ────────────────────────────────────────────────────────

export class TelemetrySocket {
  private ws: WebSocket | null = null;
  private sessionId: string;
  private onScore: (score: number) => void;
  private onDifficulty: (level: number) => void;
  private reconnectAttempts = 0;
  private maxReconnects = 5;

  constructor(
    sessionId: string,
    onScore: (score: number) => void,
    onDifficulty: (level: number) => void
  ) {
    this.sessionId = sessionId;
    this.onScore = onScore;
    this.onDifficulty = onDifficulty;
  }

  connect() {
    this.ws = new WebSocket(`${WS_BASE}/ws/telemetry/${this.sessionId}`);

    this.ws.onopen = () => {
      console.log("✅ Telemetry stream connected");
      this.reconnectAttempts = 0;
    };

    this.ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.score !== undefined) this.onScore(data.score);
      if (data.difficulty_signal !== undefined) this.onDifficulty(data.difficulty_signal);
    };

    this.ws.onclose = () => {
      if (this.reconnectAttempts < this.maxReconnects) {
        this.reconnectAttempts++;
        setTimeout(() => this.connect(), 2000 * this.reconnectAttempts);
      }
    };

    this.ws.onerror = (err) => {
      console.error("WebSocket error:", err);
    };
  }

  sendEvent(type: string, data: Record<string, unknown>) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type, ts: Date.now(), data }));
    }
  }

  sendKeystroke(key: string, dwellMs: number, interKeyMs: number) {
    this.sendEvent("keystroke", { key, dwell_ms: dwellMs, inter_key_ms: interKeyMs });
  }

  sendPasteEvent(size: number, context: string) {
    this.sendEvent("paste_large", { size, context });
  }

  sendTabSwitch() {
    this.sendEvent("tab_switch_rapid", { count: 1 });
  }

  disconnect() {
    this.ws?.close();
  }
}

export class BiometricSocket {
  private ws: WebSocket | null = null;
  private sessionId: string;
  private onUpdate: (update: Record<string, unknown>) => void;

  constructor(sessionId: string, onUpdate: (update: Record<string, unknown>) => void) {
    this.sessionId = sessionId;
    this.onUpdate = onUpdate;
  }

  connect() {
    this.ws = new WebSocket(`${WS_BASE}/ws/biometric/${this.sessionId}`);

    this.ws.onopen = () => console.log("✅ Biometric stream connected");

    this.ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      this.onUpdate(data);
    };
  }

  sendEEG(alpha: number, beta: number, theta: number) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      const values = [
        ...Array(10).fill(alpha),
        ...Array(10).fill(beta),
        ...Array(10).fill(theta),
      ];
      this.ws.send(JSON.stringify({ modality: "eeg", values }));
    }
  }

  sendECG(waveform: number[]) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ modality: "ecg", values: waveform }));
    }
  }

  disconnect() {
    this.ws?.close();
  }
}
