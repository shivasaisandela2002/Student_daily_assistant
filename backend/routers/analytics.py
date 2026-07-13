from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from schemas import AnalyticsOverview
from agents.tracking_agent import TrackingAgent

router = APIRouter(prefix="/analytics", tags=["Velocity Analytics & Tracking"])

@router.get("/overview", response_model=AnalyticsOverview)
def get_analytics_overview(db: Session = Depends(get_db)):
    """Analyze completion rates, streak days, velocity status, and provide real-time AI recommendations."""
    agent = TrackingAgent(db)
    metrics = agent.analyze_velocity()
    return AnalyticsOverview(**metrics)
