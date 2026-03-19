
import os
import sys
# Add backend directory to path so it can find database.py
sys.path.append(os.path.join(os.getcwd(), 'backend'))

from database import SessionLocal, User

db = SessionLocal()
email = "mk8928644@gmail.com"
user = db.query(User).filter(User.email == email).first()

if user:
    user.is_admin = True
    user.is_main_admin = True
    user.credits = 1000 # Giving high credits for the main admin
    user.daily_limit = 500 # Giving high daily limit
    db.commit()
    print(f"SUCCESS: User {email} is now the Main Admin with full access and credits!")
else:
    print(f"ERROR: User '{email}' not found in the database. Please sign up first on the website!")
db.close()
