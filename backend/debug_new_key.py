import requests
import os
from dotenv import load_dotenv
import json

load_dotenv()
key = os.getenv("APOLLO_API_KEY")

def debug_search():
    url = "http://api.apollo.io/v1/mixed_people/search"
    payload = {
        "q_keywords": "HR Manager",
        "page": 1
    }
    headers = {
        "Content-Type": "application/json",
        "X-Api-Key": key
    }
    
    print(f"Testing key: {key}")
    try:
        r = requests.post(url, json=payload, headers=headers)
        print(f"Status: {r.status_code}")
        print(f"Response Body: {r.text}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    debug_search()
