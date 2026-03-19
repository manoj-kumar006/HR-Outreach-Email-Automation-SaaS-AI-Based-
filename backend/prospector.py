import os
import requests
from typing import List, Dict
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def search_leads(industry: str, location: str, api_key: str = None) -> List[Dict]:
    """
    Searches for HR Managers / Talent Acquisition specialists using the Apollo.io API.
    Apollo usually returns email addresses directly in the search results if available.
    """
    if not api_key:
        api_key = os.getenv("APOLLO_API_KEY")
    
    if not api_key:
        print("ERROR: APOLLO_API_KEY is missing")
        return []

    print(f"Querying Apollo API for leads in {industry} @ {location}...")
    
    # For Free Tier, we search within the user's SAVED CONTACTS 
    # instead of the global database to skip 403 errors.
    url = "https://api.apollo.io/v1/contacts/search"
    
    # Combine industry and location for a broader search within saved contacts
    search_query = f"{industry} {location}".strip()
    
    payload = {
        "q_keywords": search_query,
        "page": 1,
        "per_page": 100
    }
    
    # If a specific search returns nothing, we will try a broader search in the next step
    headers = {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache",
        "X-Api-Key": api_key
    }
    
    try:
        response = requests.post(url, json=payload, headers=headers)
        
        if response.status_code != 200:
            error_msg = response.text
            try:
                error_data = response.json()
                error_msg = error_data.get('error', response.text)
            except:
                pass
            print(f"Apollo Search Error (Status {response.status_code}): {error_msg}")
            if response.status_code == 429:
                return [{"name": "Rate Limit Exceeded", "email": "Try again later", "company": "Apollo Limit", "title": "Error"}]
            raise Exception(f"Apollo API Error: {error_msg}")
            
        data = response.json()
        contacts = data.get('contacts', [])
        
        # Fallback: If no results match the filter, just show all saved contacts
        if not contacts:
            print("No specific matches found, falling back to all saved contacts...")
            response = requests.post(url, json={"page": 1, "per_page": 100}, headers=headers)
            if response.status_code == 200:
                data = response.json()
                contacts = data.get('contacts', [])

        leads = []
        
        print(f"Apollo found {len(contacts)} saved contacts.")
        
        for person in contacts:
            first_name = person.get('first_name', '')
            last_name = person.get('last_name', '')
            name = f"{first_name} {last_name}".strip() or "N/A"
            
            title = person.get('title', 'HR Professional')
            company_name = person.get('organization_name', 'N/A')
            website = person.get('organization', {}).get('website_url', '')
            
            email = person.get('email', 'N/A')

            leads.append({
                "name": name,
                "email": email or "N/A",
                "company": company_name,
                "website": website,
                "title": title,
                "industry": industry,
                "location": location
            })
            
        return leads

    except Exception as e:
        print(f"Apollo API Execution error: {e}")
        return []
