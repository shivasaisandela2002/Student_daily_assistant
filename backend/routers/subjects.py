import os
import shutil
from pathlib import Path
from datetime import date, timedelta
from typing import List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session

from database import get_db
from models import Subject, Topic, SyllabusUpload, User, Note
from schemas import SubjectResponse, SubjectCreate, TopicResponse, TopicCreate, ExtractedSyllabusResult
from services.pdf_parser import parse_file
from agents.content_agent import ContentAgent
from agents.scheduling_agent import SchedulingAgent

router = APIRouter(prefix="/subjects", tags=["Subjects & Syllabus"])

UPLOAD_DIR = Path(__file__).resolve().parent.parent / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

@router.get("", response_model=List[SubjectResponse])
def get_all_subjects(db: Session = Depends(get_db)):
    """Retrieve all subjects and their structured topics."""
    subjects = db.query(Subject).all()
    return subjects

@router.post("", response_model=SubjectResponse, status_code=status.HTTP_201_CREATED)
def create_subject(subject_in: SubjectCreate, db: Session = Depends(get_db)):
    """Create a new subject manually, auto-extract topics, and pre-generate comprehensive study notes."""
    user = db.query(User).first()
    user_id = user.id if user else 1

    subject = Subject(
        user_id=user_id,
        code=subject_in.code,
        title=subject_in.title,
        credits=subject_in.credits,
        exam_date=subject_in.exam_date or (date.today() + timedelta(days=21)),
        syllabus_text=subject_in.syllabus_text or f"{subject_in.title} Syllabus Fundamentals"
    )
    db.add(subject)
    db.commit()
    db.refresh(subject)

    # Auto-extract topics and generate explanations
    try:
        agent = ContentAgent(llm_provider=subject_in.llm_provider)
        extracted: ExtractedSyllabusResult = agent.extract_topics_from_syllabus(subject.syllabus_text)

        created_topics = []
        for item in extracted.topics:
            t = Topic(
                subject_id=subject.id,
                module_number=item.module_number,
                module_title=item.module_title,
                title=item.title,
                description=item.description,
                difficulty=item.difficulty,
                estimated_hours=item.estimated_hours
            )
            db.add(t)
            created_topics.append(t)
        db.commit()
        for t in created_topics:
            db.refresh(t)
            # Auto-generate study notes for each extracted topic
            note_data = agent.generate_study_notes(t, subject)
            note = Note(
                subject_id=subject.id,
                topic_id=t.id,
                content_markdown=note_data["content_markdown"],
                key_formulas=note_data["key_formulas"],
                code_examples=note_data["code_examples"],
                exam_questions=note_data["exam_questions"],
                summary=note_data["summary"],
                generated_by_ai=True
            )
            db.add(note)
        db.commit()
        db.refresh(subject)

        # Auto-trigger SchedulingAgent
        sched_agent = SchedulingAgent(db)
        sched_agent.generate_schedule_for_subject(subject.id, subject.exam_date)
    except Exception as e:
        print(f"Error auto-processing new subject {subject.title}: {e}")

    return subject

@router.post("/upload-syllabus", response_model=SubjectResponse)
async def upload_and_parse_syllabus(
    file: UploadFile = File(...),
    subject_code: str = Form("CS501"),
    subject_title: str = Form("Advanced Engineering Course"),
    exam_date: str = Form(None),
    llm_provider: str = Form("gemini"),
    db: Session = Depends(get_db)
):
    """
    Uploads a syllabus file (PDF, Image, or Text), parses text via OCR/extraction,
    uses selected AI Engine (Gemini, ChatGPT, or Claude Sonnet) via ContentAgent to extract topics,
    stores them in DB, and generates initial schedule.
    """
    user = db.query(User).first()
    user_id = user.id if user else 1

    # Save file locally
    file_path = UPLOAD_DIR / file.filename
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Parse file to text
    success, extracted_text = parse_file(str(file_path))
    if not success:
        extracted_text = f"Syllabus file {file.filename} uploaded. (Extraction fallback applied)."

    # Extract topics via ContentAgent with selected LLM Provider
    agent = ContentAgent(llm_provider=llm_provider)
    extracted_result: ExtractedSyllabusResult = agent.extract_topics_from_syllabus(extracted_text)


    # Determine exam date
    parsed_exam_date = None
    if exam_date:
        try:
            parsed_exam_date = date.fromisoformat(exam_date)
        except Exception:
            pass
    if not parsed_exam_date:
        parsed_exam_date = date.today() + timedelta(days=21)

    # Create Subject
    subject = Subject(
        user_id=user_id,
        code=extracted_result.subject_code or subject_code,
        title=extracted_result.subject_title or subject_title,
        credits=4,
        exam_date=parsed_exam_date,
        syllabus_text=extracted_text
    )
    db.add(subject)
    db.commit()
    db.refresh(subject)

    # Record Upload
    upload_record = SyllabusUpload(
        subject_id=subject.id,
        filename=file.filename,
        file_path=str(file_path),
        status="parsed",
        extracted_raw_text=extracted_text
    )
    db.add(upload_record)

    # Create Topics
    created_topics = []
    for item in extracted_result.topics:
        t = Topic(
            subject_id=subject.id,
            module_number=item.module_number,
            module_title=item.module_title,
            title=item.title,
            description=item.description,
            difficulty=item.difficulty,
            estimated_hours=item.estimated_hours
        )
        db.add(t)
        created_topics.append(t)

    db.commit()
    for t in created_topics:
        db.refresh(t)
        try:
            # Auto-generate study notes for each extracted topic right on syllabus upload
            note_data = agent.generate_study_notes(t, subject)
            note = Note(
                subject_id=subject.id,
                topic_id=t.id,
                content_markdown=note_data["content_markdown"],
                key_formulas=note_data["key_formulas"],
                code_examples=note_data["code_examples"],
                exam_questions=note_data["exam_questions"],
                summary=note_data["summary"],
                generated_by_ai=True
            )
            db.add(note)
        except Exception as e:
            print(f"Error auto-generating note for topic {t.title}: {e}")
    db.commit()
    db.refresh(subject)

    # Auto-trigger SchedulingAgent to create initial timetable for the new subject
    try:
        sched_agent = SchedulingAgent(db)
        sched_agent.generate_schedule_for_subject(subject.id, parsed_exam_date)
    except Exception as e:
        print(f"Error auto-scheduling after syllabus upload: {e}")

    return subject

@router.post("/{subject_id}/topics", response_model=TopicResponse)
def add_topic_to_subject(subject_id: int, topic_in: TopicCreate, db: Session = Depends(get_db)):
    """Add a topic to an existing subject."""
    subject = db.query(Subject).filter(Subject.id == subject_id).first()
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")

    topic = Topic(
        subject_id=subject_id,
        module_number=topic_in.module_number,
        module_title=topic_in.module_title,
        title=topic_in.title,
        description=topic_in.description,
        difficulty=topic_in.difficulty,
        estimated_hours=topic_in.estimated_hours
    )
    db.add(topic)
    db.commit()
    db.refresh(topic)

    try:
        agent = ContentAgent(llm_provider=topic_in.llm_provider)
        note_data = agent.generate_study_notes(topic, subject)

        note = Note(
            subject_id=subject.id,
            topic_id=topic.id,
            content_markdown=note_data["content_markdown"],
            key_formulas=note_data["key_formulas"],
            code_examples=note_data["code_examples"],
            exam_questions=note_data["exam_questions"],
            summary=note_data["summary"],
            generated_by_ai=True
        )
        db.add(note)
        db.commit()
    except Exception as e:
        print(f"Error auto-generating note for single topic {topic.title}: {e}")

    return topic

@router.delete("/{subject_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_subject(subject_id: int, db: Session = Depends(get_db)):
    """Delete a subject and all associated topics/notes/schedules."""
    subject = db.query(Subject).filter(Subject.id == subject_id).first()
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")
    db.delete(subject)
    db.commit()
    return None
