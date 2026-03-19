import os
import requests
import json
from dotenv import load_dotenv

load_dotenv()

def test_apollo():
    api_key = os.getenv("APOLLO_API_KEY")
    print(f"Testing Apollo API with key: {api_key[:5]}...")
    
    url = "https://api.apollo.io/v1/mixed_people/search"
    
    payload = {
        "api_key": api_key,
        "q_keywords": "HR Manager, Talent Acquisition",
        "location_ids": ["Chennai, Tamil Nadu, India"],
        "page": 1
    }
    
    headers = {
        "Cache-Control": "no-cache",
        "Content-Type": "application/json"
    }
    
    try:
        response = requests.post(url, json=payload, headers=headers)
        print(f"Status Code: {response.status_code}")
        data = response.json()
        
        if response.status_code == 200:
            people = data.get('people', [])
            print(f"Found {len(people)} real people.")
            if people:
                print("First person found:")
                print(f"Name: {people[0].get('name')}")
                print(f"Title: {people[0].get('title')}")
                print(f"Company: {people[0].get('organization', {}).get('name')}")
                print(f"Email: {people[0].get('email')}")
            else:
                print("No people found in the response.")
                print("Full Response Data:", json.dumps(data, indent=2))
        else:
            print(f"Error Response (Status {response.status_code}):", json.dumps(data, indent=2))
            
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_apollo()
