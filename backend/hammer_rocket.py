import os
import requests
import time
from dotenv import load_dotenv

load_dotenv()

def hammer_lookup():
    api_key = os.getenv("ROCKETREACH_API_KEY")
    url = "https://api.rocketreach.co/api/v2/person/lookup"
    # Use some random IDs or just repeat one
    person_id = 348993454
    headers = {"Api-Key": api_key, "Content-Type": "application/json"}
    
    for i in range(5):
        print(f"Call {i+1}...")
        res = requests.get(url, params={"id": person_id}, headers=headers)
        print(f"Status: {res.status_code}")
        if res.status_code == 429:
            print(f"Headers: {res.headers}")
            print(f"Body: {res.text}")
            break
        time.sleep(0.1) # Fast calls

if __name__ == "__main__":
    hammer_lookup()
