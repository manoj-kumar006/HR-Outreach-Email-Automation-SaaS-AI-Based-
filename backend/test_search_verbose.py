from prospector import search_leads
import json
import logging

# Set up logging to see what's happening
logging.basicConfig(level=logging.DEBUG)

def test():
    results = search_leads("IT Services", "Chennai")
    print(f"\n--- FINAL RESULTS ---")
    print(f"Results count: {len(results)}")
    if results:
        print(json.dumps(results[:2], indent=2))
    else:
        print("No leads returned.")

if __name__ == "__main__":
    test()
