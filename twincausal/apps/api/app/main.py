from fastapi import FastAPI
from app.routers import causal, digital_twin, evaluation, federation, projects, schema, sites

app = FastAPI(
    title="TwinCausal API",
    description="Backend API for federated digital twin disease-risk prediction and lifestyle causal inference.",
    version="0.1.0",
)

app.include_router(projects.router)
app.include_router(sites.router)
app.include_router(schema.router)
app.include_router(federation.router)
app.include_router(digital_twin.router)
app.include_router(causal.router)
app.include_router(evaluation.router)

@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "twincausal-api",
        "version": "0.1.0",
    }
