"""
NeuroProctor V2 — Entrypoint
This file has been refactored. The core logic now lives in the `app/` directory.
"""
from app.main import app

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
