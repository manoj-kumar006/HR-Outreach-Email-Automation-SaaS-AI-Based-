import os
import requests
import json
from dotenv import load_dotenv

load_dotenv()

def debug_apollo():
    api_key = os.getenv("APOLLO_API_KEY")
    industry = "Finance"
    location = "Chennai"
    
    # Try different payload combinations to see what works
    configs = [
        # Option 1: q_keywords with industry + q_location
        {
            "q_keywords": f"HR Manager {industry}",
            "q_location": location,
        },
        # Option 2: Just keywords
        {
            "q_keywords": f"HR Manager at {industry} in {location}",
        }
    ]
    
    for i, payload in enumerate(configs):
        print(f"\n--- Testing Configuration {i+1} ---")
        url = "https://api.apollo.io/v1/people/search"
        
        # Add auth
        payload["api_key"] = api_key
        
        try:
            response = requests.post(url, json=payload)
            print(f"Status: {response.status_code}")
            data = response.json()
            if response.status_code == 200:
                count = len(data.get('people', []))
                print(f"Results found: {count}")
                if count > 0:
                    print(f"Sample: {data['people'][0].get('name')} - {data['people'][0].get('title')}")
            else:
                print(f"Error: {data}")
        except Exception as e:
            print(f"Error: {e}")

if __name__ == "__main__":
    debug_apollo()
