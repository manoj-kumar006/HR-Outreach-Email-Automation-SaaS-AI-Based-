
import os
import sys
sys.path.append(os.path.join(os.getcwd(), 'backend'))

from database import engine, Base, User

print("Attempting to create tables...")
Base.metadata.create_all(bind=engine)
print("Tables should be created.")

# Test a query
from database import SessionLocal
db = SessionLocal()
try:
    count = db.query(User).count()
    print(f"Current user count: {count}")
except Exception as e:
    print(f"Error checking user count: {e}")
finally:
    db.close()
