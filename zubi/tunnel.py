"""Cloudflared quick-tunnel manager and automatic GitHub vercel.json rewriter."""
import asyncio
import base64
import json
import html
import re
import shutil
from contextlib import suppress

import aiohttp

from zubi import config
from zubi.config import GH_REF, GH_REPO, GH_TOKEN, OWNER_ID, SERVER_PORT


def _get_bot():
    from zubi.tg_bot import bot
    return bot

# ================= AUTO UPDATE VERCEL.JSON ON GITHUB =================
async def push_vercel_rewrite(new_tunnel_url: str) -> bool:
    if not GH_TOKEN or not GH_REPO or not new_tunnel_url.startswith("https://"):
        return False
    api_url = f"https://api.github.com/repos/{GH_REPO}/contents/vercel.json"
    headers = {
        "Authorization": f"Bearer {GH_TOKEN}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    config_obj = {
        "rewrites": [{"source": "/(.*)", "destination": f"{new_tunnel_url.rstrip('/')}/$1"}]
    }
    encoded = base64.b64encode((json.dumps(config_obj, indent=2) + "\n").encode()).decode("ascii")
    try:
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=15)) as session:
            sha = None
            async with session.get(api_url, headers=headers, params={"ref": GH_REF}) as resp:
                if resp.status == 200:
                    sha = (await resp.json()).get("sha")
            payload = {
                "message": "Update live Zubi backend route",
                "content": encoded,
                "branch": GH_REF or "main",
            }
            if sha:
                payload["sha"] = sha
            async with session.put(api_url, headers=headers, json=payload) as resp:
                if resp.status in (200, 201):
                    print(f"[VERCEL] vercel.json updated -> {new_tunnel_url}")
                    return True
                return False
    except Exception as exc:
        print(f"[VERCEL] Update error: {exc}")
        return False



# ================= CLOUDFLARE TUNNEL =================
async def start_tunnel_manager():

    if not shutil.which("cloudflared"):
        return
    ready_event = asyncio.Event()

    async def _run_tunnel():

        while not config.stop_event.is_set():
            proc = await asyncio.create_subprocess_exec(
                "cloudflared", "tunnel", "--no-autoupdate", "--url", f"http://127.0.0.1:{SERVER_PORT}",
                stdout=asyncio.subprocess.DEVNULL, stderr=asyncio.subprocess.PIPE,
            )
            config.tunnel_proc = proc
            assert proc.stderr is not None
            try:
                while True:
                    line = await proc.stderr.readline()
                    if not line:
                        break
                    text = line.decode("utf-8", errors="ignore").strip()
                    m = re.search(r"https://[a-zA-Z0-9-]+\.trycloudflare\.com", text)
                    if m:
                        new_url = m.group(0)
                        if new_url != config.tunnel_url:
                            was_existing = bool(config.tunnel_url)
                            config.tunnel_url = new_url
                            print(f"[TUNNEL] Zubi Backend: {config.tunnel_url}")
                            await push_vercel_rewrite(config.tunnel_url)
                            if was_existing and OWNER_ID and _get_bot().is_connected:
                                with suppress(Exception):
                                    await _get_bot().send_message(
                                        OWNER_ID,
                                        f"<b>🔄 ᴛᴜɴɴᴇʟ ʀᴇᴄᴏɴɴᴇᴄᴛᴇᴅ</b>\n<blockquote><code>{html.escape(config.tunnel_url)}</code>\n<code>vercel.json auto-updated (10s me live)</code></blockquote>",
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

    config.tunnel_task = asyncio.create_task(_run_tunnel())
    with suppress(asyncio.TimeoutError):
        await asyncio.wait_for(ready_event.wait(), timeout=25.0)


