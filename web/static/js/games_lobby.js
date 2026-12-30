(() => {
  if (window.ZubiTheme) window.ZubiTheme.init("dimBtn");
  dimBtn.addEventListener("click", () => setDim(!document.body.classList.contains("dim-mode")));

  const codeInput = document.getElementById("roomCodeInput");
  document.getElementById("joinCodeBtn").addEventListener("click", () => {
    let raw = codeInput.value.trim();
    if (!raw) return codeInput.focus();
    const m = raw.match(/\/game\/([a-zA-Z0-9_-]+)/);
    const code = (m ? m[1] : raw).replace(/^#/, "").trim();
    if (!code) return codeInput.focus();
    location.href = `/game/${encodeURIComponent(code)}`;
  });
  codeInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") document.getElementById("joinCodeBtn").click();
  });

  document.querySelectorAll("[data-create]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const type = btn.dataset.create;
      const old = btn.textContent;
      btn.disabled = true; btn.textContent = "...";
      try {
        const res = await fetch("/api/games/create", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type }),
        });
        const data = await res.json();
        if (data.game_id) location.href = `/game/${data.game_id}`;
      } catch (_) { alert("Room create nahi hua, dubara try karo!"); }
      finally { btn.disabled = false; btn.textContent = old; }
    });
  });

  const box = document.getElementById("activeGames");
  let lastLobbyHash = "";
  async function loadGames(force = false) {
    if (!force && document.hidden) return;
    try {
      const res = await fetch("/api/games", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      const list = data.games || [];
      const h = JSON.stringify(list);
      if (!force && h === lastLobbyHash) return;
      lastLobbyHash = h;

      if (!list.length) {
        box.innerHTML = `<div class="empty">Abhi koi active table nahi hai — upar se koi bhi game Play dabao!</div>`;
        return;
      }
      box.innerHTML = "";
      list.forEach((g) => {
        const c = document.createElement("div");
        c.className = "active-card";
        const link = `${location.origin}/game/${g.game_id}`;
        c.innerHTML = `
          <div class="ac-head">
            <div class="ac-title">${g.emoji} ${g.title}</div>
            <span class="ac-pill">${g.players}/${g.max_players} Players</span>
          </div>
          <div class="ac-sub">Code: <b>${g.game_id}</b> • <span class="ac-names"></span></div>
          <div class="ac-btns">
            <a class="btn btn-pink btn-sm" href="/game/${g.game_id}">Join Table</a>
            <button class="btn btn-sm copy-b" type="button">Copy</button>
            <button class="btn btn-sm btn-danger del-b" type="button">✕</button>
          </div>
        `;
        c.querySelector(".ac-names").textContent = g.player_names.length ? g.player_names.join(", ") : "Waiting for besties";
        const cb = c.querySelector(".copy-b");
        cb.onclick = async () => {
          try { await navigator.clipboard.writeText(link); cb.textContent = "Copied!"; setTimeout(() => cb.textContent = "Copy", 1400); }
          catch (_) { prompt("Share game link:", link); }
        };
        c.querySelector(".del-b").onclick = async () => {
          await fetch(`/api/games/${g.game_id}`, { method: "DELETE" });
          loadGames(true);
        };
        box.appendChild(c);
      });
    } catch (_) {}
  }
  document.getElementById("refreshBtn").addEventListener("click", () => loadGames(true));
  document.addEventListener("visibilitychange", () => { if (!document.hidden) loadGames(false); });
  loadGames(true);
  setInterval(() => loadGames(false), 3500);
})();
