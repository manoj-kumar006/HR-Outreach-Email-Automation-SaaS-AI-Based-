import os
import base64
from bs4 import BeautifulSoup

def get_unread_emails(service):
    """
    Fetches unread emails from the inbox.
    Returns a list of dictionaries containing email details.
    """
    try:
        # Request a list of all unread messages in the user's inbox
        results = service.users().messages().list(userId='me', labelIds=['INBOX', 'UNREAD'], maxResults=10).execute()
        messages = results.get('messages', [])

        if not messages:
            print('No new messages found.')
            return []

        email_data = []
        for message in messages:
            msg = service.users().messages().get(userId='me', id=message['id'], format='full').execute()
            
            # Extract headers (subject, sender, etc.)
            payload = msg.get('payload', {})
            headers = payload.get('headers', [])
            
            subject = ''
            sender = ''
            for header in headers:
                if header['name'] == 'Subject':
                    subject = header['value']
                if header['name'] == 'From':
                    sender = header['value']

            # Extract email body
            parts = payload.get('parts', [])
            body = ''
            if not parts:
                body_data = payload.get('body', {}).get('data', '')
                if body_data:
                    body = base64.urlsafe_b64decode(body_data).decode('utf-8')
            else:
                for part in parts:
                    if part['mimeType'] == 'text/plain':
                        body_data = part.get('body', {}).get('data', '')
                        if body_data:
                            body = base64.urlsafe_b64decode(body_data).decode('utf-8')
                        break
                    elif part['mimeType'] == 'text/html':
                        body_data = part.get('body', {}).get('data', '')
                        if body_data:
                            html_body = base64.urlsafe_b64decode(body_data).decode('utf-8')
                            soup = BeautifulSoup(html_body, "html.parser")
                            body = soup.get_text(separator=' ')
                        
            email_data.append({
                'id': message['id'],
                'threadId': message['threadId'],
                'sender': sender,
                'subject': subject,
                'body': body.strip()
            })

        return email_data

    except Exception as error:
        print(f'An error occurred: {error}')
        return []

def mark_as_read(service, message_id):
    """Marks an email as read by removing the UNREAD label."""
    try:
        service.users().messages().modify(userId='me', id=message_id, body={'removeLabelIds': ['UNREAD']}).execute()
        print(f"Message {message_id} marked as read.")
    except Exception as error:
        print(f'An error occurred marking email as read: {error}')
