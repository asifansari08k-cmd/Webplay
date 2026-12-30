"""Zero-Cloudflare SSH bridge (localhost.run) -> GitHub tunnel.json -> Vercel Proxy."""
import asyncio
import base64
import html
import json
import os
import re
import shutil
import time
from contextlib import suppress

import aiohttp

from zubi import config
from zubi.config import GH_REF, GH_REPO, GH_TOKEN, SERVER_PORT

ANSI_RE = re.compile(r"\x1b\[[0-9;]*[a-zA-Z]")
LHR_URL_RE = re.compile(r"https://[a-zA-Z0-9-]+\.lhr\.life")


async def wait_for_bridge_ready(url: str, timeout: float = 25.0) -> bool:
    """Wait until the SSH bridge responds before updating tunnel.json."""
    deadline = asyncio.get_running_loop().time() + timeout
    async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=5)) as session:
        while asyncio.get_running_loop().time() < deadline:
            try:
                async with session.get(url, allow_redirects=False) as resp:
                    if resp.status < 500:
                        return True
            except Exception:
                pass
            await asyncio.sleep(1.5)
    return False


# ================= AUTO UPDATE TUNNEL.JSON ON GITHUB =================
async def push_vercel_rewrite(new_bridge_url: str) -> bool:
    if not GH_TOKEN or not GH_REPO or not new_bridge_url.startswith("https://"):
        print("[VERCEL] Skipped tunnel.json update: missing GH_TOKEN or GH_REPO")
        return False

    branch = GH_REF or "main"
    api_url = f"https://api.github.com/repos/{GH_REPO}/contents/tunnel.json"
    headers = {
        "Authorization": f"Bearer {GH_TOKEN}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    data_obj = {
        "url": new_bridge_url.rstrip("/"),
        "updated_at": int(time.time()),
    }
    encoded = base64.b64encode((json.dumps(data_obj, indent=2) + "\n").encode()).decode("ascii")

    try:
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=20)) as session:
            sha = None
            async with session.get(api_url, headers=headers, params={"ref": branch}) as resp:
                if resp.status == 200:
                    sha = (await resp.json()).get("sha")

            payload = {
                "message": "Update live Zubi Actions-Vercel bridge",
                "content": encoded,
                "branch": branch,
            }
            if sha:
                payload["sha"] = sha

            async with session.put(api_url, headers=headers, json=payload) as resp:
                if resp.status in (200, 201):
                    print(f"[VERCEL] Connected Actions -> Vercel via {new_bridge_url}")
                    return True
                err = await resp.text()
                print(f"[VERCEL] tunnel.json update failed ({resp.status}): {err[:200]}")
                return False
    except Exception as exc:
        print(f"[VERCEL] Update error: {exc}")
        return False


# ================= SSH BRIDGE MANAGER =================
async def start_tunnel_manager():
    if not shutil.which("ssh"):
        print("[BRIDGE] ssh binary not found")
        return

    vercel_url = os.getenv("PUBLIC_URL", "https://webplay-three.vercel.app").strip().rstrip("/")
    if vercel_url and hasattr(config, "PUBLIC_URL"):
        config.PUBLIC_URL = vercel_url

    ready_event = asyncio.Event()

    async def _run_bridge():
        while not config.stop_event.is_set():
            proc = await asyncio.create_subprocess_exec(
                "ssh",
                "-o", "StrictHostKeyChecking=no",
                "-o", "UserKnownHostsFile=/dev/null",
                "-o", "ServerAliveInterval=30",
                "-o", "ServerAliveCountMax=3",
                "-o", "ConnectTimeout=15",
                "-o", "LogLevel=ERROR",
                "-o", "AddressFamily=inet",
                "-T",
                "-R", f"80:127.0.0.1:{SERVER_PORT}",
                "nokey@localhost.run",
                stdin=asyncio.subprocess.DEVNULL,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.STDOUT,
            )
            config.tunnel_proc = proc
            assert proc.stdout is not None
            try:
                while True:
                    line = await proc.stdout.readline()
                    if not line:
                        break
                    raw_text = line.decode("utf-8", errors="ignore").strip()
                    text = ANSI_RE.sub("", raw_text)
                    m = LHR_URL_RE.search(text)
                    if m:
                        new_url = m.group(0)
                        if new_url != config.tunnel_url:
                            was_existing = bool(config.tunnel_url)
                            config.tunnel_url = new_url
                            print(f"[BRIDGE] Live Actions Backend: {config.tunnel_url}")

                            await wait_for_bridge_ready(config.tunnel_url)
                            await push_vercel_rewrite(config.tunnel_url)

                            owner_id = getattr(config, "OWNER_ID", None)
                            bot_client = getattr(config, "bot", None)
                            if was_existing and owner_id and bot_client and getattr(bot_client, "is_connected", False):
                                with suppress(Exception):
                                    await bot_client.send_message(
                                        owner_id,
                                        f"<b>🔄 ᴠᴇʀᴄᴇʟ ʙʀɪᴅɢᴇ ʀᴇᴄᴏɴɴᴇᴄᴛᴇᴅ</b>\n<blockquote><code>{html.escape(vercel_url or config.tunnel_url)}</code>\n<code>Live route switched in 5s</code></blockquote>",
                                    )
                        ready_event.set()
            except asyncio.CancelledError:
                with suppress(ProcessLookupError):
                    proc.terminate()
                raise
            finally:
                with suppress(Exception):
                    await proc.wait()
            if not config.stop_event.is_set():
                await asyncio.sleep(3)

    config.tunnel_task = asyncio.create_task(_run_bridge())
    with suppress(asyncio.TimeoutError):
        await asyncio.wait_for(ready_event.wait(), timeout=25)
