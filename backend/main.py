import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config import settings
from database import engine, Base
from routers import subjects, notes, schedule, analytics
from seed import seed_db

# Create tables and auto-seed sample B.Tech data safely on startup without wiping existing data
Base.metadata.create_all(bind=engine)
try:
    seed_db(force_clean=False)
except Exception as e:
    print(f"Startup pre-seed note: {e}")

app = FastAPI(
    title="Student Daily Life Assistant API",
    description="Comprehensive AI-powered backend for B.Tech syllabus analysis, note generation, dynamic scheduling, and velocity tracking.",
    version="1.0.0"
)

# Configure CORS for React/Vite Frontend on Vercel, Render, and Localhost
origins = [
    settings.FRONTEND_ORIGIN,
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=r"https://.*\.vercel\.app|https://.*\.render\.com|https://.*",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers under API_PREFIX (/api)
app.include_router(subjects.router, prefix=settings.API_PREFIX)
app.include_router(notes.router, prefix=settings.API_PREFIX)
app.include_router(schedule.router, prefix=settings.API_PREFIX)
app.include_router(analytics.router, prefix=settings.API_PREFIX)

@app.get("/")
def read_root():
    return {
        "app": "Student Daily Life Assistant API",
        "status": "Running",
        "simulation_mode": settings.SIMULATION_MODE,
        "docs_url": "/docs"
    }

if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", settings.BACKEND_PORT))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)

