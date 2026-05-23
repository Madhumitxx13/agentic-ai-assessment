<div align="center">

# 🧠 NeuroProctor

### Agentic AI-Powered Assessment & Proctoring Platform

[![Python](https://img.shields.io/badge/Python-97.2%25-3776AB?style=flat-square&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![PyTorch](https://img.shields.io/badge/PyTorch-ML%20Engine-EE4C2C?style=flat-square&logo=pytorch&logoColor=white)](https://pytorch.org)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)](https://docker.com)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

**Eliminating fraudulent evaluation through continuous biometric authentication, real-time behavioral analytics, Brain-Computer Interface cognitive monitoring, and a distributed multi-agent AI mesh.**

[Overview](#overview) · [Architecture](#architecture) · [Features](#features) · [Tech Stack](#tech-stack) · [Quick Start](#quick-start) · [API Reference](#api-reference) · [Roadmap](#roadmap)

</div>

---

## Overview

NeuroProctor is a next-generation **Agentic AI assessment platform** built for enterprise hiring, university examinations, and corporate skill certifications. It combines a **multi-agent AI mesh**, **continuous biometric authentication**, **Brain-Computer Interface (BCI) cognitive monitoring**, and **Explainable AI (XAI)** to make fraudulent evaluation computationally infeasible — not just difficult.

### The Problem

| Problem | Impact |
|---|---|
| Static assessments are trivially cheatable by modern AI tools | Fraudulent hires cost $50K–$240K per bad hire |
| Screen overlays, earpiece AI, and proxy testers bypass existing proctoring | Academic institutions lose credibility |
| Post-facto plagiarism detection fails against AI-generated content | Certifications become meaningless |
| Human proctoring doesn't scale | 100:1 candidate-to-proctor ratios are economically infeasible |

### Who It's For

- **Candidates & Students** — Taking coding, MCQ, and system design assessments in an adaptive, low-friction environment
- **Evaluators & Proctors** — Monitoring live sessions and reviewing AI-flagged events with full explainability
- **Institutional Admins** — Configuring platform policies, managing compliance, and exporting audit reports
- **Enterprise HR Systems** — Integrating via REST API with ATS/HRIS platforms

---

## Architecture

NeuroProctor is structured as a five-layer platform:

```
┌─────────────────────────────────────────────────────────────────────┐
│                        NEURO PROCTOR PLATFORM                       │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                    DATA INGESTION LAYER                      │   │
│  │  IDE Telemetry │ Webcam/EEG │ Audio │ Clipboard │ Screen     │   │
│  └────────────────────────────┬────────────────────────────────┘   │
│                               │                                     │
│  ┌────────────────────────────▼───────────────────────────────┐    │
│  │              FEATURE EXTRACTION & PREPROCESSING             │    │
│  │  Keystroke Dynamics │ ECG Morphology │ EEG Bandpower        │    │
│  │  Gait Vectors │ Audio Spectrogram │ Semantic Embeddings     │    │
│  └───────┬───────────────────────┬───────────────────────────┘    │
│          │                       │                                  │
│  ┌───────▼──────┐    ┌───────────▼──────────────────────────┐    │
│  │  BIOMETRIC   │    │        BEHAVIORAL ANALYTICS           │    │
│  │  AUTH LAYER  │    │  10-Layer DNN │ XGBoost Ensemble      │    │
│  │  XGBoost     │    │  47-Feature Space, Tri-Class          │    │
│  │  96%+ acc    │    │  Binary + Tri-class classification    │    │
│  └───────┬──────┘    └───────────┬──────────────────────────┘    │
│          │                       │                                  │
│  ┌───────▼───────────────────────▼──────────────────────────┐     │
│  │                   ORCHESTRATOR AGENT                       │     │
│  │   Suspicion Score │ BCI Cognitive │ Dynamic Difficulty     │     │
│  │   Agent           │ Agent         │ Agent                  │     │
│  │   Viva Voce Agent │ Grading Agent │ Explainability Agent   │     │
│  └───────────────────────────────┬──────────────────────────┘     │
│                                  │                                  │
│  ┌───────────────────────────────▼──────────────────────────┐     │
│  │                   EXPLAINABILITY LAYER                     │     │
│  │         SHAP (Global) │ LIME (Instance) │ CoT Monitor      │     │
│  └───────────────────────────────┬──────────────────────────┘     │
│                                  │                                  │
│  ┌───────────────────────────────▼──────────────────────────┐     │
│  │                       OUTPUT LAYER                         │     │
│  │   Candidate Score │ Audit Trail │ Suspicion Report │ Cert  │     │
│  └──────────────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────────────┘
```

### Repository Structure

```
agentic-ai-assessment/
├── backend/                   # FastAPI application + agent mesh
│   ├── agents/                # Orchestrator, Suspicion, BCI, RL agents
│   ├── api/                   # REST + WebSocket endpoints
│   ├── db/                    # PostgreSQL init scripts & migrations
│   ├── ml/                    # Model inference wrappers
│   ├── worker/                # Celery async task workers
│   └── Dockerfile
├── frontend/                  # React 18 + TypeScript SPA
│   ├── src/
│   │   ├── components/        # Monaco IDE, biometric overlays, dashboards
│   │   ├── store/             # Zustand state slices
│   │   └── hooks/             # WebSocket, React Query hooks
│   └── Dockerfile
├── ml/                        # ML model training & serving
│   ├── suspicion/             # 10-Layer DNN + XGBoost ensemble
│   ├── bci/                   # EEG Deep CNN pipeline
│   ├── rl/                    # PPO dynamic difficulty agent
│   ├── models/                # Saved model artifacts
│   └── Dockerfile
├── monitoring/                # Prometheus + Grafana configuration
│   └── prometheus.yml
├── nginx/                     # Reverse proxy + TLS termination
│   └── nginx.conf
├── docker-compose.yml         # Full-stack orchestration
├── PRD_Architecture.md        # Complete product & architecture spec
└── .gitignore
```

---

## Features

### 🤖 Multi-Agent AI Mesh

Nine specialized agents coordinate through a central orchestrator:

| Agent | Responsibility |
|---|---|
| **Orchestrator Agent** | Routes events between agents; manages assessment state machine |
| **Telemetry Agent** | Collects IDE keystrokes, clipboard events, tab-switch signals |
| **Biometric Agent** | Processes ECG, gait kinematics, keystroke dynamics, facial landmarks |
| **BCI Agent** | Decodes EEG cognitive load via Deep CNN (Low / Medium / High) |
| **Suspicion Score Agent** | Aggregates 47 behavioral dimensions into a real-time fraud score (0–100) |
| **Dynamic Difficulty Agent** | Adapts question complexity using Reinforcement Learning (PPO) |
| **Viva Voce Agent** | Triggers AI-driven conversational defense when anomalies are detected |
| **Explainability Agent** | Generates SHAP/LIME audit trails for every flagged decision |
| **Grading Agent** | Evaluates code correctness and efficiency via sandboxed hidden test cases |

### 📊 Suspicion Score System

A multi-model ensemble processes **47 behavioral features** in real time:

- **10-Layer DNN** (ReLU + Dropout) → Binary classification: Authentic vs. Copied → **96.9% accuracy**
- **XGBoost Ensemble** (500 estimators) → Tri-class: Authentic / AI-Assisted / Peer-Collusion → **97.7% accuracy**
- **Bayesian Averaging** fuses both model outputs into a final score (0–100)
- **SHAP** global feature attribution + **LIME** instance-level natural language explanation generated in < 500ms

Input signals include: typing cadence FFT, paste event analysis, eye gaze deviation, audio MFCC spectrogram, clipboard fingerprinting, code semantic embeddings, and EEG bandpower.

### 🔐 Continuous Biometric Authentication

Passive, multi-modal identity verification throughout the session — not just at login:

| Modality | Method | Deepfake Resistance |
|---|---|---|
| Continuous ECG | P/Q/R/S/T wave morphology | **Absolute** — requires live biology |
| Keystroke Dynamics | Inter-key timing, dwell time | Very High |
| Gait Kinematics | 3-axis accelerometer joint angles | High |
| Peripheral SpO2 + Temp | Combined physiological baseline | High |
| Facial Landmarks | 468-point mesh (supplementary) | Moderate |

### 🧬 Brain-Computer Interface Integration

- Non-invasive EEG via spatial computing headset (14–32 channels, 256 Hz)
- Bandpass filtering → ICA artifact removal → feature extraction (alpha/beta/theta/gamma bandpower)
- **Mismatch detection**: High-complexity submission + Low cognitive load → automatic flag to orchestrator
- Differentiates rote memorization from genuine novel problem synthesis

### 🎯 RL-Based Dynamic Difficulty

- **Algorithm**: Proximal Policy Optimization (PPO)
- **State space**: current score, elapsed time, code efficiency, BCI cognitive load class
- **Action space**: increase / maintain / decrease difficulty; deploy hint; apply time pressure
- **Objective**: Keep candidate in the Csikszentmihalyi "flow" state
- Hybridized with a Fuzzy Inference System (triangular membership functions) for smooth adaptation

### 🔍 Explainable AI & Full Audit Trail

- SHAP for global session-level feature attribution
- LIME for per-event natural language justification
- Chain-of-Thought monitoring: a secondary LLM observes grading agent reasoning
- Full audit PDF exportable for academic review boards and legal proceedings
- Human override mechanism: evaluators can document and reverse any AI decision

### 💻 Assessment Types

- **Multi-language IDE**: Python, Java, SQL, JavaScript, Go, Rust (Monaco Editor, VS Code engine)
- **Adaptive MCQ**: branching logic driven by live performance data
- **System Design**: drag-and-drop architecture diagrams
- **Behavioral / SJT**: situational judgment tests
- **Interactive Viva Voce**: AI-driven conversational technical defense

---

## Tech Stack

### Frontend

| Layer | Technology |
|---|---|
| Framework | React 18 + TypeScript |
| State Management | Zustand + React Query |
| IDE Component | Monaco Editor (VS Code engine) |
| Real-time | WebSocket (Socket.io) |
| Charts / Visualization | Recharts + D3.js |
| Video | WebRTC |
| Styling | Tailwind CSS + Framer Motion |
| 3D / Spatial (future) | Three.js |

### Backend

| Layer | Technology |
|---|---|
| API Framework | FastAPI (Python 3.12) |
| Agent Orchestration | LangGraph + custom async agent mesh |
| ML Models | PyTorch, scikit-learn, XGBoost |
| Code Execution Sandbox | Docker + gVisor isolation |
| Real-time Events | Redis Streams + WebSocket |
| Primary Database | PostgreSQL 16 |
| Telemetry Store | MongoDB 7.0 (high-volume streams) |
| Cache | Redis 7.4 |
| Vector Search | Pinecone (LeakSweep semantic similarity) |
| Task Queue | Celery + Redis |
| Auth | JWT + OAuth2 |
| AI API | Anthropic Claude (via `ANTHROPIC_API_KEY`) |

### Infrastructure

| Component | Technology |
|---|---|
| Container Orchestration | Kubernetes |
| Service Mesh | Istio |
| API Gateway | Kong |
| Monitoring | Prometheus + Grafana |
| Logging | ELK Stack |
| CI/CD | GitHub Actions + ArgoCD |
| Reverse Proxy | Nginx 1.27 |
| CDN | CloudFront |

---

## Quick Start

### Prerequisites

- Docker & Docker Compose v2.x
- NVIDIA GPU (optional, for accelerated ML inference)
- API keys: `ANTHROPIC_API_KEY`, `PINECONE_API_KEY`

### 1. Clone the Repository

```bash
git clone https://github.com/Madhumitxx13/agentic-ai-assessment.git
cd agentic-ai-assessment
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env and set:
# ANTHROPIC_API_KEY=sk-ant-...
# PINECONE_API_KEY=...
# SECRET_KEY=<generate a strong random key>
```

### 3. Launch the Full Stack

```bash
docker compose up --build
```

This brings up the following services:

| Service | URL |
|---|---|
| Frontend (React) | http://localhost:3000 |
| Backend API (FastAPI) | http://localhost:8000 |
| API Docs (Swagger) | http://localhost:8000/docs |
| ML Model Server | http://localhost:8001 |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3001 (admin / admin) |
| PostgreSQL | localhost:5432 |
| MongoDB | localhost:27017 |
| Redis | localhost:6379 |
| Nginx Proxy | http://localhost:80 |

### 4. GPU Acceleration (Optional)

The `model_server` service is pre-configured for GPU. Set `DEVICE=cuda` in the compose file and ensure the NVIDIA Container Toolkit is installed.

```yaml
environment:
  - DEVICE=cuda
```

---

## API Reference

All endpoints are available at `http://localhost:8000`. Interactive docs at `/docs`.

### Authentication

```
POST   /auth/login                     JWT token issuance
POST   /auth/biometric/enroll          Biometric baseline capture
GET    /auth/biometric/verify          Continuous verification status
```

### Assessment Management

```
POST   /assessments                    Create a new assessment
GET    /assessments/{id}               Fetch assessment configuration
POST   /sessions                       Start a candidate session
GET    /sessions/{id}                  Fetch live session state
PATCH  /sessions/{id}/complete         Submit and finalize session
```

### Question Engine

```
GET    /sessions/{id}/next-question    RL-driven adaptive next question
POST   /sessions/{id}/submit-answer    Submit MCQ or code answer
GET    /sessions/{id}/compile          Execute code in sandbox
GET    /sessions/{id}/run-tests        Run against hidden test cases
```

### Real-time WebSocket Streams

```
WS     /ws/telemetry/{session_id}      Streaming behavioral telemetry
WS     /ws/biometric/{session_id}      Streaming biometric data
WS     /ws/suspicion/{session_id}      Live suspicion score updates
```

### Evaluator Dashboard

```
GET    /evaluator/flagged-sessions     Triage queue sorted by risk
GET    /evaluator/sessions/{id}/timeline    Full synchronized session replay
POST   /evaluator/sessions/{id}/intervene  Human override action
GET    /evaluator/sessions/{id}/audit      SHAP/LIME audit report
```

### Admin

```
GET    /admin/analytics/cohort         Aggregate cohort statistics
POST   /admin/config                   Platform configuration
GET    /admin/compliance/export        GDPR / audit data export
```

---

## Database Schema

The platform uses a **polyglot persistence** strategy:

- **PostgreSQL** for structured, relational data (users, sessions, assessments, integrity events)
- **MongoDB** for high-volume streaming telemetry (keystroke events, biometric streams)

Key PostgreSQL tables: `users`, `organizations`, `assessments`, `sessions`, `questions`, `integrity_events`.

Each `integrity_events` record includes `shap_explanation` and `lime_explanation` as JSONB columns — ensuring the reason for every flag is stored alongside the flag itself.

---

## Security Architecture

### Zero-Trust Model

- Every agent-to-agent call requires a signed JWT
- MAESTRO threat modeling applied to all inter-agent communication
- Strict input validation and output sandboxing prevent adversarial prompt injection
- Statistical drift monitoring detects data poisoning attempts

### Data Privacy

- Biometric data encrypted at rest (AES-256) and in transit (TLS 1.3)
- EEG/ECG data never leaves sovereign data center boundaries
- Automated GDPR / FERPA right-to-erasure pipeline
- Differential privacy applied to all aggregate analytics

### Code Execution Sandbox

- gVisor-isolated Docker containers per execution
- Network egress fully disabled during code runs
- 5-second hard timeout; 512 MB memory ceiling per session

---

## Performance Targets

| Metric | Target |
|---|---|
| False positive rate (innocent flagged) | < 2% |
| True positive rate (cheating detected) | > 95% |
| Biometric authentication accuracy | > 96% |
| Code execution latency | < 2 seconds |
| System uptime | 99.95% |
| Concurrent sessions supported | 100,000+ |
| SHAP explanation generation time | < 500ms |
| Candidate satisfaction score | > 4.2 / 5 |

---

## Roadmap

| Phase | Timeline | Deliverable |
|---|---|---|
| **Phase 1** | Months 1–3 | Core IDE + MCQ engine, behavioral telemetry, code sandbox |
| **Phase 2** | Months 4–6 | Suspicion Score DNN/XGBoost, clipboard/paste analysis, SHAP/LIME |
| **Phase 3** | Months 7–9 | Continuous biometric auth (keystroke + facial), evaluator dashboard, WebSocket |
| **Phase 4** | Months 10–12 | RL dynamic difficulty, Bayesian knowledge tracing, LeakSweep vector search |
| **Phase 5** | Year 2 | ECG/EEG BCI integration, spatial computing headset SDK, sovereign data hubs |
| **Phase 6** | Years 3–5 | Full holographic spatial assessment environment, autonomous viva voce agents |

---

## Compliance & Ethics

NeuroProctor is designed with ethical AI and regulatory compliance as first-class requirements:

- **GDPR Article 22**: Human review is mandatory for all adverse automated decisions
- **FERPA**: Educational record privacy for all university deployments
- **ADA / WCAG 2.1 AA**: All interfaces are accessible by default
- **Algorithmic Bias Auditing**: Quarterly demographic fairness reports with demographic parity and equalized odds metrics tracked per protected class
- **Opt-out Mechanism**: Candidates can request human-only proctoring with documented informed consent

---



```bash
# Run backend locally (without Docker)
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# Run frontend locally
cd frontend
npm install
npm run dev
```



---

<div align="center">

**NeuroProctor** — Built by [Madhumitxx13](https://github.com/Madhumitxx13)

*Document Version: 1.0 · 2026*

</div>
