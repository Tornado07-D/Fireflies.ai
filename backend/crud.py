from sqlalchemy.orm import Session
from sqlalchemy import or_
import uuid
from typing import List
from datetime import datetime, timezone, timedelta

import models, schemas

def get_meetings(db: Session, skip: int = 0, limit: int = 100, favorites: bool = False,
                 sort_by: str = None, date_filter: str = None, duration_filter: str = None, participant: str = None, title: str = None):
    query = db.query(models.Meeting)
    
    if favorites:
        query = query.filter(models.Meeting.is_favorite == True)
        
    if title:
        query = query.filter(models.Meeting.title.ilike(f"%{title}%"))
        
    if participant:
        query = query.join(models.Participant).filter(models.Participant.name.ilike(f"%{participant}%"))
        
    if date_filter:
        now = datetime.now(timezone.utc)
        if date_filter == "today":
            query = query.filter(models.Meeting.date >= now - timedelta(days=1))
        elif date_filter == "this_week":
            query = query.filter(models.Meeting.date >= now - timedelta(days=7))
        elif date_filter == "this_month":
            query = query.filter(models.Meeting.date >= now - timedelta(days=30))
            
    if duration_filter:
        if duration_filter == "under_30m":
            query = query.filter(models.Meeting.duration < 1800)
        elif duration_filter == "30m_1h":
            query = query.filter(models.Meeting.duration >= 1800, models.Meeting.duration <= 3600)
        elif duration_filter == "over_1h":
            query = query.filter(models.Meeting.duration > 3600)
            
    if sort_by == "oldest":
        query = query.order_by(models.Meeting.date.asc())
    elif sort_by == "longest":
        query = query.order_by(models.Meeting.duration.desc())
    elif sort_by == "shortest":
        query = query.order_by(models.Meeting.duration.asc())
    else:
        query = query.order_by(models.Meeting.date.desc())
        
    return query.offset(skip).limit(limit).all()

def search_meetings(db: Session, query: str):
    return db.query(models.Meeting).join(models.Participant).join(models.TranscriptSegment).filter(
        or_(
            models.Meeting.title.ilike(f"%{query}%"),
            models.Participant.name.ilike(f"%{query}%"),
            models.TranscriptSegment.text.ilike(f"%{query}%")
        )
    ).distinct().all()

def get_meeting(db: Session, meeting_id: str):
    return db.query(models.Meeting).filter(models.Meeting.id == meeting_id).first()

def create_meeting(db: Session, meeting: schemas.MeetingCreate):
    db_meeting = models.Meeting(
        id=str(uuid.uuid4()),
        title=meeting.title,
        date=meeting.date,
        duration=meeting.duration,
        summary=meeting.summary,
        is_favorite=meeting.is_favorite
    )
    db.add(db_meeting)
    db.flush()

    for p in meeting.participants:
        db_participant = models.Participant(
            id=str(uuid.uuid4()),
            meeting_id=db_meeting.id,
            name=p.name
        )
        db.add(db_participant)
    
    for ts in meeting.transcript_segments:
        db_ts = models.TranscriptSegment(
            id=str(uuid.uuid4()),
            meeting_id=db_meeting.id,
            speaker=ts.speaker,
            text=ts.text,
            timestamp_seconds=ts.timestamp_seconds,
            timestamp_label=ts.timestamp_label
        )
        db.add(db_ts)
        
    for ai in meeting.action_items:
        db_ai = models.ActionItem(
            id=str(uuid.uuid4()),
            meeting_id=db_meeting.id,
            title=ai.title,
            completed=ai.completed
        )
        db.add(db_ai)
        
    for t in meeting.topics:
        db_topic = models.Topic(
            id=str(uuid.uuid4()),
            meeting_id=db_meeting.id,
            title=t.title,
            start_timestamp=t.start_timestamp
        )
        db.add(db_topic)

    db.commit()
    db.refresh(db_meeting)
    return db_meeting

def update_meeting(db: Session, meeting_id: str, meeting_update: schemas.MeetingUpdate):
    db_meeting = db.query(models.Meeting).filter(models.Meeting.id == meeting_id).first()
    if db_meeting:
        if meeting_update.title is not None:
            db_meeting.title = meeting_update.title
        if meeting_update.summary is not None:
            db_meeting.summary = meeting_update.summary
        if meeting_update.is_favorite is not None:
            db_meeting.is_favorite = meeting_update.is_favorite
            
        if meeting_update.participants is not None:
            db.query(models.Participant).filter(models.Participant.meeting_id == meeting_id).delete()
            for p in meeting_update.participants:
                db_participant = models.Participant(
                    id=str(uuid.uuid4()),
                    meeting_id=meeting_id,
                    name=p.name
                )
                db.add(db_participant)
                
        db.commit()
        db.refresh(db_meeting)
    return db_meeting

def delete_meeting(db: Session, meeting_id: str):
    db_meeting = db.query(models.Meeting).filter(models.Meeting.id == meeting_id).first()
    if db_meeting:
        db.delete(db_meeting)
        db.commit()
        return True
    return False

def get_action_items(db: Session):
    return db.query(models.ActionItem).all()

def update_action_item(db: Session, item_id: str, item_update: schemas.ActionItemUpdate):
    db_item = db.query(models.ActionItem).filter(models.ActionItem.id == item_id).first()
    if db_item:
        if item_update.title is not None:
            db_item.title = item_update.title
        if item_update.completed is not None:
            db_item.completed = item_update.completed
        db.commit()
        db.refresh(db_item)
    return db_item

def delete_action_item(db: Session, item_id: str):
    db_item = db.query(models.ActionItem).filter(models.ActionItem.id == item_id).first()
    if db_item:
        db.delete(db_item)
        db.commit()
        return True
    return False

def get_topics(db: Session):
    return db.query(models.Topic).all()
