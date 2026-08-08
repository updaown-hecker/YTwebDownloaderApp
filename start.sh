#!/usr/bin/env bash
# Start backend (FastAPI) and frontend (Vite) dev servers.
# Each runs in the foreground in its own pane/window. Close them (or Ctrl-C) to stop.
#
# Usage:  ./start.sh

set -e

# Resolve the project root (script's own directory) regardless of where it's run from.
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT"

# Pick a python executable: prefer the project venv, fall back to `python`/`python3`.
if [ -f "backend/venv/Scripts/python.exe" ]; then
  PY="$ROOT/backend/venv/Scripts/python.exe"        # Git Bash / Windows venv layout
elif [ -f "backend/venv/bin/python" ]; then
  PY="$ROOT/backend/venv/bin/python"                 # macOS / Linux venv layout
else
  PY="python3"
fi

cleanup() {
  echo
  echo "Stopping services..."
  # Kill any child processes spawned in the background.
  jobs -p | xargs -r kill 2>/dev/null
}
trap cleanup EXIT INT TERM

echo "Starting YT Downloader..."
echo "  Backend  -> http://localhost:8000  (docs: /docs)"
echo "  Frontend -> http://localhost:5173"
echo

# Run both in parallel. Output is interleaved with prefixes so you can tell them apart.
( cd "$ROOT/backend"  && "$PY" -m uvicorn main:app --reload --port 8000 ) &
( cd "$ROOT/frontend" && npm run dev ) &

# Keep the script alive until both exit (or you Ctrl-C).
wait
