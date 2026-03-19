from prospector import search_leads
import json

def test():
    results = search_leads("IT Services", "Chennai")
    print(f"Results count: {len(results)}")
    if results:
        print(json.dumps(results[0], indent=2))
    else:
        print("Empty results.")

if __name__ == "__main__":
    test()
