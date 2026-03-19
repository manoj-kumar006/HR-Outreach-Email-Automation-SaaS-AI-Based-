import sqlite3
import psycopg2
import os
from dotenv import load_dotenv

load_dotenv()

# Configuration
SQLITE_DB = 'email_agent.db'
POSTGRES_URL = os.getenv("DATABASE_URL", "postgresql://postgres:password@localhost:5432/email_automation")

def migrate():
    print(f"Starting migration from {SQLITE_DB} to PostgreSQL...")
    
    # Connect to SQLite
    try:
        sqlite_conn = sqlite3.connect(SQLITE_DB)
        sqlite_cursor = sqlite_conn.cursor()
    except Exception as e:
        print(f"Error connecting to SQLite: {e}")
        return

    # Connect to Postgres
    try:
        pg_conn = psycopg2.connect(POSTGRES_URL)
        pg_cursor = pg_conn.cursor()
    except Exception as e:
        print(f"Error connecting to PostgreSQL: {e}")
        return

    # 1. Migrate Users
    print("Migrating users...")
    sqlite_cursor.execute("SELECT * FROM users")
    users = sqlite_cursor.fetchall()
    for user in users:
        # Assuming schema matches. Adjust indices if needed.
        # SQLite: (id, email, hashed_password, is_active, credits, tier, created_at)
        # We added daily_limit, emails_sent_today, last_reset_date to the new schema
        pg_cursor.execute(
            "INSERT INTO users (id, email, hashed_password, is_active, credits, tier, created_at, daily_limit, emails_sent_today, last_reset_date) "
            "VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s) ON CONFLICT (id) DO NOTHING",
            (user[0], user[1], user[2], user[3], user[4], user[5], user[6], 10, 0, user[6])
        )

    # 2. Migrate Recipients
    print("Migrating recipients...")
    sqlite_cursor.execute("SELECT * FROM recipients")
    recipients = sqlite_cursor.fetchall()
    for rec in recipients:
        pg_cursor.execute(
            "INSERT INTO recipients (id, email, name, is_active, owner_id) VALUES (%s, %s, %s, %s, %s) ON CONFLICT (id) DO NOTHING",
            rec
        )

    # 3. Migrate Campaigns
    print("Migrating campaigns...")
    sqlite_cursor.execute("SELECT * FROM campaigns")
    campaigns = sqlite_cursor.fetchall()
    for camp in campaigns:
        pg_cursor.execute(
            "INSERT INTO campaigns (id, name, subject, body, created_at, scheduled_time, status, recipients, owner_id) "
            "VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s) ON CONFLICT (id) DO NOTHING",
            camp
        )

    # 4. Migrate Accounts
    print("Migrating accounts...")
    sqlite_cursor.execute("SELECT * FROM accounts")
    accounts = sqlite_cursor.fetchall()
    for acc in accounts:
        pg_cursor.execute(
            "INSERT INTO accounts (id, email, token_file, owner_id) VALUES (%s, %s, %s, %s) ON CONFLICT (id) DO NOTHING",
            acc
        )

    pg_conn.commit()
    print("Migration completed successfully!")

    sqlite_conn.close()
    pg_conn.close()

if __name__ == "__main__":
    migrate()
