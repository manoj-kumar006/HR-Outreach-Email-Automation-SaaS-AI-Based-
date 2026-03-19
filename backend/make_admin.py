import sqlite3
import os

conn = sqlite3.connect('email_agent.db')
cur = conn.cursor()

# Make sure the user exists first implicitly or explicitly
cur.execute("SELECT * FROM users WHERE email='mk8928644@gmail.com'")
row = cur.fetchone()

if row:
    cur.execute("UPDATE users SET is_admin=1, is_main_admin=1, daily_limit=500 WHERE email='mk8928644@gmail.com'")
    print(f"User mk8928644@gmail.com is now a MAIN ADMIN. Rows updated: {cur.rowcount}")
else:
    print("User mk8928644@gmail.com NOT found. Please sign up with this email on the login page first.")

conn.commit()
conn.close()
