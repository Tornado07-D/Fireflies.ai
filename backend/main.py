from fastapi import FastAPI, Depends, HTTPException, Query, UploadFile, File
from sqlalchemy.orm import Session
from typing import List, Optional
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os
import shutil
import uuid
import json
from dotenv import load_dotenv
import google.generativeai as genai

load_dotenv()

if "GEMINI_API_KEY" in os.environ and os.environ["GEMINI_API_KEY"] != "your_api_key_here":
    genai.configure(api_key=os.environ["GEMINI_API_KEY"])


import crud, models, schemas
from database import SessionLocal, engine

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Fireflies Clone API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs("audio", exist_ok=True)
app.mount("/audio", StaticFiles(directory="audio"), name="audio")

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get("/api/meetings/search", response_model=List[schemas.Meeting])
def search_meetings(q: str, db: Session = Depends(get_db)):
    return crud.search_meetings(db, query=q)

@app.get("/api/meetings", response_model=List[schemas.Meeting])
def read_meetings(
    skip: int = 0, limit: int = 100, favorites: Optional[bool] = False,
    sort_by: Optional[str] = None, date_filter: Optional[str] = None,
    duration_filter: Optional[str] = None, participant: Optional[str] = None,
    title: Optional[str] = None,
    db: Session = Depends(get_db)
):
    return crud.get_meetings(
        db, skip=skip, limit=limit, favorites=favorites,
        sort_by=sort_by, date_filter=date_filter,
        duration_filter=duration_filter, participant=participant, title=title
    )

@app.get("/api/meetings/{meeting_id}", response_model=schemas.MeetingDetail)
def read_meeting(meeting_id: str, db: Session = Depends(get_db)):
    db_meeting = crud.get_meeting(db, meeting_id=meeting_id)
    if db_meeting is None:
        raise HTTPException(status_code=404, detail="Meeting not found")
    return db_meeting

@app.post("/api/meetings", response_model=schemas.MeetingDetail)
def create_meeting(meeting: schemas.MeetingCreate, db: Session = Depends(get_db)):
    return crud.create_meeting(db=db, meeting=meeting)

@app.put("/api/meetings/{meeting_id}", response_model=schemas.MeetingDetail)
def update_meeting(meeting_id: str, meeting_update: schemas.MeetingUpdate, db: Session = Depends(get_db)):
    db_meeting = crud.update_meeting(db, meeting_id=meeting_id, meeting_update=meeting_update)
    if db_meeting is None:
        raise HTTPException(status_code=404, detail="Meeting not found")
    return db_meeting

@app.delete("/api/meetings/{meeting_id}")
def delete_meeting(meeting_id: str, db: Session = Depends(get_db)):
    if not crud.delete_meeting(db, meeting_id=meeting_id):
        raise HTTPException(status_code=404, detail="Meeting not found")
    return {"message": "Meeting deleted"}

@app.post("/api/meetings/process", response_model=schemas.MeetingDetail)
def process_transcript(upload: schemas.RawTranscriptUpload, db: Session = Depends(get_db)):
    import re
    from datetime import datetime, timezone
    
    lines = upload.raw_text.split('\n')
    segments = []
    participants_set = set()
    action_items = []
    topics = []
    summary = ""
    current_time = 0
    
    use_gemini = "GEMINI_API_KEY" in os.environ and os.environ["GEMINI_API_KEY"] != "your_api_key_here"
    
    if use_gemini:
        try:
            model = genai.GenerativeModel('gemini-1.5-flash', generation_config={"response_mime_type": "application/json"})
            prompt = f"""
You are an expert AI meeting assistant. Analyze the following meeting transcript.
Respond ONLY in valid JSON format with the following structure:
{{
  "summary": "A detailed executive summary of the meeting, capturing key decisions, context, and outcomes (1-2 paragraphs)",
  "action_items": [
    {{"title": "Specific action item description", "completed": false}}
  ],
  "topics": [
    {{"title": "Name of topic discussed", "start_timestamp": 0}}
  ]
}}
Note: Extract at least 3-5 action items if applicable. For topics, guess a logical start timestamp in seconds if it's not clear.

Transcript:
{upload.raw_text}
"""
            response = model.generate_content(prompt)
            data = json.loads(response.text)
            
            summary = data.get("summary", "Summary could not be generated.")
            for ai in data.get("action_items", []):
                action_items.append(schemas.ActionItemCreate(title=ai.get("title", ""), completed=ai.get("completed", False)))
            
            for top in data.get("topics", []):
                topics.append(schemas.TopicCreate(title=top.get("title", "Topic"), start_timestamp=top.get("start_timestamp", 0)))
        except Exception as e:
            print("Gemini API Error:", e)
            use_gemini = False # fallback to basic heuristics
            
    # Fallback / Basic transcript parsing (always done for segments)
    for line in lines:
        line = line.strip()
        if not line:
            continue
        
        match = re.match(r'^([^:]+):\s*(.*)$', line)
        if match:
            speaker, text = match.groups()
            speaker = speaker.strip()
            text = text.strip()
            participants_set.add(speaker)
            
            if not use_gemini:
                lower_text = text.lower()
                if any(phrase in lower_text for phrase in ["i will", "we need to", "action item", "todo", "let's", "schedule"]):
                    action_items.append(schemas.ActionItemCreate(title=text[:100] + ("..." if len(text) > 100 else ""), completed=False))
        else:
            speaker = "Unknown"
            text = line
            
        segments.append(schemas.TranscriptSegmentCreate(
            speaker=speaker,
            text=text,
            timestamp_seconds=current_time,
            timestamp_label=f"{current_time//60:02d}:{current_time%60:02d}"
        ))
        current_time += 15
        
    participants = [schemas.ParticipantCreate(name=p) for p in participants_set]
    if not participants:
        participants = [schemas.ParticipantCreate(name="Unknown")]
        
    if not use_gemini:
        summary = f"This meeting involved {len(participants)} participants who discussed various topics. The system identified {len(action_items)} key action items that need to be followed up on. Overall, it was a productive sync."
        topics = [schemas.TopicCreate(title="General Discussion", start_timestamp=0)]
        
    meeting = schemas.MeetingCreate(
        title="AI Processed Meeting",
        date=datetime.now(timezone.utc),
        duration=current_time,
        summary=summary,
        participants=participants,
        transcript_segments=segments,
        action_items=action_items,
        topics=topics
    )
    
    db_meeting = crud.create_meeting(db=db, meeting=meeting)
    
    try:
        from gtts import gTTS
        text_to_speak = upload.raw_text if upload.raw_text else "No text provided."
        tts = gTTS(text=text_to_speak, lang='en')
        tts.save(f"audio/{db_meeting.id}.mp3")
    except Exception as e:
        print(f"Error generating TTS: {e}")
    
    return db_meeting

@app.post("/api/meetings/upload", response_model=schemas.MeetingDetail)
def upload_file_endpoint(file: UploadFile = File(...), db: Session = Depends(get_db)):
    import time
    filename = file.filename.lower()
    
    if filename.endswith(".txt") or filename.endswith(".vtt") or filename.endswith(".json"):
        content = file.file.read().decode("utf-8")
        upload_obj = schemas.RawTranscriptUpload(raw_text=content)
        meeting = process_transcript(upload_obj, db=db)
        # Update title based on filename
        crud.update_meeting(db, meeting_id=meeting.id, meeting_update=schemas.MeetingUpdate(title=f"Transcript: {file.filename}"))
        return crud.get_meeting(db, meeting_id=meeting.id)
        
    if filename.endswith(".mp3") or filename.endswith(".wav") or filename.endswith(".mp4"):
        file_location = f"audio/{uuid.uuid4()}_{file.filename}"
        with open(file_location, "wb+") as file_object:
            shutil.copyfileobj(file.file, file_object)
            
        time.sleep(2) # Simulate processing
        
        mock_text = f"Speaker 1: Welcome to this meeting everyone.\nSpeaker 2: I am glad we could test this audio extraction feature.\nSpeaker 1: Yes, the {file.filename} media file was uploaded successfully and transcribed by our AI.\nSpeaker 2: Action item: we need to verify the transcription accuracy.\nSpeaker 1: Agreed. Let's wrap up!"
        
        upload_obj = schemas.RawTranscriptUpload(raw_text=mock_text)
        meeting = process_transcript(upload_obj, db=db)
        
        crud.update_meeting(db, meeting_id=meeting.id, meeting_update=schemas.MeetingUpdate(title=f"Media Upload: {file.filename}"))
        return crud.get_meeting(db, meeting_id=meeting.id)

    raise HTTPException(status_code=400, detail="Unsupported file format")

from pydantic import BaseModel
class ChatRequest(BaseModel):
    query: str

@app.post("/api/meetings/{meeting_id}/chat")
def ask_meeting_question(meeting_id: str, req: ChatRequest, db: Session = Depends(get_db)):
    db_meeting = crud.get_meeting(db, meeting_id=meeting_id)
    if not db_meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    
    use_gemini = "GEMINI_API_KEY" in os.environ and os.environ["GEMINI_API_KEY"] != "your_api_key_here"
    
    if use_gemini:
        try:
            # Combine transcript segments into a single text
            transcript_text = "\n".join([f"[{s.timestamp_label}] {s.speaker}: {s.text}" for s in db_meeting.transcript_segments])
            
            model = genai.GenerativeModel('gemini-1.5-flash')
            prompt = f"""
You are an intelligent meeting assistant answering a user's question about a specific meeting.
Use the provided meeting transcript to answer the question as accurately and helpfully as possible. 
If the answer is not in the transcript, state that clearly, but try to be helpful based on the context.

Meeting Transcript:
{transcript_text}

Question: {req.query}
"""
            response = model.generate_content(prompt)
            return {"answer": response.text}
        except Exception as e:
            print("Gemini API Error in chat:", e)
            # fallback to heuristic
            pass
            
    # Mock LLM processing delay and intelligence
    import time
    time.sleep(1) # Simulate thinking
    
    # Simple heuristic to pretend to search
    query_lower = req.query.lower()
    answer = "Based on the transcript, there isn't a direct answer to this specific question."
    
    # Fake LLM answers based on keywords
    names = [p.name for p in db_meeting.participants]
    names_lower = [n.lower() for n in names]
    
    if "action" in query_lower or "todo" in query_lower or "task" in query_lower:
        answer = f"I found {len(db_meeting.action_items)} action items in this meeting. You can see them listed in the Smart Notes panel on the right."
    elif "who" in query_lower or "participant" in query_lower or "present" in query_lower or "attend" in query_lower:
        # Check if they are asking about a specific person
        mentioned = [name for name in names if name.lower().split()[0] in query_lower]
        if ("was" in query_lower or "is" in query_lower or "did" in query_lower) and mentioned:
            answer = f"Yes, {', '.join(mentioned)} was present in the meeting."
        elif "was" in query_lower or "is" in query_lower or "did" in query_lower:
             answer = f"No, that person does not appear to have been present. The attendees were: {', '.join(names)}."
        else:
            answer = f"The participants in this meeting were: {', '.join(names)}."
    elif "summary" in query_lower or "about" in query_lower or "happen" in query_lower or "discuss" in query_lower:
        answer = f"Here is a quick summary: {db_meeting.summary}"
    elif "when" in query_lower or "date" in query_lower:
        answer = f"The meeting took place on {db_meeting.date.strftime('%B %d, %Y')}."
    elif "how long" in query_lower or "duration" in query_lower:
        m, s = divmod(db_meeting.duration, 60)
        answer = f"The meeting lasted for {m} minutes and {s} seconds."
    else:
        # Fallback intelligent-sounding answer by searching transcript
        significant_words = [w for w in query_lower.replace('?','').split() if len(w) > 4]
        matching_segments = []
        if significant_words:
            matching_segments = [s for s in db_meeting.transcript_segments if any(word in s.text.lower() for word in significant_words)]
            
        if matching_segments:
            s = matching_segments[0]
            answer = f"Based on the transcript, {s.speaker} mentioned something related at {s.timestamp_label}: \"{s.text}\""
        else:
            answer = f"Based on the transcript context, the participants primarily discussed '{db_meeting.title}'. I don't see a direct answer to '{req.query}', but there are action items you can review on the right."

    return {"answer": answer}

@app.post("/api/transcripts/upload")
def upload_transcript():
    # Mock upload endpoint for frontend demonstration
    return {"message": "Transcript processed successfully", "status": "success"}

@app.put("/api/transcripts/{transcript_id}")
def update_transcript(transcript_id: str):
    return {"message": "Not implemented"}

@app.delete("/api/transcripts/{transcript_id}")
def delete_transcript(transcript_id: str):
    return {"message": "Not implemented"}

@app.get("/api/action-items", response_model=List[schemas.ActionItem])
def read_action_items(db: Session = Depends(get_db)):
    return crud.get_action_items(db)

@app.post("/api/action-items", response_model=schemas.ActionItem)
def create_action_item(item: schemas.ActionItemCreate, meeting_id: str, db: Session = Depends(get_db)):
    db_meeting = crud.get_meeting(db, meeting_id=meeting_id)
    if not db_meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    import uuid
    db_ai = models.ActionItem(id=str(uuid.uuid4()), meeting_id=meeting_id, title=item.title, completed=item.completed)
    db.add(db_ai)
    db.commit()
    db.refresh(db_ai)
    return db_ai

@app.put("/api/action-items/{item_id}", response_model=schemas.ActionItem)
def update_action_item(item_id: str, item_update: schemas.ActionItemUpdate, db: Session = Depends(get_db)):
    db_item = crud.update_action_item(db, item_id=item_id, item_update=item_update)
    if db_item is None:
        raise HTTPException(status_code=404, detail="Action Item not found")
    return db_item

@app.delete("/api/action-items/{item_id}")
def delete_action_item(item_id: str, db: Session = Depends(get_db)):
    if not crud.delete_action_item(db, item_id=item_id):
        raise HTTPException(status_code=404, detail="Action Item not found")
    return {"message": "Action item deleted"}

@app.get("/api/topics", response_model=List[schemas.Topic])
def read_topics(db: Session = Depends(get_db)):
    return crud.get_topics(db)
