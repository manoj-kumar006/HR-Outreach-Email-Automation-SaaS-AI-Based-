from sqlalchemy import create_engine, Column, Integer, String, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import declarative_base, sessionmaker, relationship
from datetime import datetime

import os
from dotenv import load_dotenv

load_dotenv()

# Build absolute path for the DB file in the backend directory
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASE_DEFAULT = f"sqlite:///{os.path.join(BASE_DIR, 'email_agent.db')}"
DATABASE_URL = os.getenv("DATABASE_URL", DATABASE_DEFAULT)

# Handle engine creation based on DB type
try:
    if DATABASE_URL.startswith("sqlite"):
        engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
    else:
        engine = create_engine(DATABASE_URL)
    # Test connection
    with engine.connect() as conn:
        pass
except Exception as e:
    print(f"Warning: Could not connect to {DATABASE_URL}. Falling back to SQLite. Error: {e}")
    engine = create_engine(DATABASE_DEFAULT, connect_args={"check_same_thread": False})

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    is_active = Column(Boolean, default=True)
    credits = Column(Integer, default=50) # Total credits
    daily_limit = Column(Integer, default=10) # 10 HR emails per day
    emails_sent_today = Column(Integer, default=0)
    last_reset_date = Column(DateTime, default=datetime.utcnow)
    tier = Column(String, default="free") # free vs pro
    is_admin = Column(Boolean, default=False)
    is_main_admin = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    last_leads_update = Column(DateTime, nullable=True) # Track last time 10 leads were assigned
    
    # Relationships
    campaigns = relationship("Campaign", back_populates="owner")
    recipients = relationship("Recipient", back_populates="owner")
    accounts = relationship("Account", back_populates="owner")
    templates = relationship("Template", back_populates="owner")

class Recipient(Base):
    __tablename__ = "recipients"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, index=True)
    name = Column(String, nullable=True)
    company = Column(String, nullable=True)
    status = Column(String, default="Lead") # Lead, Contacted, Interested, Replied, Not Interested
    notes = Column(String, nullable=True)
    last_contact_date = Column(DateTime, nullable=True)
    is_active = Column(Boolean, default=True)
    owner_id = Column(Integer, ForeignKey("users.id"))
    
    owner = relationship("User", back_populates="recipients")

class Campaign(Base):
    __tablename__ = "campaigns"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    subject = Column(String)
    body = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    scheduled_time = Column(DateTime, nullable=True)
    status = Column(String, default="Draft")
    recipients = Column(String, nullable=True)
    sent_count = Column(Integer, default=0)
    open_count = Column(Integer, default=0)
    reply_count = Column(Integer, default=0)
    owner_id = Column(Integer, ForeignKey("users.id"))
    
    owner = relationship("User", back_populates="campaigns")
    email_logs = relationship("EmailLog", back_populates="campaign")

class EmailLog(Base):
    __tablename__ = "email_logs"
    id = Column(Integer, primary_key=True, index=True)
    campaign_id = Column(Integer, ForeignKey("campaigns.id"))
    recipient_email = Column(String, index=True)
    message_id = Column(String, unique=True, index=True, nullable=True) # Gmail Message ID
    thread_id = Column(String, index=True, nullable=True) # Gmail Thread ID
    is_opened = Column(Boolean, default=False)
    is_replied = Column(Boolean, default=False)
    last_snippet = Column(String, nullable=True) # Preview of the reply
    opened_at = Column(DateTime, nullable=True)
    replied_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    campaign = relationship("Campaign", back_populates="email_logs")

class Account(Base):
    __tablename__ = "accounts"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, index=True)
    token_data = Column(String) # Store JSON token here
    is_active = Column(Boolean, default=True)
    owner_id = Column(Integer, ForeignKey("users.id"))
    
    owner = relationship("User", back_populates="accounts")

class Template(Base):
    __tablename__ = "templates"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    subject = Column(String)
    body = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    owner_id = Column(Integer, ForeignKey("users.id"))
    
    owner = relationship("User", back_populates="templates")

class SystemSetting(Base):
    __tablename__ = "system_settings"
    id = Column(Integer, primary_key=True, index=True)
    key = Column(String, unique=True, index=True) # e.g. "apollo_api_key", "gemini_api_key"
    value = Column(String)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class GlobalLead(Base):
    __tablename__ = "global_leads"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, index=True)
    name = Column(String, nullable=True)
    company = Column(String, nullable=True)
    industry = Column(String, nullable=True)
    location = Column(String, nullable=True)
    title = Column(String, nullable=True)
    is_assigned = Column(Boolean, default=False) # Global pool flag
    assigned_to = Column(Integer, ForeignKey("users.id"), nullable=True)
    assigned_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

# Helper for migrations or initialization
Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
