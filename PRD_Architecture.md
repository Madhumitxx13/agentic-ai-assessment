# NeuroProctor 2050 — Product Requirements Document & Architecture Blueprint

## Executive Summary

**NeuroProctor** is an Agentic AI-powered assessment and proctoring platform that eliminates the possibility of fraudulent evaluation through continuous biometric authentication, real-time behavioral analytics, Brain-Computer Interface cognitive monitoring, and a distributed multi-agent AI mesh. It serves enterprise hiring, university examinations, and corporate skill certifications.

---

## 1. Problem Statement

| Problem | Impact |
|---|---|
| Static, legacy assessments are trivially cheatable by modern AI tools | Fraudulent hires cost companies $50K–$240K per bad hire |
| Screen overlays, earpiece AI assistants, proxy testers bypass existing proctoring | Academic institutions lose credibility |
| Post-facto plagiarism detection fails against AI-generated content | Certifications become meaningless |
| Human proctoring doesn't scale | 100:1 candidate-to-proctor ratios are economically infeasible |

---

## 2. Target Users

- **Candidates / Students**: Taking coding, MCQ, and system design assessments
- **Evaluators / Proctors**: Monitoring live sessions, reviewing flagged events
- **Institutional Admins**: Configuring platform, managing compliance, exporting reports
- **Enterprise HR Systems**: Via API integration with ATS/HRIS platforms

---

## 3. Core Feature Requirements

### 3.1 Multi-Agent AI Mesh (Agentic Orchestration)

| Agent | Role |
|---|---|
| Orchestrator Agent | Routes events between agents, manages assessment state |
| Telemetry Agent | Collects IDE keystrokes, clipboard, tab-switch events |
| Biometric Agent | Processes ECG, gait, keystroke dynamics, facial landmarks |
| BCI Agent | Decodes EEG cognitive load signals |
| Suspicion Score Agent | Aggregates all signals → dynamic fraud score |
| Dynamic Difficulty Agent | Adjusts question complexity via Reinforcement Learning |
| Viva Voce Agent | Triggers conversational logic defense if anomaly detected |
| Explainability Agent | Generates SHAP/LIME audit trails for all decisions |
| Grading Agent | Evaluates code correctness + efficiency via hidden test cases |

### 3.2 Suspicion Score System

**Inputs (weighted features):**
- IDE telemetry: typing cadence uniformity, pause-to-type ratio
- Paste event analysis: chunk size, frequency, contextual timing
- Eye gaze deviation (% time off-screen, blink rate anomalies)
- Tab switch frequency and duration
- Audio environment (background voices, secondary keyboard)
- Clipboard fingerprinting (hash comparison to known AI outputs)
- LeakSweep: semantic similarity to internet/AI-generated content

**Models:**
- 10-Layer DNN for binary classification (authentic vs. copied) → 96.9% accuracy
- XGBoost ensemble for tri-class (authentic / AI-assisted / peer-collusion) → 97.7% accuracy
- SHAP values for global feature attribution
- LIME for instance-level real-time explanation

**Output:** Suspicion Score (0–100), color-coded, with drill-down explanation

### 3.3 Continuous Biometric Authentication

| Modality | Method | Deepfake Resistance |
|---|---|---|
| Continuous ECG | P/Q/R/S/T wave morphology | Absolute — requires live biology |
| Keystroke Dynamics | Inter-key timing, dwell time | Very High |
| Gait Kinematics | 3-axis accelerometer joint angles | High |
| Peripheral SpO2 + Temp | Combined physiological baseline | High |
| Facial Landmarks | 468-point mesh (supplementary only) | Moderate |

### 3.4 Brain-Computer Interface Integration

- Non-invasive EEG via spatial computing headset sensors
- Deep CNN classifies cognitive load: Low / Medium / High
- Mismatch detection: High-complexity submission + Low cognitive load → immediate flag
- Differentiates rote memorization from novel problem synthesis

### 3.5 Dynamic Difficulty Adaptation (RL-based)

- State space: current score, execution time, code efficiency, BCI cognitive load
- Action space: next question difficulty, time pressure, documentation availability
- Optimization: Keep candidate in "flow" state (Csikszentmihalyi model)
- Hybridized with Fuzzy Inference System (triangular membership functions)
- Categories: Fast / Moderate / Slow learner → dynamically adjusted

### 3.6 Explainable AI

- SHAP: Global feature attribution per session
- LIME: Real-time instance-level explanation of specific flag events
- Chain-of-Thought monitoring: Secondary LLM observes grading agent reasoning
- Full audit trail exportable as PDF for academic review boards / legal proceedings

### 3.7 Assessment Types Supported

- Multi-language IDE: Python, Java, SQL, JavaScript, Go, Rust
- MCQ with adaptive branching
- System Design (drag-and-drop architecture diagrams)
- Behavioral / situational judgment tests
- Interactive Viva Voce (AI-driven conversational defense)

---

## 4. Model Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        NEURO PROCTOR PLATFORM                       │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                    DATA INGESTION LAYER                      │   │
│  │  IDE Telemetry │ Webcam/EEG │ Audio │ Clipboard │ Screen     │   │
│  └────────────────────────────┬────────────────────────────────┘   │
│                               │                                     │
│  ┌─────────────────────────────▼───────────────────────────────┐   │
│  │              FEATURE EXTRACTION & PREPROCESSING              │   │
│  │  Keystroke dynamics │ ECG morphology │ EEG bandpower          │   │
│  │  Gait vectors │ Audio spectrogram │ Semantic text embeddings │   │
│  └───────┬──────────────────────┬───────────────────────────────┘   │
│          │                      │                                   │
│  ┌───────▼──────┐    ┌──────────▼────────────────────────────┐   │
│  │  BIOMETRIC   │    │         BEHAVIORAL ANALYTICS           │   │
│  │  AUTH LAYER  │    │                                        │   │
│  │  XGBoost     │    │  10-Layer DNN │ XGBoost Ensemble       │   │
│  │  96% acc     │    │  Binary + Tri-class classification     │   │
│  │  Continuous  │    │  Feature: 47 behavioral dimensions     │   │
│  └───────┬──────┘    └──────────┬─────────────────────────────┘   │
│          │                      │                                   │
│  ┌───────▼──────────────────────▼────────────────────────────┐    │
│  │                   ORCHESTRATOR AGENT                        │    │
│  │              (Central Multi-Agent Controller)               │    │
│  │                                                             │    │
│  │   ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐ │    │
│  │   │Suspicion │  │  BCI /   │  │ Dynamic  │  │  Viva    │ │    │
│  │   │  Score   │  │ Cognitive│  │Difficulty│  │  Voce   │ │    │
│  │   │  Agent   │  │  Agent   │  │  Agent   │  │  Agent   │ │    │
│  │   └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘ │    │
│  └────────┼─────────────┼─────────────┼──────────────┼────────┘   │
│           │             │             │              │             │
│  ┌────────▼─────────────▼─────────────▼──────────────▼────────┐   │
│  │                   EXPLAINABILITY LAYER                       │   │
│  │         SHAP (Global) │ LIME (Instance) │ CoT Monitor        │   │
│  └───────────────────────────────────────────────────────────┬─┘   │
│                                                               │     │
│  ┌────────────────────────────────────────────────────────────▼─┐  │
│  │                     OUTPUT LAYER                               │  │
│  │   Candidate Score │ Audit Trail │ Suspicion Report │ Cert     │  │
│  └────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
```

### 4.1 Suspicion Score Pipeline (Detailed)

```
Raw Signals (47 features)
        │
        ▼
 Feature Engineering
 ┌─────────────────────────────────┐
 │ • Typing cadence FFT            │
 │ • Paste event context window    │
 │ • Eye deviation Gaussian model  │
 │ • Audio MFCC spectrogram        │
 │ • EEG alpha/beta/theta power    │
 │ • Code semantic embedding       │
 └─────────────┬───────────────────┘
               │
    ┌──────────▼──────────┐
    │  Parallel Classifiers│
    │                      │
    │ ┌─────────────────┐  │
    │ │  10-Layer DNN   │  │ → Binary Score (0-1)
    │ │  ReLU + Dropout │  │
    │ └─────────────────┘  │
    │                      │
    │ ┌─────────────────┐  │
    │ │ XGBoost (500    │  │ → 3-Class Probability
    │ │  estimators)    │  │
    │ └─────────────────┘  │
    └──────────┬───────────┘
               │
    ┌──────────▼──────────┐
    │  Ensemble Fusion     │
    │  Bayesian Averaging  │
    └──────────┬───────────┘
               │
    ┌──────────▼──────────┐
    │  Suspicion Score     │ 0 (Clean) → 100 (Definite Cheat)
    │  + SHAP Breakdown    │ + feature importance map
    │  + LIME Explanation  │ + natural language justification
    └──────────────────────┘
```

### 4.2 BCI Cognitive Load Model

```
EEG Raw Signal (256 Hz, 14-32 channels)
        │
        ▼ Bandpass Filter (0.5–45 Hz)
        │
        ▼ Artifact Removal (ICA)
        │
        ▼ Feature Extraction
        │  • Alpha power (8-13 Hz) — relaxation indicator
        │  • Beta power (13-30 Hz) — active thinking
        │  • Theta power (4-8 Hz) — working memory load
        │  • Gamma power (30-45 Hz) — high-level cognition
        │
        ▼ Deep CNN (3 conv layers + 2 FC layers)
        │
        ▼ Cognitive Load Class: [LOW | MEDIUM | HIGH]
        │
        ▼ Cross-reference with submission complexity
        │
    MISMATCH? → Flag to Orchestrator Agent
```

### 4.3 Dynamic Difficulty RL Model

```
State: [score, time_elapsed, code_efficiency, cognitive_load, BCI_class]
Action: [increase_difficulty, maintain, decrease_difficulty, deploy_hint]
Reward: Candidate flow state score (inverse of |performance - 0.7 target|)
Algorithm: Proximal Policy Optimization (PPO)
Neural Net: 3-layer MLP, 64 units each
```

---

## 5. Technology Stack

### 5.1 Frontend

| Layer | Technology |
|---|---|
| Framework | React 18 + TypeScript |
| State Management | Zustand + React Query |
| IDE Component | Monaco Editor (VS Code engine) |
| Real-time | WebSocket (Socket.io) |
| Charts/Viz | Recharts + D3.js |
| Video | WebRTC |
| Styling | Tailwind CSS + Framer Motion |
| 3D/Spatial | Three.js (future AR layer) |

### 5.2 Backend

| Layer | Technology |
|---|---|
| API Framework | FastAPI (Python 3.12) |
| Agent Orchestration | LangGraph + custom async agent mesh |
| ML Models | PyTorch, scikit-learn, XGBoost |
| Code Execution | Docker sandbox (gVisor isolation) |
| Real-time Events | Redis Streams + WebSocket |
| Database | PostgreSQL (structured) + MongoDB (telemetry) |
| Cache | Redis |
| Search/Similarity | Pinecone (vector DB for LeakSweep) |
| Queue | Celery + Redis |
| File Storage | AWS S3 / MinIO |
| Auth | JWT + OAuth2 |

### 5.3 Infrastructure

| Component | Technology |
|---|---|
| Container Orchestration | Kubernetes |
| Service Mesh | Istio |
| API Gateway | Kong |
| Monitoring | Prometheus + Grafana |
| Logging | ELK Stack |
| CI/CD | GitHub Actions + ArgoCD |
| CDN | CloudFront |

---

## 6. Database Schema

### PostgreSQL (Core Data)

```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  role VARCHAR(50) NOT NULL, -- candidate, evaluator, admin
  org_id UUID REFERENCES organizations(id),
  biometric_profile_id UUID,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Assessments
CREATE TABLE assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  org_id UUID REFERENCES organizations(id),
  config JSONB NOT NULL,
  duration_minutes INT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Sessions
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  assessment_id UUID REFERENCES assessments(id),
  status VARCHAR(50) DEFAULT 'in_progress',
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  suspicion_score FLOAT DEFAULT 0.0,
  final_score FLOAT,
  audit_trail JSONB
);

-- Questions
CREATE TABLE questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID REFERENCES assessments(id),
  type VARCHAR(50) NOT NULL, -- mcq, coding, design
  difficulty INT NOT NULL, -- 1-10
  content JSONB NOT NULL,
  solution JSONB,
  test_cases JSONB
);

-- Flags/Events
CREATE TABLE integrity_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES sessions(id),
  event_type VARCHAR(100) NOT NULL,
  severity VARCHAR(20) NOT NULL, -- low, medium, high, critical
  suspicion_contribution FLOAT NOT NULL,
  shap_explanation JSONB,
  lime_explanation JSONB,
  timestamp TIMESTAMP DEFAULT NOW(),
  reviewed_by UUID REFERENCES users(id),
  review_outcome VARCHAR(50)
);
```

### MongoDB (Telemetry — high-volume streaming data)

```json
// telemetry collection document
{
  "session_id": "uuid",
  "timestamp_ms": 1700000000000,
  "event_type": "keystroke",
  "data": {
    "key": "a",
    "dwell_ms": 87,
    "inter_key_ms": 145,
    "position": {"line": 23, "col": 14}
  }
}

// biometric_stream collection
{
  "session_id": "uuid",
  "timestamp_ms": 1700000000000,
  "modality": "ecg",
  "values": [0.12, 0.45, 0.78, ...],
  "sample_rate_hz": 256,
  "auth_status": "verified"
}
```

---

## 7. API Endpoints

### Authentication
- `POST /auth/login` — JWT token
- `POST /auth/biometric/enroll` — Biometric baseline capture
- `GET /auth/biometric/verify` — Continuous verification check

### Assessment Management
- `POST /assessments` — Create assessment
- `GET /assessments/{id}` — Get assessment config
- `POST /sessions` — Start a session
- `GET /sessions/{id}` — Get session state
- `PATCH /sessions/{id}/complete` — Submit session

### Question Engine
- `GET /sessions/{id}/next-question` — Adaptive next question (RL-driven)
- `POST /sessions/{id}/submit-answer` — Submit MCQ or code answer
- `GET /sessions/{id}/compile` — Execute code (sandboxed)
- `GET /sessions/{id}/run-tests` — Run against test cases

### Telemetry (WebSocket)
- `WS /ws/telemetry/{session_id}` — Streaming behavioral data
- `WS /ws/biometric/{session_id}` — Streaming biometric data
- `WS /ws/suspicion/{session_id}` — Real-time suspicion score updates

### Evaluator Dashboard
- `GET /evaluator/flagged-sessions` — Triage queue
- `GET /evaluator/sessions/{id}/timeline` — Full synchronized timeline
- `POST /evaluator/sessions/{id}/intervene` — Human override action
- `GET /evaluator/sessions/{id}/audit` — SHAP/LIME audit report

### Admin
- `GET /admin/analytics/cohort` — Aggregate stats
- `POST /admin/config` — Platform configuration
- `GET /admin/compliance/export` — GDPR/audit export

---

## 8. Security Architecture

### Zero-Trust Model
- Every agent-to-agent call requires signed JWT
- MAESTRO threat modeling: all inter-agent communication is validated
- Adversarial prompt injection prevention: strict input validation + output sandboxing
- Data poisoning detection: statistical drift monitoring on model inputs

### Data Privacy
- Biometric data encrypted at rest (AES-256) and in transit (TLS 1.3)
- EEG/ECG data never leaves sovereign data center boundary
- GDPR/FERPA compliance: automated right-to-erasure pipeline
- Differential privacy on aggregate analytics

### Code Execution Sandbox
- gVisor-isolated Docker containers
- Network egress disabled during execution
- 5-second hard timeout per execution
- Memory limit: 512MB per session

---

## 9. User Stories

### Candidate
- "As a candidate, I want to log in without passwords using my biometric profile"
- "As a candidate, I want the IDE to feel as fast as local VS Code"
- "As a candidate, I want to know my progress in real-time without seeing my suspicion score"
- "As a candidate, I want adaptive difficulty that challenges me appropriately"

### Evaluator
- "As an evaluator, I want a triage queue sorted by suspicion score"
- "As an evaluator, I want to replay the entire session synchronized across all data streams"
- "As an evaluator, I want to see exactly WHY the AI flagged an event before making a decision"
- "As an evaluator, I want to override AI decisions and document my reasoning"

### Admin
- "As an admin, I want to configure cheating sensitivity thresholds per assessment"
- "As an admin, I want to export a legally defensible PDF audit report"
- "As an admin, I want to integrate with our existing ATS via REST API"
- "As an admin, I want cohort-level analytics on conceptual weakness patterns"

---

## 10. Milestones & Phased Rollout

| Phase | Timeline | Deliverable |
|---|---|---|
| Phase 1 | Months 1-3 | Core IDE + MCQ engine, basic behavioral telemetry, coding sandbox |
| Phase 2 | Months 4-6 | Suspicion Score DNN/XGBoost, clipboard/paste analysis, SHAP/LIME explainability |
| Phase 3 | Months 7-9 | Continuous biometric auth (keystroke + facial), evaluator dashboard, WebSocket real-time |
| Phase 4 | Months 10-12 | RL dynamic difficulty, Bayesian knowledge tracing, LeakSweep vector similarity |
| Phase 5 | Year 2 | ECG/EEG BCI integration, spatial computing headset SDK, sovereign data hub deployment |
| Phase 6 | Year 3-5 | Full holographic spatial assessment environment, autonomous viva voce agents |

---

## 11. Metrics for Success

| Metric | Target |
|---|---|
| False positive rate (innocent flagged) | < 2% |
| True positive rate (cheating detected) | > 95% |
| Biometric auth accuracy | > 96% |
| Code execution latency | < 2 seconds |
| System uptime | 99.95% |
| Concurrent sessions supported | 100,000+ |
| SHAP explanation generation time | < 500ms |
| Candidate satisfaction score | > 4.2/5 |

---

## 12. Compliance & Ethics

- GDPR Article 22: Human review mandatory for all adverse automated decisions
- FERPA: Educational record privacy for university deployments
- ADA compliance: All interfaces WCAG 2.1 AA accessible
- Algorithmic bias auditing: Quarterly demographic fairness reports
- Model fairness metrics: Demographic parity, equalized odds tracked per protected class
- Opt-out mechanism: Candidates can request human-only proctoring (with documented consent)

---

*Document Version: 1.0 | Date: 2026 | NeuroProctor Platform*
