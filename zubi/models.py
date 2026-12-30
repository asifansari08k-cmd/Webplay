"""Data models for MovieRoom and Multiplayer GameRoom."""
import asyncio
import math
import secrets
import time
from dataclasses import dataclass, field
from pathlib import Path

from zubi import config
from zubi.utils import format_size
from zubi.config import (
    GAME_ONLINE_TTL_SEC,
    GAME_SEAT_EXPIRE_SEC,
    VIEWER_TTL_SEC,
    game_rooms,
    rooms,
)

# ================= MOVIE ROOM MODEL =================
@dataclass
class MovieRoom:
    room_id: str
    title: str
    raw_path: Path
    ready_path: Path | None = None
    total_bytes: int = 0
    done_bytes: int = 0
    duration: float = 0.0
    status: str = "uploading"
    status_text: str = "Starting..."
    created_at: float = field(default_factory=time.monotonic)
    last_activity: float = field(default_factory=time.monotonic)
    task: asyncio.Task | None = None
    # Multi-Audio Track State
    v_codec: str = ""
    pix_fmt: str = ""
    audio_tracks: list[dict] = field(default_factory=list)
    audio_index: int = 0
    audio_ver: int = 1
    switching_audio: bool = False
    track_paths: dict[int, Path] = field(default_factory=dict)
    audio_lock: asyncio.Lock = field(default_factory=asyncio.Lock)
    # 2-Way Sync State
    playing: bool = False
    position: float = 0.0
    updated_at: float = field(default_factory=time.monotonic)
    rate: float = 1.0
    seq: int = 0
    last_action: str = ""
    last_actor: str = ""
    last_sender: str = ""
    viewers: dict[str, dict] = field(default_factory=dict)
    chat_history: list[dict] = field(default_factory=list)
    msg_seq: int = 0
    reactions: list[dict] = field(default_factory=list)
    react_seq: int = 0

    def clamp_pos(self, pos: float) -> float:
        if not math.isfinite(pos) or pos < 0.0:
            return 0.0
        if self.duration > 0.0:
            return min(pos, self.duration)
        return pos

    def live_position(self) -> float:
        if self.playing:
            pos = self.position + (time.monotonic() - self.updated_at) * self.rate
            if self.duration > 0.0 and pos >= self.duration:
                self.position = self.duration
                self.playing = False
                self.updated_at = time.monotonic()
                return self.duration
            return self.clamp_pos(pos)
        return self.clamp_pos(self.position)

    def prune_viewers(self):
        now = time.monotonic()
        stale = [cid for cid, v in self.viewers.items() if (now - v["seen"]) > VIEWER_TTL_SEC]
        for cid in stale:
            name = self.viewers.pop(cid)["name"]
            self.add_chat("", f"{name} left the cozy room", is_sys=True)
        # Agar room poora khaali ho gaya -> movie khud aage na bhaage, pause kar do
        if self.playing and not self.viewers:
            self.position = self.live_position()
            self.playing = False
            self.updated_at = now

    def viewer_objects(self) -> list[dict]:
        self.prune_viewers()
        return [
            {"cid": cid, "name": v["name"], "avatar": v["avatar"], "speaking": v["speaking"]}
            for cid, v in self.viewers.items()
        ]

    def add_chat(self, name: str, text: str, avatar: str = "mimi", is_sys: bool = False):
        self.msg_seq += 1
        self.chat_history.append(
            {"id": self.msg_seq, "name": name, "avatar": avatar, "text": text, "sys": is_sys}
        )
        if len(self.chat_history) > 80:
            del self.chat_history[:-80]

    def add_reaction(self, sticker: str, sender: str):
        self.react_seq += 1
        self.reactions.append({"id": self.react_seq, "sticker": sticker, "sender": sender})
        if len(self.reactions) > 40:
            del self.reactions[:-40]

    def current_audio_label(self) -> str:
        if 0 <= self.audio_index < len(self.audio_tracks):
            return self.audio_tracks[self.audio_index]["label"]
        return "Default"

    def playable_path(self, track_idx: int | None = None) -> Path | None:
        idx = self.audio_index if track_idx is None else track_idx
        tp = self.track_paths.get(idx)
        if tp and tp.exists():
            return tp
        if self.ready_path and self.ready_path.exists():
            return self.ready_path
        if self.status == "ready" and self.raw_path.exists():
            return self.raw_path
        return None

    def progress_pct(self) -> float:
        if self.status == "ready":
            return 100.0
        if self.total_bytes > 0:
            return min(99.9, (self.done_bytes / self.total_bytes) * 100.0)
        return 0.0

    def to_dict(self) -> dict:
        p = self.playable_path()
        size_b = p.stat().st_size if p and p.exists() else (self.total_bytes or self.done_bytes)
        self.prune_viewers()
        return {
            "room_id": self.room_id,
            "title": self.title,
            "status": self.status,
            "status_text": self.status_text,
            "progress": round(self.progress_pct(), 1),
            "size_str": format_size(size_b),
            "viewers": len(self.viewers),
            "audio_tracks": len(self.audio_tracks),
            "audio_label": self.current_audio_label(),
        }


# ================= MULTIPLAYER GAME ROOM MODEL (FIXED SEATS + ANTI-RACE) =================
GAME_META = {
    "ludo": ("Ludo", "🎲", 4),
    "chess": ("Chess", "♟️", 2),
    "carrom": ("Carrom", "🎯", 2),
    "snakes": ("Saanp Seedhi", "🐍", 4),
    "c4": ("Connect 4", "🔴", 2),
    "ttt": ("Tic-Tac-Toe", "⭕", 2),
}


def initial_game_state(gtype: str) -> dict:
    if gtype == "ttt":
        return {"board": [None] * 9, "turn": 0, "winner": None, "winLine": [], "scores": [0, 0]}
    if gtype == "c4":
        return {
            "board": [[None] * 7 for _ in range(6)],
            "turn": 0,
            "winner": None,
            "winCells": [],
            "scores": [0, 0],
        }
    if gtype == "snakes":
        return {
            "positions": [1, 1, 1, 1],
            "dice": 0,
            "turn": 0,
            "winner": None,
            "note": "Roll 6 for a bonus turn!",
        }
    if gtype == "ludo":
        return {
            "tokens": [[-1, -1, -1, -1] for _ in range(4)],
            "dice": 0,
            "phase": "roll",
            "turn": 0,
            "winner": None,
            "note": "Roll 6 to bring a pawn out!",
        }
    if gtype == "chess":
        board = [
            ["r", "n", "b", "q", "k", "b", "n", "r"],
            ["p"] * 8,
            [""] * 8,
            [""] * 8,
            [""] * 8,
            [""] * 8,
            ["P"] * 8,
            ["R", "N", "B", "Q", "K", "B", "N", "R"],
        ]
        return {"board": board, "turn": 0, "winner": None, "note": "White moves first"}
    if gtype == "carrom":
        coins = [{"id": 0, "t": "q", "x": 240, "y": 240, "r": 12, "pocketed": False}]
        for i in range(6):
            ang = (i * math.pi) / 3
            coins.append(
                {
                    "id": i + 1,
                    "t": "w" if i % 2 == 0 else "b",
                    "x": round(240 + math.cos(ang) * 26, 1),
                    "y": round(240 + math.sin(ang) * 26, 1),
                    "r": 12,
                    "pocketed": False,
                }
            )
        for i in range(6):
            ang = (i * math.pi) / 3 + math.pi / 6
            coins.append(
                {
                    "id": i + 7,
                    "t": "b" if i % 2 == 0 else "w",
                    "x": round(240 + math.cos(ang) * 46, 1),
                    "y": round(240 + math.sin(ang) * 46, 1),
                    "r": 12,
                    "pocketed": False,
                }
            )
        return {"coins": coins, "scores": [0, 0], "turn": 0, "winner": None, "lastShot": None}
    return {"turn": 0, "winner": None}


@dataclass
class GameRoom:
    game_id: str
    gtype: str
    title: str
    emoji: str
    max_players: int
    state: dict
    created_at: float = field(default_factory=time.monotonic)
    last_activity: float = field(default_factory=time.monotonic)
    seq: int = 1
    seats: list[dict | None] = field(default_factory=list)
    chat: list[dict] = field(default_factory=list)
    msg_seq: int = 0
    reactions: list[dict] = field(default_factory=list)
    react_seq: int = 0

    def __post_init__(self):
        if not self.seats:
            self.seats = [None] * self.max_players

    def refresh_online(self):
        now = time.monotonic()
        for i, s in enumerate(self.seats):
            if s is None:
                continue
            age = now - s["seen"]
            s["online"] = age <= GAME_ONLINE_TTL_SEC
            # Agar game start nahi hua (seq <= 1) aur player 45s se gaya hai toh seat free kar do
            if self.seq <= 1 and age > 45.0:
                self.seats[i] = None

    def find_seat(self, cid: str) -> int:
        for i, s in enumerate(self.seats):
            if s is not None and s["cid"] == cid:
                return i
        return -1

    def touch_player(self, cid: str, name: str, avatar: str) -> tuple[int, bool]:
        now = time.monotonic()
        self.last_activity = now
        self.refresh_online()

        # Already seated -> reconnect on the EXACT SAME seat (no White/Black or Ludo color swap!)
        existing = self.find_seat(cid)
        if existing >= 0:
            self.seats[existing]["name"] = name
            self.seats[existing]["avatar"] = avatar
            self.seats[existing]["seen"] = now
            self.seats[existing]["online"] = True
            return existing, False

        # Empty seat available
        for i, s in enumerate(self.seats):
            if s is None:
                self.seats[i] = {
                    "cid": cid,
                    "name": name,
                    "avatar": avatar,
                    "seen": now,
                    "online": True,
                }
                return i, True

        # Agar koi seat 5+ min se offline hai toh naye player ko de do
        for i, s in enumerate(self.seats):
            if s is not None and (now - s["seen"]) > GAME_SEAT_EXPIRE_SEC:
                self.seats[i] = {
                    "cid": cid,
                    "name": name,
                    "avatar": avatar,
                    "seen": now,
                    "online": True,
                }
                return i, True

        return -1, False

    def leave_player(self, cid: str):
        idx = self.find_seat(cid)
        if idx >= 0 and self.seats[idx] is not None:
            name = self.seats[idx]["name"]
            if self.seq <= 1:
                self.seats[idx] = None
            else:
                self.seats[idx]["online"] = False
                self.seats[idx]["seen"] = time.monotonic() - GAME_ONLINE_TTL_SEC - 1.0
            self.add_chat("", f"{name} left the table", is_sys=True)

    def seated_list(self) -> list[dict]:
        self.refresh_online()
        out = []
        for idx, s in enumerate(self.seats):
            if s is not None:
                out.append(
                    {
                        "seat": idx,
                        "cid": s["cid"],
                        "name": s["name"],
                        "avatar": s["avatar"],
                        "online": s["online"],
                    }
                )
        return out

    def add_chat(self, name: str, text: str, avatar: str = "mimi", is_sys: bool = False):
        self.msg_seq += 1
        self.chat.append(
            {"id": self.msg_seq, "name": name, "avatar": avatar, "text": text, "sys": is_sys}
        )
        if len(self.chat) > 60:
            del self.chat[:-60]

    def add_reaction(self, sticker: str, sender: str):
        self.react_seq += 1
        self.reactions.append({"id": self.react_seq, "sticker": sticker, "sender": sender})
        if len(self.reactions) > 40:
            del self.reactions[:-40]

    def summary(self) -> dict:
        plist = self.seated_list()
        online_cnt = sum(1 for p in plist if p["online"])
        return {
            "game_id": self.game_id,
            "type": self.gtype,
            "title": self.title,
            "emoji": self.emoji,
            "max_players": self.max_players,
            "players": online_cnt if online_cnt else len(plist),
            "player_names": [p["name"] for p in plist],
        }




def create_game_room(gtype: str) -> GameRoom:
    if gtype not in GAME_META:
        gtype = "ludo"
    title, emoji, max_p = GAME_META[gtype]
    gid = secrets.token_hex(3)
    gr = GameRoom(
        game_id=gid,
        gtype=gtype,
        title=title,
        emoji=emoji,
        max_players=max_p,
        state=initial_game_state(gtype),
    )
    game_rooms[gid] = gr
    while len(game_rooms) > 15:
        game_rooms.popitem(last=False)
    return gr


