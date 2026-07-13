from datetime import date, datetime
from typing import List, Optional
from pydantic import BaseModel, Field, ConfigDict

# ==================== User Schemas ====================
class UserBase(BaseModel):
    name: str
    email: str
    semester: int = 6
    department: str = "Computer Science & Engineering"

class UserCreate(UserBase):
    pass

class UserResponse(UserBase):
    id: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


# ==================== Topic Schemas ====================
class TopicBase(BaseModel):
    module_number: int = 1
    module_title: Optional[str] = None
    title: str
    description: Optional[str] = None
    difficulty: str = "Medium"
    estimated_hours: float = 2.0

class TopicCreate(TopicBase):
    subject_id: int
    llm_provider: Optional[str] = "gemini"


class TopicResponse(TopicBase):
    id: int
    subject_id: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


# ==================== Note Schemas ====================
class NoteBase(BaseModel):
    content_markdown: str
    key_formulas: Optional[str] = None
    code_examples: Optional[str] = None
    exam_questions: Optional[str] = None
    summary: Optional[str] = None

class NoteCreate(NoteBase):
    subject_id: int
    topic_id: int

class NoteResponse(NoteBase):
    id: int
    subject_id: int
    topic_id: int
    generated_by_ai: bool
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


# ==================== ScheduleItem Schemas ====================
class ScheduleItemBase(BaseModel):
    scheduled_date: date
    status: str = "pending"
    notes_comment: Optional[str] = None

class ScheduleItemCreate(ScheduleItemBase):
    subject_id: int
    topic_id: int

class ScheduleItemUpdate(BaseModel):
    status: Optional[str] = None
    scheduled_date: Optional[date] = None
    notes_comment: Optional[str] = None

class ScheduleItemResponse(ScheduleItemBase):
    id: int
    user_id: Optional[int] = None
    subject_id: int
    topic_id: int
    actual_completion_date: Optional[datetime] = None
    created_at: datetime
    topic: Optional[TopicResponse] = None
    model_config = ConfigDict(from_attributes=True)


# ==================== SyllabusUpload Schemas ====================
class SyllabusUploadResponse(BaseModel):
    id: int
    subject_id: Optional[int]
    filename: str
    status: str
    extracted_raw_text: Optional[str]
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


# ==================== Subject Schemas ====================
class SubjectBase(BaseModel):
    code: str
    title: str
    credits: int = 4
    exam_date: Optional[date] = None
    syllabus_text: Optional[str] = None

class SubjectCreate(SubjectBase):
    llm_provider: Optional[str] = "gemini"


class SubjectResponse(SubjectBase):
    id: int
    user_id: Optional[int] = None
    created_at: datetime
    topics: List[TopicResponse] = []
    model_config = ConfigDict(from_attributes=True)


# ==================== AI Response & Agent Schemas ====================
class ExtractedTopicItem(BaseModel):
    module_number: int
    module_title: str
    title: str
    description: str
    difficulty: str  # Easy, Medium, Hard
    estimated_hours: float

class ExtractedSyllabusResult(BaseModel):
    subject_code: Optional[str]
    subject_title: Optional[str]
    topics: List[ExtractedTopicItem]
    llm_provider: Optional[str] = "gemini"

class NoteRegenerateRequest(BaseModel):
    llm_provider: Optional[str] = "gemini"

class ScheduleGenerateRequest(BaseModel):
    subject_id: int
    exam_date: Optional[date] = None

class RebalanceRequest(BaseModel):
    subject_id: Optional[int] = None  # If None, rebalances all subjects

class AnalyticsOverview(BaseModel):
    total_subjects: int
    total_topics: int
    completed_topics: int
    needs_review_topics: int
    pending_topics: int
    mastery_percentage: float
    study_streak_days: int
    next_upcoming_exam: Optional[dict] = None
    velocity_status: str  # "On Track", "Needs Attention", "Ahead of Schedule"
    ai_recommendation: str

