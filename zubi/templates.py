"""HTML template loader for Zubi web pages."""
import html
from pathlib import Path

from zubi.config import TEMPLATES_DIR


def load_template(filename: str) -> str:
    """Read an HTML template from web/templates/."""
    path: Path = TEMPLATES_DIR / filename
    return path.read_text(encoding="utf-8")


def render_home() -> str:
    return load_template("home.html")


def render_games_lobby() -> str:
    return load_template("games_lobby.html")


def render_player(title: str, size_str: str, room_id: str) -> str:
    return (
        load_template("player.html")
        .replace("__TITLE__", html.escape(title))
        .replace("__SIZE__", html.escape(size_str))
        .replace("__ROOM_ID__", html.escape(room_id))
    )


def render_game_room(game_id: str, gtype: str, game_title: str) -> str:
    return (
        load_template("game_room.html")
        .replace("__GAME_ID__", html.escape(game_id))
        .replace("__GAME_TYPE__", html.escape(gtype))
        .replace("__GAME_TITLE__", html.escape(game_title))
    )


def render_status(
    heading: str,
    message: str,
    cta_href: str = "/",
    cta_label: str = "Back to Zubi Home",
    auto_refresh: int = 0,
) -> str:
    refresh_meta = f'<meta http-equiv="refresh" content="{auto_refresh}" />' if auto_refresh > 0 else ""
    cta_html = (
        f'<a href="{html.escape(cta_href)}" class="btn btn-primary">{html.escape(cta_label)}</a>'
        if cta_href
        else ""
    )
    return (
        load_template("status.html")
        .replace("__REFRESH_META__", refresh_meta)
        .replace("__HEADING__", html.escape(heading))
        .replace("__MESSAGE__", html.escape(message))
        .replace("__CTA_HTML__", cta_html)
    )
