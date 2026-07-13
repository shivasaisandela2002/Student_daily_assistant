import pytest
from datetime import date, timedelta
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from main import app
from database import Base, get_db
from models import User, Subject, Topic, Note, ScheduleItem
from agents.content_agent import ContentAgent
from agents.scheduling_agent import SchedulingAgent
from agents.tracking_agent import TrackingAgent

# Setup in-memory SQLite database for clean test runs
SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

@pytest.fixture(scope="module")
def db_session():
    Base.metadata.create_all(bind=engine)
    session = TestingSessionLocal()
    # Seed dummy user
    user = User(name="Test Scholar", email="test@btech.edu", semester=6)
    session.add(user)
    session.commit()
    yield session
    session.close()
    Base.metadata.drop_all(bind=engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)

def test_content_agent_simulation_mode():
    """Verify ContentAgent topic extraction and note generation works in simulation/fallback mode."""
    agent = ContentAgent()
    syllabus = "Module 1: Linear Structures - Arrays and Linked Lists\nModule 2: Trees - Binary Search Trees"
    result = agent.extract_topics_from_syllabus(syllabus)
    assert len(result.topics) > 0
    assert result.topics[0].module_number == 1

    # Test Note generation
    dummy_subject = Subject(code="CS101", title="Test Subject")
    dummy_topic = Topic(module_number=1, title="Arrays and Linked Lists", description="Test desc")
    notes = agent.generate_study_notes(dummy_topic, dummy_subject)
    assert "content_markdown" in notes
    assert "key_formulas" in notes
    assert "# Arrays and Linked Lists" in notes["content_markdown"]

def test_scheduling_and_tracking_agents(db_session):
    """Verify SchedulingAgent distributes topics and TrackingAgent calculates velocity cleanly."""
    # Create Subject & Topics in test DB
    sub = Subject(user_id=1, code="TEST201", title="Test Scheduling", credits=4, exam_date=date.today() + timedelta(days=10))
    db_session.add(sub)
    db_session.commit()
    db_session.refresh(sub)

    t1 = Topic(subject_id=sub.id, module_number=1, title="Easy Topic", difficulty="Easy", estimated_hours=1.0)
    t2 = Topic(subject_id=sub.id, module_number=1, title="Hard Topic", difficulty="Hard", estimated_hours=3.5)
    db_session.add_all([t1, t2])
    db_session.commit()

    # Generate Schedule
    sched_agent = SchedulingAgent(db_session)
    items = sched_agent.generate_schedule_for_subject(sub.id)
    assert len(items) == 2
    assert items[0].status == "pending"

    # Test Tracking Agent
    track_agent = TrackingAgent(db_session)
    overview = track_agent.analyze_velocity()
    assert overview["total_topics"] >= 2
    assert "velocity_status" in overview

    # Mark one item needs_review and test rebalance
    items[0].status = "needs_review"
    items[0].scheduled_date = date.today() - timedelta(days=1)
    db_session.commit()

    rebalance_result = track_agent.rebalance_schedule(sub.id)
    assert rebalance_result["status"] == "SUCCESS"

def test_api_endpoints():
    """Verify main API routes respond correctly."""
    # Test Root
    res_root = client.get("/")
    assert res_root.status_code == 200
    assert res_root.json()["app"] == "Student Daily Life Assistant API"

    # Test GET subjects
    res_sub = client.get("/api/subjects")
    assert res_sub.status_code == 200
    assert isinstance(res_sub.json(), list)

    # Test GET analytics overview
    res_ana = client.get("/api/analytics/overview")
    assert res_ana.status_code == 200
    data = res_ana.json()
    assert "mastery_percentage" in data
