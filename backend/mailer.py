import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
import os
from dotenv import load_dotenv
from auth import authenticate_gmail
from analyze import analyze_email
from googleapiclient.discovery import build
import base64
from database import SessionLocal, Campaign, EmailLog
import uuid

load_dotenv()

from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from google.auth.transport.requests import Request
import json
from typing import List, Optional

def send_emails_task(subject: str, body: str, recipients: list, token_data: Optional[str] = None, campaign_id: Optional[int] = None):
    """Background task to send emails. Recipients list contains dicts with 'email' and 'name'."""
    db = SessionLocal()
    # Try OAuth with provided token_data first
    if token_data:
        try:
            creds_info = json.loads(token_data)
            creds = Credentials.from_authorized_user_info(creds_info)
            
            # Refresh if expired
            if creds and creds.expired and creds.refresh_token:
                creds.refresh(Request())
            
            service = build('gmail', 'v1', credentials=creds)
            
            for r in recipients:
                email_addr = r['email']
                name = r.get('name') or "there"
                
                # 1. Create Log Entry
                log = EmailLog(campaign_id=campaign_id, recipient_email=email_addr)
                db.add(log)
                db.flush() # Get log.id
                
                # 2. Inject Tracking Pixel
                # Replace this with your actual public URL in production
                tracking_url = f"http://localhost:8000/api/track/open/{log.id}"
                pixel_html = f'<img src="{tracking_url}" width="1" height="1" style="display:none;" />'
                
                personalized_body = body.replace("{name}", name).replace("{HR_Name}", name).replace("{company}", r.get('company', 'your company'))
                full_body = f"<html><body>{personalized_body}{pixel_html}</body></html>"
                
                message = MIMEMultipart()
                message['to'] = email_addr
                message['subject'] = subject
                msg_text = MIMEText(full_body, 'html')
                message.attach(msg_text)

                raw_msg = base64.urlsafe_b64encode(message.as_bytes()).decode()
                print(f"Sending email via Gmail API ({creds_info.get('email', 'account')}) to {email_addr}...")
                res = service.users().messages().send(userId='me', body={'raw': raw_msg}).execute()
                
                # 3. Save IDs for reply tracking
                log.message_id = res.get('id')
                log.thread_id = res.get('threadId')
                db.commit()
                
                # Update campaign count
                if campaign_id:
                    camp = db.query(Campaign).filter(Campaign.id == campaign_id).first()
                    if camp:
                        camp.sent_count += 1
                        db.commit()
            
            print("All emails sent successfully via Gmail API!")
            return
        except Exception as e:
            print(f"Gmail API send with provided token failed: {e}. Trying legacy token.json...")
        finally:
            db.close()

    # Legacy fallback to token.json
    if os.path.exists('token.json'):
        try:
            from auth import SCOPES
            creds = Credentials.from_authorized_user_file('token.json', SCOPES)
            if creds and creds.expired and creds.refresh_token:
                creds.refresh(Request())
            service = build('gmail', 'v1', credentials=creds)
            
            for r in recipients:
                email_addr = r['email']
                name = r.get('name') or "there"
                personalized_body = body.replace("{name}", name).replace("{HR_Name}", name).replace("{company}", r.get('company', 'your company'))
                
                message = MIMEMultipart()
                message['to'] = email_addr
                message['subject'] = subject
                msg_text = MIMEText(personalized_body)
                message.attach(msg_text)

                raw_msg = base64.urlsafe_b64encode(message.as_bytes()).decode()
                service.users().messages().send(userId='me', body={'raw': raw_msg}).execute()
            
            print("All emails sent successfully via local token.json!")
            return
        except Exception as e:
            print(f"Local token.json send failed: {e}")

    # Fallback to SMTP
    smtp_user_val = os.getenv("SMTP_USER", "")
    smtp_pass_val = os.getenv("SMTP_PASSWORD", "")

    if not smtp_user_val or not smtp_pass_val or smtp_user_val == "your_email@gmail.com":
        print("SMTP Credentials not configured. Sending aborted.")
        return

    try:
        server = smtplib.SMTP('smtp.gmail.com', 587)
        server.starttls()
        server.login(smtp_user_val, smtp_pass_val)

        # Loop through each recipient and send
        for r in recipients:
            email_addr = r['email']
            name = r.get('name') or "there"
            
            # Personalize body
            personalized_body = body.replace("{name}", name).replace("{HR_Name}", name).replace("{company}", r.get('company', 'your company'))
            
            msg = MIMEMultipart()
            msg['From'] = smtp_user_val
            msg['To'] = email_addr
            msg['Subject'] = subject

            # Add body to message
            msg.attach(MIMEText(personalized_body, 'plain'))

            print(f"Sending email to {email_addr}...")
            server.send_message(msg)

        # Logout
        server.quit()
        print("Emails sent successfully!")

    except Exception as e:
        print(f"Failed to send emails: {e}")
