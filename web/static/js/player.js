(() => {
  const ROOM_ID = document.body.dataset.roomId || "";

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
    heart: `<svg viewBox="0 0 48 48"><path d="M24 41C24 41 7 30 7 18.5C7 12.5 11.8 8 17.5 8C20.9 8 23.2 9.8 24 11.5C24.8 9.8 27.1 8 30.5 8C36.2 8 41 12.5 41 18.5C41 30 24 41 24 41Z" fill="#FF7597" stroke="#463138" stroke-width="2.2" stroke-linejoin="round"/><path d="M14 16C14 13.5 16 12 18 12" fill="none" stroke="#FFF" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    cry: `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="17" fill="#FFE680" stroke="#463138" stroke-width="2.2"/><rect x="14" y="23" width="4.5" height="14" rx="2" fill="#89CFF0"/><rect x="29.5" y="23" width="4.5" height="14" rx="2" fill="#89CFF0"/><circle cx="16.5" cy="21" r="2.2" fill="#463138"/><circle cx="31.5" cy="21" r="2.2" fill="#463138"/><path d="M19 31Q24 27 29 31" fill="none" stroke="#463138" stroke-width="2" stroke-linecap="round"/></svg>`
  };

  const video = document.getElementById("player");
  const floatLayer = document.getElementById("floatLayer");
  const toastEl = document.getElementById("toast");
  const connDot = document.getElementById("connDot");
  const connText = document.getElementById("connText");
  const viewerCount = document.getElementById("viewerCount");
  const buddiesBox = document.getElementById("buddiesBox");
  const chatLog = document.getElementById("chatLog");
  const chatForm = document.getElementById("chatForm");
  const chatInput = document.getElementById("chatInput");
  const timeBadge = document.getElementById("timeBadge");
  const joinOverlay = document.getElementById("joinOverlay");
  const nameInput = document.getElementById("nameInput");
  const joinBtn = document.getElementById("joinBtn");
  const togglePlayBtn = document.getElementById("togglePlayBtn");
  if (window.ZubiTheme) window.ZubiTheme.init("dimBtn");
  dimBtn.addEventListener("click", () => setDim(!document.body.classList.contains("dim-mode")));

  const buddyPicker = document.getElementById("buddyPicker");
  BUDDY_LIST.forEach((b) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "pick-item" + (b.id === myAvatar ? " selected" : "");
    el.innerHTML = `${b.svg}<span>${b.label}</span>`;
    el.addEventListener("click", () => {
      myAvatar = b.id;
      localStorage.setItem("zubi_avatar", myAvatar);
      buddyPicker.querySelectorAll(".pick-item").forEach((x) => x.classList.remove("selected"));
      el.classList.add("selected");
    });
    buddyPicker.appendChild(el);
  });

  const stickerDock = document.getElementById("stickerDock");
  Object.entries(STICKERS).forEach(([key, svg]) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "stk-btn";
    btn.title = key;
    btn.innerHTML = svg;
    btn.addEventListener("click", () => {
      spawnFloatingSticker(key);
      if (joined) postAction("react", { sticker: key });
    });
    stickerDock.appendChild(btn);
  });

  function spawnFloatingSticker(key) {
    const svg = STICKERS[key];
    if (!svg) return;
    const node = document.createElement("div");
    node.className = "float-sticker";
    node.innerHTML = svg;
    const r = (min, max) => Math.round(min + Math.random() * (max - min));
    node.style.right = r(14, 72) + "px";
    node.style.setProperty("--dx1", r(-22, 16) + "px");
    node.style.setProperty("--dx2", r(-38, 24) + "px");
    node.style.setProperty("--dx3", r(-45, 30) + "px");
    floatLayer.appendChild(node);
    setTimeout(() => node.remove(), 2350);
  }

  function fmtTime(sec) {
    if (!isFinite(sec) || sec < 0) return "00:00";
    sec = Math.floor(sec);
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
  }

  function showToast(text) {
    toastEl.textContent = text;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  function addChat(name, text, avatar = "mimi", isSys = false) {
    if (isSys) {
      const s = document.createElement("div");
      s.className = "chat-sys";
      s.textContent = text;
      chatLog.appendChild(s);
    } else {
      const row = document.createElement("div");
      row.className = "chat-row";
      const av = document.createElement("div");
      av.className = "chat-av";
      av.innerHTML = BUDDY_MAP[avatar] || BUDDY_MAP.mimi;
      const bub = document.createElement("div");
      bub.className = "chat-bubble";
      const b = document.createElement("b");
      b.textContent = name;
      const sp = document.createElement("span");
      sp.textContent = text;
      bub.appendChild(b);
      bub.appendChild(sp);
      row.appendChild(av);
      row.appendChild(bub);
      chatLog.appendChild(row);
    }
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  function renderBuddies(list) {
    const hash = JSON.stringify(list);
    if (hash === lastBuddiesHash) return;
    lastBuddiesHash = hash;
    viewerCount.textContent = `${list.length} online`;
    buddiesBox.innerHTML = "";
    list.forEach((v) => {
      const card = document.createElement("div");
      card.className = "buddy-card" + (v.speaking ? " speaking" : "");
      card.innerHTML = `
        <div class="buddy-avatar">${BUDDY_MAP[v.avatar] || BUDDY_MAP.mimi}</div>
        <div class="buddy-name"></div>
      `;
      card.querySelector(".buddy-name").textContent = (v.name || "Bestie") + (v.speaking ? " 🎙️" : "");
      buddiesBox.appendChild(card);
    });
  }

  function lockRemote(ms = 1200) { remoteLockUntil = Math.max(remoteLockUntil, Date.now() + ms); }
  function isRemoteLocked() { return audioReloading || remoteSeekActive || Date.now() < remoteLockUntil; }
  function markLocalAction() { lastLocalActionAt = Date.now(); mismatchTicks = 0; }

  function populateAudioDropdown(tracks, activeIdx) {
    if (!tracks || tracks.length <= 1) return;
    if (!audioTracksLoaded) {
      audioTracksLoaded = true;
      audioSelect.innerHTML = "";
      tracks.forEach((tr) => {
        const opt = document.createElement("option");
        opt.value = String(tr.index);
        opt.textContent = "🔊 " + tr.label;
        audioSelect.appendChild(opt);
      });
      audioSelect.classList.remove("hidden");
    }
    if (!audioReloading) audioSelect.value = String(activeIdx || 0);
  }

  function reloadVideoWithAudio(newIdx, newVer, targetPos, shouldPlay, label) {
    audioReloading = true;
    curAudioIdx = newIdx;
    curAudioVer = newVer;
    audioSelect.value = String(newIdx);
    clearTimeout(pauseTimer); clearTimeout(seekTimer);
    pauseTimer = null; seekTimer = null; localScrubbing = false;
    lockRemote(3000);

    const safePos = Math.max(0, Number(targetPos) || video.currentTime || 0);
    video.src = `/media/${ROOM_ID}?a=${newIdx}&v=${newVer}`;
    const finishReload = () => {
      lockRemote(1600);
      try { video.currentTime = safePos; } catch (_) {}
      if (shouldPlay) video.play().catch(() => showToast("Tap ▶ Play to resume"));
      else video.pause();
      togglePlayBtn.textContent = shouldPlay ? "❚❚ Pause" : "▶ Play";
      showToast(`🔊 Audio: ${label || "Updated"}`);
      setTimeout(() => { audioReloading = false; }, 1000);
    };
    video.addEventListener("loadedmetadata", finishReload, { once: true });
    setTimeout(() => { audioReloading = false; }, 8000);
    video.load();
  }

  audioSelect.addEventListener("change", async () => {
    if (audioReloading) return;
    const idx = Number(audioSelect.value);
    audioReloading = true;
    audioSelect.disabled = true;
    showToast("🔊 Switching audio track (5-12s)...");
    try {
      const res = await fetch(`/api/audio/${ROOM_ID}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ index: idx, actor: myName || "Bestie" }),
      });
      const out = await res.json();
      if (res.ok && out.ok) {
        lastSeq = Math.max(lastSeq, out.seq || lastSeq);
        reloadVideoWithAudio(out.audio_index, out.audio_ver, out.position ?? video.currentTime, out.playing ?? !video.paused, out.label);
      } else {
        showToast(out.error || "Audio switch failed");
        audioSelect.value = String(curAudioIdx);
        audioReloading = false;
      }
    } catch (_) {
      showToast("Audio switch error");
      audioSelect.value = String(curAudioIdx);
      audioReloading = false;
    } finally {
      audioSelect.disabled = false;
    }
  });

  function applyRemoteState(st, reasonText = "") {
    if (!joined || audioReloading) return;
    clearTimeout(pauseTimer); clearTimeout(seekTimer);
    pauseTimer = null; seekTimer = null; localScrubbing = false; mismatchTicks = 0;
    lockRemote(1500);

    const targetPos = Math.max(0, Number(st.position) || 0);
    if (Math.abs((video.currentTime || 0) - targetPos) > 0.8) {
      remoteSeekActive = true;
      try { video.currentTime = targetPos; } catch (_) { remoteSeekActive = false; }
      setTimeout(() => { remoteSeekActive = false; }, 4000);
    }
    if (st.playing) {
      if (video.paused) video.play().catch(() => showToast("Tap ▶ Play to resume"));
    } else {
      if (!video.paused) video.pause();
    }
    togglePlayBtn.textContent = st.playing ? "❚❚ Pause" : "▶ Play";
    if (reasonText) showToast(reasonText);
  }

  function handleSyncData(data, forceApply = false, reqStartedAt = 0) {
    connDot.classList.add("on");
    connText.textContent = "Synced";
    renderBuddies(data.viewers || []);
    populateAudioDropdown(data.audio_tracks || [], data.audio_index || 0);

    (data.messages || []).forEach((m) => {
      if (m.id > lastMsgId) {
        lastMsgId = m.id;
        addChat(m.name, m.text, m.avatar || "mimi", m.sys);
      }
    });

    (data.reactions || []).forEach((r) => {
      if (r.id > lastReactId) {
        lastReactId = r.id;
        if (!forceApply && r.sender !== myCid) {
          spawnFloatingSticker(r.sticker);
        }
      }
    });

    // Audio track version sync (join ya remote switch par)
    if (curAudioVer === 0) {
      curAudioVer = data.audio_ver || 1;
      curAudioIdx = data.audio_index || 0;
      if (curAudioIdx > 0) {
        reloadVideoWithAudio(curAudioIdx, curAudioVer, data.position, data.playing, data.audio_label);
        lastSeq = Math.max(lastSeq, data.seq);
        return;
      }
    } else if (!audioReloading && data.audio_ver && data.audio_ver > curAudioVer) {
      lastSeq = Math.max(lastSeq, data.seq);
      reloadVideoWithAudio(data.audio_index || 0, data.audio_ver, data.position, data.playing, data.audio_label);
      return;
    }

    if (forceApply) {
      lastSeq = Math.max(lastSeq, data.seq);
      applyRemoteState(data, `Synced at ${fmtTime(data.position)}`);
      return;
    }

    if (data.seq < lastSeq) return;
    if (pendingPosts > 0 || audioReloading) return;
    if (reqStartedAt && reqStartedAt < lastLocalActionAt) return;

    if (data.seq > lastSeq) {
      lastSeq = data.seq;
      if (data.last_sender !== myCid && data.last_action !== "audio") {
        let label = "";
        if (data.last_action === "play") label = `${data.last_actor} played • ${fmtTime(data.position)}`;
        else if (data.last_action === "pause") label = `${data.last_actor} paused • ${fmtTime(data.position)}`;
        else if (data.last_action === "seek") label = `${data.last_actor} jumped to ${fmtTime(data.position)}`;
        applyRemoteState(data, label);
      }
      return;
    }

    // Passive drift guard: sirf 2+ viewers hone par, jab video smoothly chal rahi ho
    if (
      (data.viewers || []).length > 1 &&
      !isRemoteLocked() && !localScrubbing && !video.seeking &&
      video.readyState >= 4 && (Date.now() - lastLocalActionAt) > 3500
    ) {
      const drift = Math.abs((video.currentTime || 0) - data.position);
      const mismatch = data.playing ? video.paused : !video.paused;
      if (drift > 4.5 || mismatch) {
        mismatchTicks += 1;
        if (mismatchTicks >= 3) applyRemoteState(data);
      } else {
        mismatchTicks = 0;
      }
    }
  }

  async function postAction(action, extra = {}) {
    if (roomGone) return null;
    const isPb = (action === "play" || action === "pause" || action === "seek");
    if (isPb) { markLocalAction(); pendingPosts += 1; }
    try {
      const res = await fetch(`/api/sync/${ROOM_ID}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cid: myCid, name: myName, avatar: myAvatar, speaking: mySpeaking,
          action, since: lastMsgId, since_react: lastReactId, ...extra
        }),
      });
      if (res.status === 404) {
        roomGone = true;
        connDot.classList.remove("on");
        connText.textContent = "Room Ended";
        showToast("Room delete ho gaya ya server restart hua");
        return null;
      }
      if (!res.ok) return null;
      const data = await res.json();
      if (isPb) lastSeq = Math.max(lastSeq, data.seq);
      return data;
    } catch (_) {
      connDot.classList.remove("on"); connText.textContent = "Reconnecting";
      return null;
    } finally {
      if (isPb) pendingPosts = Math.max(0, pendingPosts - 1);
    }
  }

  async function pollLoop(forceSync = false) {
    if (!joined || roomGone || polling || pendingPosts > 0) return;
    polling = true;
    const startedAt = Date.now();
    try {
      const q = new URLSearchParams({
        cid: myCid, name: myName, avatar: myAvatar,
        speaking: mySpeaking ? "1" : "0",
        since: String(lastMsgId), since_react: String(lastReactId)
      });
      const res = await fetch(`/api/sync/${ROOM_ID}?${q.toString()}`, { cache: "no-store" });
      if (res.status === 404) {
        roomGone = true;
        connDot.classList.remove("on");
        connText.textContent = "Room Ended";
        showToast("Room close ho gaya hai");
      } else if (res.ok) {
        handleSyncData(await res.json(), forceSync, startedAt);
      } else {
        connDot.classList.remove("on"); connText.textContent = "Reconnecting";
      }
    } catch (_) {
      connDot.classList.remove("on"); connText.textContent = "Reconnecting";
    } finally { polling = false; }
  }

  // ---- Scrub-Safe Native Video Listeners ----
  video.addEventListener("seeking", () => {
    if (isRemoteLocked()) { lockRemote(1500); return; }
    if (!joined) return;
    if (!localScrubbing) {
      const hadPause = pauseTimer !== null;
      if (hadPause) { clearTimeout(pauseTimer); pauseTimer = null; }
      intendedPlayOnSeek = hadPause || !video.paused;
      localScrubbing = true;
    }
    markLocalAction();
  });

  video.addEventListener("waiting", () => {
    if (remoteSeekActive || isRemoteLocked()) lockRemote(1500);
  });

  video.addEventListener("seeked", () => {
    if (remoteSeekActive) { remoteSeekActive = false; lockRemote(800); return; }
    if (!joined || isRemoteLocked()) return;
    clearTimeout(pauseTimer); pauseTimer = null;
    clearTimeout(seekTimer); markLocalAction();

    seekTimer = setTimeout(() => {
      seekTimer = null;
      const shouldPlay = intendedPlayOnSeek || !video.paused;
      localScrubbing = false;
      if (shouldPlay && video.paused) { lockRemote(500); video.play().catch(() => {}); }
      postAction("seek", { position: video.currentTime, playing: shouldPlay });
    }, 240);
  });

  video.addEventListener("play", () => {
    togglePlayBtn.textContent = "❚❚ Pause";
    clearTimeout(pauseTimer); pauseTimer = null;
    if (!joined || isRemoteLocked() || localScrubbing || video.seeking) return;
    postAction("play", { position: video.currentTime });
  });

  video.addEventListener("pause", () => {
    togglePlayBtn.textContent = "▶ Play";
    if (!joined || isRemoteLocked() || localScrubbing || video.seeking) return;
    clearTimeout(pauseTimer);
    pauseTimer = setTimeout(() => {
      pauseTimer = null;
      if (!video.paused || video.seeking || localScrubbing || isRemoteLocked()) return;
      postAction("pause", { position: video.currentTime });
    }, 280);
  });

  video.addEventListener("ended", () => {
    togglePlayBtn.textContent = "▶ Play";
    if (joined && !isRemoteLocked()) postAction("pause", { position: video.duration || video.currentTime });
  });

  video.addEventListener("timeupdate", () => {
    timeBadge.textContent = `${fmtTime(video.currentTime)} / ${fmtTime(video.duration)}`;
  });

  document.querySelectorAll("[data-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (audioReloading) return;
      const delta = Number(btn.dataset.jump);
      const next = Math.max(0, Math.min(video.duration || 1e9, (video.currentTime || 0) + delta));
      const shouldPlay = !video.paused;
      clearTimeout(pauseTimer); clearTimeout(seekTimer);
      pauseTimer = null; seekTimer = null; localScrubbing = false;
      lockRemote(900);
      video.currentTime = next;
      postAction("seek", { position: next, playing: shouldPlay });
      showToast(`Jumped to ${fmtTime(next)}`);
    });
  });

  togglePlayBtn.addEventListener("click", () => {
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  });

  // Desktop keyboard shortcuts (Space, Left/Right arrows)
  document.addEventListener("keydown", (e) => {
    if (!joined || e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT") return;
    if (e.code === "Space") { e.preventDefault(); togglePlayBtn.click(); }
    else if (e.code === "ArrowRight") { e.preventDefault(); document.querySelector('[data-jump="10"]')?.click(); }
    else if (e.code === "ArrowLeft") { e.preventDefault(); document.querySelector('[data-jump="-10"]')?.click(); }
  });

  micPulseBtn.addEventListener("click", async () => {
    mySpeaking = !mySpeaking;
    micPulseBtn.classList.toggle("primary", mySpeaking);
    micPulseBtn.textContent = mySpeaking ? "🎙️ Glowing" : "🎙️ Mic Vibe";
    if (joined) {
      const d = await postAction("vibe");
      if (d) handleSyncData(d, false);
    }
  });

  document.getElementById("resyncBtn").addEventListener("click", () => pollLoop(true));

  document.getElementById("copyBtn").addEventListener("click", async () => {
    const btn = document.getElementById("copyBtn");
    try {
      await navigator.clipboard.writeText(location.href);
      btn.textContent = "✓ Copied"; showToast("Invite link copied 🎀");
      setTimeout(() => (btn.textContent = "Invite"), 1600);
    } catch (_) { prompt("Share Zubi link:", location.href); }
  });

  chatForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const txt = chatInput.value.trim();
    if (!txt) return;
    chatInput.value = "";
    const d = await postAction("chat", { text: txt });
    if (d) handleSyncData(d, false);
  });

  joinBtn.addEventListener("click", async () => {
    myName = (nameInput.value.trim() || "Bestie").slice(0, 18);
    localStorage.setItem("zubi_name", myName);
    joined = true;
    joinOverlay.classList.add("hidden");
    lockRemote(2000);

    // Silent mobile autoplay unlock (no loud 0.2s audio blip!)
    const prevMuted = video.muted;
    video.muted = true;
    video.play().then(() => { video.pause(); video.muted = prevMuted; }).catch(() => { video.muted = prevMuted; });

    const initData = await postAction("join");
    if (initData) handleSyncData(initData, true);
    setInterval(() => pollLoop(false), 1000);

    // Auto-Unstick Watchdog (corrupt frame par 7s freeze -> +2s nudge)
    let lastWatchTime = -1;
    let stuckSec = 0;
    setInterval(() => {
      if (!joined || audioReloading || video.paused || video.seeking || localScrubbing) {
        stuckSec = 0;
        lastWatchTime = video.currentTime;
        return;
      }
      if (Math.abs(video.currentTime - lastWatchTime) < 0.05) {
        stuckSec += 1;
        if (stuckSec >= 7 && video.readyState >= 2) {
          stuckSec = 0;
          const jumpTo = Math.min(video.duration || 1e9, video.currentTime + 2.0);
          lockRemote(1200);
          try { video.currentTime = jumpTo; } catch (_) {}
          video.play().catch(() => {});
          showToast("Unstuck bad frame (+2s)");
        }
      } else {
        stuckSec = 0;
        lastWatchTime = video.currentTime;
      }
    }, 1000);
  });

  nameInput.addEventListener("keydown", (e) => { if (e.key === "Enter") joinBtn.click(); });

  // WhatsApp / Lock-Screen se wapas aate hi instant resync
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && joined) pollLoop(false);
  });

  const sendLeave = () => {
    if (!joined) return;
    const body = JSON.stringify({ cid: myCid, name: myName, action: "leave" });
    navigator.sendBeacon(`/api/sync/${ROOM_ID}`, new Blob([body], { type: "application/json" }));
  };
  window.addEventListener("pagehide", sendLeave);
  window.addEventListener("beforeunload", sendLeave);
})();
