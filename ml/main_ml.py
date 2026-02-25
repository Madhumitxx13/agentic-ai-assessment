from fastapi import FastAPI
import ml_pipeline

app = FastAPI(title="NeuroProctor ML Server")
pipeline = ml_pipeline.NeuroProctorMLPipeline()

@app.get("/health")
def health():
    return {"status": "ok", "models_loaded": True}
