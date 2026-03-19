import os
import json
import base64
from typing import List, Optional
from fastapi import FastAPI, Depends, HTTPException, BackgroundTasks, status, File
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel
from dotenv import load_dotenv, set_key

from database import engine, SessionLocal, Base, get_db, Recipient, Campaign, Account, User, EmailLog, Template, SystemSetting, GlobalLead
from mailer import send_emails_task
from fetch import get_unread_emails, mark_as_read
from analyze import analyze_email, generate_draft
from auth import authenticate_gmail
from googleapiclient.discovery import build
from apscheduler.schedulers.background import BackgroundScheduler
import datetime
from prospector import search_leads
from app_auth import get_password_hash, verify_password, create_access_token, get_current_user
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.responses import FileResponse
import io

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
    company: Optional[str] = None

class RecipientResponse(BaseModel):
    id: int
    email: str
    name: Optional[str] = None
    company: Optional[str] = None
    status: str
    notes: Optional[str] = None
    last_contact_date: Optional[datetime.datetime] = None
    
    class Config:
        from_attributes = True

class RecipientUpdate(BaseModel):
    status: Optional[str] = None
    notes: Optional[str] = None

class SendMessageRequest(BaseModel):
    subject: str
    body: str
    recipients: List[int] # List of recipient IDs, or empty for "all"
    send_to_all: bool = False
    is_automated: bool = False
    scheduled_time: Optional[datetime.datetime] = None

class SettingsRequest(BaseModel):
    automation_interval: int
    apollo_api_key: Optional[str] = None

class ProspectRequest(BaseModel):
    industry: str
    location: str

class DraftRequest(BaseModel):
    prompt: str

class BulkImportRequest(BaseModel):
    contacts: List[RecipientCreate]

class AdminCreate(BaseModel):
    email: str
    send_limit: int = 100
    is_main_admin: bool = False

class AdminResponse(BaseModel):
    id: int
    email: str
    send_limit: int
    is_main_admin: bool
    
    class Config:
        from_attributes = True

class AdminLimitUpdate(BaseModel):
    send_limit: int

class AccountResponse(BaseModel):
    id: int
    email: str
    is_active: bool
    
    class Config:
        from_attributes = True

class UserCreate(BaseModel):
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class CampaignResponse(BaseModel):
    id: int
    name: str
    subject: str
    status: str
    sent_count: int
    open_count: int
    reply_count: int
    created_at: datetime.datetime
    scheduled_time: Optional[datetime.datetime]
    
    class Config:
        from_attributes = True

class EmailLogResponse(BaseModel):
    id: int
    recipient_email: str
    is_opened: bool
    is_replied: bool
    last_snippet: Optional[str]
    replied_at: Optional[datetime.datetime]
    
    class Config:
        from_attributes = True

class ReplySuggestionRequest(BaseModel):
    snippet: str
    original_subject: str

class UserResponse(BaseModel):
    id: int
    email: str
    credits: int
    daily_limit: int
    emails_sent_today: int
    is_admin: bool
    is_main_admin: bool
    is_active: bool

    class Config:
        from_attributes = True

class GlobalLeadCreate(BaseModel):
    email: str
    name: Optional[str] = None
    company: Optional[str] = None
    industry: Optional[str] = None
    location: Optional[str] = None
    title: Optional[str] = None

class BulkImportPoolRequest(BaseModel):
    leads: List[GlobalLeadCreate]

class TemplateRequest(BaseModel):
    name: str
    subject: str
    body: str

class TemplateResponse(BaseModel):
    id: int
    name: str
    subject: str
    body: str
    created_at: datetime.datetime

    class Config:
        from_attributes = True

class AdminUserUpdate(BaseModel):
    credits: Optional[int] = None
    daily_limit: Optional[int] = None
    is_active: Optional[bool] = None
    is_admin: Optional[bool] = None

class SystemSettingRequest(BaseModel):
    value: str

class SystemSettingResponse(BaseModel):
    key: str
    value: str
    updated_at: datetime.datetime

    class Config:
        from_attributes = True
    
    class Config:
        from_attributes = True
    
    class Config:
        from_attributes = True

@app.get("/")
def read_root():
    return {
        "message": "Email Automation API is running",
        "docs": "/docs",
        "health": "/api/health"
    }

@app.get("/api/health")
def health_check():
    return {"status": "ok"}

# Tracking Endpoint
@app.get("/api/track/open/{log_id}")
def track_open(log_id: int, db: Session = Depends(get_db)):
    log = db.query(EmailLog).filter(EmailLog.id == log_id).first()
    if log and not log.is_opened:
        log.is_opened = True
        log.opened_at = datetime.datetime.utcnow()
        # Increment parent campaign count
        if log.campaign_id:
            campaign = db.query(Campaign).filter(Campaign.id == log.campaign_id).first()
            if campaign:
                campaign.open_count += 1
        db.commit()
    
    # Return a 1x1 transparent PNG
    transparent_pixel = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=")
    return FileResponse(io.BytesIO(transparent_pixel), media_type="image/png")

def get_system_setting(db: Session, key: str, default: str = ""):
    setting = db.query(SystemSetting).filter(SystemSetting.key == key).first()
    return setting.value if setting else os.getenv(key.upper(), default)

@app.get("/api/settings")
def get_settings(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Standard settings for all users
    job = scheduler.get_job('automation_job_id')
    interval = job.trigger.interval.total_seconds() / 60 if job else 1
    apollo_key = get_system_setting(db, "apollo_api_key")
    # Mask key for non-admins if shown at all, but usually users don't need to see it
    return {
        "automation_interval": int(interval),
        "apollo_api_key_configured": bool(apollo_key),
        "daily_limit": current_user.daily_limit,
        "credits": current_user.credits
    }

@app.get("/api/admin/settings", response_model=List[SystemSettingResponse])
def get_admin_settings(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    return db.query(SystemSetting).all()

@app.post("/api/admin/settings/{key}")
def update_admin_setting(key: str, req: SystemSettingRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    setting = db.query(SystemSetting).filter(SystemSetting.key == key).first()
    if setting:
        setting.value = req.value
    else:
        setting = SystemSetting(key=key, value=req.value)
        db.add(setting)
    
    db.commit()
    # Also sync to env for background tasks that use os.getenv
    if key == "apollo_api_key":
        os.environ['APOLLO_API_KEY'] = req.value
        
    return {"status": "updated"}

# Template Endpoints
@app.get("/api/templates", response_model=List[TemplateResponse])
def get_templates(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(Template).filter(Template.owner_id == current_user.id).all()

@app.post("/api/templates", response_model=TemplateResponse)
def create_template(req: TemplateRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    new_temp = Template(
        name=req.name,
        subject=req.subject,
        body=req.body,
        owner_id=current_user.id
    )
    db.add(new_temp)
    db.commit()
    db.refresh(new_temp)
    return new_temp

@app.put("/api/templates/{template_id}", response_model=TemplateResponse)
def update_template(template_id: int, req: TemplateRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    temp = db.query(Template).filter(Template.id == template_id, Template.owner_id == current_user.id).first()
    if not temp:
        raise HTTPException(status_code=404, detail="Template not found")
    temp.name = req.name
    temp.subject = req.subject
    temp.body = req.body
    db.commit()
    db.refresh(temp)
    return temp

@app.delete("/api/templates/{template_id}")
def delete_template(template_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    temp = db.query(Template).filter(Template.id == template_id, Template.owner_id == current_user.id).first()
    if not temp:
        raise HTTPException(status_code=404, detail="Template not found")
    db.delete(temp)
    db.commit()
    return {"status": "deleted"}

# Auth Endpoints
@app.post("/api/auth/register", response_model=UserResponse)
def register(user: UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Make the first user an admin
    is_first = db.query(User).count() == 0
    
    new_user = User(
        email=user.email,
        hashed_password=get_password_hash(user.password),
        is_admin=is_first,
        is_main_admin=is_first
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.post("/api/auth/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}

# Admin Endpoints
@app.get("/api/admin/users", response_model=List[UserResponse])
def get_all_users(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    return db.query(User).all()

@app.patch("/api/admin/users/{user_id}")
def admin_update_user(user_id: int, req: AdminUserUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    db_user = db.query(User).filter(User.id == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if req.credits is not None:
        db_user.credits = req.credits
    if req.daily_limit is not None:
        db_user.daily_limit = req.daily_limit
    if req.is_active is not None:
        if db_user.is_main_admin and req.is_active == False:
             raise HTTPException(status_code=400, detail="Cannot deactivate main admin")
        db_user.is_active = req.is_active
    if req.is_admin is not None:
        if not current_user.is_main_admin:
            raise HTTPException(status_code=403, detail="Only main admin can change roles")
        db_user.is_admin = req.is_admin
        
    db.commit()
    return {"status": "updated"}

@app.get("/api/admin/stats")
def get_admin_stats(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    return {
        "total_users": db.query(User).count(),
        "total_leads": db.query(Recipient).count(),
        "total_campaigns": db.query(Campaign).count(),
        "total_emails_sent": db.query(EmailLog).count()
    }

@app.get("/api/admin/campaigns", response_model=List[CampaignResponse])
def get_all_campaigns(limit: int = 50, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    return db.query(Campaign).order_by(Campaign.created_at.desc()).limit(limit).all()

@app.get("/api/admin/leads", response_model=List[RecipientResponse])
def get_all_leads(limit: int = 50, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    return db.query(Recipient).order_by(Recipient.id.desc()).limit(limit).all()

@app.post("/api/admin/bulk_import_pool")
def bulk_import_to_pool(req: BulkImportPoolRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    new_leads = []
    for l in req.leads:
        new_leads.append(GlobalLead(
            email=l.email,
            name=l.name,
            company=l.company,
            industry=l.industry,
            location=l.location,
            title=l.title
        ))
    
    db.add_all(new_leads)
    db.commit()
    return {"status": "success", "count": len(new_leads)}

def assign_daily_leads(user: User, db: Session):
    # Check if we already gave leads today
    now = datetime.datetime.utcnow()
    # Need to handle first time (last_leads_update is None)
    if user.last_leads_update and user.last_leads_update.date() >= now.date():
        return 0
    
    # Fetch 10 fresh leads from the pool
    pool_leads = db.query(GlobalLead).filter(GlobalLead.is_assigned == False).limit(10).all()
    
    leads_assigned = 0
    for g_lead in pool_leads:
        # Mark as assigned
        g_lead.is_assigned = True
        g_lead.assigned_to = user.id
        g_lead.assigned_at = now
        
        # Add to user's Recipients (CRM)
        new_rec = Recipient(
            email=g_lead.email,
            name=g_lead.name,
            company=g_lead.company,
            owner_id=user.id,
            status="Daily Fresh",
            notes="Curated Lead from Global Pool"
        )
        db.add(new_rec)
        leads_assigned += 1
    
    user.last_leads_update = now
    db.commit()
    return leads_assigned

@app.get("/api/auth/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user

@app.get("/api/recipients", response_model=List[RecipientResponse])
def get_recipients(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(Recipient).filter(Recipient.owner_id == current_user.id).all()

@app.post("/api/recipients", response_model=RecipientResponse)
def add_recipient(recipient: RecipientCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db_rec = db.query(Recipient).filter(Recipient.email == recipient.email, Recipient.owner_id == current_user.id).first()
    if db_rec:
        raise HTTPException(status_code=400, detail="Email already registered")
    new_rec = Recipient(email=recipient.email, name=recipient.name, owner_id=current_user.id)
    db.add(new_rec)
    db.commit()
    db.refresh(new_rec)
    return new_rec

@app.get("/api/accounts", response_model=List[AccountResponse])
def get_accounts(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(Account).filter(Account.owner_id == current_user.id).all()

@app.delete("/api/accounts/{account_id}")
def delete_account(account_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    acc = db.query(Account).filter(Account.id == account_id, Account.owner_id == current_user.id).first()
    if not acc:
        raise HTTPException(status_code=404, detail="Account not found")
    db.delete(acc)
    db.commit()
    return {"status": "deleted"}

@app.post("/api/accounts/connect")
def connect_account(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # This triggers the local server flow. 
    # In a real production web app, this would be a more complex redirect flow.
    from auth import SCOPES
    from google_auth_oauthlib.flow import InstalledAppFlow
    import json
    
    if not os.path.exists('credentials.json'):
        raise HTTPException(status_code=400, detail="Missing credentials.json on server")
        
    flow = InstalledAppFlow.from_client_secrets_file('credentials.json', SCOPES)
    creds = flow.run_local_server(port=0, prompt='consent')
    
    token_json = creds.to_json()
    token_data = json.loads(token_json)
    email = token_data.get('email') # Need to fetch email from userinfo if not in token
    
    # Get user email using the creds
    from googleapiclient.discovery import build
    service = build('gmail', 'v1', credentials=creds)
    profile = service.users().getProfile(userId='me').execute()
    email = profile.get('emailAddress')

    # Check if already exists
    existing = db.query(Account).filter(Account.email == email, Account.owner_id == current_user.id).first()
    if existing:
        existing.token_data = token_json
    else:
        new_acc = Account(email=email, token_data=token_json, owner_id=current_user.id)
        db.add(new_acc)
    
    db.commit()
    return {"status": "connected", "email": email}

@app.post("/api/generate_draft")
def ai_draft(req: DraftRequest, current_user: User = Depends(get_current_user)):
    try:
        draft = generate_draft(req.prompt)
        return draft
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/campaigns/{campaign_id}/replies", response_model=List[EmailLogResponse])
def get_campaign_replies(campaign_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Verify ownership
    camp = db.query(Campaign).filter(Campaign.id == campaign_id, Campaign.owner_id == current_user.id).first()
    if not camp:
        raise HTTPException(status_code=404, detail="Campaign not found")
        
    return db.query(EmailLog).filter(EmailLog.campaign_id == campaign_id, EmailLog.is_replied == True).all()

@app.post("/api/generate_reply_suggestion")
def suggest_reply(req: ReplySuggestionRequest, current_user: User = Depends(get_current_user)):
    prompt = f"The user received this email reply: '{req.snippet}'. The original subject was '{req.original_subject}'. Suggest a professional and concise follow-up reply."
    try:
        draft = generate_draft(prompt)
        return draft
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/crm/leads", response_model=List[RecipientResponse])
def get_crm_leads(status: Optional[str] = None, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    query = db.query(Recipient).filter(Recipient.owner_id == current_user.id)
    if status and status != "All":
        query = query.filter(Recipient.status == status)
    return query.order_by(Recipient.last_contact_date.desc().nullslast(), Recipient.id.desc()).all()

@app.patch("/api/crm/leads/{lead_id}")
def update_lead(lead_id: int, req: RecipientUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    lead = db.query(Recipient).filter(Recipient.id == lead_id, Recipient.owner_id == current_user.id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    if req.status:
        lead.status = req.status
    if req.notes is not None:
        lead.notes = req.notes
    
    db.commit()
    return {"status": "success"}

@app.get("/api/crm/leads/{lead_id}/history", response_model=List[EmailLogResponse])
def get_lead_history(lead_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    lead = db.query(Recipient).filter(Recipient.id == lead_id, Recipient.owner_id == current_user.id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
        
    return db.query(EmailLog).filter(EmailLog.recipient_email == lead.email).order_by(EmailLog.created_at.desc()).all()

@app.get("/api/prospect")
def prospect_leads(industry: str, location: str, db: Session = Depends(get_db)):
    try:
        # Use system setting for apollo key if available, else fallback to env
        apollo_key = get_system_setting(db, "apollo_api_key")
        leads = search_leads(industry, location, api_key=apollo_key)
        return leads
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/import_contacts")
def import_contacts(req: BulkImportRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    added_count = 0
    # Use a set to track emails we've already processed in this request
    processed_emails = set()
    
    for contact in req.contacts:
        # Skip if we already handled this email in this loop
        if contact.email in processed_emails:
            continue
        processed_emails.add(contact.email)
        
        # Check if already in database FOR THIS USER
        db_rec = db.query(Recipient).filter(Recipient.email == contact.email, Recipient.owner_id == current_user.id).first()
        if not db_rec:
            new_rec = Recipient(email=contact.email, name=contact.name, company=contact.company, owner_id=current_user.id)
            db.add(new_rec)
            added_count += 1
    
    try:
        db.commit()
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Import failed: {str(e)}")
        
    return {"status": "success", "added": added_count}

@app.get("/api/stats")
def get_stats(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    total_contacts = db.query(Recipient).filter(Recipient.owner_id == current_user.id).count()
    active_campaigns = db.query(Campaign).filter(
        Campaign.owner_id == current_user.id,
        Campaign.status.in_(["Scheduled", "Running"])
    ).count()
    total_accounts = db.query(Account).filter(Account.owner_id == current_user.id).count()
    
    # Reset daily counter if it's a new day
    now = datetime.datetime.utcnow()
    # 1. Reset email count
    if current_user.last_reset_date.date() < now.date():
        current_user.emails_sent_today = 0
        current_user.last_reset_date = now
        db.commit()
    
    # 2. Assign daily fresh leads if needed
    assigned_count = assign_daily_leads(current_user, db)
    if assigned_count > 0:
        # Refresh current_user to see new Recipients count if needed
        db.refresh(current_user)
            
    return {
        "emails_sent_today": current_user.emails_sent_today,
        "daily_limit": current_user.daily_limit,
        "credits": current_user.credits,
        "active_campaigns": active_campaigns,
        "total_contacts": total_contacts,
        "connected_accounts": total_accounts,
        "new_leads_today": assigned_count
    }

@app.get("/api/campaigns", response_model=List[CampaignResponse])
def get_campaigns(limit: int = 20, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(Campaign).filter(Campaign.owner_id == current_user.id).order_by(Campaign.created_at.desc()).limit(limit).all()

@app.post("/api/send")
def send_message(req: SendMessageRequest, background_tasks: BackgroundTasks, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # 1. Reset daily limit if it's a new day
    now = datetime.datetime.utcnow()
    if current_user.last_reset_date.date() < now.date():
        current_user.emails_sent_today = 0
        current_user.last_reset_date = now
        db.commit()

    if req.send_to_all:
        targets = db.query(Recipient).filter(Recipient.owner_id == current_user.id).all()
    else:
        targets = db.query(Recipient).filter(Recipient.id.in_(req.recipients), Recipient.owner_id == current_user.id).all()
    
    count = len(targets)
    if count == 0:
        raise HTTPException(status_code=400, detail="No valid recipients found.")

    # 2. Check Daily Limit (10 per day)
    if current_user.emails_sent_today + count > current_user.daily_limit:
        raise HTTPException(
            status_code=400, 
            detail=f"Daily limit exceeded. You can only send {current_user.daily_limit - current_user.emails_sent_today} more emails today."
        )

    # 3. Check Credits
    if current_user.credits < count:
        raise HTTPException(status_code=400, detail=f"Insufficient credits. You need {count} credits but have {current_user.credits}.")

    recipients_list = [{"email": t.email, "name": t.name or ""} for t in targets]
    
    if req.scheduled_time or req.is_automated:
        # Save as a Scheduled Campaign
        new_campaign = Campaign(
            name=f"Campaign - {req.subject}",
            subject=req.subject,
            body=req.body,
            status="Scheduled",
            scheduled_time=req.scheduled_time or datetime.datetime.now(),
            recipients=",".join([r['email'] for r in recipients_list]) if not req.send_to_all else "all",
            owner_id=current_user.id
        )
        db.add(new_campaign)
        
        # Deduct credits and update usage immediately for scheduled tasks to "reserve" them
        current_user.credits -= count
        current_user.emails_sent_today += count
        
        db.commit()
        return {"status": "scheduled", "id": new_campaign.id}
    
    # Send immediately if not scheduled
    print(f"Queueing email '{req.subject}' to {len(recipients_list)} recipients for user {current_user.email}")
    
    # Create an record in Campaign table anyway for tracking
    new_campaign = Campaign(
        name=f"Quick Send - {req.subject}",
        subject=req.subject,
        body=req.body,
        status="Running",
        sent_count=count,
        owner_id=current_user.id
    )
    db.add(new_campaign)
    db.commit()
    db.refresh(new_campaign)

    # 4. Get an active account token
    account = db.query(Account).filter(Account.owner_id == current_user.id, Account.is_active == True).first()
    token_data = account.token_data if account else None

    # Deduct credits and update usage
    current_user.credits -= count
    current_user.emails_sent_today += count
    db.commit()

    background_tasks.add_task(send_emails_task, req.subject, req.body, recipients_list, token_data, new_campaign.id)
    return {"status": "queued", "count": len(recipients_list), "remaining_credits": current_user.credits, "campaign_id": new_campaign.id}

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
            
            # Get user's account token
            account = db.query(Account).filter(Account.owner_id == campaign.owner_id, Account.is_active == True).first()
            token_data = account.token_data if account else None
            
            send_emails_task(campaign.subject, campaign.body, recipients_data, token_data, campaign.id)
            
            campaign.status = "Completed"
            db.commit()

        # 2. Check for Replies (Sync Statistics)
        print(f"[{now}] Checking for replies...")
        # Get campaigns that are not finished or recently finished
        active_camps = db.query(Campaign).filter(Campaign.status == "Completed").order_by(Campaign.created_at.desc()).limit(10).all()
        for camp in active_camps:
            # Get an account to check replies from
            acc = db.query(Account).filter(Account.owner_id == camp.owner_id, Account.is_active == True).first()
            if not acc: continue
            
            try:
                creds_info = json.loads(acc.token_data)
                from google.oauth2.credentials import Credentials
                from google.auth.transport.requests import Request
                creds = Credentials.from_authorized_user_info(creds_info)
                if creds.expired and creds.refresh_token:
                    creds.refresh(Request())
                service = build('gmail', 'v1', credentials=creds)
                
                # Check each log that hasn't been replied to yet
                logs_to_check = db.query(EmailLog).filter(EmailLog.campaign_id == camp.id, EmailLog.is_replied == False).all()
                for log in logs_to_check:
                    if not log.thread_id: continue
                    
                    # Fetch thread
                    thread = service.users().threads().get(userId='me', id=log.thread_id).execute()
                    messages = thread.get('messages', [])
                    
                    # If more than 1 message, someone replied
                    if len(messages) > 1:
                        # Find if any message is NOT from the sender
                        for msg in messages:
                            # In a real app, we'd check headers properly.
                            # For now, if there's a snippet, we'll take the latest non-empty one
                            snippet = msg.get('snippet', '')
                            log.is_replied = True
                            log.replied_at = datetime.datetime.utcnow()
                            log.last_snippet = snippet
                            camp.reply_count += 1
                            db.commit()
                            break
            except Exception as e:
                print(f"Error checking replies for account {acc.email}: {e}")

        # 3. Check for Incoming Emails & Auto-Reply (Automation - Legacy)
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
