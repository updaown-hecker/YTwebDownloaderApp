# Personal Video Streaming App

A private, self-hosted personal video streaming web application with a modern React frontend, a Python FastAPI backend, and a browser extension.

## Architecture
- **Frontend**: React, Vite, TypeScript, Tailwind CSS
- **Backend**: Python, FastAPI, yt-dlp, SQLite
- **Extension**: Manifest V3, TypeScript

## Prerequisites
- Python 3.10+
- Node.js 18+
- ffmpeg (required by yt-dlp for some formats)

## Backend Setup
1. `cd backend`
2. `python -m venv venv`
3. Activate venv: `.\venv\Scripts\activate` (Windows) or `source venv/bin/activate` (Mac/Linux)
4. `pip install -r requirements.txt`
5. Create `.env` file with `SECRET_KEY`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`.
6. Run `uvicorn main:app --reload`

## Frontend Setup
1. `cd frontend`
2. `npm install`
3. Run `npm run dev`

## Extension Setup
1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked" and select the `extension` directory.

## Deployment with Cloudflare Tunnel
- Install `cloudflared`
- Run `cloudflared tunnel route dns <tunnel-name> <domain>`
- Configure the tunnel to point to the frontend (e.g. `http://localhost:5173`) and route `/api` to the backend (e.g. `http://localhost:8000`).
