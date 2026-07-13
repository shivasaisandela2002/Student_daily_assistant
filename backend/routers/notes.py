from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from models import Note, Topic, Subject
from schemas import NoteResponse
from agents.content_agent import ContentAgent

router = APIRouter(prefix="/notes", tags=["AI Study Notes"])

@router.get("/topic/{topic_id}", response_model=NoteResponse)
def get_or_generate_topic_notes(topic_id: int, llm_provider: str = "gemini", db: Session = Depends(get_db)):
    """Retrieve existing study notes for a topic, or generate them automatically if none exist."""
    note = db.query(Note).filter(Note.topic_id == topic_id).first()
    if note:
        return note

    # Check if topic exists
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")

    subject = db.query(Subject).filter(Subject.id == topic.subject_id).first()

    # Generate using ContentAgent with selected LLM Provider
    agent = ContentAgent(llm_provider=llm_provider)
    generated = agent.generate_study_notes(topic, subject)

    new_note = Note(
        subject_id=subject.id,
        topic_id=topic.id,
        content_markdown=generated["content_markdown"],
        key_formulas=generated["key_formulas"],
        code_examples=generated["code_examples"],
        exam_questions=generated["exam_questions"],
        summary=generated["summary"],
        generated_by_ai=True
    )
    db.add(new_note)
    db.commit()
    db.refresh(new_note)
    return new_note

@router.post("/generate/{topic_id}", response_model=NoteResponse)
def force_regenerate_topic_notes(topic_id: int, llm_provider: str = "gemini", db: Session = Depends(get_db)):
    """Explicitly regenerate structured AI study notes for a topic via any AI Provider."""
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")

    subject = db.query(Subject).filter(Subject.id == topic.subject_id).first()

    agent = ContentAgent(llm_provider=llm_provider)
    generated = agent.generate_study_notes(topic, subject)


    # Check if old note exists
    existing_note = db.query(Note).filter(Note.topic_id == topic_id).first()
    if existing_note:
        existing_note.content_markdown = generated["content_markdown"]
        existing_note.key_formulas = generated["key_formulas"]
        existing_note.code_examples = generated["code_examples"]
        existing_note.exam_questions = generated["exam_questions"]
        existing_note.summary = generated["summary"]
        db.commit()
        db.refresh(existing_note)
        return existing_note

    new_note = Note(
        subject_id=subject.id,
        topic_id=topic.id,
        content_markdown=generated["content_markdown"],
        key_formulas=generated["key_formulas"],
        code_examples=generated["code_examples"],
        exam_questions=generated["exam_questions"],
        summary=generated["summary"],
        generated_by_ai=True
    )
    db.add(new_note)
    db.commit()
    db.refresh(new_note)
    return new_note

@router.get("/subject/{subject_id}", response_model=List[NoteResponse])
def get_notes_for_subject(subject_id: int, db: Session = Depends(get_db)):
    """Retrieve all study notes for a specific subject."""
    notes = db.query(Note).filter(Note.subject_id == subject_id).all()
    return notes
