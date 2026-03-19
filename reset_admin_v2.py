
import os
import sys
sys.path.append(os.path.join(os.getcwd(), 'backend'))

from database import SessionLocal, User
from main import get_password_hash

db = SessionLocal()
email = "mk8928644@gmail.com"
user = db.query(User).filter(User.email == email).first()

if user:
    user.hashed_password = get_password_hash("temporary_password123")
    user.is_admin = True
    user.is_main_admin = True
    user.credits = 1000
    user.daily_limit = 500
    db.commit()
    print(f"SUCCESS: User {email} now has password 'temporary_password123' and full admin rights.")
else:
    print(f"ERROR: User '{email}' not found.")
db.close()
