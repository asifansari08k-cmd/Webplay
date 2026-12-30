"""Configuration, constants, and shared runtime state for Zubi."""
import asyncio
import os
import time
from collections import OrderedDict
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
WEB_DIR = BASE_DIR / "web"
TEMPLATES_DIR = WEB_DIR / "templates"
STATIC_DIR = WEB_DIR / "static"

# Telegram Bot Credentials (env overrides supported, existing defaults preserved)
API_ID = int(os.environ.get("API_ID", "37314366"))
API_HASH = os.environ.get("API_HASH", "bd4c934697e7e91942ac911a5a287b46").strip()
BOT_TOKEN = os.environ.get("BOT_TOKEN", "9210630509:AAFky-YONiVXZREd3a5c44TBKdcUg6r2_ts").strip()
OWNER_ID = int(os.environ.get("OWNER_ID", "8558656037"))

# Deployment & GitHub Actions integration
VERCEL_DOMAIN = os.environ.get("VERCEL_DOMAIN", "").strip().rstrip("/")
GH_TOKEN = (os.environ.get("GH_PAT") or os.environ.get("GITHUB_TOKEN") or "").strip()
GH_REPO = os.environ.get("GITHUB_REPOSITORY", "").strip()
GH_RUN_ID = os.environ.get("GITHUB_RUN_ID", "").strip()
GH_REF = os.environ.get("GITHUB_REF_NAME", "main").strip()

# Server & streaming limits
SERVER_PORT = int(os.environ.get("PORT", "8080"))
STORAGE_DIR = Path("/tmp/zubi_storage")
MIN_FREE_DISK_MB = 800
UPLOAD_CHUNK_LIMIT_MB = 6
STREAM_RANGE_CAP = 8 * 1024 * 1024     # 8 MB sweet spot for 4G / Vercel proxy
STREAM_WRITE_SIZE = 256 * 1024         # 256 KB live streaming chunks
CHUNK_TIMEOUT = 25.0
VIEWER_TTL_SEC = 45.0
GAME_ONLINE_TTL_SEC = 28.0
GAME_SEAT_EXPIRE_SEC = 300.0

# Shared mutable runtime state
BOOT_TIME = time.monotonic()
stop_event = asyncio.Event()
vercel_domain: str = VERCEL_DOMAIN
tunnel_url: str = ""
tunnel_proc: asyncio.subprocess.Process | None = None
tunnel_task: asyncio.Task | None = None
reaper_task: asyncio.Task | None = None

# Active rooms (populated by models/handlers)
rooms: "OrderedDict[str, object]" = OrderedDict()
game_rooms: "OrderedDict[str, object]" = OrderedDict()
