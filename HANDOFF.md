# Project Overview
This project is a private, self-hosted personal video streaming web application consisting of:
1. A Python backend (FastAPI, yt-dlp, SQLite)
2. A React frontend (Vite, TypeScript, Tailwind CSS)
3. A browser extension (Manifest V3) for sending videos to the platform

## What Has Been Built
- **Backend (`/backend`)**: A FastAPI application using SQLAlchemy and SQLite. It implements JWT authentication with `passlib` and `bcrypt`. It uses `yt-dlp` to process YouTube URLs and extract metadata and stream URLs.
- **Frontend (`/frontend`)**: A modern React application built with Vite, TypeScript, and Tailwind CSS. It features an Apple-inspired UI with smooth rounded corners, glassmorphism, and a clean layout. Includes a Sidebar, SearchBar, VideoGrid, custom HTML5 VideoPlayer, and Authentication flow. It uses `axios` for API calls and `react-router-dom` for routing.
- **Browser Extension (`/extension`)**: A Manifest V3 Chrome extension with an Apple-inspired popup interface. It detects the active YouTube tab URL and allows the user to post it directly to the backend's `/api/videos/process` endpoint using a JWT token.

## Current Architecture
- **Frontend**: Port `5173` (or `5174`), communicates with the backend via `axios` at `http://localhost:8000`.
- **Backend**: Port `8000`, exposes a REST API. Connects to `sqlite:///./sql_app.db` (or similar SQLite file).
- **Extension**: Communicates directly with the backend API.

## File Structure & Important Paths
### Backend
- `backend/main.py`: Application entry point and API routing.
- `backend/models.py`: SQLAlchemy models (`User`, `Video`, `History`).
- `backend/schemas.py`: Pydantic models for validation.
- `backend/database.py`: SQLite connection setup.
- `backend/auth.py`: JWT token generation, hashing, and dependencies.
- `backend/requirements.txt`: Python dependencies.

### Frontend
- `frontend/src/App.tsx`: Main application routing.
- `frontend/src/api/index.ts`: Axios instance configuration.
- `frontend/src/components/Sidebar.tsx`: Navigation sidebar.
- `frontend/src/components/SearchBar.tsx`: Top header with URL submission logic.
- `frontend/src/components/VideoGrid.tsx`: Grid displaying video cards.
- `frontend/src/components/VideoPlayer.tsx`: Custom Apple-inspired HTML5 video player.

### Extension
- `extension/manifest.json`: Manifest V3 configuration.
- `extension/popup.html` & `popup.js`: Extension popup UI and submission logic.
- `extension/background.js`: Service worker.

## API Endpoints
- `GET /api/health`: Health check.
- `POST /api/auth/login`: Authenticate and get JWT token.
- `POST /api/auth/register`: Register a new user.
- `POST /api/videos/process`: Process a YouTube URL using `yt-dlp`. Requires `Authorization: Bearer <token>`.
- `GET /api/history`: Get user's video history.

## Environment Variables
- Backend currently uses hardcoded or default configurations for simplicity in local development, but is structured to support `.env` files via `pydantic-settings`. 
- Secrets such as JWT Secret Key should be configured via environment variables in production.

## Cloudflare Tunnel Configuration
- The app is designed to run behind a Cloudflare Tunnel.
- The tunnel should route public requests to the frontend (e.g., `http://localhost:5173`) and route `/api/*` to the backend (e.g., `http://localhost:8000`).

## Installation and Startup Commands
**Backend:**
```bash
cd backend
python -m venv venv
.\venv\Scripts\activate  # Windows
pip install -r requirements.txt
uvicorn main:app --reload
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

**Extension:**
Load unpacked in `chrome://extensions/` pointing to the `/extension` directory.

## Known Limitations & Incomplete Features
- Playlists functionality is modeled but might lack comprehensive frontend UI for creating/managing them.
- Rate limiting and advanced Cloudflare header validation are not fully implemented yet.

## Testing Performed
- Backend API tests using Swagger UI (`http://localhost:8000/docs`).
- Frontend UI rendering and navigation tested.
- Extension popup rendering and URL extraction tested.
- Integration tested for user registration/login, fetching saved videos, and processing YouTube URLs.

## Next Steps for Future AI Agents
1. Add UI for Playlists and Favorites management.
2. Refine the responsive design for mobile views.
