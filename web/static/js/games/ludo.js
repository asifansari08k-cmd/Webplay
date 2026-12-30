  // ==================== 4. LUDO ====================
  const LUDO_TRACK = [
    [6,1],[6,2],[6,3],[6,4],[6,5],[5,6],[4,6],[3,6],[2,6],[1,6],[0,6],[0,7],[0,8],
    [1,8],[2,8],[3,8],[4,8],[5,8],[6,9],[6,10],[6,11],[6,12],[6,13],[6,14],[7,14],[8,14],
    [8,13],[8,12],[8,11],[8,10],[8,9],[9,8],[10,8],[11,8],[12,8],[13,8],[14,8],[14,7],[14,6],
    [13,6],[12,6],[11,6],[10,6],[9,6],[8,5],[8,4],[8,3],[8,2],[8,1],[8,0],[7,0],[6,0]
  ];
  const LUDO_START = [0, 13, 26, 39];
  const LUDO_HOME_PATH = [
    [[7,1],[7,2],[7,3],[7,4],[7,5],[7,6]],
    [[1,7],[2,7],[3,7],[4,7],[5,7],[6,7]],
    [[7,13],[7,12],[7,11],[7,10],[7,9],[7,8]],
    [[13,7],[12,7],[11,7],[10,7],[9,7],[8,7]]
  ];
  const LUDO_BASES = [
    [[1.7,1.7],[1.7,4.1],[4.1,1.7],[4.1,4.1]],
    [[1.7,10.9],[1.7,13.3],[4.1,10.9],[4.1,13.3]],
    [[10.9,10.9],[10.9,13.3],[13.3,10.9],[13.3,13.3]],
    [[10.9,1.7],[10.9,4.1],[13.3,1.7],[13.3,4.1]]
  ];
  const LUDO_SAFE = new Set([0, 8, 13, 21, 26, 34, 39, 47]);
  const LUDO_YARD_BG = ["#FBCFE0", "#C5EBD7", "#C6E0FF", "#FDE7A2"];

  function ludoTokenXY(pIdx, tIdx, val) {
    const C = 480 / 15;
    let rc;
    if (val === -1) rc = LUDO_BASES[pIdx][tIdx];
    else if (val >= 0 && val <= 50) rc = LUDO_TRACK[(LUDO_START[pIdx] + val) % 52];
    else rc = LUDO_HOME_PATH[pIdx][Math.min(5, val - 51)];
    const [r, c] = rc;
    return {
      x: (val === -1 ? c * C : c * C + C / 2) + ((tIdx % 2) * 4 - 2),
      y: (val === -1 ? r * C : r * C + C / 2) + (Math.floor(tIdx / 2) * 4 - 2)
    };
  }

  function ludoMovable(tokens, pIdx, dice) {
    const res = [];
    (tokens[pIdx] || []).forEach((v, ti) => { if ((v === -1 && dice === 6) || (v >= 0 && v + dice <= 56)) res.push(ti); });
    return res;
  }

  function drawCutePawn(ctx, cx, cy, color, glowing, scale = 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.fillStyle = "rgba(70,49,56,0.16)";
    ctx.beginPath(); ctx.ellipse(0, 9.5, 8, 3.2, 0, 0, Math.PI * 2); ctx.fill();
    if (glowing) {
      ctx.strokeStyle = "#463138"; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(0, 0, 13.5, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = color; ctx.strokeStyle = "#463138"; ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.moveTo(-8, 9); ctx.quadraticCurveTo(0, -2, 8, 9); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -3.5, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.beginPath(); ctx.arc(-2, -5, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawLudoBoard(ctx, tokens, pTotal, movable, myP, overrides = {}, sparks = []) {
    const C = 480 / 15;
    ctx.fillStyle = "#FFFDF9"; ctx.fillRect(0, 0, 480, 480);

    [[0,0,0],[0,9,1],[9,9,2],[9,0,3]].forEach(([r, c, pi]) => {
      ctx.fillStyle = LUDO_YARD_BG[pi]; ctx.fillRect(c * C, r * C, 6 * C, 6 * C);
      ctx.strokeStyle = "#A68590"; ctx.lineWidth = 1.4; ctx.strokeRect(c * C, r * C, 6 * C, 6 * C);
      ctx.fillStyle = "#FFFDF9"; ctx.fillRect((c + 0.7) * C, (r + 0.7) * C, 4.6 * C, 4.6 * C);
      ctx.strokeRect((c + 0.7) * C, (r + 0.7) * C, 4.6 * C, 4.6 * C);
      LUDO_BASES[pi].forEach(([br, bc]) => {
        ctx.fillStyle = LUDO_YARD_BG[pi]; ctx.beginPath(); ctx.arc(bc * C, br * C, 12, 0, Math.PI * 2); ctx.fill();
      });
    });

    LUDO_TRACK.forEach(([r, c], idx) => {
      const sIdx = LUDO_START.indexOf(idx);
      ctx.fillStyle = sIdx >= 0 ? LUDO_YARD_BG[sIdx] : (LUDO_SAFE.has(idx) ? "#FFF0F5" : "#FFFFFF");
      ctx.fillRect(c * C, r * C, C, C);
      ctx.strokeStyle = "#E5C6D2"; ctx.lineWidth = 1; ctx.strokeRect(c * C, r * C, C, C);
      if (LUDO_SAFE.has(idx)) {
        ctx.fillStyle = sIdx >= 0 ? "#463138" : "#F07CA5"; ctx.font = "14px sans-serif"; ctx.textAlign = "center";
        ctx.fillText("★", c * C + C / 2, r * C + C / 2 + 5);
      }
    });

    LUDO_HOME_PATH.forEach((path, pi) => {
      path.forEach(([r, c], i) => {
        if (i < 5) {
          ctx.fillStyle = LUDO_YARD_BG[pi]; ctx.fillRect(c * C, r * C, C, C);
          ctx.strokeStyle = "#FFF"; ctx.strokeRect(c * C, r * C, C, C);
        }
      });
    });

    const cx = 7.5 * C, cy = 7.5 * C;
    [[[6*C,6*C],[6*C,9*C],LUDO_YARD_BG[0]],[[6*C,6*C],[9*C,6*C],LUDO_YARD_BG[1]],[[9*C,6*C],[9*C,9*C],LUDO_YARD_BG[2]],[[6*C,9*C],[9*C,9*C],LUDO_YARD_BG[3]]].forEach(([a, b, col]) => {
      ctx.fillStyle = col; ctx.strokeStyle = "#A68590"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.closePath(); ctx.fill(); ctx.stroke();
    });

    const hitSpots = [];
    const delayed = [];
    for (let p = 0; p < pTotal; p++) {
      tokens[p].forEach((val, ti) => {
        const key = `${p},${ti}`;
        if (overrides[key]) { delayed.push({ p, ...overrides[key] }); return; }
        const pt = ludoTokenXY(p, ti, val);
        const isMov = (p === myP && movable.includes(ti));
        drawCutePawn(ctx, pt.x, pt.y, PLAYER_COLORS[p], isMov);
        if (isMov) hitSpots.push({ ti, cx: pt.x, cy: pt.y });
      });
    }
    delayed.forEach((d) => drawCutePawn(ctx, d.x, d.y, PLAYER_COLORS[d.p], false, d.scale || 1.15));

    sparks.forEach((sp) => {
      ctx.fillStyle = sp.c; ctx.globalAlpha = sp.a;
      ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    });
    return hitSpots;
  }

  function renderLudo(st) {
    boardStage.innerHTML = "";
    const cv = document.createElement("canvas"); cv.className = "game-cv"; cv.width = 480; cv.height = 480;
    const ctx = cv.getContext("2d");
    const pTotal = activeSeatSlots();
    const movable = (canAct(st) && st.phase === "move") ? ludoMovable(st.tokens, mySeat, st.dice) : [];
    const myGen = animGen;
    let hitSpots = [];
    boardStage.appendChild(cv);

    const strip = document.createElement("div"); strip.className = "action-strip";
    const dice = document.createElement("div"); dice.className = "dice-box";
    dice.textContent = st.dice ? DICE_FACES[st.dice] : "🎲";
    const rollBtn = document.createElement("button"); rollBtn.className = "primary";
    rollBtn.textContent = (st.phase === "move" && canAct(st)) ? "Tap a Highlighted Pawn" : "Roll Dice 🎲";
    rollBtn.disabled = !canAct(st) || st.phase !== "roll";
    const info = document.createElement("span"); info.style.cssText = "font-size:13px;font-weight:700;color:var(--text-2);";
    info.textContent = st.note || "Roll 6 to bring a pawn out!";
    strip.append(dice, rollBtn, info);
    boardStage.appendChild(strip);

    function executeLudoMove(ti, diceVal) {
      const ntok = st.tokens.map((arr) => [...arr]);
      const fromV = ntok[mySeat][ti];
      const nextV = (fromV === -1) ? 0 : (fromV + diceVal);
      ntok[mySeat][ti] = nextV;
      const capturedList = [];
      if (nextV >= 0 && nextV <= 50) {
        const gCell = (LUDO_START[mySeat] + nextV) % 52;
        if (!LUDO_SAFE.has(gCell)) {
          for (let op = 0; op < pTotal; op++) {
            if (op === mySeat) continue;
            ntok[op].forEach((ov, oti) => {
              if (ov >= 0 && ov <= 50 && ((LUDO_START[op] + ov) % 52) === gCell) {
                capturedList.push({ p: op, ti: oti, from: ov });
                ntok[op][oti] = -1;
              }
            });
          }
        }
      }
      const winner = ntok[mySeat].every((x) => x === 56) ? mySeat : null;
      const bonus = (diceVal === 6 || capturedList.length > 0 || nextV === 56) && winner === null;
      const nextTurn = bonus ? mySeat : nextMultiSeat(mySeat);
      const note = capturedList.length ? `${myName} captured a pawn! 💥 Bonus roll!` : (bonus ? `${myName} gets a bonus roll! ✨` : `${myName} moved`);
      sendGameAction("state", {
        state: {
          ...st, dice: diceVal, tokens: ntok, phase: "roll", turn: nextTurn, winner, note,
          anim: { id: Date.now(), p: mySeat, ti, from: fromV, to: nextV, captured: capturedList, dice: diceVal }
        }
      });
    }

    rollBtn.onclick = () => {
      if (!canAct(st) || st.phase !== "roll") return;
      rollBtn.disabled = true;
      const rollGen = animGen;
      const d = 1 + Math.floor(Math.random() * 6);
      animateDiceEl(dice, d, rollGen, () => {
        const mov = ludoMovable(st.tokens, mySeat, d);
        if (mov.length === 0) {
          sendGameAction("state", {
            state: { ...st, dice: d, phase: "roll", turn: nextMultiSeat(mySeat), note: `${myName} rolled ${d} (no move)`, anim: { id: Date.now(), p: mySeat, ti: -1, dice: d } }
          });
        } else if (mov.length === 1) {
          executeLudoMove(mov[0], d);
        } else {
          sendGameAction("state", {
            state: { ...st, dice: d, phase: "move", note: `${myName} rolled ${d} — pick a pawn!`, anim: { id: Date.now(), p: mySeat, ti: -1, dice: d } }
          });
        }
      });
    };

    cv.onclick = (e) => {
      if (!hitSpots.length || isAnimating || sendingMove) return;
      const rect = cv.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (480 / rect.width), y = (e.clientY - rect.top) * (480 / rect.height);
      let best = null, bestD = 34;
      hitSpots.forEach((h) => { const d = Math.hypot(h.cx - x, h.cy - y); if (d < bestD) { bestD = d; best = h.ti; } });
      if (best !== null) executeLudoMove(best, st.dice);
    };

    const anim = (st.anim && st.anim.id > lastAnimId) ? st.anim : null;
    if (anim) {
      lastAnimId = anim.id;
      if (anim.ti === -1) {
        hitSpots = drawLudoBoard(ctx, st.tokens, pTotal, movable, mySeat);
        if (anim.p !== mySeat) animateDiceEl(dice, anim.dice || st.dice, myGen);
        return;
      }

      isAnimating = true;
      rollBtn.disabled = true;
      const baseTokens = st.tokens.map((arr) => [...arr]);
      baseTokens[anim.p][anim.ti] = anim.from;
      (anim.captured || []).forEach((cap) => { baseTokens[cap.p][cap.ti] = cap.from; });

      const waypoints = [];
      if (anim.from === -1) {
        waypoints.push(ludoTokenXY(anim.p, anim.ti, -1), ludoTokenXY(anim.p, anim.ti, 0));
      } else {
        for (let v = anim.from; v <= anim.to; v++) waypoints.push(ludoTokenXY(anim.p, anim.ti, v));
      }

      function startHop() {
        if (myGen !== animGen) return;
        let seg = 0, segStart = performance.now();
        const segDur = anim.from === -1 ? 260 : 140;
        function frame(now) {
          if (myGen !== animGen) return;
          const u = Math.min(1, (now - segStart) / segDur);
          const a = waypoints[seg], b = waypoints[seg + 1] || a;
          const x = a.x + (b.x - a.x) * u;
          const y = a.y + (b.y - a.y) * u - Math.sin(u * Math.PI) * 16;
          drawLudoBoard(ctx, baseTokens, pTotal, [], mySeat, { [`${anim.p},${anim.ti}`]: { x, y, scale: 1.18 } });
          if (u < 1) { requestAnimationFrame(frame); return; }
          SFX.hop(seg);
          seg += 1;
          if (seg < waypoints.length - 1) { segStart = performance.now(); requestAnimationFrame(frame); return; }

          if (anim.captured && anim.captured.length) {
            SFX.capture();
            const cap = anim.captured[0];
            const cFrom = ludoTokenXY(cap.p, cap.ti, cap.from);
            const cTo = ludoTokenXY(cap.p, cap.ti, -1);
            baseTokens[anim.p][anim.ti] = anim.to;
            const fStart = performance.now(), fDur = 460;
            function flyBack(tNow) {
              if (myGen !== animGen) return;
              const t = Math.min(1, (tNow - fStart) / fDur);
              const x2 = cFrom.x + (cTo.x - cFrom.x) * t;
              const y2 = cFrom.y + (cTo.y - cFrom.y) * t - Math.sin(t * Math.PI) * 42;
              const sparks = Array.from({ length: 8 }, (_, k) => {
                const ang = (k / 8) * Math.PI * 2;
                return { x: cFrom.x + Math.cos(ang) * t * 34, y: cFrom.y + Math.sin(ang) * t * 34, r: 3.5 * (1 - t), c: "#F07CA5", a: 1 - t };
              });
              drawLudoBoard(ctx, baseTokens, pTotal, [], mySeat, { [`${cap.p},${cap.ti}`]: { x: x2, y: y2, scale: 1.1 } }, sparks);
              if (t < 1) requestAnimationFrame(flyBack);
              else {
                hitSpots = drawLudoBoard(ctx, st.tokens, pTotal, movable, mySeat);
                flushPendingRender();
                rollBtn.disabled = !canAct(st) || st.phase !== "roll";
              }
            }
            requestAnimationFrame(flyBack);
          } else {
            hitSpots = drawLudoBoard(ctx, st.tokens, pTotal, movable, mySeat);
            flushPendingRender();
            rollBtn.disabled = !canAct(st) || st.phase !== "roll";
          }
        }
        requestAnimationFrame(frame);
      }

      if (anim.p !== mySeat) animateDiceEl(dice, anim.dice || st.dice, myGen, startHop);
      else startHop();
    } else {
      hitSpots = drawLudoBoard(ctx, st.tokens, pTotal, movable, mySeat);
    }
  }

