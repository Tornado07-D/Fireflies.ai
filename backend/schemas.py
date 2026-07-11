from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

# --- Participants ---
class ParticipantBase(BaseModel):
    name: str

class ParticipantCreate(ParticipantBase):
    pass

class Participant(ParticipantBase):
    id: str
    meeting_id: str
    class Config:
        from_attributes = True

# --- Transcript Segments ---
class TranscriptSegmentBase(BaseModel):
    speaker: str
    text: str
    timestamp_seconds: int
    timestamp_label: str

class TranscriptSegmentCreate(TranscriptSegmentBase):
    pass

class TranscriptSegment(TranscriptSegmentBase):
    id: str
    meeting_id: str
    class Config:
        from_attributes = True

# --- Action Items ---
class ActionItemBase(BaseModel):
    title: str
    completed: bool = False

class ActionItemCreate(ActionItemBase):
    pass

class ActionItemUpdate(BaseModel):
    title: Optional[str] = None
    completed: Optional[bool] = None

class ActionItem(ActionItemBase):
    id: str
    meeting_id: str
    class Config:
        from_attributes = True

# --- Topics ---
class TopicBase(BaseModel):
    title: str
    start_timestamp: int

class TopicCreate(TopicBase):
    pass

class Topic(TopicBase):
    id: str
    meeting_id: str
    class Config:
        from_attributes = True

# --- Meetings ---
class MeetingBase(BaseModel):
    title: str
    date: datetime
    duration: int
    summary: str
    is_favorite: bool = False

class MeetingCreate(MeetingBase):
    participants: List[ParticipantCreate] = []
    transcript_segments: List[TranscriptSegmentCreate] = []
    action_items: List[ActionItemCreate] = []
    topics: List[TopicCreate] = []

class MeetingUpdate(BaseModel):
    title: Optional[str] = None
    summary: Optional[str] = None
    is_favorite: Optional[bool] = None
    participants: Optional[List[ParticipantCreate]] = None

class Meeting(MeetingBase):
    id: str
    created_at: datetime
    updated_at: datetime
    participants: List[Participant] = []
    class Config:
        from_attributes = True

# Extended meeting with all relationships
class MeetingDetail(Meeting):
    participants: List[Participant] = []
    transcript_segments: List[TranscriptSegment] = []
    action_items: List[ActionItem] = []
    topics: List[Topic] = []
    class Config:
        from_attributes = True

class RawTranscriptUpload(BaseModel):
    raw_text: str
