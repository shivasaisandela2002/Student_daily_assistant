from datetime import date, timedelta
from typing import List
from sqlalchemy.orm import Session
from models import Subject, Topic, ScheduleItem

class SchedulingAgent:
    def __init__(self, db: Session):
        self.db = db

    def generate_schedule_for_subject(self, subject_id: int, exam_date: date = None) -> List[ScheduleItem]:
        """
        Calculates available days leading up to the exam_date and distributes the subject's topics
        into daily milestones based on topic difficulty and estimated hours.
        """
        subject = self.db.query(Subject).filter(Subject.id == subject_id).first()
        if not subject:
            return []

        if exam_date:
            subject.exam_date = exam_date
            self.db.commit()
            self.db.refresh(subject)
        
        target_date = subject.exam_date or (date.today() + timedelta(days=21))
        today = date.today()

        # If exam date is today or in the past, push target date to 14 days from now
        if target_date <= today:
            target_date = today + timedelta(days=14)
            subject.exam_date = target_date
            self.db.commit()

        available_days = (target_date - today).days
        # Reserve last 2 days for final full course revision if available_days > 5
        study_days = available_days - 2 if available_days > 5 else available_days

        topics = self.db.query(Topic).filter(Topic.subject_id == subject_id).all()
        if not topics:
            return []

        # Remove existing pending schedule items for this subject so we can generate a fresh plan
        self.db.query(ScheduleItem).filter(
            ScheduleItem.subject_id == subject_id,
            ScheduleItem.status == "pending"
        ).delete()
        self.db.commit()

        # Sort topics by module_number, then by difficulty weighting (Hard first or sequential)
        # Let's keep them in logical syllabus order (module_number, id)
        sorted_topics = sorted(topics, key=lambda t: (t.module_number, t.id))

        new_schedule_items = []
        current_day_offset = 0

        for i, topic in enumerate(sorted_topics):
            # Calculate scheduled date for this topic
            scheduled_date = today + timedelta(days=current_day_offset)

            # Determine if we should advance the day offset after this topic
            # If difficulty is Hard or estimated_hours >= 3, dedicate a full day (or more)
            if topic.difficulty == "Hard" or topic.estimated_hours >= 3.0:
                current_day_offset += 1
            # If medium, advance after every 1 or 2 topics
            elif topic.difficulty == "Medium":
                if i % 2 == 1:
                    current_day_offset += 1
            # If easy, we can fit up to 3 easy topics in a day
            else:
                if i % 3 == 2:
                    current_day_offset += 1

            # Ensure current_day_offset doesn't exceed our study_days window
            if current_day_offset >= study_days:
                current_day_offset = study_days - 1
                if current_day_offset < 0:
                    current_day_offset = 0

            item = ScheduleItem(
                user_id=subject.user_id,
                subject_id=subject.id,
                topic_id=topic.id,
                scheduled_date=scheduled_date,
                status="pending",
                notes_comment=f"Allocated {topic.estimated_hours}h ({topic.difficulty} Difficulty)"
            )
            self.db.add(item)
            new_schedule_items.append(item)

        self.db.commit()
        for item in new_schedule_items:
            self.db.refresh(item)

        return new_schedule_items
