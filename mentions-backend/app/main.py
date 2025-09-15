from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import ai_monitoring, analytics, workspaces, brands, websocket, export, auth, time_series, alerts, optimization
from app.api import geo_strategy, citations, citation_analytics, prompts, prompt_performance, share_of_voice, competitive, content_gap_analysis, performance, strategy
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(
    title="Mentions.so Clone API",
    description="AI Brand Monitoring Platform API",
    version="1.0.0"
)

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

app.include_router(ai_monitoring.router)
app.include_router(analytics.router)
app.include_router(workspaces.router)
app.include_router(brands.router)
app.include_router(websocket.router)
app.include_router(export.router)
app.include_router(auth.router)
app.include_router(time_series.router)
app.include_router(alerts.router)
app.include_router(optimization.router)
app.include_router(geo_strategy.router)
app.include_router(citations.router)
app.include_router(citation_analytics.router, prefix="/api/citation-analytics")
app.include_router(prompts.router)
app.include_router(prompt_performance.router)
app.include_router(share_of_voice.router)
app.include_router(competitive.router)
app.include_router(content_gap_analysis.router)
app.include_router(performance.router)
app.include_router(strategy.router)

@app.on_event("startup")
async def startup_event():
    from app.shared_kernel.common.database.mongodb_store import MongoDBManager
    try:
        db = MongoDBManager()
        await db.initialize_indexes()
        print("Database indexes initialized")
    except Exception as e:
        print(f"Warning: Could not initialize database indexes: {e}")

@app.get("/")
async def root():
    return {
        "message": "Mentions.so Clone API",
        "version": "1.0.0",
        "status": "running",
        "environment": os.getenv("ENVIRONMENT", "development"),
        "debug": os.getenv("DEBUG", "false").lower() == "true",
        "endpoints": {
            "workspaces": "/api/workspaces",
            "ai_monitoring": "/api/ai-monitoring", 
            "brands": "/api/brands",
            "analytics": "/api/analytics",
            "websocket": "/ws",
            "export": "/api/export",
            "auth": "/api/auth",
            "time_series": "/api/analytics/time-series",
            "alerts": "/api/alerts",
            "geo_strategy": "/api/geo-strategy",
            "optimization": "/api/optimization",
            "citations": "/api/citations",
            "citation_analytics": "/api/citation-analytics",
            "prompts": "/api/prompts",
            "prompt_performance": "/api/prompt-performance",
            "share_of_voice": "/api/share-of-voice",
            "competitive": "/api/competitive",
            "content_gap_analysis": "/api/content-gap-analysis",
            "performance": "/api/performance",
            "strategy": "/api/strategy",
            "docs": "/docs"
        }
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
