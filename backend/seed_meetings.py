import requests
import time

url = "http://127.0.0.1:8000/api/meetings/upload"

transcript1 = """
Sarah: Good morning everyone! Let's kick off the Q3 Marketing Sync. Thanks for joining.
John: Morning Sarah. I'm excited to share the results from the new ad campaign.
Sarah: Great. Let's start with that. How did the 'Summer Tech' campaign perform?
John: It did really well! We saw a 25% increase in click-through rates compared to Q2. The new visuals definitely resonated with the younger demographic.
Emily: That's awesome John. Did we see a corresponding increase in actual conversions though?
John: Yes, conversions are up about 15%. It's not a 1:1 match with clicks, but it's a solid improvement. Our Cost Per Acquisition (CPA) dropped by $4.
Sarah: That's fantastic news. We should double down on this visual style for the upcoming holiday push. Action item for John: can you prepare a brief on the key visual elements that worked best?
John: You got it. I will have that brief ready by Thursday.
Emily: Should we also consider tweaking the ad copy? I felt it was a bit lengthy.
Sarah: Good point. Action item for Emily: please draft three new, shorter copy variations for A/B testing next week.
Emily: Sure, I can do that. I'll focus on punchy, benefit-driven statements.
Sarah: Perfect. Is there anything else on the agenda?
John: Just a quick heads up, the budget for Q4 needs to be finalized soon.
Sarah: Right. Let's schedule a dedicated budget meeting for next Monday. Action item for me to send out the invite.
Emily: Sounds good.
Sarah: Thanks everyone. Great work on the campaign! Let's keep the momentum going.
"""

transcript2 = """
Alex: Hey team, thanks for jumping on. Today we need to figure out our database migration strategy for the new microservice architecture.
David: Hey Alex. Yeah, this is a big one. Are we still leaning towards a phased migration?
Alex: I think so. A "big bang" migration is just too risky given our current uptime requirements.
Chloe: I agree. We should probably start by migrating the read-heavy services first, like the product catalog.
David: Makes sense. If we migrate the catalog first, we can validate the new database performance without risking transactional data.
Alex: Okay, let's write that down as a decision. We'll start with the product catalog. What's the timeline looking like for that?
Chloe: I need to do a bit more analysis on the schema changes, but I think we could have a proof of concept running in staging by the end of next sprint.
David: Action item for Chloe: complete the schema analysis and present the PoC timeline by this Friday.
Chloe: Will do. I'll also need someone from Ops to help set up the new staging environment.
Alex: I can take that. I will coordinate with the Ops team to get the new Postgres instances provisioned.
David: What about data syncing during the transition phase? We can't have stale data.
Chloe: We can use a CDC (Change Data Capture) tool like Debezium. It will stream changes from the old legacy DB to the new one in real-time.
Alex: Good idea. Action item for David: please investigate Debezium and do a quick write-up on how we'd integrate it into our current Kafka cluster.
David: No problem. I'll have that write-up done by Wednesday.
Alex: Great. So we have our first steps. Let's sync again on Friday to review Chloe's timeline and David's CDC research.
Chloe: Sounds like a plan.
David: Catch you guys later.
"""

def upload_transcript(filename, content):
    files = {'file': (filename, content, 'text/plain')}
    try:
        response = requests.post(url, files=files)
        if response.status_code == 200:
            print(f"Successfully uploaded and processed {filename}")
        else:
            print(f"Failed to process {filename}: {response.text}")
    except Exception as e:
        print(f"Error connecting to server: {e}")

if __name__ == "__main__":
    print("Uploading Q3 Marketing Sync...")
    upload_transcript("Q3_Marketing_Sync.txt", transcript1)
    
    # Wait a bit to ensure timestamps and processing don't overlap strangely
    time.sleep(2)
    
    print("\nUploading DB Migration Strategy...")
    upload_transcript("DB_Migration_Strategy.txt", transcript2)
    
    print("\nDone seeding meetings!")
