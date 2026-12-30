const GAME_ID = document.body.dataset.gameId || "";
  const GAME_TYPE = document.body.dataset.gameType || "";
  const PLAYER_COLORS = ["#F07CA5", "#68C39F", "#72AEFA", "#F5BD4F"];
  const COLOR_NAMES = ["Pink", "Mint", "Sky", "Honey"];


  const BUDDY_LIST = [
    { id: "mimi", label: "Mimi", svg: `<svg viewBox="0 0 64 64"><path d="M12 34C12 18 52 18 52 34" fill="none" stroke="#F07CA5" stroke-width="4" stroke-linecap="round"/><rect x="8" y="30" width="7" height="14" rx="3.5" fill="#F8A5C2" stroke="#463138" stroke-width="1.8"/><rect x="49" y="30" width="7" height="14" rx="3.5" fill="#F8A5C2" stroke="#463138" stroke-width="1.8"/><ellipse cx="23" cy="17" rx="5" ry="12" fill="#FFFDF9" stroke="#463138" stroke-width="2.1"/><ellipse cx="23" cy="18" rx="2.3" ry="7.5" fill="#FBCFE0"/><ellipse cx="41" cy="17" rx="5" ry="12" fill="#FFFDF9" stroke="#463138" stroke-width="2.1"/><ellipse cx="41" cy="18" rx="2.3" ry="7.5" fill="#FBCFE0"/><circle cx="32" cy="38" r="18" fill="#FFFDF9" stroke="#463138" stroke-width="2.2"/><circle cx="25.5" cy="36.5" r="2.2" fill="#463138"/><circle cx="38.5" cy="36.5" r="2.2" fill="#463138"/><ellipse cx="21" cy="41.5" rx="3.8" ry="2.2" fill="#F8A5C2"/><ellipse cx="43" cy="41.5" rx="3.8" ry="2.2" fill="#F8A5C2"/><path d="M29 41.5Q32 44.5 35 41.5" fill="none" stroke="#463138" stroke-width="1.9" stroke-linecap="round"/></svg>` },
    { id: "yuki", label: "Yuki", svg: `<svg viewBox="0 0 64 64"><path d="M12 34C12 18 52 18 52 34" fill="none" stroke="#A78BFA" stroke-width="4" stroke-linecap="round"/><rect x="8" y="30" width="7" height="14" rx="3.5" fill="#C4B5FD" stroke="#463138" stroke-width="1.8"/><rect x="49" y="30" width="7" height="14" rx="3.5" fill="#C4B5FD" stroke="#463138" stroke-width="1.8"/><polygon points="16,28 20,12 31,22" fill="#E6D2C2" stroke="#463138" stroke-width="2.1" stroke-linejoin="round"/><polygon points="48,28 44,12 33,22" fill="#E6D2C2" stroke="#463138" stroke-width="2.1" stroke-linejoin="round"/><circle cx="32" cy="38" r="18" fill="#F6EDE4" stroke="#463138" stroke-width="2.2"/><path d="M23.5 37Q26 34 28.5 37" fill="none" stroke="#463138" stroke-width="2.1" stroke-linecap="round"/><path d="M35.5 37Q38 34 40.5 37" fill="none" stroke="#463138" stroke-width="2.1" stroke-linecap="round"/><ellipse cx="21" cy="42" rx="3.5" ry="2.1" fill="#F8A5C2"/><ellipse cx="43" cy="42" rx="3.5" ry="2.1" fill="#F8A5C2"/><path d="M29 42Q32 45 35 42" fill="none" stroke="#463138" stroke-width="1.9" stroke-linecap="round"/></svg>` },
    { id: "bunbun", label: "BunBun", svg: `<svg viewBox="0 0 64 64"><path d="M12 34C12 18 52 18 52 34" fill="none" stroke="#F07CA5" stroke-width="4" stroke-linecap="round"/><rect x="8" y="30" width="7" height="14" rx="3.5" fill="#F8A5C2" stroke="#463138" stroke-width="1.8"/><rect x="49" y="30" width="7" height="14" rx="3.5" fill="#F8A5C2" stroke="#463138" stroke-width="1.8"/><circle cx="18" cy="22" r="7" fill="#C99679" stroke="#463138" stroke-width="2.1"/><circle cx="46" cy="22" r="7" fill="#C99679" stroke="#463138" stroke-width="2.1"/><circle cx="32" cy="38" r="18" fill="#D6A68A" stroke="#463138" stroke-width="2.2"/><ellipse cx="32" cy="43" rx="7.5" ry="5.5" fill="#F7E3D4"/><circle cx="25.5" cy="35.5" r="2.2" fill="#463138"/><circle cx="38.5" cy="35.5" r="2.2" fill="#463138"/><circle cx="32" cy="41" r="2.1" fill="#463138"/></svg>` },
    { id: "pippin", label: "Pippin", svg: `<svg viewBox="0 0 64 64"><path d="M12 34C12 18 52 18 52 34" fill="none" stroke="#7CC6FE" stroke-width="4" stroke-linecap="round"/><rect x="8" y="30" width="7" height="14" rx="3.5" fill="#BAE0FF" stroke="#463138" stroke-width="1.8"/><rect x="49" y="30" width="7" height="14" rx="3.5" fill="#BAE0FF" stroke="#463138" stroke-width="1.8"/><circle cx="32" cy="38" r="18" fill="#FFE680" stroke="#463138" stroke-width="2.2"/><circle cx="25.5" cy="35.5" r="2.2" fill="#463138"/><circle cx="38.5" cy="35.5" r="2.2" fill="#463138"/><ellipse cx="32" cy="41.5" rx="5.5" ry="3.4" fill="#FF9F43" stroke="#463138" stroke-width="1.7"/><ellipse cx="20.5" cy="40.5" rx="3.2" ry="1.8" fill="#F8A5C2"/><ellipse cx="43.5" cy="40.5" rx="3.2" ry="1.8" fill="#F8A5C2"/></svg>` }
  ];
  const BUDDY_MAP = Object.fromEntries(BUDDY_LIST.map((b) => [b.id, b.svg]));

  const STICKERS = {
    bunny: `<svg viewBox="0 0 48 48"><ellipse cx="17" cy="13" rx="4.5" ry="10" fill="#FFFDF9" stroke="#463138" stroke-width="2"/><ellipse cx="31" cy="13" rx="4.5" ry="10" fill="#FFFDF9" stroke="#463138" stroke-width="2"/><ellipse cx="17" cy="14" rx="2" ry="6" fill="#FBCFE0"/><ellipse cx="31" cy="14" rx="2" ry="6" fill="#FBCFE0"/><circle cx="24" cy="29" r="14" fill="#FFFDF9" stroke="#463138" stroke-width="2.1"/><circle cx="19" cy="28" r="1.9" fill="#463138"/><circle cx="29" cy="28" r="1.9" fill="#463138"/><ellipse cx="15" cy="32" rx="3.2" ry="1.8" fill="#F8A5C2"/><ellipse cx="33" cy="32" rx="3.2" ry="1.8" fill="#F8A5C2"/><path d="M21 32Q24 35 27 32" fill="none" stroke="#463138" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    bow: `<svg viewBox="0 0 48 48"><path d="M24 23C18 13 6 10 5 20C4 28 14 31 21 26Z" fill="#F8A5C2" stroke="#463138" stroke-width="2.1" stroke-linejoin="round"/><path d="M24 23C30 13 42 10 43 20C44 28 34 31 27 26Z" fill="#F8A5C2" stroke="#463138" stroke-width="2.1" stroke-linejoin="round"/><path d="M21 26L14 40L21 36L24 26" fill="#F07CA5" stroke="#463138" stroke-width="1.9" stroke-linejoin="round"/><path d="M27 26L34 40L27 36L24 26" fill="#F07CA5" stroke="#463138" stroke-width="1.9" stroke-linejoin="round"/><circle cx="24" cy="23" r="4.8" fill="#F07CA5" stroke="#463138" stroke-width="2.1"/></svg>`,
    popcorn: `<svg viewBox="0 0 48 48"><circle cx="16" cy="15" r="5" fill="#FFF3C4" stroke="#463138" stroke-width="1.8"/><circle cx="24" cy="12" r="5.5" fill="#FFF8DC" stroke="#463138" stroke-width="1.8"/><circle cx="32" cy="15" r="5" fill="#FFF3C4" stroke="#463138" stroke-width="1.8"/><polygon points="11,18 37,18 33,42 15,42" fill="#FFFFFF" stroke="#463138" stroke-width="2.1" stroke-linejoin="round"/><line x1="19" y1="18" x2="20" y2="42" stroke="#F07CA5" stroke-width="4"/><line x1="29" y1="18" x2="28" y2="42" stroke="#F07CA5" stroke-width="4"/></svg>`,
    cat: `<svg viewBox="0 0 48 48"><polygon points="10,20 14,7 22,15" fill="#E6D2C2" stroke="#463138" stroke-width="2" stroke-linejoin="round"/><polygon points="38,20 34,7 26,15" fill="#E6D2C2" stroke="#463138" stroke-width="2" stroke-linejoin="round"/><circle cx="24" cy="28" r="14" fill="#F6EDE4" stroke="#463138" stroke-width="2.1"/><path d="M16 26Q19 22 22 26" fill="none" stroke="#463138" stroke-width="2" stroke-linecap="round"/><path d="M26 26Q29 22 32 26" fill="none" stroke="#463138" stroke-width="2" stroke-linecap="round"/><path d="M20 31Q24 36 28 31Z" fill="#F07CA5" stroke="#463138" stroke-width="1.6"/></svg>`,
    heart: `<svg viewBox="0 0 48 48"><path d="M24 41C24 41 7 30 7 18.5C7 12.5 11.8 8 17.5 8C20.9 8 23.2 9.8 24 11.5C24.8 9.8 27.1 8 30.5 8C36.2 8 41 12.5 41 18.5C41 30 24 41 24 41Z" fill="#FF7597" stroke="#463138" stroke-width="2.2" stroke-linejoin="round"/></svg>`,
    cry: `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="17" fill="#FFE680" stroke="#463138" stroke-width="2.2"/><rect x="14" y="23" width="4.5" height="14" rx="2" fill="#89CFF0"/><rect x="29.5" y="23" width="4.5" height="14" rx="2" fill="#89CFF0"/><circle cx="16.5" cy="21" r="2.2" fill="#463138"/><circle cx="31.5" cy="21" r="2.2" fill="#463138"/><path d="M19 31Q24 27 29 31" fill="none" stroke="#463138" stroke-width="2" stroke-linecap="round"/></svg>`,
    gg: `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="17" fill="#FFE4EE" stroke="#463138" stroke-width="2.2"/><text x="24" y="31" text-anchor="middle" font-size="22">👍</text></svg>`,
    target: `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="17" fill="#FFFDF9" stroke="#F07CA5" stroke-width="3"/><circle cx="24" cy="24" r="10" fill="#FFE4EE" stroke="#F07CA5" stroke-width="2.5"/><circle cx="24" cy="24" r="4.5" fill="#F07CA5"/></svg>`
  };

  const TTT_BOW = STICKERS.bow;
  const TTT_HEART = `<svg viewBox="0 0 48 48"><path d="M24 40C24 40 8 29.5 8 18.5C8 12.8 12.5 8.5 17.8 8.5C21 8.5 23.2 10.2 24 12C24.8 10.2 27 8.5 30.2 8.5C35.5 8.5 40 12.8 40 18.5C40 29.5 24 40 24 40Z" fill="#9A7268" stroke="#463138" stroke-width="2.2" stroke-linejoin="round"/></svg>`;
  const DICE_FACES = ["🎲", "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

  // Stable tab CID (refresh par same fixed seat par reconnect hoga!)
  const cidKey = `zubi_gcid_${GAME_ID}`;
  let myCid = sessionStorage.getItem(cidKey);
  if (!myCid) {
    myCid = Math.random().toString(36).slice(2, 10);
    sessionStorage.setItem(cidKey, myCid);
  }

  let myName = localStorage.getItem("zubi_name") || "";
  let myAvatar = localStorage.getItem("zubi_avatar") || "mimi";
  let joined = false;
  let mySeat = -1;
  let lastSeq = -1;
  let lastMsgId = 0;
  let lastReactId = 0;
  let lastAnimId = 0;
  let lastShotId = 0;
  let lastPlayersHash = "";
  let lastWinnerAnnounced = null;
  let polling = false;
  let sendingMove = false;
  let isAnimating = false;
  let animGen = 0;
  let pendingRenderState = null;
  let roomGone = false;
  let currentData = null;

  const joinOverlay = document.getElementById("joinOverlay");
  const nameInput = document.getElementById("nameInput");
  const joinBtn = document.getElementById("joinBtn");
  const turnText = document.getElementById("turnText");
  const seatBadge = document.getElementById("seatBadge");
  const boardStage = document.getElementById("boardStage");
  const floatLayer = document.getElementById("floatLayer");
  const playersBox = document.getElementById("playersBox");
  const chatLog = document.getElementById("chatLog");
  const chatForm = document.getElementById("chatForm");
  const chatInput = document.getElementById("chatInput");
  if (window.ZubiTheme) window.ZubiTheme.init("dimBtn");
  dimBtn.addEventListener("click", () => { SFX.click(); setDim(!document.body.classList.contains("dim-mode")); });

  function launchConfetti() {
    SFX.win();
    const cols = ["#F07CA5", "#FFE07D", "#68C39F", "#72AEFA", "#F8A5C2", "#FFFFFF"];
    for (let i = 0; i < 36; i++) {
      const p = document.createElement("div");
      p.className = "confetti-piece";
      p.style.left = (8 + Math.random() * 84) + "%";
      p.style.background = cols[i % cols.length];
      p.style.animationDelay = (Math.random() * 0.45) + "s";
      p.style.setProperty("--cx", Math.round((Math.random() - 0.5) * 180) + "px");
      p.style.setProperty("--cr", Math.round((Math.random() - 0.5) * 720) + "deg");
      floatLayer.appendChild(p);
      setTimeout(() => p.remove(), 2900);
    }
  }

  const buddyPicker = document.getElementById("buddyPicker");
  BUDDY_LIST.forEach((b) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "pick-item" + (b.id === myAvatar ? " selected" : "");
    el.innerHTML = `${b.svg}<span>${b.label}</span>`;
    el.onclick = () => {
      SFX.click();
      myAvatar = b.id; localStorage.setItem("zubi_avatar", myAvatar);
      buddyPicker.querySelectorAll(".pick-item").forEach((x) => x.classList.remove("selected"));
      el.classList.add("selected");
    };
    buddyPicker.appendChild(el);
  });

  const stickerDock = document.getElementById("stickerDock");
  Object.entries(STICKERS).forEach(([key, svg]) => {
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "stk-btn"; btn.innerHTML = svg;
    btn.onclick = () => {
      SFX.sticker();
      spawnFloatingSticker(key);
      if (joined) sendGameAction("react", { sticker: key });
    };
    stickerDock.appendChild(btn);
  });

  function spawnFloatingSticker(key) {
    const svg = STICKERS[key]; if (!svg) return;
    const node = document.createElement("div");
    node.className = "float-sticker"; node.innerHTML = svg;
    const r = (a, b) => Math.round(a + Math.random() * (b - a));
    node.style.right = r(16, 80) + "px";
    node.style.setProperty("--dx1", r(-20, 16) + "px");
    node.style.setProperty("--dx2", r(-36, 22) + "px");
    node.style.setProperty("--dx3", r(-45, 28) + "px");
    floatLayer.appendChild(node);
    setTimeout(() => node.remove(), 2250);
  }

  document.getElementById("copyBtn").addEventListener("click", async () => {
    SFX.click();
    const b = document.getElementById("copyBtn");
    try { await navigator.clipboard.writeText(location.href); b.textContent = "✓ Copied"; setTimeout(() => b.textContent = "Invite", 1500); }
    catch (_) { prompt("Share game link:", location.href); }
  });

  function addChat(m, playSound = false) {
    if (m.sys) {
      const s = document.createElement("div"); s.className = "c-sys"; s.textContent = m.text;
      chatLog.appendChild(s);
    } else {
      const row = document.createElement("div"); row.className = "chat-row";
      const av = document.createElement("div"); av.className = "chat-av";
      av.innerHTML = BUDDY_MAP[m.avatar] || BUDDY_MAP.mimi;
      const bub = document.createElement("div"); bub.className = "chat-bubble";
      const b = document.createElement("b"); b.textContent = m.name;
      bub.appendChild(b); bub.appendChild(document.createTextNode(m.text));
      row.append(av, bub); chatLog.appendChild(row);
      if (playSound && m.name !== myName) SFX.chat();
    }
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  function animateDiceEl(diceEl, finalVal, gen, onDone) {
    SFX.dice();
    diceEl.classList.add("rolling");
    let ticks = 0;
    const iv = setInterval(() => {
      if (gen !== animGen) { clearInterval(iv); return; }
      diceEl.textContent = DICE_FACES[1 + Math.floor(Math.random() * 6)];
      ticks += 1;
      if (ticks >= 7) {
        clearInterval(iv);
        diceEl.classList.remove("rolling");
        diceEl.textContent = DICE_FACES[finalVal] || "🎲";
        if (onDone && gen === animGen) onDone();
      }
    }, 58);
  }

  function getSeatMap(players) {
    const map = {};
    (players || []).forEach((p, idx) => {
      const s = (typeof p.seat === "number") ? p.seat : idx;
      map[s] = { ...p, seat: s };
    });
    return map;
  }

  function nextMultiSeat(curSeat) {
    const seats = (currentData?.players || [])
      .map((p, i) => (typeof p.seat === "number" ? p.seat : i))
      .sort((a, b) => a - b);
    if (seats.length >= 2) {
      const pos = seats.indexOf(curSeat);
      return pos >= 0 ? seats[(pos + 1) % seats.length] : seats[0];
    }
    return curSeat === 0 ? 1 : 0;
  }

  function activeSeatSlots() {
    const seats = (currentData?.players || [])
      .map((p, i) => (typeof p.seat === "number" ? p.seat : i));
    const maxS = seats.length ? Math.max(1, ...seats) : 1;
    return Math.min(4, maxS + 1);
  }

  async function sendGameAction(action, extra = {}) {
    if (roomGone) return null;
    const isMove = (action === "state");
    if (isMove) {
      if (sendingMove) return null;
      sendingMove = true;
    }
    try {
      const payload = {
        cid: myCid, name: myName, avatar: myAvatar, action,
        since: lastMsgId, since_react: lastReactId, ...extra
      };
      if (isMove) payload.base_seq = lastSeq;
      const res = await fetch(`/api/games/${GAME_ID}/sync`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.status === 404) {
        roomGone = true; turnText.textContent = "Room Expired";
        return null;
      }
      if (!res.ok) return null;
      const data = await res.json();
      applyServerData(data);
      return data;
    } catch (_) { return null; }
    finally { if (isMove) sendingMove = false; }
  }

  async function pollGame() {
    if (!joined || roomGone || polling || sendingMove || document.hidden) return;
    polling = true;
    try {
      const q = new URLSearchParams({
        cid: myCid, name: myName, avatar: myAvatar,
        since: String(lastMsgId), since_react: String(lastReactId)
      });
      const res = await fetch(`/api/games/${GAME_ID}/sync?${q.toString()}`, { cache: "no-store" });
      if (res.status === 404) {
        roomGone = true; turnText.textContent = "Room Expired";
      } else if (res.ok) {
        applyServerData(await res.json());
      }
    } catch (_) {} finally { polling = false; }
  }

  function renderPlayers(players, turnSeat, scores) {
    const me = (players || []).find((p) => p.cid === myCid);
    mySeat = me ? ((typeof me.seat === "number") ? me.seat : players.indexOf(me)) : -1;

    if (mySeat >= 0) {
      let label = `Seat #${mySeat + 1}`;
      if (GAME_TYPE === "chess") label = mySeat === 0 ? "White ♔" : "Black ♚";
      else if (GAME_TYPE === "ttt") label = mySeat === 0 ? "You: Pink Bow" : "You: Cocoa Heart";
      else if (GAME_TYPE === "c4") label = mySeat === 0 ? "You: Pink" : "You: Honey";
      else if (GAME_TYPE === "carrom") label = mySeat === 0 ? "You: Cream Coins" : "You: Cocoa Coins";
      else label = `You: ${COLOR_NAMES[mySeat % 4]}`;
      seatBadge.textContent = label;
    } else {
      seatBadge.textContent = "Spectator";
    }

    const hash = JSON.stringify({ players, turnSeat, scores });
    if (hash === lastPlayersHash) return;
    lastPlayersHash = hash;

    playersBox.innerHTML = "";
    (players || []).forEach((p, idx) => {
      const sIdx = (typeof p.seat === "number") ? p.seat : idx;
      const isOnline = p.online !== false;
      const card = document.createElement("div");
      card.className = "pl-card" + (sIdx === turnSeat ? " turn" : "") + (isOnline ? "" : " offline");
      const hasScores = scores && scores[sIdx] !== undefined;
      card.innerHTML = `
        <div class="pl-av" style="border-color:${PLAYER_COLORS[sIdx % 4]}">${BUDDY_MAP[p.avatar] || BUDDY_MAP.mimi}</div>
        <div class="pl-name"></div>
        ${!isOnline ? `<span class="pl-tag off">Offline</span>` : (sIdx === turnSeat ? `<span class="pl-tag">• ${p.cid === myCid ? "Your Turn" : "Turn"}</span>` : "")}
        ${hasScores ? `<div class="pl-score">${scores[sIdx]}</div>` : ""}
      `;
      card.querySelector(".pl-name").textContent = p.name;
      playersBox.appendChild(card);
    });
  }

  function flushPendingRender() {
    isAnimating = false;
    if (pendingRenderState) {
      const next = pendingRenderState;
      pendingRenderState = null;
      renderBoard(next);
    }
  }

  function applyServerData(data) {
    const firstLoad = currentData === null;
    currentData = data;
    (data.messages || []).forEach((m) => { if (m.id > lastMsgId) { lastMsgId = m.id; addChat(m, !firstLoad); } });
    (data.reactions || []).forEach((r) => {
      if (r.id > lastReactId) {
        lastReactId = r.id;
        if (!firstLoad && r.sender !== myCid) { SFX.sticker(); spawnFloatingSticker(r.sticker); }
      }
    });

    const st = data.state || {};
    const seatMap = getSeatMap(data.players || []);
    renderPlayers(data.players || [], st.turn ?? 0, st.scores);

    if (st.winner !== null && st.winner !== undefined) {
      if (st.winner === -1) turnText.textContent = "🤝 Draw! Rematch";
      else {
        const wName = seatMap[st.winner]?.name || `Player ${st.winner + 1}`;
        turnText.textContent = `🏆 ${wName} Wins!`;
        if (!firstLoad && lastWinnerAnnounced !== data.seq) {
          lastWinnerAnnounced = data.seq;
          setTimeout(launchConfetti, 350);
        }
      }
    } else {
      lastWinnerAnnounced = null;
      const tIdx = st.turn ?? 0;
      const tName = seatMap[tIdx]?.name || `Player ${tIdx + 1}`;
      turnText.textContent = (tIdx === mySeat) ? "• Your Turn" : `• ${tName}'s Turn`;
    }

    if (data.seq !== lastSeq) {
      lastSeq = data.seq;
      chessSel = null;
      if (firstLoad) {
        if (st.anim?.id) lastAnimId = st.anim.id;
        if (st.lastShot?.id) lastShotId = st.lastShot.id;
        renderBoard(st);
        return;
      }

      if (GAME_TYPE === "carrom" && st.lastShot && st.lastShot.id > lastShotId && st.lastShot.shooter !== myCid) {
        lastShotId = st.lastShot.id;
        animateRemoteCarromShot(st.lastShot);
        return;
      }

      if (isAnimating) {
        pendingRenderState = st;
      } else {
        renderBoard(st);
      }
    }
  }

  function canAct(st) {
    return !isAnimating && !sendingMove && mySeat >= 0 && (st.winner === null || st.winner === undefined) && st.turn === mySeat;
  }

