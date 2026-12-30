  // ==================== 2. CONNECT 4 ====================
  function renderC4(st) {
    boardStage.innerHTML = "";
    const anim = (st.anim && st.anim.id > lastAnimId) ? st.anim : null;
    if (anim) {
      lastAnimId = anim.id;
      const g = animGen;
      setTimeout(() => { if (g === animGen) SFX.drop(); }, 260);
    }

    const wrap = document.createElement("div"); wrap.className = "c4-wrap";
    const nums = document.createElement("div"); nums.className = "c4-nums";
    const b = st.board;

    function dropCol(c) {
      if (!canAct(st)) return;
      let dropR = -1;
      for (let rr = 5; rr >= 0; rr--) { if (b[rr][c] === null) { dropR = rr; break; } }
      if (dropR < 0) return;
      const nb = b.map((row) => [...row]); nb[dropR][c] = mySeat;
      let winner = null, winCells = [];
      for (const [dr, dc] of [[0,1],[1,0],[1,1],[1,-1]]) {
        const line = [[dropR, c]];
        for (const sgn of [1, -1]) {
          let rr = dropR + dr * sgn, cc = c + dc * sgn;
          while (rr >= 0 && rr < 6 && cc >= 0 && cc < 7 && nb[rr][cc] === mySeat) {
            line.push([rr, cc]); rr += dr * sgn; cc += dc * sgn;
          }
        }
        if (line.length >= 4) { winner = mySeat; winCells = line; break; }
      }
      if (winner === null && nb[0].every((x) => x !== null)) winner = -1;
      const scores = [...(st.scores || [0, 0])];
      if (winner === 0 || winner === 1) scores[winner] += 1;
      sendGameAction("state", {
        state: { ...st, board: nb, turn: 1 - mySeat, winner, winCells, scores, anim: { id: Date.now(), r: dropR, c, p: mySeat } }
      });
    }

    for (let c = 0; c < 7; c++) {
      const n = document.createElement("div"); n.className = "c4-num"; n.textContent = String(c + 1);
      n.onclick = () => dropCol(c);
      nums.appendChild(n);
    }
    const grid = document.createElement("div"); grid.className = "c4-board";
    const winSet = new Set((st.winCells || []).map((x) => `${x[0]},${x[1]}`));
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 7; c++) {
        const slot = document.createElement("div"); slot.className = "c4-slot";
        const v = b[r][c];
        if (v !== null) {
          const disc = document.createElement("div");
          const isDrop = anim && anim.r === r && anim.c === c;
          disc.className = "c4-disc " + (v === 0 ? "p0" : "p1") + (winSet.has(`${r},${c}`) ? " win" : "") + (isDrop ? " dropping" : "");
          if (isDrop) disc.style.setProperty("--drop-y", `-${(r + 1.4) * 116}%`);
          slot.appendChild(disc);
        }
        slot.onclick = () => dropCol(c);
        grid.appendChild(slot);
      }
    }
    wrap.append(nums, grid);
    boardStage.appendChild(wrap);
  }

