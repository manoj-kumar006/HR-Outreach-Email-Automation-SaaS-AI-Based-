import os
import requests
import json
from dotenv import load_dotenv

load_dotenv()

def test_lookup():
    api_key = os.getenv("ROCKETREACH_API_KEY")
    search_url = "https://api.rocketreach.co/api/v2/search"
    lookup_url = "https://api.rocketreach.co/api/v2/person/lookup"
    
    # 1. Search for a person to get an ID
    search_payload = {
        "query": {
            "name": ["Nagaraj N"],
            "current_employer": ["DHL IT Services"]
        },
        "page_size": 1
    }
    headers = {
        "Content-Type": "application/json",
        "Api-Key": api_key
    }
    
    print("Searching for profile ID...")
    res = requests.post(search_url, json=search_payload, headers=headers)
    if res.status_code not in [200, 201]:
        print(f"Search failed: {res.text}")
        return
    
    data = res.json()
    profiles = data.get("profiles", [])
    if not profiles:
        print("No profiles found in search.")
        return
    
    profile_id = profiles[0].get("id")
    print(f"Found Profile ID: {profile_id}")
    
    # 2. Lookup the profile to get contact info
    print(f"Looking up contact info for ID {profile_id}...")
    # Lookup usually uses GET with query params
    lookup_res = requests.get(f"{lookup_url}?id={profile_id}", headers=headers)
    
    print(f"Lookup Status: {lookup_res.status_code}")
    if lookup_res.status_code == 200:
        lookup_data = lookup_res.json()
        print(json.dumps(lookup_data, indent=2))
    else:
        print(f"Lookup failed: {lookup_res.text}")

if __name__ == "__main__":
    test_lookup()
