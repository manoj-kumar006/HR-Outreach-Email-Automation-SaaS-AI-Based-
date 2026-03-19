import os
import requests
import json
from dotenv import load_dotenv

load_dotenv()

def get_json():
    api_key = os.getenv("ROCKETREACH_API_KEY")
    url = "https://api.rocketreach.co/api/v2/search"
    payload = {"query": {"name": ["Nagaraj N"]}, "page_size": 1}
    headers = {"Api-Key": api_key, "Content-Type": "application/json"}
    
    res = requests.post(url, json=payload, headers=headers)
    if res.status_code in [200, 201]:
        with open("clean_rocket.json", "w") as f:
            json.dump(res.json(), f, indent=2)
        print("Wrote clean_rocket.json")
    else:
        print(f"Error {res.status_code}: {res.text}")

if __name__ == "__main__":
    get_json()
