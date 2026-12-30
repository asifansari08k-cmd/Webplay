  // ==================== COZY WEB AUDIO SOUND ENGINE ====================
  const SFX = (() => {
    let ctx = null;
    let enabled = localStorage.getItem("zubi_sfx") !== "0";
    let lastHitAt = 0;

    function ensure() {
      if (!enabled) return null;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ctx) ctx = new AC();
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      return ctx;
    }

    function tone(freq, dur, type = "sine", vol = 0.14, endFreq = null, delay = 0) {
      const c = ensure(); if (!c) return;
      const t0 = c.currentTime + delay;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (endFreq !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain); gain.connect(c.destination);
      osc.start(t0); osc.stop(t0 + dur + 0.02);
    }

    function noiseBurst(dur, filterFreq, vol = 0.12, delay = 0) {
      const c = ensure(); if (!c) return;
      const t0 = c.currentTime + delay;
      const len = Math.max(1, Math.floor(c.sampleRate * dur));
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
      const src = c.createBufferSource(); src.buffer = buf;
      const flt = c.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.setValueAtTime(filterFreq, t0); flt.Q.value = 2.2;
      const g = c.createGain(); g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(flt); flt.connect(g); g.connect(c.destination);
      src.start(t0);
    }

    return {
      isOn: () => enabled,
      toggle: () => { enabled = !enabled; localStorage.setItem("zubi_sfx", enabled ? "1" : "0"); if (enabled) SFX.click(); return enabled; },
      unlock: () => { ensure(); },
      click: () => tone(520, 0.06, "triangle", 0.09, 680),
      place: () => { tone(360, 0.09, "sine", 0.16, 620); tone(740, 0.08, "triangle", 0.08, 880, 0.04); },
      hop: (step = 0) => tone(420 + (step % 6) * 45, 0.085, "triangle", 0.14, 290),
      dice: () => {
        for (let i = 0; i < 6; i++) {
          noiseBurst(0.045, 1200 + Math.random() * 900, 0.14, i * 0.065);
          tone(220 + Math.random() * 180, 0.04, "triangle", 0.08, 120, i * 0.065);
        }
      },
      capture: () => {
        tone(540, 0.14, "sawtooth", 0.12, 160);
        noiseBurst(0.11, 800, 0.16, 0.02);
        tone(220, 0.18, "triangle", 0.14, 110, 0.08);
      },
      ladder: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.15, "triangle", 0.14, f * 1.03, i * 0.085)); },
      snake: () => { tone(760, 0.48, "sine", 0.14, 190); tone(620, 0.42, "triangle", 0.08, 160, 0.06); },
      drop: () => {
        tone(260, 0.11, "sine", 0.18, 115);
        tone(340, 0.07, "sine", 0.11, 180, 0.11);
      },
      chessMove: () => { noiseBurst(0.045, 950, 0.15); tone(210, 0.075, "triangle", 0.15, 95); },
      check: () => { tone(660, 0.13, "triangle", 0.15); tone(880, 0.18, "triangle", 0.16, null, 0.11); },
      carromHit: (speed = 6) => {
        const now = performance.now();
        if (now - lastHitAt < 34) return;
        lastHitAt = now;
        const v = Math.min(0.24, Math.max(0.04, speed * 0.018));
        noiseBurst(0.032, 1900 + Math.random() * 600, v);
        tone(780 + Math.random() * 240, 0.038, "triangle", v * 0.6, 360);
      },
      carromPocket: (isQueen = false) => {
        tone(240, 0.14, "sine", 0.18, 95);
        noiseBurst(0.08, 600, 0.12, 0.02);
        if (isQueen) [587, 740, 880, 1175].forEach((f, i) => tone(f, 0.16, "triangle", 0.14, null, 0.05 + i * 0.07));
        else tone(523, 0.12, "triangle", 0.11, 659, 0.06);
      },
      sticker: () => { tone(580, 0.08, "sine", 0.1, 920); tone(880, 0.1, "sine", 0.08, 1240, 0.05); },
      chat: () => tone(640, 0.07, "sine", 0.07, 820),
      win: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.24, "triangle", 0.15, null, i * 0.1)); }
    };
  })();

