from datetime import datetime, date
from sqlalchemy import Column, Integer, String, Text, Float, Date, DateTime, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, default="Engineering Student")
    email = Column(String, unique=True, index=True, default="student@btech.edu")
    semester = Column(Integer, default=6)
    department = Column(String, default="Computer Science & Engineering")
    created_at = Column(DateTime, default=datetime.utcnow)

    subjects = relationship("Subject", back_populates="user", cascade="all, delete-orphan")
    schedules = relationship("ScheduleItem", back_populates="user", cascade="all, delete-orphan")


class Subject(Base):
    __tablename__ = "subjects"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    code = Column(String, index=True, nullable=False)  # e.g. CS601
    title = Column(String, nullable=False)             # e.g. Operating Systems
    credits = Column(Integer, default=4)
    exam_date = Column(Date, nullable=True)            # Target exam date
    syllabus_text = Column(Text, nullable=True)        # Raw/parsed syllabus text
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="subjects")
    topics = relationship("Topic", back_populates="subject", cascade="all, delete-orphan")
    uploads = relationship("SyllabusUpload", back_populates="subject", cascade="all, delete-orphan")
    notes = relationship("Note", back_populates="subject", cascade="all, delete-orphan")
    schedule_items = relationship("ScheduleItem", back_populates="subject", cascade="all, delete-orphan")


class Topic(Base):
    __tablename__ = "topics"

    id = Column(Integer, primary_key=True, index=True)
    subject_id = Column(Integer, ForeignKey("subjects.id"), nullable=False)
    module_number = Column(Integer, default=1)         # e.g. Module 1 or Unit 2
    module_title = Column(String, nullable=True)       # e.g. Process Management
    title = Column(String, nullable=False)             # e.g. CPU Scheduling Algorithms
    description = Column(Text, nullable=True)
    difficulty = Column(String, default="Medium")      # Easy, Medium, Hard
    estimated_hours = Column(Float, default=2.0)
    created_at = Column(DateTime, default=datetime.utcnow)

    subject = relationship("Subject", back_populates="topics")
    notes = relationship("Note", back_populates="topic", cascade="all, delete-orphan")
    schedule_items = relationship("ScheduleItem", back_populates="topic", cascade="all, delete-orphan")


class Note(Base):
    __tablename__ = "notes"

    id = Column(Integer, primary_key=True, index=True)
    subject_id = Column(Integer, ForeignKey("subjects.id"), nullable=False)
    topic_id = Column(Integer, ForeignKey("topics.id"), nullable=False)
    content_markdown = Column(Text, nullable=False)    # Comprehensive AI-generated markdown
    key_formulas = Column(Text, nullable=True)         # Math formulas / LaTeX
    code_examples = Column(Text, nullable=True)        # Code snippets / diagrams
    exam_questions = Column(Text, nullable=True)       # Past Q&A solutions
    summary = Column(Text, nullable=True)              # Quick revision points
    generated_by_ai = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    subject = relationship("Subject", back_populates="notes")
    topic = relationship("Topic", back_populates="notes")


class ScheduleItem(Base):
    __tablename__ = "schedule_items"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    subject_id = Column(Integer, ForeignKey("subjects.id"), nullable=False)
    topic_id = Column(Integer, ForeignKey("topics.id"), nullable=False)
    scheduled_date = Column(Date, nullable=False, index=True)
    status = Column(String, default="pending")         # pending, completed, needs_review
    actual_completion_date = Column(DateTime, nullable=True)
    notes_comment = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="schedules")
    subject = relationship("Subject", back_populates="schedule_items")
    topic = relationship("Topic", back_populates="schedule_items")


class SyllabusUpload(Base):
    __tablename__ = "syllabus_uploads"

    id = Column(Integer, primary_key=True, index=True)
    subject_id = Column(Integer, ForeignKey("subjects.id"), nullable=True)
    filename = Column(String, nullable=False)
    file_path = Column(String, nullable=False)
    status = Column(String, default="parsed")          # parsed, processing, error
    extracted_raw_text = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    subject = relationship("Subject", back_populates="uploads")
