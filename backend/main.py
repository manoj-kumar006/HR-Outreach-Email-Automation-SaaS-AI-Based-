from fastapi import FastAPI, Depends, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel
import os
from typing import List, Optional
from dotenv import load_dotenv

from database import engine, SessionLocal, Base, get_db, Recipient, Campaign, Account
from mailer import send_emails_task
from fetch import get_unread_emails, mark_as_read
from analyze import analyze_email
from auth import authenticate_gmail
from googleapiclient.discovery import build
from apscheduler.schedulers.background import BackgroundScheduler
import datetime

load_dotenv()

app = FastAPI(title="Email Automation Agent")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all origins for local dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic Models for requests
class RecipientCreate(BaseModel):
    email: str
    name: Optional[str] = None

class RecipientResponse(BaseModel):
    id: int
    email: str
    name: Optional[str] = None
    
    class Config:
        from_attributes = True

class SendMessageRequest(BaseModel):
    subject: str
    body: str
    recipients: List[int] # List of recipient IDs, or empty for "all"
    send_to_all: bool = False
    is_automated: bool = False
    scheduled_time: Optional[datetime.datetime] = None

class SettingsRequest(BaseModel):
    automation_interval: int

@app.get("/api/health")
def health_check():
    return {"status": "ok"}

@app.get("/api/settings")
def get_settings():
    job = scheduler.get_job('automation_job_id')
    interval = job.trigger.interval.total_seconds() / 60 if job else 1
    return {"automation_interval": int(interval)}

@app.post("/api/settings")
def update_settings(req: SettingsRequest):
    if req.automation_interval < 1 or req.automation_interval > 60:
        raise HTTPException(status_code=400, detail="Interval must be between 1 and 60 minutes")
    
    scheduler.reschedule_job('automation_job_id', trigger='interval', minutes=req.automation_interval)
    return {"status": "updated", "interval": req.automation_interval}

@app.get("/api/recipients", response_model=List[RecipientResponse])
def get_recipients(db: Session = Depends(get_db)):
    return db.query(Recipient).all()

@app.post("/api/recipients", response_model=RecipientResponse)
def add_recipient(recipient: RecipientCreate, db: Session = Depends(get_db)):
    db_rec = db.query(Recipient).filter(Recipient.email == recipient.email).first()
    if db_rec:
        raise HTTPException(status_code=400, detail="Email already registered")
    new_rec = Recipient(email=recipient.email, name=recipient.name)
    db.add(new_rec)
    db.commit()
    db.refresh(new_rec)
    return new_rec

@app.get("/api/stats")
def get_stats(db: Session = Depends(get_db)):
    total_contacts = db.query(Recipient).count()
    active_campaigns = db.query(Campaign).filter(Campaign.status.in_(["Scheduled", "Running"])).count()
    total_accounts = db.query(Account).count()
    
    # Heuristic for emails sent today: count recipients in completed campaigns created today
    today = datetime.datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)
    campaigns_today = db.query(Campaign).filter(Campaign.status == "Completed", Campaign.created_at >= today).all()
    
    emails_sent_today = 0
    for c in campaigns_today:
        if c.recipients == "all":
            emails_sent_today += total_contacts
        else:
            emails_sent_today += len(c.recipients.split(",")) if c.recipients else 0
            
    return {
        "emails_sent_today": emails_sent_today,
        "active_campaigns": active_campaigns,
        "total_contacts": total_contacts,
        "connected_accounts": total_accounts
    }

@app.get("/api/campaigns")
def get_campaigns(limit: int = 5, db: Session = Depends(get_db)):
    return db.query(Campaign).order_by(Campaign.created_at.desc()).limit(limit).all()

@app.post("/api/send")
def send_message(req: SendMessageRequest, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    if req.send_to_all:
        targets = db.query(Recipient).all()
    else:
        targets = db.query(Recipient).filter(Recipient.id.in_(req.recipients)).all()
    
    if not targets:
        raise HTTPException(status_code=400, detail="No valid recipients found.")
    
    recipients_list = [{"email": t.email, "name": t.name or ""} for t in targets]
    
    if req.scheduled_time or req.is_automated:
        # Save as a Scheduled Campaign
        new_campaign = Campaign(
            name=f"Campaign - {req.subject}",
            subject=req.subject,
            body=req.body,
            status="Scheduled",
            scheduled_time=req.scheduled_time or datetime.datetime.now(),
            recipients=",".join([r['email'] for r in recipients_list]) if not req.send_to_all else "all"
        )
        db.add(new_campaign)
        db.commit()
        return {"status": "scheduled", "id": new_campaign.id}
    
    # Send immediately if not scheduled
    print(f"Queueing email '{req.subject}' to {len(recipients_list)} recipients")
    background_tasks.add_task(send_emails_task, req.subject, req.body, recipients_list)
    return {"status": "queued", "count": len(recipients_list)}

# Background Job for Automation & Scheduling
def automation_job():
    print(f"[{datetime.datetime.now()}] Automation job started...")
    db = SessionLocal()
    try:
        now = datetime.datetime.now()
        # 1. Process Scheduled Campaigns
        scheduled = db.query(Campaign).filter(Campaign.status == "Scheduled", Campaign.scheduled_time <= now).all()
        for campaign in scheduled:
            print(f"Running Scheduled Campaign: {campaign.subject}")
            campaign.status = "Running"
            db.commit()
            
            if campaign.recipients == "all":
                targets = db.query(Recipient).all()
            else:
                target_emails = campaign.recipients.split(",")
                targets = db.query(Recipient).filter(Recipient.email.in_(target_emails)).all()
            
            recipients_data = [{"email": t.email, "name": t.name or ""} for t in targets]
            send_emails_task(campaign.subject, campaign.body, recipients_data)
            
            campaign.status = "Completed"
            db.commit()

        # 2. Check for Incoming Emails & Auto-Reply (Automation)
        if os.path.exists('token.json'):
            creds = authenticate_gmail()
            if creds:
                service = build('gmail', 'v1', credentials=creds)
                unread = get_unread_emails(service)
                for email in unread:
                    print(f"Analyzing incoming email from: {email['sender']}")
                    analysis = analyze_email(email['subject'], email['sender'], email['body'])
                    
                    if analysis.get('priority') == 'Urgent' and analysis.get('draft_reply'):
                        print(f"Auto-replying to {email['sender']}...")
                        reply_data = [{"email": email['sender'], "name": ""}]
                        send_emails_task(f"Re: {email['subject']}", analysis['draft_reply'], reply_data)
                        mark_as_read(service, email['id'])
        else:
            print("Skipping Gmail check: No token.json found.")
                    
    except Exception as e:
        print(f"Automation Job Error: {e}")
    finally:
        db.close()
        print(f"[{datetime.datetime.now()}] Automation job finished.")

# Start Scheduler
scheduler = BackgroundScheduler()
scheduler.add_job(automation_job, 'interval', minutes=1, id='automation_job_id') # Run every minute
scheduler.start()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
