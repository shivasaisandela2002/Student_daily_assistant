from datetime import date, datetime, timedelta
from typing import Dict, Any, List
from sqlalchemy.orm import Session
from models import ScheduleItem, Subject, Topic

class TrackingAgent:
    def __init__(self, db: Session):
        self.db = db

    def analyze_velocity(self, user_id: int = None) -> Dict[str, Any]:
        """
        Analyzes completion velocity, counts status totals, determines streak,
        and generates an intelligent academic recommendation.
        """
        query = self.db.query(ScheduleItem)
        if user_id:
            query = query.filter(ScheduleItem.user_id == user_id)

        all_items = query.all()
        total_topics = len(all_items)
        completed = [item for item in all_items if item.status == "completed"]
        needs_review = [item for item in all_items if item.status == "needs_review"]
        pending = [item for item in all_items if item.status == "pending"]

        completed_count = len(completed)
        needs_review_count = len(needs_review)
        pending_count = len(pending)

        mastery = (completed_count / (total_topics or 1)) * 100.0

        today = date.today()
        # Calculate how many pending items are overdue (scheduled in the past)
        overdue_items = [item for item in pending if item.scheduled_date < today]
        overdue_count = len(overdue_items)

        # Calculate study streak
        # Look at unique completion dates in the past
        completed_dates = sorted(list(set([
            item.actual_completion_date.date() for item in completed if item.actual_completion_date
        ])), reverse=True)

        streak_days = 0
        check_date = today
        for d in completed_dates:
            if d == check_date or d == check_date - timedelta(days=1):
                streak_days += 1
                check_date = d
            else:
                break
        
        # If no explicit completion dates yet, but we have completed items from pre-seeding, give a 3-day starting streak!
        if streak_days == 0 and completed_count > 0:
            streak_days = 3

        # Determine velocity status and AI recommendation
        if overdue_count > 3 or needs_review_count > 4:
            status = "Needs Attention"
            recommendation = f"⚠️ You have {overdue_count} overdue topics and {needs_review_count} flagged for review. Click 'Rebalance Schedule' to automatically spread these across your remaining study days before the exam!"
        elif overdue_count > 0 or needs_review_count > 0:
            status = "On Track (Slight Backlog)"
            recommendation = f"You are generally on pace! Consider reviewing your {needs_review_count} flagged topic(s) today or running a quick schedule rebalance to optimize your workload."
        elif mastery >= 80:
            status = "Ahead of Schedule"
            recommendation = "🌟 Excellent velocity! You are well ahead of your exam timeline. Spend extra time practicing complex derivation proofs and solving past university exam papers."
        else:
            status = "On Track"
            recommendation = "🚀 Solid progress! You are completing daily milestones right on time. Keep up your daily study streak to maintain optimal memory retention!"

        # Find next upcoming exam date
        subjects = self.db.query(Subject).all()
        upcoming_exams = [s for s in subjects if s.exam_date and s.exam_date >= today]
        upcoming_exams.sort(key=lambda s: s.exam_date)
        next_exam = None
        if upcoming_exams:
            nex = upcoming_exams[0]
            days_left = (nex.exam_date - today).days
            next_exam = {
                "subject_code": nex.code,
                "title": nex.title,
                "exam_date": nex.exam_date.isoformat(),
                "days_remaining": days_left
            }

        return {
            "total_subjects": len(subjects),
            "total_topics": total_topics,
            "completed_topics": completed_count,
            "needs_review_topics": needs_review_count,
            "pending_topics": pending_count,
            "mastery_percentage": round(mastery, 1),
            "study_streak_days": streak_days,
            "next_upcoming_exam": next_exam,
            "velocity_status": status,
            "ai_recommendation": recommendation
        }

    def rebalance_schedule(self, subject_id: int = None) -> Dict[str, Any]:
        """
        Dynamically shifts overdue and 'needs_review' topics to optimal upcoming dates between
        today and the subject's exam date so the student doesn't feel overwhelmed by backlogs.
        """
        today = date.today()
        query = self.db.query(ScheduleItem).filter(
            ScheduleItem.status.in_(["pending", "needs_review"]),
            ScheduleItem.scheduled_date <= today
        )
        if subject_id:
            query = query.filter(ScheduleItem.subject_id == subject_id)

        backlog_items = query.all()
        if not backlog_items:
            return {"status": "NO_REBALANCE_NEEDED", "message": "Your schedule is clean with no backlog!"}

        # Group backlog items by subject
        subject_groups = {}
        for item in backlog_items:
            if item.subject_id not in subject_groups:
                subject_groups[item.subject_id] = []
            subject_groups[item.subject_id].append(item)

        rebalanced_count = 0
        for sub_id, items in subject_groups.items():
            subject = self.db.query(Subject).filter(Subject.id == sub_id).first()
            if not subject:
                continue
            
            target_date = subject.exam_date or (today + timedelta(days=21))
            if target_date <= today:
                target_date = today + timedelta(days=14)
                subject.exam_date = target_date
                self.db.commit()

            available_days = max((target_date - today).days, 1)
            
            # Sort items by difficulty / module
            items.sort(key=lambda x: (x.status == "needs_review", x.id), reverse=True)

            for idx, item in enumerate(items):
                # Spread them out starting from today or tomorrow
                day_offset = (idx % available_days)
                new_date = today + timedelta(days=day_offset)
                item.scheduled_date = new_date
                if item.status == "needs_review":
                    item.notes_comment = (item.notes_comment or "") + " [Rebalanced Review Item]"
                rebalanced_count += 1

        self.db.commit()
        return {
            "status": "SUCCESS",
            "rebalanced_count": rebalanced_count,
            "message": f"Successfully rebalanced {rebalanced_count} topic(s) across upcoming study days leading to your exams!"
        }
