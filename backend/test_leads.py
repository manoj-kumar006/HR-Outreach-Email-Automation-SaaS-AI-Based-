from prospector import search_leads
import json

leads = search_leads("Finance", "Chennai")
print(json.dumps(leads, indent=2))
