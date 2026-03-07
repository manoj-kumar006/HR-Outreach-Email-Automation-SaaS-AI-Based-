# MailAgent Automation Dashboard

A fullstack React + Python application for managing email campaigns, automating follow-ups with AI (Gemini), and managing multiple connected email IDs.

## Folder Structure
- `frontend/`: The React (Vite) User Interface. Uses Vanilla CSS for styling (Glassmorphic dark theme).
- `backend/`: The FastAPI Python backend managing SQLite databases and integrating with the Gmail API / Gemini API tools.

## How to Run the App

1. **Start the Backend Server (FastAPI)**:
    Open a terminal and navigate to the `backend` folder:
    ```bash
    cd backend
    python -m uvicorn main:app --reload --port 8000
    ```

2. **Start the Frontend Server (React)**:
    Open a second terminal and navigate to the `frontend` folder:
    ```bash
    cd frontend
    npm run dev
    ```

3. **Open the App**:
    In your browser, go to: `http://localhost:5173/`

### Features Implemented:
- **Multiple Mail IDs**: "Connected Accounts" section to configure different Sender identities/tokens for Gmail OAuth.
- **Select All & Specific Mails**: "Compose & Campaigns" section to send to all contacts or individually checkbox contacts.
- **Automate Options**: Schedule campaigns and run automations via the AI Draft and schedule toggle.
