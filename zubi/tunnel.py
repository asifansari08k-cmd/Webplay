"""Cloudflared quick-tunnel manager and automatic GitHub tunnel.json updater."""
import asyncio
import base64
import html
import json
import re
import shutil
import time
from contextlib import suppress

import aiohttp

from zubi import config
from zubi.config import GH_REF, GH_REPO, GH_TOKEN, SERVER_PORT


async def wait_for_tunnel_ready(url: str, timeout: float = 30.0) -> bool:
    """Wait until the trycloudflare.com DNS resolves and responds."""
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
async def push_vercel_rewrite(new_tunnel_url: str) -> bool:
    if not GH_TOKEN or not GH_REPO or not new_tunnel_url.startswith("https://"):
        print("[TUNNEL] Skipped tunnel.json update: missing GH_TOKEN or GH_REPO")
        return False

    branch = GH_REF or "main"
    api_url = f"https://api.github.com/repos/{GH_REPO}/contents/tunnel.json"
    headers = {
        "Authorization": f"Bearer {GH_TOKEN}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    data_obj = {
        "url": new_tunnel_url.rstrip("/"),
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
                "message": "Update live Zubi tunnel URL",
                "content": encoded,
                "branch": branch,
            }
            if sha:
                payload["sha"] = sha

            async with session.put(api_url, headers=headers, json=payload) as resp:
                if resp.status in (200, 201):
                    print(f"[VERCEL] tunnel.json updated -> {new_tunnel_url}")
                    return True
                err = await resp.text()
                print(f"[VERCEL] tunnel.json update failed ({resp.status}): {err[:200]}")
                return False
    except Exception as exc:
        print(f"[VERCEL] Update error: {exc}")
        return False


# ================= CLOUDFLARE TUNNEL =================
async def start_tunnel_manager():
    if not shutil.which("cloudflared"):
        print("[TUNNEL] cloudflared not found")
        return

    ready_event = asyncio.Event()

    async def _run_tunnel():
        while not config.stop_event.is_set():
            proc = await asyncio.create_subprocess_exec(
                "cloudflared",
                "tunnel",
                "--no-autoupdate",
                "--protocol",
                "http2",
                "--url",
                f"http://127.0.0.1:{SERVER_PORT}",
                stdout=asyncio.subprocess.DEVNULL,
                stderr=asyncio.subprocess.PIPE,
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

                            if not await wait_for_tunnel_ready(config.tunnel_url):
                                print("[TUNNEL] DNS still propagating, updating tunnel.json now")

                            await push_vercel_rewrite(config.tunnel_url)

                            owner_id = getattr(config, "OWNER_ID", None)
                            bot_client = getattr(config, "bot", None)
                            if was_existing and owner_id and bot_client and getattr(bot_client, "is_connected", False):
                                with suppress(Exception):
                                    await bot_client.send_message(
                                        owner_id,
                                        f"<b>🔄 ᴛᴜɴɴᴇʟ ʀᴇᴄᴏɴɴᴇᴄᴛᴇᴅ</b>\n<blockquote><code>{html.escape(config.tunnel_url)}</code>\n<code>Live route auto-switched (5s)</code></blockquote>",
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
        await asyncio.wait_for(ready_event.wait(), timeout=30)
