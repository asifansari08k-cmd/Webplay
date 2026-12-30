  // ==================== 3. SAANP SEEDHI ====================
  const LADDERS = { 4: 25, 13: 46, 33: 49, 42: 63, 50: 69, 62: 81, 74: 92 };
  const SNAKES = { 27: 5, 40: 3, 43: 18, 54: 31, 66: 45, 76: 58, 89: 53, 99: 41 };
  const SNAKE_LIST = Object.entries(SNAKES);

  function tileXY(num, S) {
    const idx = num - 1, rBot = Math.floor(idx / 10), colRaw = idx % 10;
    const col = (rBot % 2 === 0) ? colRaw : (9 - colRaw);
    const row = 9 - rBot, C = S / 10;
    return { x: col * C + C / 2, y: row * C + C / 2 };
  }

  function drawSnakesCanvas(ctx, positions, pCount, overrideTok = null, sparkles = []) {
    const S = 500, C = S / 10;
    for (let n = 1; n <= 100; n++) {
      const p = tileXY(n, S), x = p.x - C / 2, y = p.y - C / 2;
      ctx.fillStyle = ((Math.floor(y / C) + Math.floor(x / C)) % 2 === 0) ? "#FFF7F9" : "#FCE6EE";
      ctx.fillRect(x, y, C, C);
      ctx.strokeStyle = "#F0C8D6"; ctx.lineWidth = 1; ctx.strokeRect(x, y, C, C);
      ctx.fillStyle = "#8C6D77"; ctx.font = "700 11px Nunito, sans-serif"; ctx.textAlign = "left";
      ctx.fillText(String(n), x + 4, y + 14);
    }

    Object.entries(LADDERS).forEach(([a, b]) => {
      const p1 = tileXY(Number(a), S), p2 = tileXY(Number(b), S);
      const dx = p2.x - p1.x, dy = p2.y - p1.y, len = Math.hypot(dx, dy);
      const nx = (-dy / len) * 6, ny = (dx / len) * 6;
      ctx.strokeStyle = "#C68B66"; ctx.lineWidth = 3.5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(p1.x + nx, p1.y + ny); ctx.lineTo(p2.x + nx, p2.y + ny);
      ctx.moveTo(p1.x - nx, p1.y - ny); ctx.lineTo(p2.x - nx, p2.y - ny); ctx.stroke();
      const steps = Math.max(3, Math.floor(len / 18));
      for (let i = 1; i < steps; i++) {
        const t = i / steps, mx = p1.x + dx * t, my = p1.y + dy * t;
        ctx.beginPath(); ctx.moveTo(mx + nx, my + ny); ctx.lineTo(mx - nx, my - ny); ctx.stroke();
      }
    });

    SNAKE_LIST.forEach(([a, b], idx) => {
      const p1 = tileXY(Number(a), S), p2 = tileXY(Number(b), S);
      const mx = (p1.x + p2.x) / 2 + (idx % 2 === 0 ? 26 : -26), my = (p1.y + p2.y) / 2 - 12;
      const col = idx % 2 === 0 ? "#6EC5A0" : "#EC8AA9";
      ctx.strokeStyle = "#463138"; ctx.lineWidth = 8.5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.quadraticCurveTo(mx, my, p2.x, p2.y); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.quadraticCurveTo(mx, my, p2.x, p2.y); ctx.stroke();
      ctx.fillStyle = col; ctx.strokeStyle = "#463138"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(p1.x, p1.y, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#463138";
      ctx.beginPath(); ctx.arc(p1.x - 2.5, p1.y - 1.5, 1.5, 0, Math.PI * 2); ctx.arc(p1.x + 2.5, p1.y - 1.5, 1.5, 0, Math.PI * 2); ctx.fill();
    });

    for (let i = 0; i < Math.min(4, pCount); i++) {
      let cx, cy, r = 9.5;
      if (overrideTok && overrideTok.p === i) {
        cx = overrideTok.x; cy = overrideTok.y; r = overrideTok.r || 11;
      } else {
        const pt = tileXY(Math.max(1, positions[i] || 1), S), off = [[-9,-7],[9,-7],[-9,9],[9,9]][i];
        cx = pt.x + off[0]; cy = pt.y + off[1];
      }
      ctx.fillStyle = "rgba(70,49,56,0.18)";
      ctx.beginPath(); ctx.ellipse(cx, cy + 7, r * 0.85, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = PLAYER_COLORS[i]; ctx.strokeStyle = "#463138"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FFF"; ctx.font = "800 9.5px Nunito"; ctx.textAlign = "center";
      ctx.fillText(String(i + 1), cx, cy + 3.2);
    }

    sparkles.forEach((sp) => {
      ctx.fillStyle = sp.c; ctx.globalAlpha = sp.a;
      ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    });
  }

  function renderSnakes(st) {
    boardStage.innerHTML = "";
    const cv = document.createElement("canvas"); cv.className = "game-cv"; cv.width = 500; cv.height = 500;
    const ctx = cv.getContext("2d");
    const pos = st.positions || [1, 1, 1, 1];
    const pCount = activeSeatSlots();
    const myGen = animGen;
    boardStage.appendChild(cv);

    const strip = document.createElement("div"); strip.className = "action-strip";
    const dice = document.createElement("div"); dice.className = "dice-box";
    dice.textContent = st.dice ? DICE_FACES[st.dice] : "🎲";
    const rollBtn = document.createElement("button"); rollBtn.className = "primary"; rollBtn.textContent = "Roll Dice 🎲";
    rollBtn.disabled = !canAct(st);
    rollBtn.onclick = () => {
      if (!canAct(st)) return;
      rollBtn.disabled = true;
      const rollGen = animGen;
      const d = 1 + Math.floor(Math.random() * 6);
      const from = pos[mySeat] || 1;
      animateDiceEl(dice, d, rollGen, () => {
        const npos = [...pos];
        let mid = from + d, nextPos = mid, kind = null;
        let note = `${myName} rolled ${d}`;
        if (mid <= 100) {
          if (LADDERS[mid]) { note += ` • Ladder to ${LADDERS[mid]}! 🪜`; nextPos = LADDERS[mid]; kind = "ladder"; }
          else if (SNAKES[mid]) { note += ` • Snake to ${SNAKES[mid]}! 🐍`; nextPos = SNAKES[mid]; kind = "snake"; }
          npos[mySeat] = nextPos;
        } else {
          mid = from; nextPos = from; note += " (need exact 100!)";
        }
        const winner = npos[mySeat] === 100 ? mySeat : null;
        const nextTurn = (d === 6 && winner === null) ? mySeat : nextMultiSeat(mySeat);
        sendGameAction("state", {
          state: { ...st, positions: npos, dice: d, turn: nextTurn, winner, note, anim: { id: Date.now(), p: mySeat, from, mid, to: nextPos, kind, dice: d } }
        });
      });
    };
    const info = document.createElement("span"); info.style.cssText = "font-size:13px;font-weight:700;color:var(--text-2);";
    info.textContent = st.note || "Roll 6 for a bonus turn!";
    strip.append(dice, rollBtn, info);
    boardStage.appendChild(strip);

    const anim = (st.anim && st.anim.id > lastAnimId) ? st.anim : null;
    if (anim && anim.to !== anim.from) {
      lastAnimId = anim.id;
      isAnimating = true;
      rollBtn.disabled = true;
      const startPos = [...pos]; startPos[anim.p] = anim.from;
      const off = [[-9,-7],[9,-7],[-9,9],[9,9]][anim.p];

      function runHopSteps() {
        if (myGen !== animGen) return;
        const steps = [];
        for (let n = anim.from; n <= anim.mid; n++) {
          const pt = tileXY(n, 500);
          steps.push({ x: pt.x + off[0], y: pt.y + off[1] });
        }
        let seg = 0, segStart = performance.now();
        const segDur = 145;
        function frame(now) {
          if (myGen !== animGen) return;
          const u = Math.min(1, (now - segStart) / segDur);
          const a = steps[seg], b = steps[seg + 1] || a;
          const x = a.x + (b.x - a.x) * u;
          const y = a.y + (b.y - a.y) * u - Math.sin(u * Math.PI) * 18;
          drawSnakesCanvas(ctx, startPos, pCount, { p: anim.p, x, y, r: 11.5 });
          if (u < 1) { requestAnimationFrame(frame); return; }
          SFX.hop(seg);
          seg += 1;
          if (seg < steps.length - 1) { segStart = performance.now(); requestAnimationFrame(frame); return; }

          if (anim.kind === "ladder" || anim.kind === "snake") {
            setTimeout(() => {
              if (myGen !== animGen) return;
              const p1 = tileXY(anim.mid, 500), p2 = tileXY(anim.to, 500);
              const isLadder = anim.kind === "ladder";
              if (isLadder) SFX.ladder(); else SFX.snake();
              const sIdx = SNAKE_LIST.findIndex(([k]) => Number(k) === anim.mid);
              const mx = (p1.x + p2.x) / 2 + (sIdx % 2 === 0 ? 26 : -26), my = (p1.y + p2.y) / 2 - 12;
              const gStart = performance.now(), gDur = isLadder ? 560 : 660;
              function glide(tNow) {
                if (myGen !== animGen) return;
                const t = Math.min(1, (tNow - gStart) / gDur);
                const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
                let gx, gy;
                if (isLadder) {
                  gx = p1.x + (p2.x - p1.x) * ease; gy = p1.y + (p2.y - p1.y) * ease;
                } else {
                  const inv = 1 - ease;
                  gx = inv * inv * p1.x + 2 * inv * ease * mx + ease * ease * p2.x;
                  gy = inv * inv * p1.y + 2 * inv * ease * my + ease * ease * p2.y;
                }
                const sparks = Array.from({ length: 5 }, () => ({
                  x: gx + (Math.random() - 0.5) * 26, y: gy + (Math.random() - 0.5) * 26,
                  r: 2.5 + Math.random() * 2.5, c: isLadder ? "#FFD166" : "#F07CA5", a: 1 - t * 0.7
                }));
                drawSnakesCanvas(ctx, startPos, pCount, { p: anim.p, x: gx + off[0], y: gy + off[1], r: 12 }, sparks);
                if (t < 1) requestAnimationFrame(glide);
                else {
                  drawSnakesCanvas(ctx, pos, pCount);
                  flushPendingRender();
                  rollBtn.disabled = !canAct(st);
                }
              }
              requestAnimationFrame(glide);
            }, 140);
          } else {
            drawSnakesCanvas(ctx, pos, pCount);
            flushPendingRender();
            rollBtn.disabled = !canAct(st);
          }
        }
        requestAnimationFrame(frame);
      }

      if (anim.p !== mySeat) animateDiceEl(dice, anim.dice || st.dice, myGen, runHopSteps);
      else runHopSteps();
    } else {
      drawSnakesCanvas(ctx, pos, pCount);
    }
  }

