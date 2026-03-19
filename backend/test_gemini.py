import google.generativeai as genai

gemini_api_key = 'AIzaSyAhIWryfP1u4pTjZhn90P_hrPzQFchgh3E'
genai.configure(api_key=gemini_api_key)
model = genai.GenerativeModel('gemini-1.5-flash')
prompt = """Provide a list of 5 REALLY EXISTING companies in the 'Finance' industry located in 'Delhi'. 
For each real company, provide the name of an HR Manager, Talent Acquisition Head, or Recruiter (use a real name if known, else a very common Indian professional name).
Also provide the REAL website URL of that company and generate a likely professional email address based on that REAL website domain (e.g., first.last@company.com).
Return ONLY a raw JSON array of objects. Do not wrap in markdown or anything else.
Each object should have these exact keys:
- "name": Full name of the person
- "email": A professional business email address based on the real internet domain
- "company": The REAL company name
- "title": Job title (e.g., HR Manager, Talent Acquisition Head)
- "industry": "Finance"
- "location": "Delhi"
- "website": The real website URL of the company
"""
try:
    response = model.generate_content(prompt)
    print(response.text)
except Exception as e:
    print('Error:', e)
