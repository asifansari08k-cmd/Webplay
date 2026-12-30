  // ==================== 5. CHESS ====================
  const CHESS_GLYPH = { K:"♔", Q:"♕", R:"♖", B:"♗", N:"♘", P:"♙", k:"♚", q:"♛", r:"♜", b:"♝", n:"♞", p:"♟" };
  let chessSel = null;
  function isWhiteP(ch) { return ch && ch === ch.toUpperCase(); }

  function chessRawMoves(b, r, c) {
    const p = b[r][c]; if (!p) return [];
    const w = isWhiteP(p), low = p.toLowerCase(), res = [];
    const inB = (rr, cc) => rr >= 0 && rr < 8 && cc >= 0 && cc < 8;
    const isEnemy = (rr, cc) => b[rr][cc] && isWhiteP(b[rr][cc]) !== w;
    if (low === "p") {
      const dir = w ? -1 : 1;
      if (inB(r + dir, c) && !b[r + dir][c]) {
        res.push([r + dir, c]);
        if (((w && r === 6) || (!w && r === 1)) && !b[r + dir * 2][c]) res.push([r + dir * 2, c]);
      }
      for (const dc of [-1, 1]) if (inB(r + dir, c + dc) && isEnemy(r + dir, c + dc)) res.push([r + dir, c + dc]);
    } else if (low === "n") {
      for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
        const rr = r + dr, cc = c + dc; if (inB(rr, cc) && (!b[rr][cc] || isEnemy(rr, cc))) res.push([rr, cc]);
      }
    } else if (low === "k") {
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const rr = r + dr, cc = c + dc; if (inB(rr, cc) && (!b[rr][cc] || isEnemy(rr, cc))) res.push([rr, cc]);
      }
    } else {
      const dirs = [];
      if (low === "r" || low === "q") dirs.push([1,0],[-1,0],[0,1],[0,-1]);
      if (low === "b" || low === "q") dirs.push([1,1],[1,-1],[-1,1],[-1,-1]);
      for (const [dr, dc] of dirs) {
        let rr = r + dr, cc = c + dc;
        while (inB(rr, cc)) {
          if (!b[rr][cc]) res.push([rr, cc]);
          else { if (isEnemy(rr, cc)) res.push([rr, cc]); break; }
          rr += dr; cc += dc;
        }
      }
    }
    return res;
  }

  function isKingInCheck(b, whiteKing) {
    let kr = -1, kc = -1, target = whiteKing ? "K" : "k";
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (b[r][c] === target) { kr = r; kc = c; }
    if (kr < 0) return true;
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      if (b[r][c] && isWhiteP(b[r][c]) !== whiteKing && chessRawMoves(b, r, c).some(([mr, mc]) => mr === kr && mc === kc)) return true;
    }
    return false;
  }

  function chessLegalMoves(b, r, c) {
    const p = b[r][c]; if (!p) return [];
    const w = isWhiteP(p);
    return chessRawMoves(b, r, c).filter(([tr, tc]) => {
      const nb = b.map((row) => [...row]); nb[tr][tc] = nb[r][c]; nb[r][c] = "";
      return !isKingInCheck(nb, w);
    });
  }

  function renderChess(st) {
    boardStage.innerHTML = "";
    const anim = (st.anim && st.anim.id > lastAnimId) ? st.anim : null;
    if (anim) lastAnimId = anim.id;
    const myGen = animGen;

    const outer = document.createElement("div"); outer.className = "chess-outer";
    const mid = document.createElement("div"); mid.className = "chess-mid";
    const flip = (mySeat === 1);

    const ranks = document.createElement("div"); ranks.className = "ch-ranks";
    for (let i = 0; i < 8; i++) {
      const d = document.createElement("div"); d.textContent = String(flip ? i + 1 : 8 - i);
      ranks.appendChild(d);
    }

    const grid = document.createElement("div"); grid.className = "chess-grid";
    const b = st.board;
    const legal = chessSel ? chessLegalMoves(b, chessSel[0], chessSel[1]) : [];
    const legalMap = new Set(legal.map(([r, c]) => `${r},${c}`));
    const lm = st.lastMove;
    let fromSqEl = null, toSqEl = null, toPieceEl = null;

    for (let vi = 0; vi < 8; vi++) {
      for (let vj = 0; vj < 8; vj++) {
        const r = flip ? 7 - vi : vi, c = flip ? 7 - vj : vj;
        const sq = document.createElement("div"), p = b[r][c];
        const isSel = chessSel && chessSel[0] === r && chessSel[1] === c;
        const isLeg = legalMap.has(`${r},${c}`);
        const isLM = lm && ((lm.fr === r && lm.fc === c) || (lm.tr === r && lm.tc === c));
        sq.className = "ch-sq " + ((r + c) % 2 === 0 ? "light" : "dark")
          + (isLM ? " last-mv" : "") + (isSel ? " sel" : "") + (isLeg ? (p ? " cap" : " hint") : "");

        if (p) {
          const sp = document.createElement("span");
          sp.className = isWhiteP(p) ? "pc-w" : "pc-b";
          sp.textContent = CHESS_GLYPH[p];
          if (anim && anim.tr === r && anim.tc === c) {
            sp.style.visibility = "hidden";
            toPieceEl = sp;
          }
          sq.appendChild(sp);
        }
        if (anim && anim.fr === r && anim.fc === c) fromSqEl = sq;
        if (anim && anim.tr === r && anim.tc === c) toSqEl = sq;

        sq.onclick = () => {
          if (!canAct(st)) return;
          const myWhite = (mySeat === 0);
          if (chessSel && legalMap.has(`${r},${c}`)) {
            const nb = b.map((row) => [...row]);
            const captured = !!nb[r][c];
            let movedP = nb[chessSel[0]][chessSel[1]];
            if (movedP === "P" && r === 0) movedP = "Q";
            if (movedP === "p" && r === 7) movedP = "q";
            nb[r][c] = movedP; nb[chessSel[0]][chessSel[1]] = "";
            const fr = chessSel[0], fc = chessSel[1];
            chessSel = null;
            const oppWhite = !myWhite;
            let oppHas = false;
            for (let rr = 0; rr < 8; rr++) for (let cc = 0; cc < 8; cc++) {
              if (nb[rr][cc] && isWhiteP(nb[rr][cc]) === oppWhite && chessLegalMoves(nb, rr, cc).length) oppHas = true;
            }
            const inChk = isKingInCheck(nb, oppWhite);
            let winner = null, note = inChk ? "Check! 👑" : "";
            if (!oppHas) { winner = inChk ? mySeat : -1; note = inChk ? "Checkmate! 🏆" : "Stalemate!"; }
            sendGameAction("state", {
              state: {
                ...st, board: nb, turn: 1 - mySeat, winner, note,
                lastMove: { fr, fc, tr: r, tc: c },
                anim: { id: Date.now(), fr, fc, tr: r, tc: c, piece: movedP, captured, check: inChk }
              }
            });
          } else if (p && isWhiteP(p) === myWhite) {
            SFX.click(); chessSel = [r, c]; renderChess(st);
          } else {
            chessSel = null; renderChess(st);
          }
        };
        grid.appendChild(sq);
      }
    }

    const files = document.createElement("div"); files.className = "ch-files";
    const fChars = flip ? ["H","G","F","E","D","C","B","A"] : ["A","B","C","D","E","F","G","H"];
    fChars.forEach((ch) => { const d = document.createElement("div"); d.textContent = ch; files.appendChild(d); });

    mid.append(ranks, grid);
    outer.append(mid, files);
    boardStage.appendChild(outer);

    if (st.note) {
      const n = document.createElement("div");
      n.style.cssText = "font-size:13px;font-weight:800;color:var(--accent);";
      n.textContent = st.note;
      boardStage.appendChild(n);
    }

    if (anim && fromSqEl && toSqEl && toPieceEl) {
      isAnimating = true;
      const gRect = grid.getBoundingClientRect();
      const fRect = fromSqEl.getBoundingClientRect();
      const tRect = toSqEl.getBoundingClientRect();
      const fly = document.createElement("div");
      fly.className = "chess-fly " + (isWhiteP(anim.piece) ? "pc-w" : "pc-b");
      fly.textContent = CHESS_GLYPH[anim.piece];
      fly.style.width = fRect.width + "px";
      fly.style.height = fRect.height + "px";
      fly.style.left = (fRect.left - gRect.left) + "px";
      fly.style.top = (fRect.top - gRect.top) + "px";
      grid.appendChild(fly);

      const dx = tRect.left - fRect.left, dy = tRect.top - fRect.top;
      requestAnimationFrame(() => {
        if (myGen !== animGen) return;
        fly.style.transform = `translate(${dx}px, ${dy}px) scale(1.12)`;
      });
      setTimeout(() => {
        if (myGen !== animGen) return;
        if (anim.captured) SFX.capture(); else SFX.chessMove();
        if (anim.check) setTimeout(() => { if (myGen === animGen) SFX.check(); }, 110);
        fly.remove();
        toPieceEl.style.visibility = "visible";
        flushPendingRender();
      }, 290);
    }
  }

