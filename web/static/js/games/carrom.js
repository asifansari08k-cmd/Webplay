  // ==================== 6. CARROM ====================
  let carromAnim = null;
  let carromSliderX = 240;
  let activeCarromDrag = null;

  window.addEventListener("mousemove", (e) => { if (activeCarromDrag) activeCarromDrag.move(e); });
  window.addEventListener("mouseup", () => { if (activeCarromDrag) activeCarromDrag.end(); });
  window.addEventListener("touchmove", (e) => { if (activeCarromDrag) activeCarromDrag.move(e); }, { passive: false });
  window.addEventListener("touchend", () => { if (activeCarromDrag) activeCarromDrag.end(); });
  window.addEventListener("touchcancel", () => { if (activeCarromDrag) activeCarromDrag.end(); });

  function drawCarromBoard(ctx, coins, striker, dragPt, pocketRings = []) {
    const S = 480;
    ctx.fillStyle = "#B38063"; ctx.fillRect(0, 0, S, S);
    ctx.strokeStyle = "#7D523C"; ctx.lineWidth = 5; ctx.strokeRect(2.5, 2.5, S - 5, S - 5);
    ctx.fillStyle = "#F7E7D5"; ctx.fillRect(24, 24, S - 48, S - 48);
    ctx.strokeStyle = "#8C5E46"; ctx.lineWidth = 2.5; ctx.strokeRect(24, 24, S - 48, S - 48);

    ctx.strokeStyle = "rgba(179, 128, 99, 0.14)"; ctx.lineWidth = 2;
    for (let y = 44; y < S - 36; y += 26) {
      ctx.beginPath(); ctx.moveTo(26, y); ctx.bezierCurveTo(150, y + 6, 330, y - 6, S - 26, y); ctx.stroke();
    }

    const pockets = [[42,42],[S-42,42],[42,S-42],[S-42,S-42]];
    pockets.forEach(([px, py]) => {
      ctx.fillStyle = "#4A3631"; ctx.beginPath(); ctx.arc(px, py, 19, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.22)"; ctx.lineWidth = 1;
      for (let d = -12; d <= 12; d += 6) {
        ctx.beginPath(); ctx.moveTo(px + d, py - 14); ctx.lineTo(px + d, py + 14);
        ctx.moveTo(px - 14, py + d); ctx.lineTo(px + 14, py + d); ctx.stroke();
      }
      ctx.strokeStyle = "#7D523C"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, 19, 0, Math.PI * 2); ctx.stroke();
    });

    ctx.strokeStyle = "#A3725B"; ctx.lineWidth = 1.6;
    [[64,64,148,148],[S-64,64,S-148,148],[64,S-64,148,S-148],[S-64,S-64,S-148,S-148]].forEach(([x1,y1,x2,y2]) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    });

    ctx.strokeStyle = "#D6829F"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(S/2, S/2, 58, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#FBE2EA"; ctx.beginPath(); ctx.arc(S/2, S/2, 46, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.fillStyle = i % 2 === 0 ? "#F497B8" : "#FDECF2";
      ctx.beginPath(); ctx.ellipse(S/2 + Math.cos(a) * 26, S/2 + Math.sin(a) * 26, 14, 7, a, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = "#F07CA5"; ctx.beginPath(); ctx.arc(S/2, S/2, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.strokeStyle = "#B37D63"; ctx.lineWidth = 1.8;
    ctx.strokeRect(94, 76, S - 188, 22); ctx.strokeRect(94, S - 98, S - 188, 22);
    ctx.strokeRect(76, 94, 22, S - 188); ctx.strokeRect(S - 98, 94, 22, S - 188);
    [[94,87],[S-94,87],[94,S-87],[S-94,S-87]].forEach(([x,y]) => {
      ctx.fillStyle = "#F5A3BF"; ctx.strokeStyle = "#8C5E46"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });

    if (dragPt && striker) {
      const dx = striker.x - dragPt.x, dy = striker.y - dragPt.y;
      const dist = Math.min(110, Math.hypot(dx, dy));
      ctx.strokeStyle = "rgba(240, 124, 165, 0.35)"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(striker.x, striker.y, 18 + dist * 0.45, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "rgba(140, 82, 98, 0.88)"; ctx.lineWidth = 2.6; ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(striker.x, striker.y); ctx.lineTo(striker.x + dx * 1.65, striker.y + dy * 1.65); ctx.stroke();
      ctx.setLineDash([]);
    }

    coins.forEach((c) => {
      if (c.pocketed) return;
      ctx.fillStyle = c.t === "q" ? "#F07CA5" : (c.t === "w" ? "#FFFDF7" : "#6E4C3E");
      ctx.strokeStyle = c.t === "w" ? "#B89A89" : "#463138"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = c.t === "w" ? "rgba(184,154,137,0.5)" : "rgba(255,255,255,0.28)"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(c.x, c.y, c.r - 4, 0, Math.PI * 2); ctx.stroke();
    });

    if (striker) {
      ctx.fillStyle = "#F8A5C2"; ctx.strokeStyle = "#7D4758"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(striker.x, striker.y, striker.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#FFF"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(striker.x, striker.y, striker.r - 5, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#F07CA5"; ctx.beginPath(); ctx.arc(striker.x, striker.y, 4, 0, Math.PI * 2); ctx.fill();
    }

    pocketRings.forEach((pr) => {
      ctx.strokeStyle = pr.c; ctx.lineWidth = 3 * pr.life; ctx.globalAlpha = pr.life;
      ctx.beginPath(); ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
    });
  }

  function runCarromPhysics(cv, startCoins, strikerObj, gen, onSettled) {
    cancelAnimationFrame(carromAnim);
    isAnimating = true;
    const ctx = cv.getContext("2d"), S = 480, minB = 24, maxB = S - 24;
    const pockets = [[42,42],[S-42,42],[42,S-42],[S-42,S-42]];
    const bodies = startCoins.map((c) => ({ ...c, vx: 0, vy: 0 }));
    const st = { ...strikerObj, isStriker: true, pocketed: false };
    const all = [...bodies, st];
    const newlyPocketed = [];
    const pocketRings = [];
    SFX.carromHit(Math.hypot(st.vx, st.vy) * 0.8);

    function step() {
      if (gen !== animGen) { isAnimating = false; return; }
      let moving = false;
      for (const b of all) {
        if (b.pocketed) continue;
        b.x += b.vx; b.y += b.vy;
        b.vx *= 0.978; b.vy *= 0.978;
        const spd = Math.hypot(b.vx, b.vy);
        if (spd < 0.09) { b.vx = 0; b.vy = 0; } else moving = true;
        if (b.x - b.r < minB) { b.x = minB + b.r; b.vx = -b.vx * 0.85; SFX.carromHit(spd); }
        if (b.x + b.r > maxB) { b.x = maxB - b.r; b.vx = -b.vx * 0.85; SFX.carromHit(spd); }
        if (b.y - b.r < minB) { b.y = minB + b.r; b.vy = -b.vy * 0.85; SFX.carromHit(spd); }
        if (b.y + b.r > maxB) { b.y = maxB - b.r; b.vy = -b.vy * 0.85; SFX.carromHit(spd); }
        for (const [px, py] of pockets) {
          if (Math.hypot(b.x - px, b.y - py) < 20) {
            b.pocketed = true; b.vx = 0; b.vy = 0;
            const kind = b.isStriker ? "striker" : b.t;
            newlyPocketed.push(kind);
            SFX.carromPocket(kind === "q");
            pocketRings.push({ x: px, y: py, r: 16, life: 1, c: kind === "q" ? "#F07CA5" : "#FFE07D" });
          }
        }
      }
      for (let i = 0; i < all.length; i++) {
        for (let j = i + 1; j < all.length; j++) {
          const a = all[i], b = all[j];
          if (a.pocketed || b.pocketed) continue;
          const dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy), minD = a.r + b.r;
          if (dist > 0 && dist < minD) {
            const nx = dx / dist, ny = dy / dist, ov = (minD - dist) / 2;
            a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
            const dot = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
            if (dot > 0) {
              SFX.carromHit(dot);
              const imp = dot * 0.92;
              a.vx -= imp * nx; a.vy -= imp * ny; b.vx += imp * nx; b.vy += imp * ny;
            }
          }
        }
      }
      for (let i = pocketRings.length - 1; i >= 0; i--) {
        pocketRings[i].r += 1.5; pocketRings[i].life -= 0.045;
        if (pocketRings[i].life <= 0) pocketRings.splice(i, 1);
      }

      drawCarromBoard(ctx, bodies, st.pocketed ? null : st, null, pocketRings);
      if (moving || pocketRings.length > 0) carromAnim = requestAnimationFrame(step);
      else {
        isAnimating = false;
        if (gen === animGen) onSettled(bodies.map(({vx, vy, ...rest}) => rest), newlyPocketed);
      }
    }
    step();
  }

  function animateRemoteCarromShot(shot) {
    const cv = boardStage.querySelector("canvas.game-cv");
    if (!cv) { renderBoard(currentData.state); return; }
    const g = animGen;
    runCarromPhysics(cv, shot.beforeCoins, { x: shot.sx, y: shot.sy, r: 15, vx: shot.vx, vy: shot.vy }, g, () => {
      renderBoard(currentData.state);
    });
  }

  function renderCarrom(st) {
    activeCarromDrag = null;
    boardStage.innerHTML = "";
    const cv = document.createElement("canvas"); cv.className = "game-cv"; cv.width = 480; cv.height = 480;
    const ctx = cv.getContext("2d");
    const myTurn = canAct(st);
    const strikerY = (st.turn === 0) ? (480 - 87) : 87;
    const strikerObj = { x: carromSliderX, y: strikerY, r: 15 };
    let dragging = false, dragPt = null;

    drawCarromBoard(ctx, st.coins, myTurn ? strikerObj : null, null);

    function ptFromEv(e) {
      const rect = cv.getBoundingClientRect();
      const t = (e.touches && e.touches[0]) ? e.touches[0] : (e.changedTouches && e.changedTouches[0]) ? e.changedTouches[0] : e;
      return { x: (t.clientX - rect.left) * (480 / rect.width), y: (t.clientY - rect.top) * (480 / rect.height) };
    }
    function onMove(e) {
      if (!dragging) return;
      if (e.cancelable) e.preventDefault();
      dragPt = ptFromEv(e);
      drawCarromBoard(ctx, st.coins, strikerObj, dragPt);
    }
    function onEnd() {
      if (!dragging) return;
      dragging = false; activeCarromDrag = null;
      if (!dragPt) { drawCarromBoard(ctx, st.coins, strikerObj, null); return; }
      const dx = strikerObj.x - dragPt.x, dy = strikerObj.y - dragPt.y; dragPt = null;
      const power = Math.min(20, Math.hypot(dx, dy) * 0.19);
      if (power < 1.5) { drawCarromBoard(ctx, st.coins, strikerObj, null); return; }
      const ang = Math.atan2(dy, dx), vx = Math.cos(ang) * power, vy = Math.sin(ang) * power;
      const beforeCoins = st.coins.map((c) => ({ ...c }));
      const shotObj = { id: Date.now(), shooter: myCid, sx: strikerObj.x, sy: strikerObj.y, vx, vy, beforeCoins };
      lastShotId = shotObj.id;
      const shotGen = animGen;

      runCarromPhysics(cv, beforeCoins, { x: strikerObj.x, y: strikerObj.y, r: 15, vx, vy }, shotGen, (finalCoins, pock) => {
        const scores = [...(st.scores || [0, 0])];
        let scoredOwn = false;
        const myCoinType = mySeat === 0 ? "w" : "b";
        pock.forEach((pt) => {
          if (pt === "q") { scores[mySeat] += 3; scoredOwn = true; }
          else if (pt === myCoinType) { scores[mySeat] += 1; scoredOwn = true; }
          else if (pt === "striker") { scores[mySeat] = Math.max(0, scores[mySeat] - 1); }
          else { scores[1 - mySeat] += 1; }
        });
        const remW = finalCoins.filter((c) => c.t === "w" && !c.pocketed).length;
        const remB = finalCoins.filter((c) => c.t === "b" && !c.pocketed).length;
        let winner = null;
        if (remW === 0 || remB === 0) winner = scores[0] >= scores[1] ? 0 : 1;
        const nextTurn = (scoredOwn && !pock.includes("striker") && winner === null) ? mySeat : (1 - mySeat);
        sendGameAction("state", { state: { ...st, coins: finalCoins, scores, turn: nextTurn, winner, lastShot: shotObj } });
      });
    }
    function onStart(e) {
      if (!myTurn || isAnimating || sendingMove) return;
      const p = ptFromEv(e);
      if (Math.hypot(p.x - strikerObj.x, p.y - strikerObj.y) < 38) {
        SFX.click();
        dragging = true; dragPt = p;
        activeCarromDrag = { move: onMove, end: onEnd };
      }
    }

    cv.addEventListener("mousedown", onStart);
    cv.addEventListener("touchstart", onStart, { passive: true });
    boardStage.appendChild(cv);

    const sw = document.createElement("div"); sw.className = "slider-wrap";
    sw.innerHTML = `<span style="font-size:12px;font-weight:800;">Striker Position</span><input type="range" min="100" max="380" value="${carromSliderX}" ${myTurn ? "" : "disabled"} /><span style="font-size:11.5px;color:var(--text-2);font-weight:700;">Pull striker back to shoot</span>`;
    sw.querySelector("input").addEventListener("input", (e) => {
      if (isAnimating) return;
      carromSliderX = Number(e.target.value); strikerObj.x = carromSliderX;
      drawCarromBoard(ctx, st.coins, myTurn ? strikerObj : null, null);
    });
    boardStage.appendChild(sw);
  }

