# Zubi Watch Party & Multiplayer Game Night

Modularized backend and Hallmark-redesigned web UI for **Zubi** — synchronized watch parties with live multi-audio track switching and 6 multiplayer board games (Ludo, Chess, Carrom, Saanp Seedhi, Connect 4, Tic-Tac-Toe).

## Project Structure

```text
zubi-watch-party/
├── bot.py                          # Entry point (`python -u bot.py`)
├── requirements.txt
├── vercel.json
├── .github/workflows/              # GitHub Actions runners
├── zubi/                           # Modular Python backend
│   ├── config.py                   # Env vars, limits, shared runtime state
│   ├── models.py                   # MovieRoom & GameRoom dataclasses
│   ├── utils.py                    # Disk reaper, link parser, helpers
│   ├── media.py                    # FFprobe, FFmpeg audio builder, downloaders
│   ├── tunnel.py                   # Cloudflared tunnel + Vercel rewrite sync
│   ├── templates.py                # HTML template renderer
│   ├── web_routes.py               # aiohttp pages, static assets, sync APIs
│   └── tg_bot.py                   # Pyrogram commands & inline dashboard
└── web/                            # Modular Hallmark-styled frontend
    ├── templates/                  # home, player, games_lobby, game_room, status
    └── static/
        ├── css/                    # tokens, base, components, per-page stylesheets
        └── js/                     # theme, home, player, games_lobby, game_sfx, game_core, game_boot
            └── games/              # ludo, chess, carrom, snakes, connect4, tictactoe
```

## Run Locally

```bash
pip install -r requirements.txt
python -u bot.py
```
