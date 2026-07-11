import random
from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
import uuid

from database import SessionLocal, engine
import models, schemas, crud

models.Base.metadata.create_all(bind=engine)

MEETING_TYPES = [
    ("Sprint Planning", "Planning for the upcoming 2-week sprint. Discussing capacity, goals, and assigning tickets.", ["Alice (PM)", "Bob (Eng)", "Charlie (Eng)", "Diana (Design)"]),
    ("Investor Meeting", "Quarterly update with investors. Reviewing metrics, roadmap, and financial burn rate.", ["Eve (CEO)", "Frank (CFO)", "Grace (Investor)"]),
    ("Hiring Discussion", "Debrief on the senior backend engineer candidate interview loop.", ["Henry (EM)", "Ivy (Eng)", "Jack (Eng)"]),
    ("Sales Demo", "Product demo for Enterprise Corp. Highlighting our security features and compliance.", ["Karen (Sales)", "Leo (SE)", "Mike (Prospect)", "Nancy (Prospect)"]),
    ("Product Review", "Reviewing the new dashboard designs and finalizing requirements for Q3.", ["Alice (PM)", "Diana (Design)", "Eve (CEO)"]),
    ("Weekly Sync", "Regular team sync. Status updates, blockers, and alignment.", ["Henry (EM)", "Bob (Eng)", "Charlie (Eng)", "Ivy (Eng)", "Jack (Eng)"]),
    ("Marketing Review", "Analyzing the performance of the latest ad campaign and discussing SEO strategy.", ["Olivia (Marketing)", "Paul (SEO)", "Eve (CEO)"]),
    ("Engineering Standup", "Daily standup to discuss yesterday's work, today's goals, and any blockers.", ["Bob (Eng)", "Charlie (Eng)", "Ivy (Eng)", "Jack (Eng)"])
]

def generate_realistic_transcript(participants, num_lines, meeting_type):
    segments = []
    current_time = 0
    for i in range(num_lines):
        speaker = random.choice(participants)
        
        # very simple realistic-sounding lines based on type
        if "Planning" in meeting_type or "Standup" in meeting_type or "Sync" in meeting_type:
            texts = [
                "I worked on the auth module yesterday.",
                "I'm blocked on the database migration script.",
                "Let's pair on that after this meeting.",
                "What's the status of the design handoff?",
                "I think we can point this ticket at 3 story points.",
                "Are we still aiming for a Friday release?",
                "I'll take a look at the PR.",
                "No blockers from my side.",
                "I've got a quick update on the infrastructure."
            ]
        elif "Investor" in meeting_type or "Sales" in meeting_type:
            texts = [
                "Our ARR grew by 15% this quarter.",
                "We are seeing strong enterprise adoption.",
                "What are the main objections you're hearing from customers?",
                "Our security compliance is fully SOC2 certified.",
                "Let me share my screen to show the new pipeline view.",
                "How does this integrate with our existing CRM?",
                "We can provide an API key for your sandbox environment.",
                "That sounds great, let's look at pricing.",
                "I'll send over the contract by EOD."
            ]
        else:
            texts = [
                "The candidate was strong on system design.",
                "I had some concerns about their communication style.",
                "They were a bit weak on the coding round.",
                "I think it's a solid hire, let's make an offer.",
                "Did they mention their timeline?",
                "The design needs a bit more whitespace.",
                "I love this new color palette.",
                "Let's run an A/B test on this button.",
                "Can we get this into production next week?"
            ]
            
        text = random.choice(texts)
        duration = random.randint(3, 15)
        
        m, s = divmod(current_time, 60)
        timestamp_label = f"{m:02d}:{s:02d}"
        
        segments.append(schemas.TranscriptSegmentCreate(
            speaker=speaker,
            text=text,
            timestamp_seconds=current_time,
            timestamp_label=timestamp_label
        ))
        
        current_time += duration
        
    return segments, current_time

def seed():
    db = SessionLocal()
    
    # Clear existing data
    db.query(models.Meeting).delete()
    db.commit()

    print("Seeding database with realistic meetings...")

    now = datetime.now(timezone.utc)

    for i in range(8):
        m_type, desc, participants = MEETING_TYPES[i]
        
        # Generate 50-100 lines
        num_lines = random.randint(50, 100)
        
        segments, duration = generate_realistic_transcript(participants, num_lines, m_type)
        
        date = now - timedelta(days=random.randint(0, 30), hours=random.randint(1, 10))
        
        meeting_data = schemas.MeetingCreate(
            title=m_type,
            date=date,
            duration=duration,
            summary=f"This was a {m_type.lower()}. {desc}",
            participants=[schemas.ParticipantCreate(name=p) for p in participants],
            transcript_segments=segments,
            action_items=[
                schemas.ActionItemCreate(title=f"Review notes from {m_type}", completed=False),
                schemas.ActionItemCreate(title="Send follow-up email", completed=random.choice([True, False])),
                schemas.ActionItemCreate(title="Update Jira tickets", completed=random.choice([True, False])),
                schemas.ActionItemCreate(title="Schedule next meeting", completed=False),
                schemas.ActionItemCreate(title="Share slides", completed=True)
            ],
            topics=[
                schemas.TopicCreate(title="Introduction", start_timestamp=0),
                schemas.TopicCreate(title="Main Discussion", start_timestamp=duration // 3),
                schemas.TopicCreate(title="Next Steps", start_timestamp=(duration // 3) * 2)
            ]
        )
        
        crud.create_meeting(db, meeting_data)
        print(f"Created meeting: {m_type}")

    print("Database seeding complete!")
    db.close()

if __name__ == "__main__":
    seed()
