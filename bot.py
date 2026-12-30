"""Zubi Watch Party & Multiplayer Game Night — Entry Point."""
import asyncio
import shutil
import signal
from contextlib import suppress

try:
    import uvloop
    uvloop.install()
except ImportError:
    pass

# Single shared event loop before Pyrogram client initialization
loop = asyncio.new_event_loop()
asyncio.set_event_loop(loop)

from zubi import config
from zubi.config import OWNER_ID, SERVER_PORT, STORAGE_DIR, rooms
from zubi.tg_bot import bot, build_main_menu_kb, register_commands, render_main_menu_text
from zubi.tunnel import start_tunnel_manager
from zubi.utils import cleanup_reaper_loop, delete_room, get_public_base
from zubi.web_routes import start_web_server


async def main():
    shutil.rmtree(STORAGE_DIR, ignore_errors=True)
    STORAGE_DIR.mkdir(parents=True, exist_ok=True)

    for sig in (signal.SIGINT, signal.SIGTERM):
        with suppress(NotImplementedError):
            loop.add_signal_handler(sig, config.stop_event.set)

    runner = await start_web_server()
    print(f"Zubi Backend listening on 0.0.0.0:{SERVER_PORT}")

    await start_tunnel_manager()
    config.reaper_task = asyncio.create_task(cleanup_reaper_loop())

    await bot.start()
    await register_commands()
    me = await bot.get_me()
    print(f"Zubi Bot online: @{me.username} | Public: {get_public_base()} | Tunnel: {config.tunnel_url}")

    if OWNER_ID:
        with suppress(Exception):
            await bot.send_message(OWNER_ID, render_main_menu_text(), reply_markup=build_main_menu_kb())

    try:
        await config.stop_event.wait()
    finally:
        print("Shutting down Zubi cleanly...")
        for t in (config.reaper_task, config.tunnel_task):
            if t and not t.done():
                t.cancel()
                with suppress(asyncio.CancelledError):
                    await t
        for rid in list(rooms.keys()):
            await delete_room(rid)
        if config.tunnel_proc and config.tunnel_proc.returncode is None:
            with suppress(ProcessLookupError):
                config.tunnel_proc.terminate()
        shutil.rmtree(STORAGE_DIR, ignore_errors=True)
        await runner.cleanup()
        with suppress(Exception):
            await bot.stop()


if __name__ == "__main__":
    try:
        loop.run_until_complete(main())
    except KeyboardInterrupt:
        pass
