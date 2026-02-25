from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from datetime import datetime

from app.api.routers import auth, assessments, sessions, telemetry, evaluator, admin, websockets, calibration, copilot, semantic
from app.core.state import sessions_store, telemetry_buffer_store, biometric_profiles_store, active_connections_store
from app.core.database import init_db

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("🚀 NeuroProctor V2 backend starting...")
    # Initialize Database tables
    await init_db()
    # Initialize in-memory stores (acting as Redis mock for local dev)
    sessions_store.clear()
    telemetry_buffer_store.clear()
    biometric_profiles_store.clear()
    active_connections_store.clear()
    print("✅ Infrastructure initialized (SQLite + In-Memory Redis Mock)")
    yield
    print("🛑 NeuroProctor V2 backend shutting down...")

app = FastAPI(
    title="NeuroProctor V2 API",
    description="Agentic AI Assessment & Proctoring Platform (Refactored Clean Architecture)",
    version="2.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include all modular routers
app.include_router(auth.router)
app.include_router(assessments.router)
app.include_router(sessions.router)
app.include_router(telemetry.router)
app.include_router(evaluator.router)
app.include_router(websockets.router)
app.include_router(admin.router)
app.include_router(calibration.router)
app.include_router(copilot.router)
app.include_router(semantic.router)

# Root/Health endpoints
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "platform": "NeuroProctor V2",
        "version": "2.0.0",
        "timestamp": datetime.utcnow().isoformat()
    }

@app.get("/")
async def root():
    return {
        "platform": "NeuroProctor V2",
        "tagline": "Agentic AI Assessment & Proctoring Platform",
        "docs": "/docs",
        "health": "/health"
    }
