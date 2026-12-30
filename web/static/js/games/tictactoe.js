  // ==================== 1. TIC-TAC-TOE ====================
  function renderTTT(st) {
    boardStage.innerHTML = "";
    const anim = (st.anim && st.anim.id > lastAnimId) ? st.anim : null;
    if (anim) { lastAnimId = anim.id; SFX.place(); }

    const wrap = document.createElement("div"); wrap.className = "ttt-wrap";
    const grid = document.createElement("div"); grid.className = "ttt-grid";
    const winSet = new Set(st.winLine || []);
    (st.board || Array(9).fill(null)).forEach((val, idx) => {
      const cell = document.createElement("div");
      const isNew = anim && anim.idx === idx;
      cell.className = "ttt-cell" + (winSet.has(idx) ? " win" : "") + (isNew ? " pop-in" : "");
      cell.innerHTML = val === 0 ? TTT_BOW : (val === 1 ? TTT_HEART : "");
      cell.onclick = () => {
        if (!canAct(st) || val !== null) return;
        const nb = [...st.board]; nb[idx] = mySeat;
        const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
        let winner = null, winLine = [];
        for (const l of lines) {
          if (nb[l[0]] !== null && nb[l[0]] === nb[l[1]] && nb[l[1]] === nb[l[2]]) { winner = nb[l[0]]; winLine = l; break; }
        }
        if (winner === null && nb.every((x) => x !== null)) winner = -1;
        const scores = [...(st.scores || [0, 0])];
        if (winner === 0 || winner === 1) scores[winner] += 1;
        sendGameAction("state", {
          state: { ...st, board: nb, turn: 1 - mySeat, winner, winLine, scores, anim: { id: Date.now(), idx, p: mySeat } }
        });
      };
      grid.appendChild(cell);
    });
    wrap.appendChild(grid);
    boardStage.appendChild(wrap);
  }

