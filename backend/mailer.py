import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
import os
from dotenv import load_dotenv

load_dotenv()

def send_emails_task(subject: str, body: str, recipients: list):
    """Background task to send emails using SMTP. Recipients list contains dicts with 'email' and 'name'."""
    load_dotenv()
    smtp_user_val = os.getenv("SMTP_USER", "")
    smtp_pass_val = os.getenv("SMTP_PASSWORD", "")

    if not smtp_user_val or not smtp_pass_val or smtp_user_val == "your_email@gmail.com":
        print("SMTP Credentials not fully configured in .env. Skipping send.")
        return

    try:
        # Set up the SMTP server
        server = smtplib.SMTP('smtp.gmail.com', 587)
        server.starttls()
        # Login
        server.login(smtp_user_val, smtp_pass_val)

        # Loop through each recipient and send
        for r in recipients:
            email_addr = r['email']
            name = r.get('name') or "there"
            
            # Personalize body
            personalized_body = body.replace("{name}", name)
            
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
