(() => {
  const CHUNK_SIZE = 3 * 1024 * 1024;
  const BUDDIES = {
    mimi: `<svg viewBox="0 0 64 64"><circle cx="32" cy="36" r="20" fill="#FFFDF9" stroke="#463138" stroke-width="2.5"/><ellipse cx="22" cy="16" rx="5.5" ry="13" fill="#FFFDF9" stroke="#463138" stroke-width="2.3"/><ellipse cx="22" cy="17" rx="2.6" ry="8" fill="#FBCFE0"/><ellipse cx="42" cy="16" rx="5.5" ry="13" fill="#FFFDF9" stroke="#463138" stroke-width="2.3"/><ellipse cx="42" cy="17" rx="2.6" ry="8" fill="#FBCFE0"/><circle cx="25" cy="35" r="2.3" fill="#463138"/><circle cx="39" cy="35" r="2.3" fill="#463138"/><ellipse cx="20" cy="40" rx="4" ry="2.2" fill="#F8A5C2"/><ellipse cx="44" cy="40" rx="4" ry="2.2" fill="#F8A5C2"/><path d="M29 40Q32 43 35 40" fill="none" stroke="#463138" stroke-width="2" stroke-linecap="round"/></svg>`,
    yuki: `<svg viewBox="0 0 64 64"><polygon points="15,28 19,11 31,21" fill="#E6D2C2" stroke="#463138" stroke-width="2.4" stroke-linejoin="round"/><polygon points="49,28 45,11 33,21" fill="#E6D2C2" stroke="#463138" stroke-width="2.4" stroke-linejoin="round"/><circle cx="32" cy="37" r="19" fill="#F6EDE4" stroke="#463138" stroke-width="2.5"/><path d="M23 36Q26 33 29 36" fill="none" stroke="#463138" stroke-width="2.2" stroke-linecap="round"/><path d="M35 36Q38 33 41 36" fill="none" stroke="#463138" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="20" cy="41" rx="3.8" ry="2.2" fill="#F8A5C2"/><ellipse cx="44" cy="41" rx="3.8" ry="2.2" fill="#F8A5C2"/><path d="M29 41Q32 44 35 41" fill="none" stroke="#463138" stroke-width="2" stroke-linecap="round"/></svg>`,
    bunbun: `<svg viewBox="0 0 64 64"><circle cx="17" cy="21" r="8" fill="#C99679" stroke="#463138" stroke-width="2.4"/><circle cx="47" cy="21" r="8" fill="#C99679" stroke="#463138" stroke-width="2.4"/><circle cx="32" cy="36" r="20" fill="#D4A387" stroke="#463138" stroke-width="2.5"/><ellipse cx="32" cy="41" rx="8" ry="6" fill="#F7E3D4"/><circle cx="25" cy="33" r="2.3" fill="#463138"/><circle cx="39" cy="33" r="2.3" fill="#463138"/><circle cx="32" cy="39" r="2.2" fill="#463138"/></svg>`,
    pippin: `<svg viewBox="0 0 64 64"><circle cx="32" cy="37" r="20" fill="#FFE680" stroke="#463138" stroke-width="2.5"/><path d="M29 17Q32 10 36 16" fill="none" stroke="#463138" stroke-width="2.4" stroke-linecap="round"/><circle cx="25" cy="34" r="2.4" fill="#463138"/><circle cx="39" cy="34" r="2.4" fill="#463138"/><ellipse cx="32" cy="40" rx="6" ry="3.6" fill="#FF9F43" stroke="#463138" stroke-width="1.8"/><ellipse cx="19" cy="39" rx="3.5" ry="2" fill="#F8A5C2"/><ellipse cx="45" cy="39" rx="3.5" ry="2" fill="#F8A5C2"/></svg>`
  };

  const stack = document.getElementById("heroBuddyStack");
  Object.values(BUDDIES).forEach((svg) => {
    const d = document.createElement("div");
    d.className = "buddy-mini";
    d.innerHTML = svg;
    stack.appendChild(d);
  });

  if (window.ZubiTheme) window.ZubiTheme.init("dimBtn");
  dimBtn.addEventListener("click", () => syncDim(!document.body.classList.contains("dim-mode")));

  const tabFile = document.getElementById("tabFile");
  const tabUrl = document.getElementById("tabUrl");
  const paneFile = document.getElementById("paneFile");
  const paneUrl = document.getElementById("paneUrl");
  tabFile.addEventListener("click", () => {
    tabFile.classList.add("active"); tabUrl.classList.remove("active");
    paneFile.classList.remove("hidden"); paneUrl.classList.add("hidden");
  });
  tabUrl.addEventListener("click", () => {
    tabUrl.classList.add("active"); tabFile.classList.remove("active");
    paneUrl.classList.remove("hidden"); paneFile.classList.add("hidden");
    document.getElementById("urlInput").focus();
  });

  const dropzone = document.getElementById("dropzone");
  const fileInput = document.getElementById("fileInput");
  const uploadProg = document.getElementById("uploadProg");
  const upName = document.getElementById("upName");
  const upPct = document.getElementById("upPct");
  const upBar = document.getElementById("upBar");
  const upDetail = document.getElementById("upDetail");
  const upSpeed = document.getElementById("upSpeed");
  const urlInput = document.getElementById("urlInput");
  const urlBtn = document.getElementById("urlBtn");
  const movieList = document.getElementById("movieList");
  const diskBadge = document.getElementById("diskBadge");

  let uploading = false;
  let lastHash = "";

  ["dragenter", "dragover"].forEach((ev) => dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.add("dragover"); }));
  ["dragleave", "drop"].forEach((ev) => dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.remove("dragover"); }));
  dropzone.addEventListener("drop", (e) => { const f = e.dataTransfer?.files?.[0]; if (f) uploadFile(f); });

  function fmtMB(b) { return (b / (1024 * 1024)).toFixed(1) + " MB"; }

  function sendChunk(url, blob, onProg) {
    return new Promise((res, rej) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", url, true);
      xhr.timeout = 60000;
      xhr.upload.onprogress = (e) => { if (e.lengthComputable && onProg) onProg(e.loaded); };
      xhr.onload = () => (xhr.status >= 200 && xhr.status < 300) ? res() : rej(new Error(xhr.responseText || `HTTP ${xhr.status}`));
      xhr.onerror = () => rej(new Error("Network error"));
      xhr.ontimeout = () => rej(new Error("Chunk timed out"));
      xhr.send(blob);
    });
  }

  async function uploadFile(file) {
    if (uploading) return alert("Ek upload pehle se chal raha hai!");
    if (!file.size) return alert("Empty file select ki hai.");
    uploading = true;
    uploadProg.classList.add("show");
    upName.textContent = file.name;
    upPct.textContent = "0%";
    upBar.style.width = "0%";
    upDetail.textContent = `0 MB / ${fmtMB(file.size)}`;
    upSpeed.textContent = "Starting...";

    let createdRoomId = null;
    try {
      const initRes = await fetch("/api/upload/init", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name, size: file.size }),
      });
      if (!initRes.ok) throw new Error(await initRes.text());
      const { room_id } = await initRes.json();
      createdRoomId = room_id;

      const t0 = Date.now();
      let offset = 0;
      while (offset < file.size) {
        const end = Math.min(offset + CHUNK_SIZE, file.size);
        const slice = file.slice(offset, end);
        for (let a = 1; a <= 4; a++) {
          try {
            await sendChunk(`/api/upload/chunk/${room_id}?offset=${offset}`, slice, (loaded) => {
              const done = offset + loaded;
              const pct = Math.min(99.9, (done / file.size) * 100);
              const spd = (done / Math.max(0.5, (Date.now() - t0) / 1000)) / (1024 * 1024);
              upPct.textContent = pct.toFixed(1) + "%";
              upBar.style.width = pct + "%";
              upDetail.textContent = `${fmtMB(done)} / ${fmtMB(file.size)}`;
              upSpeed.textContent = `${spd.toFixed(1)} MB/s`;
            });
            break;
          } catch (err) {
            if (a === 4) throw err;
            upSpeed.textContent = `Retrying (${a}/3)...`;
            await new Promise((r) => setTimeout(r, 1400 * a));
          }
        }
        offset = end;
      }

      upPct.textContent = "100%"; upBar.style.width = "100%"; upSpeed.textContent = "Optimizing...";
      const fin = await fetch(`/api/upload/finish/${room_id}`, { method: "POST" });
      if (!fin.ok) throw new Error(await fin.text());
      upSpeed.textContent = "Saved!";
      setTimeout(() => uploadProg.classList.remove("show"), 2500);
      lastHash = "";
      await loadRooms();
    } catch (err) {
      if (createdRoomId) {
        fetch(`/api/rooms/${createdRoomId}`, { method: "DELETE" }).catch(() => {});
      }
      alert("Upload Error: " + err.message);
      upSpeed.textContent = "Failed";
    } finally {
      uploading = false; fileInput.value = "";
    }
  }

  fileInput.addEventListener("change", () => { if (fileInput.files?.[0]) uploadFile(fileInput.files[0]); });

  urlBtn.addEventListener("click", async () => {
    const url = urlInput.value.trim();
    if (!url.startsWith("http://") && !url.startsWith("https://")) return alert("Sahi http/https link daalo!");
    urlBtn.disabled = true; urlBtn.textContent = "Saving...";
    try {
      const r = await fetch("/api/import_url", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      if (!r.ok) throw new Error(await r.text());
      urlInput.value = ""; lastHash = ""; await loadRooms();
    } catch (e) { alert("Error: " + e.message); }
    finally { urlBtn.disabled = false; urlBtn.textContent = "Save to Zubi"; }
  });
  urlInput.addEventListener("keydown", (e) => { if (e.key === "Enter") urlBtn.click(); });

  document.querySelectorAll("[data-quick-game]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const type = btn.dataset.quickGame;
      btn.disabled = true;
      try {
        const res = await fetch("/api/games/create", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type }),
        });
        const data = await res.json();
        if (data.game_id) location.href = `/game/${data.game_id}`;
      } catch (_) { alert("Game room create nahi hua, dubara try karo."); }
      finally { btn.disabled = false; }
    });
  });

  const ROOM_THEMES = [
    `<svg width="120" height="72" viewBox="0 0 120 72" fill="none"><rect x="14" y="18" width="92" height="44" rx="12" fill="#FFF" stroke="#463138" stroke-width="2"/><path d="M14 26H106" stroke="#F07CA5" stroke-width="6"/><circle cx="60" cy="44" r="10" fill="#FFE4EE" stroke="#463138" stroke-width="1.8"/><polygon points="57,39 66,44 57,49" fill="#F07CA5"/></svg>`,
    `<svg width="120" height="72" viewBox="0 0 120 72" fill="none"><circle cx="92" cy="20" r="9" fill="#FFE680" stroke="#463138" stroke-width="1.8"/><path d="M10 56Q45 30 80 48T114 44V64H10Z" fill="#C7E8CA" stroke="#463138" stroke-width="2"/><rect x="26" y="30" width="28" height="24" rx="5" fill="#FFFDF9" stroke="#463138" stroke-width="2"/><polygon points="22,32 40,16 58,32" fill="#F8A5C2" stroke="#463138" stroke-width="2" stroke-linejoin="round"/></svg>`,
    `<svg width="120" height="72" viewBox="0 0 120 72" fill="none"><rect x="18" y="16" width="84" height="46" rx="12" fill="#FFFDF9" stroke="#463138" stroke-width="2"/><path d="M22 22Q60 34 98 22" stroke="#F07CA5" stroke-width="2" fill="none"/><circle cx="38" cy="26" r="3" fill="#FFD166"/><circle cx="60" cy="28" r="3" fill="#FFD166"/><circle cx="82" cy="26" r="3" fill="#FFD166"/><rect x="30" y="38" width="60" height="18" rx="6" fill="#FFD1E3" stroke="#463138" stroke-width="1.8"/></svg>`
  ];

  async function loadRooms() {
    if (document.hidden) return;
    try {
      const res = await fetch("/api/rooms", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      diskBadge.textContent = `${data.free_disk} free`;

      const list = data.rooms || [];
      const h = JSON.stringify(list);
      if (h === lastHash) return;
      lastHash = h;

      if (!list.length) {
        movieList.innerHTML = `<div class="empty-card"><p>No cozy rooms yet </p><small>Upar se movie upload karo, link paste karo, ya Telegram bot DM me movie forward kar do!</small></div>`;
        return;
      }

      movieList.innerHTML = "";
      list.forEach((m, idx) => {
        const card = document.createElement("div");
        card.className = "room-card";
        const roomUrl = `${location.origin}/room/${m.room_id}`;
        const dotColor = m.status === "ready" ? "var(--ok)" : (m.status === "error" ? "var(--danger)" : "var(--warn)");
        const audioTag = (m.audio_tracks && m.audio_tracks > 1)
          ? `<span class="audio-pill">🔊 ${m.audio_tracks} Audio</span>` : "";

        card.innerHTML = `
          <div class="room-art">
            <span class="room-status-pill"><span style="width:7px;height:7px;border-radius:50%;background:${dotColor};display:inline-block;"></span><span class="st"></span></span>
            ${audioTag}
            ${ROOM_THEMES[idx % ROOM_THEMES.length]}
          </div>
          <div class="room-title"></div>
          <div class="room-sub">
            <span class="sz"></span> • <span class="vw"></span>
          </div>
          <div class="room-foot">
            <div class="room-btns"></div>
          </div>
        `;
        card.querySelector(".st").textContent = m.status === "ready" ? "Ready" : m.status_text;
        card.querySelector(".room-title").textContent = m.title;
        card.querySelector(".sz").textContent = m.size_str;
        card.querySelector(".vw").textContent = `${m.viewers} bestie${m.viewers === 1 ? "" : "s"} watching`;

        const btns = card.querySelector(".room-btns");
        if (m.status === "ready") {
          const j = document.createElement("a");
          j.className = "btn btn-pink btn-sm";
          j.href = `/room/${m.room_id}`;
          j.textContent = "Join Room";
          btns.appendChild(j);

          const c = document.createElement("button");
          c.className = "btn btn-sm";
          c.type = "button";
          c.textContent = "Copy";
          c.onclick = async () => {
            try { await navigator.clipboard.writeText(roomUrl); c.textContent = "Copied!"; setTimeout(() => c.textContent = "Copy", 1500); }
            catch (_) { prompt("Share Zubi Room link:", roomUrl); }
          };
          btns.appendChild(c);
        }

        const del = document.createElement("button");
        del.className = "btn btn-icon btn-danger";
        del.type = "button";
        del.title = "Delete room";
        del.textContent = "✕";
        del.onclick = async () => {
          if (!confirm(`"${m.title}" ko delete karein?`)) return;
          await fetch(`/api/rooms/${m.room_id}`, { method: "DELETE" });
          lastHash = ""; loadRooms();
        };
        btns.appendChild(del);

        movieList.appendChild(card);
      });
    } catch (_) {}
  }

  document.getElementById("refreshBtn").addEventListener("click", () => { lastHash = ""; loadRooms(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) loadRooms(); });
  loadRooms();
  setInterval(loadRooms, 3500);
})();
