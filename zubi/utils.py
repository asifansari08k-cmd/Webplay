"""Utility helpers: formatting, Telegram link parsing, disk management, and cleanup."""
import asyncio
import math
import os
import re
import shutil
import threading
import time
from contextlib import suppress
from pathlib import Path

import aiohttp

from zubi import config
from zubi.config import (
    GH_REPO,
    GH_RUN_ID,
    GH_TOKEN,
    MIN_FREE_DISK_MB,
    OWNER_ID,
    SERVER_PORT,
    STORAGE_DIR,
    game_rooms,
    rooms,
)

# ================= HELPERS =================
def is_owner(user_id: int | None) -> bool:
    return OWNER_ID is None or user_id == OWNER_ID


def get_public_base() -> str:
    return config.vercel_domain or config.tunnel_url or f"http://127.0.0.1:{SERVER_PORT}"


def parse_tg_link(url: str):
    private = re.search(r"t\.me/c/(\d+)/(\d+)", url)
    if private:
        return int(f"-100{private.group(1)}"), int(private.group(2))
    public = re.search(r"t\.me/([a-zA-Z0-9_]+)/(\d+)", url)
    if public:
        return public.group(1), int(public.group(2))
    return None, None


def normalize_direct_url(url: str) -> str:
    pd = re.match(r"https?://(?:www\.)?pixeldrain\.com/u/([a-zA-Z0-9]+)", url)
    return f"https://pixeldrain.com/api/file/{pd.group(1)}" if pd else url


def safe_ext(filename: str | None) -> str:
    if filename:
        ext = Path(filename).suffix.lower()
        if ext in (".mp4", ".mkv", ".webm", ".mov", ".m4v", ".avi", ".ts"):
            return ext
    return ".mp4"


def format_size(num_bytes: int | None) -> str:
    if not num_bytes:
        return "0 MB"
    size = float(num_bytes)
    for unit in ("B", "KB", "MB", "GB"):
        if size < 1024:
            return f"{size:.2f} {unit}"
        size /= 1024
    return f"{size:.2f} TB"


def format_uptime(seconds: int) -> str:
    hrs, rem = divmod(seconds, 3600)
    mins, secs = divmod(rem, 60)
    return f"{hrs:02d}:{mins:02d}:{secs:02d}"


def free_disk_bytes() -> int:
    try:
        return shutil.disk_usage(STORAGE_DIR).free
    except Exception:
        return 0


def free_disk_gb() -> str:
    fb = free_disk_bytes()
    return f"{fb / (1024 * 1024 * 1024):.1f} GB" if fb else "N/A"



async def delete_room(room_id: str) -> bool:
    room = rooms.pop(room_id, None)
    if not room:
        return False
    if room.task and not room.task.done():
        room.task.cancel()
        with suppress(asyncio.CancelledError):
            await room.task
    paths = [room.raw_path, room.ready_path, *room.track_paths.values()]
    for p in paths:
        if p:
            with suppress(FileNotFoundError, OSError):
                p.unlink()
    for tmp in STORAGE_DIR.glob(f"{room.room_id}.*.tmp.mp4"):
        with suppress(FileNotFoundError, OSError):
            tmp.unlink()
    return True


async def ensure_disk_space(needed_bytes: int, keep_room_id: str | None = None):
    min_free = (MIN_FREE_DISK_MB * 1024 * 1024) + max(0, needed_bytes)
    if free_disk_bytes() >= min_free:
        return
    now = time.monotonic()
    for rid in list(rooms.keys()):
        if free_disk_bytes() >= min_free:
            break
        if rid == keep_room_id:
            continue
        r = rooms.get(rid)
        if not r:
            continue
        r.prune_viewers()
        abandoned_upload = r.status == "uploading" and (now - r.last_activity) > 900.0
        if (len(r.viewers) == 0 and r.status in ("ready", "error")) or abandoned_upload:
            await delete_room(rid)


async def cleanup_reaper_loop():
    """Adhoore uploads (25 min+) aur 2 ghante se khaali game rooms ko background me saaf karta hai."""
    while not config.stop_event.is_set():
        await asyncio.sleep(300.0)
        now = time.monotonic()
        for rid, r in list(rooms.items()):
            r.prune_viewers()
            if r.status == "uploading" and (now - r.last_activity) > 1500.0:
                print(f"[REAPER] Removing abandoned upload {rid}")
                await delete_room(rid)
        for gid, g in list(game_rooms.items()):
            g.refresh_online()
            has_online = any(s and s["online"] for s in g.seats)
            if not has_online and (now - g.last_activity) > 7200.0:
                game_rooms.pop(gid, None)


async def trigger_action_stop(delay: float = 1.2):
    """Current GitHub Action ko cleanly band karta hai."""
    await asyncio.sleep(delay)
    guard = threading.Timer(10.0, os._exit, args=(0,))
    guard.daemon = True
    guard.start()
    config.stop_event.set()


