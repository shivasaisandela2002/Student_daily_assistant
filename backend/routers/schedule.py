from datetime import date, datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from database import get_db
from models import ScheduleItem, Subject
from schemas import ScheduleItemResponse, ScheduleItemUpdate, ScheduleGenerateRequest, RebalanceRequest
from agents.scheduling_agent import SchedulingAgent
from agents.tracking_agent import TrackingAgent

router = APIRouter(prefix="/schedule", tags=["Dynamic Timetable & Scheduling"])

@router.get("", response_model=List[ScheduleItemResponse])
def get_schedule(
    subject_id: Optional[int] = Query(None, description="Filter by Subject ID"),
    status_filter: Optional[str] = Query(None, alias="status", description="Filter by status (pending, completed, needs_review)"),
    db: Session = Depends(get_db)
):
    """Retrieve daily preparation timetable, ordered by scheduled date."""
    query = db.query(ScheduleItem)
    if subject_id:
        query = query.filter(ScheduleItem.subject_id == subject_id)
    if status_filter:
        query = query.filter(ScheduleItem.status == status_filter)

    items = query.order_by(ScheduleItem.scheduled_date.asc(), ScheduleItem.id.asc()).all()
    return items

@router.post("/generate", response_model=List[ScheduleItemResponse])
def generate_schedule(req: ScheduleGenerateRequest, db: Session = Depends(get_db)):
    """Trigger the SchedulingAgent to calculate and allocate daily study milestones based on exam date."""
    agent = SchedulingAgent(db)
    items = agent.generate_schedule_for_subject(req.subject_id, req.exam_date)
    return items

@router.patch("/item/{item_id}", response_model=ScheduleItemResponse)
def update_schedule_item_status(item_id: int, update_in: ScheduleItemUpdate, db: Session = Depends(get_db)):
    """Update completion status of a timetable milestone (e.g. mark completed or needs_review)."""
    item = db.query(ScheduleItem).filter(ScheduleItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Schedule item not found")

    if update_in.status:
        item.status = update_in.status
        if update_in.status == "completed" and not item.actual_completion_date:
            item.actual_completion_date = datetime.now()
        elif update_in.status != "completed":
            item.actual_completion_date = None

    if update_in.scheduled_date:
        item.scheduled_date = update_in.scheduled_date

    if update_in.notes_comment is not None:
        item.notes_comment = update_in.notes_comment

    db.commit()
    db.refresh(item)
    return item

@router.post("/rebalance")
def rebalance_schedule(req: RebalanceRequest = RebalanceRequest(), db: Session = Depends(get_db)):
    """Trigger the TrackingAgent to dynamically shift overdue and 'needs_review' items across future study days."""
    agent = TrackingAgent(db)
    result = agent.rebalance_schedule(req.subject_id)
    return result
