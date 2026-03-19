import requests
import os
from dotenv import load_dotenv

load_dotenv()
key = os.getenv("APOLLO_API_KEY")

def test():
    url = "https://api.apollo.io/v1/people/search"
    params = {"api_key": key}
    payload = {
        "q_keywords": "HR Manager Chennai",
        "page": 1
    }
    headers = {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache"
    }
    
    r = requests.post(url, params=params, json=payload, headers=headers)
    print(f"Status: {r.status_code}")
    print(f"Response: {r.text}")

if __name__ == "__main__":
    test()
