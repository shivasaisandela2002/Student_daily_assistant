import sys
from datetime import date, datetime, timedelta
from database import Base, engine, SessionLocal
from models import User, Subject, Topic, Note, ScheduleItem, SyllabusUpload

def seed_db(force_clean: bool = False):
    print("Initialize database tables...")
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        if force_clean or "--force" in sys.argv:
            print("Cleaning up any pre-existing subjects, topics, notes, schedules, and uploads for a clean AI Syllabus Studio experience...")
            db.query(ScheduleItem).delete()
            db.query(Note).delete()
            db.query(Topic).delete()
            db.query(SyllabusUpload).delete()
            db.query(Subject).delete()
            db.commit()

        # Check if user exists, if not create one
        user = db.query(User).first()
        if not user:
            print("Seeding default student profile ready for AI Syllabus Upload...")
            user = User(
                name="Shiva Kumar (M.Tech / B.Tech Scholar)",
                email="shiva@jntuh.ac.in",
                semester=2,
                department="Computer Science & Network Information Security"
            )
            db.add(user)
            db.commit()
            db.refresh(user)
        else:
            print(f"User profile '{user.name}' verified.")

        print("Database verification complete! Student User profile ready.")

    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_db(force_clean=True)


