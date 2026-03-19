import requests
import os
from dotenv import load_dotenv

load_dotenv()
key = os.getenv("APOLLO_API_KEY")

endpoints = [
    "https://api.apollo.io/v1/people/search",
    "https://api.apollo.io/v1/mixed_people/search",
    "https://api.apollo.io/v1/mixed_people/api_search"
]

methods = ["POST"]

for url in endpoints:
    print(f"\nTarget: {url}")
    
    # 1. Key in Header
    try:
        r = requests.post(url, json={"q_keywords": "HR"}, headers={"X-Api-Key": key})
        print(f"  Header [X-Api-Key]: {r.status_code} - {r.text[:100]}")
    except: pass

    # 2. Key in Body
    try:
        r = requests.post(url, json={"api_key": key, "q_keywords": "HR"})
        print(f"  Body [api_key]: {r.status_code} - {r.text[:100]}")
    except: pass

    # 3. Key in Query Param
    try:
        r = requests.post(f"{url}?api_key={key}", json={"q_keywords": "HR"})
        print(f"  QueryParam [api_key]: {r.status_code} - {r.text[:100]}")
    except: pass
