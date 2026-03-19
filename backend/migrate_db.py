import sqlite3
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_FILE = os.path.join(BASE_DIR, 'email_agent.db')

def migrate():
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    
    print(f"Connecting to database: {DB_FILE}")
    
    # 1. Add 'last_leads_update' column to users table
    try:
        print("Checking/Adding 'last_leads_update' column to 'users' table...")
        cursor.execute("ALTER TABLE users ADD COLUMN last_leads_update DATETIME")
        print("Successfully added 'last_leads_update' column.")
    except sqlite3.OperationalError as e:
        if "duplicate column name" in str(e).lower():
            print("'last_leads_update' column already exists.")
        else:
            print(f"Error adding 'last_leads_update': {e}")
            
    conn.commit()
    conn.close()
    print("Migration finished.")

if __name__ == "__main__":
    migrate()
