import os
import requests
import json
from dotenv import load_dotenv

load_dotenv()

def debug():
    api_key = os.getenv("APOLLO_API_KEY")
    print(f"Key: {api_key}")
    
    url = "https://api.apollo.io/v1/people/search"
    payload = {
        "api_key": api_key,
        "q_keywords": "HR Manager Chennai",
        "page": 1
    }
    
    headers = {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache"
    }
    
    try:
        # Try Option 1: api_key in payload
        response = requests.post(url, json=payload, headers=headers)
        print(f"Attempt 1 (payload) Status: {response.status_code}")
        print("Response:", response.text[:200])

        # Try Option 2: X-Api-Key header
        headers2 = {
            "Content-Type": "application/json",
            "X-Api-Key": api_key,
            "Cache-Control": "no-cache"
        }
        response2 = requests.post(url, json={"q_keywords": "HR Chennai"}, headers=headers2)
        print(f"\nAttempt 2 (header) Status: {response2.status_code}")
        print("Response:", response2.text[:200])
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    debug()
