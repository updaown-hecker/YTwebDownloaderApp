from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
import os
import re
import tempfile
from sqlalchemy.orm import Session
import yt_dlp
from typing import List

# Quality preset -> yt-dlp format selector mapping
QUALITY_PRESETS = {
    "best": "bestvideo+bestaudio/best",
    "2160p": "bestvideo[height<=2160]+bestaudio/best[height<=2160]",
    "1440p": "bestvideo[height<=1440]+bestaudio/best[height<=1440]",
    "1080p": "bestvideo[height<=1080]+bestaudio/best[height<=1080]",
    "720p": "bestvideo[height<=720]+bestaudio/best[height<=720]",
    "480p": "bestvideo[height<=480]+bestaudio/best[height<=480]",
    "mp3": "bestaudio/best",
}

import models, schemas, auth, database
from database import engine

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="YT Downloader API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "http://localhost:5175", "http://127.0.0.1:5173", "http://127.0.0.1:5174", "http://127.0.0.1:5175"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
def health_check():
    return {"status": "ok"}

@app.post("/api/auth/register", response_model=schemas.User)
def register(user: schemas.UserCreate, db: Session = Depends(database.get_db)):
    db_user = auth.get_user_by_username(db, username=user.username)
    if db_user:
        raise HTTPException(status_code=400, detail="Username already registered")
    hashed_password = auth.get_password_hash(user.password)
    db_user = models.User(username=user.username, hashed_password=hashed_password)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@app.post("/api/auth/login", response_model=schemas.Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(database.get_db)):
    user = auth.get_user_by_username(db, username=form_data.username)
    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = auth.timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

def derive_available_qualities(formats: List[dict]) -> List[int]:
    """Return the distinct video heights (resolutions) actually available.

    We only consider progressive + video-only formats that carry a real height,
    ignoring audio-only streams. Returned sorted descending, deduplicated.
    """
    heights = set()
    for f in formats:
        vcodec = f.get("vcodec")
        height = f.get("height")
        # Keep formats that have a video codec resolving to a real resolution
        # (e.g. skip audio-only where vcodec is "none").
        if height and vcodec and vcodec != "none":
            heights.add(int(height))
    return sorted(heights, reverse=True)


@app.get("/api/videos/info")
def get_video_info(
    url: str,
    current_user: models.User = Depends(auth.get_current_user),
):
    """Fetch lightweight metadata for a video *without* downloading or saving it.

    Returns title, channel, thumbnail and the resolutions actually offered by
    the source so the client can render a real, accurate quality picker.
    """
    ydl_opts = {"quiet": True, "no_warnings": True}
    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=False)
            formats = info.get("formats", [])
            return {
                "title": info.get("title", "Unknown Title"),
                "channel": info.get("channel") or info.get("uploader") or "Unknown Channel",
                "thumbnail": info.get("thumbnail"),
                "duration": info.get("duration"),
                "qualities": derive_available_qualities(formats),
            }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/api/videos/process")
def process_video(
    request: schemas.VideoProcessRequest, 
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    ydl_opts = {'quiet': True}
    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(request.url, download=False)
            title = info.get('title', 'Unknown Title')
            
            # Save to history
            history_item = models.History(
                url=request.url,
                title=title,
                owner_id=current_user.id
            )
            db.add(history_item)
            db.commit()
            db.refresh(history_item)
            
            # Return basic info to avoid dumping massive dictionary, but we can return streams if needed.
            formats = info.get('formats', [])
            return {
                "title": title, 
                "url": request.url, 
                "thumbnail": info.get('thumbnail'),
                "duration": info.get('duration'),
                "formats": formats[:10] # Limit formats to avoid huge payload
            }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/api/history", response_model=List[schemas.History])
def get_history(
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    histories = db.query(models.History).filter(models.History.owner_id == current_user.id).all()
    return histories

@app.delete("/api/history/{history_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_history(
    history_id: int,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    """Delete a saved video from the current user's history."""
    item = (
        db.query(models.History)
        .filter(
            models.History.id == history_id,
            models.History.owner_id == current_user.id,
        )
        .first()
    )
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="History item not found")
    db.delete(item)
    db.commit()
    return None


def _sanitize_filename(name: str) -> str:
    """Strip characters that are illegal in file names on Windows/macOS/Linux."""
    return re.sub(r'[<>:"/\\|?*\x00-\x1f]', '', name).strip()[:200]


@app.get("/api/videos/download")
def download_video(url: str, quality: str = "best"):
    """Download a video at the requested quality preset and stream the file back."""
    format_selector = QUALITY_PRESETS.get(quality, QUALITY_PRESETS["best"])
    is_audio_only = quality == "mp3"

    # Each download gets its own temp directory to avoid name collisions.
    tmp_dir = tempfile.mkdtemp(prefix="ytdl_")
    outtmpl = os.path.join(tmp_dir, "%(title)s.%(ext)s")

    ydl_opts = {
        "format": format_selector,
        "outtmpl": outtmpl,
        "quiet": True,
        "noprogress": True,
        "restrictfilenames": True,   # sanitize chars yt-dlp itself knows about
    }

    if is_audio_only:
        # Extract and convert to mp3 via ffmpeg
        ydl_opts["postprocessors"] = [{
            "key": "FFmpegExtractAudio",
            "preferredcodec": "mp3",
            "preferredquality": "192",
        }]
    else:
        # Ensure a single, playable mp4 container after merging video+audio
        ydl_opts["merge_output_format"] = "mp4"

    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=True)

            # After download (and optional merge/convert), yt-dlp stores the
            # final filepath in info['requested_downloads'][0]['filepath'].
            # This is *always* the correct final file regardless of merging
            # or postprocessing.
            requested = info.get("requested_downloads", [{}])
            filepath = requested[0].get("filepath", "")

            # Fallback: derive from outtmpl + info fields if key is missing.
            if not filepath or not os.path.isfile(filepath):
                ext = "mp3" if is_audio_only else info.get("ext", "mp4")
                safe_title = _sanitize_filename(info.get("title", "video"))
                filepath = os.path.join(tmp_dir, f"{safe_title}.{ext}")

            if not os.path.isfile(filepath):
                raise HTTPException(
                    status_code=500,
                    detail="Download completed but the output file could not be found.",
                )

            # Clean filename for the Content-Disposition header.
            safe_name = _sanitize_filename(os.path.basename(filepath))
            media_type = "audio/mpeg" if is_audio_only else "video/mp4"

            return FileResponse(
                path=filepath,
                filename=safe_name,
                media_type=media_type,
            )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
