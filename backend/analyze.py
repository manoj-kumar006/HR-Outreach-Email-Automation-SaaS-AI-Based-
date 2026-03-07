import os
import json
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

# Configure Gemini
api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    # Use the hardcoded key if dotenv fails (fallback based on earlier input)
    api_key = "AIzaSyAhIWryfP1u4pTjZhn90P_hrPzQFchgh3E"
genai.configure(api_key=api_key)

# Use the recommended model for text generation
model = genai.GenerativeModel('gemini-1.5-flash')

def analyze_email(subject, sender, body):
    """
    Analyzes an email to categorize, summarize, and draft a response.
    Returns a dictionary parsed from the LLM's JSON output.
    """
    prompt = f"""
    You are an AI Email Assistant. Analyze the following email and return a JSON response (strictly format as valid JSON and do not use markdown code blocks).
    
    Email Details:
    Sender: {sender}
    Subject: {subject}
    Body:
    {body}

    Tasks:
    1. Categorize the email into exactly ONE of the following: "Work", "Personal", "Important", "Spam", or "Other".
    2. Determine the priority: "Urgent" or "Normal". (Job offers, urgent requests, and client messages are "Urgent").
    3. Write a very brief 1-sentence summary of the email.
    4. Draft a polite, professional reply to the email.

    JSON Output Format:
    {{
        "category": "String",
        "priority": "String",
        "summary": "String",
        "draft_reply": "String"
    }}
    """
    
    try:
        # Prompt the model
        response = model.generate_content(prompt)
        text = response.text.strip()
        
        # Clean up potential markdown formatting if the model still includes it
        if text.startswith("```json"):
            text = text[7:]
        if text.startswith("```"):
            text = text[3:]
        if text.endswith("```"):
            text = text[:-3]
            
        result = json.loads(text.strip())
        return result
    except Exception as e:
        print(f"Error analyzing email: {e}")
        return {
            "category": "Other",
            "priority": "Normal",
            "summary": "Could not analyze",
            "draft_reply": ""
        }
