import requests
import os
from dotenv import load_dotenv

load_dotenv()
key = os.getenv("APOLLO_API_KEY")

def list_contacts():
    h = {'X-Api-Key': key}
    r = requests.post('https://api.apollo.io/v1/contacts/search', json={'page': 1}, headers=h)
    if r.status_code == 200:
        contacts = r.json().get('contacts', [])
        print(f"Listing {len(contacts)} contacts:")
        for c in contacts[:10]:
            print(f"- {c.get('first_name')} {c.get('last_name')} | {c.get('email')} | {c.get('title')}")
    else:
        print(f"Error {r.status_code}")

if __name__ == "__main__":
    list_contacts()
