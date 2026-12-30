  function renderBoard(st) {
    if (GAME_TYPE === "ttt") renderTTT(st);
    else if (GAME_TYPE === "c4") renderC4(st);
    else if (GAME_TYPE === "snakes") renderSnakes(st);
    else if (GAME_TYPE === "ludo") renderLudo(st);
    else if (GAME_TYPE === "chess") renderChess(st);
    else if (GAME_TYPE === "carrom") renderCarrom(st);
  }

  document.getElementById("resetBtn").addEventListener("click", () => {
    SFX.click();
    animGen += 1; // Cancel any active dice/hop/carrom physics cleanly
    cancelAnimationFrame(carromAnim);
    activeCarromDrag = null;
    chessSel = null;
    isAnimating = false;
    pendingRenderState = null;
    sendGameAction("reset");
  });

  chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const txt = chatInput.value.trim(); if (!txt) return;
    chatInput.value = ""; SFX.click();
    sendGameAction("chat", { text: txt });
  });

  joinBtn.addEventListener("click", async () => {
    SFX.unlock(); SFX.place();
    myName = (nameInput.value.trim() || "Bestie").slice(0, 18);
    localStorage.setItem("zubi_name", myName);
    joined = true;
    joinOverlay.classList.add("hidden");
    await sendGameAction("join");
    setInterval(pollGame, 1000);
  });
  nameInput.addEventListener("keydown", (e) => { if (e.key === "Enter") joinBtn.click(); });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && joined) pollGame();
  });

  const sendLeave = () => {
    if (!joined) return;
    const body = JSON.stringify({ cid: myCid, name: myName, action: "leave" });
    navigator.sendBeacon(`/api/games/${GAME_ID}/sync`, new Blob([body], { type: "application/json" }));
  };
  window.addEventListener("pagehide", sendLeave);
  window.addEventListener("beforeunload", sendLeave);
