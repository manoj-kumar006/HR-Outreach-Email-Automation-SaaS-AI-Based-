import requests
import os
from dotenv import load_dotenv

load_dotenv()
key = os.getenv("APOLLO_API_KEY")

print(f"Testing key: {key}")

scenarios = [
    {
        "name": "v1/people/search (Body)",
        "url": "https://api.apollo.io/v1/people/search",
        "method": "POST",
        "json": {"api_key": key, "q_keywords": "HR"}
    },
    {
        "name": "v1/people/search (Query Param)",
        "url": f"https://api.apollo.io/v1/people/search?api_key={key}",
        "method": "POST",
        "json": {"q_keywords": "HR"}
    },
    {
        "name": "v1/people/search (Header X-Api-Key)",
        "url": "https://api.apollo.io/v1/people/search",
        "method": "POST",
        "headers": {"X-Api-Key": key},
        "json": {"q_keywords": "HR"}
    },
    {
        "name": "v1/mixed_people/search (Body)",
        "url": "https://api.apollo.io/v1/mixed_people/search",
        "method": "POST",
        "json": {"api_key": key, "q_keywords": "HR"}
    }
]

for s in scenarios:
    print(f"\n--- {s['name']} ---")
    try:
        if s['method'] == "POST":
            r = requests.post(s['url'], json=s.get('json'), headers=s.get('headers'))
        else:
            r = requests.get(s['url'], headers=s.get('headers'))
        print(f"Status: {r.status_code}")
        print(f"Response: {r.text[:200]}")
    except Exception as e:
        print(f"Error: {e}")
