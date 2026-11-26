from fastapi import FastAPI

app = FastAPI(
    title="Friction AI",
    description="Cross-platform intelligence and workflow analysis engine.",
    version="0.1.0"
)


@app.get("/")
def home():
    return {
        "application": "Friction AI",
        "version": "0.1.0",
        "status": "operational",
        "ai_model_loaded": False
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "backend": "online",
        "engine": "not connected"
    }