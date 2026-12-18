/* confetti.js: "AD CLOSED" celebration (dim + 4-side confetti + praise + chime) */
(function () {
  'use strict';

  /*
  Did not use the buzz, or vibration as it feels cheap on low end android devices,
  When leaving the site, add a fixed downward going chime so users in long term associate that with ad opening.
  Do not add the ad counter, as that might look like incentivizing or encouraging users to increase that number more.
  Remoced tier system as not needed and only one is better
  CPU, GPU aware optimization for low end devices 
  Plus UX wise, its not a score to celebrate, its the permanent memory of how much time they were interrupted so dont keep the numbers.
  */

  const Z = 99999, COLORS = ['#FFD700', '#d900ff', '#ff0033', '#00e5ff', '#ffffff'];
  const MAX_PARTS = 520, SHOW_MS = 2400, COUNT = 260, COUNT2 = 200;  // first wave, second wave
  const BASE = 230, VW = 0.26;                                        // word size (px cap, share of screen width)
  const FONT = "'Fredoka',system-ui,Roboto,'Segoe UI',Arial,sans-serif";
  const THEMES = [
    ['#fff6a8', '#ffd21f', '#ff9d00', '#7a2d00'],
    ['#ffd1ec', '#ff5db1', '#d1117a', '#5a0a3d'],
    ['#d6f7ff', '#3fd0ff', '#1676e8', '#0a2c6b'],
    ['#e4ffc7', '#7be83a', '#1fa84a', '#0b4a1f'],
    ['#f1deff', '#b565ff', '#6b21d9', '#2c0b66']
  ];
  const WORDS = [
    'Nice!', 'Good!', 'Sweet!', 'Cool!', 'Yay!',
    'Great!', 'Awesome!', 'Super!', 'Wow!',
    'Amazing!', 'Legend!', 'Epic!', 'Superb!'
  ];
  const rnd = Math.random;
  const REDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const mk = (t, c) => { const e = document.createElement(t); if (c) e.className = c; return e; };

  function css() {
    if (document.getElementById('gfx-css')) return;
    const s = mk('style'); s.id = 'gfx-css';
    s.textContent = `
.gfx-dim,.gfx-canvas,.gfx-layer{position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none}
.gfx-dim{z-index:${Z - 2};opacity:0;background:radial-gradient(ellipse at center,rgba(12,6,32,.62),rgba(5,2,16,.86));animation:gfx-dim ${SHOW_MS}ms ease-out both}
@keyframes gfx-dim{0%{opacity:0}10%,78%{opacity:1}100%{opacity:0}}
.gfx-canvas{z-index:${Z - 1};display:none}
.gfx-layer{z-index:${Z};overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center}
.gfx-rays{position:absolute;left:50%;top:50%;width:130vmin;height:130vmin;margin:-65vmin 0 0 -65vmin;opacity:0;
  background:repeating-conic-gradient(rgba(255,220,120,.22) 0 10deg,transparent 10deg 20deg);
  -webkit-mask-image:radial-gradient(circle closest-side,#000 15%,transparent);mask-image:radial-gradient(circle closest-side,#000 15%,transparent);
  animation:gfx-rays ${SHOW_MS}ms ease-out both}
@keyframes gfx-rays{0%{opacity:0;transform:scale(.55)}18%,70%{opacity:1}100%{opacity:0;transform:rotate(60deg) scale(1.2)}}
.gfx-badge{position:relative;display:flex;align-items:center;gap:.4em;margin-bottom:.6em;padding:.35em .9em .35em .4em;
  border-radius:99px;background:#fff;color:#0b5d2a;font:700 clamp(22px,6.5vw,38px)/1 ${FONT};white-space:nowrap;
  box-shadow:0 .18em 0 #16a34a;animation:gfx-badge ${SHOW_MS}ms ease-out both}
.gfx-tick{display:flex;align-items:center;justify-content:center;width:1.3em;height:1.3em;border-radius:50%;background:#16a34a;color:#fff}
@keyframes gfx-badge{0%{opacity:0;transform:translateY(-30px) scale(.6)}12%{opacity:1;transform:scale(1.1)}18%,80%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-20px)}}
.gfx-word{position:relative;display:flex;gap:.03em;white-space:nowrap;line-height:1.1;padding:.12em .2em;
  font-family:${FONT};font-weight:700;animation:gfx-leave ${SHOW_MS}ms linear both}
@keyframes gfx-leave{0%,80%{opacity:1;transform:rotate(var(--rot))}100%{opacity:0;transform:rotate(var(--rot)) scale(1.4) translateY(-30px)}}
.gfx-lw{display:block;isolation:isolate;transform-origin:50% 70%;animation:gfx-jelly .75s cubic-bezier(.2,1.6,.4,1) both;animation-delay:calc(.12s + var(--i) * .05s)}
@keyframes gfx-jelly{0%{opacity:0;transform:scale(0) rotate(-25deg) translateY(60px)}25%{opacity:1}55%{transform:scale(1.35,.8) rotate(6deg)}75%{transform:scale(.9,1.15) rotate(-3deg)}100%{opacity:1;transform:none}}
.gfx-fill{display:block;position:relative;color:transparent;-webkit-text-fill-color:transparent;
  background-image:linear-gradient(180deg,var(--c1) 18%,var(--c2) 55%,var(--c3) 92%);-webkit-background-clip:text;background-clip:text}
.gfx-fill::before{content:attr(data-t);position:absolute;left:0;top:0;z-index:-1;color:var(--o);-webkit-text-fill-color:var(--o);
  -webkit-text-stroke:.16em var(--o);stroke-linejoin:round;text-shadow:0 .07em 0 var(--o)}
.gfx-spark{position:absolute;left:50%;top:50%;line-height:1;opacity:0;animation:gfx-spark 1.2s ease-out both}
@keyframes gfx-spark{0%{opacity:0;transform:translate(-50%,-50%) scale(.3)}12%,65%{opacity:1}
  100%{opacity:0;transform:translate(-50%,-50%) translate(var(--dx),var(--dy)) rotate(var(--sr)) scale(1.15)}}
@media (prefers-reduced-motion:reduce){.gfx-rays,.gfx-spark,.gfx-canvas{display:none!important}.gfx-lw{animation:none}}`;
    document.head.appendChild(s);
  }

  /* ---------- Confetti ---------- */
  let cv, cx, W = 0, H = 0, running = false, prev = 0, ci = 0;
  let q = 1, slow = 0;                       // [opt 1] quality factor + slow-frame counter
  const parts = [], pool = [];

  function resize() {
    // [extra] ignore mobile address-bar show/hide (small height-only changes): avoids reallocating the canvas
    if (cv.width && innerWidth === W && Math.abs(innerHeight - H) < 150) return;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    cv.width = Math.floor(W * dpr); cv.height = Math.floor(H * dpr);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function canvas() {
    if (cv) return;
    css();
    cv = mk('canvas', 'gfx-canvas');
    document.documentElement.appendChild(cv);
    cx = cv.getContext('2d');
    resize(); addEventListener('resize', resize);
  }
  // [opt 1] low FPS detected: drop every 2nd particle
  function thin() {
    let k = 0;
    for (let i = 0; i < parts.length; i++) { if (i & 1) pool.push(parts[i]); else parts[k++] = parts[i]; }
    parts.length = k;
  }
  function tick(now) {
    const ms = now - prev; prev = now;
    const dt = Math.max(0, Math.min(ms / 16.667, 3));
    const drag = Math.pow(0.97, dt);
    // [opt 1] if frames stay slow for ~8 frames, halve particles now and for all future bursts
    if (ms > 34 && ms < 250) { if (++slow > 8 && q > 0.5) { q = 0.5; thin(); } } else if (slow > 0) slow--;

    let n = 0;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      p.vx *= drag; p.vy = p.vy * drag + 0.26 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      // [opt 3] also recycle particles that left the screen sideways
      if (p.life <= 0 || (p.y > H + 30 && p.vy > 0) || p.x < -150 || p.x > W + 150) { pool.push(p); continue; }
      parts[n++] = p;
    }
    parts.length = n;

    cx.clearRect(0, 0, W, H);
    // [opt 2] draw one colour at a time: 5 style changes per frame instead of one per particle
    for (let c = 0; c < COLORS.length; c++) {
      cx.fillStyle = COLORS[c]; let la = -1;
      for (let i = 0; i < n; i++) {
        const p = parts[i]; if (p.c !== c) continue;
        const a = p.life < 30 ? p.life / 30 : 1;
        if (a !== la) { cx.globalAlpha = a; la = a; }
        cx.fillRect(p.x, p.y, p.r, p.r * (0.25 + 0.55 * Math.abs(Math.sin(p.life * 0.18))));
      }
    }
    cx.globalAlpha = 1;
    if (n) requestAnimationFrame(tick);
    else { running = false; cx.clearRect(0, 0, W, H); cv.style.display = 'none'; } // [extra] hide idle canvas
  }
  function add(x, y, vx, vy) {
    if (parts.length >= MAX_PARTS) return;
    const p = pool.pop() || {};
    p.x = x; p.y = y; p.vx = vx; p.vy = vy;
    p.r = rnd() * 7 + 6; p.life = 110 + rnd() * 70; p.c = ci++ % COLORS.length;
    parts.push(p);
  }
  // With x,y: a burst from that point. Without: confetti from all four sides.
  function fireConfetti(count, x, y) {
    if (REDUCED) return;                     // reduced-motion users: no confetti at all
    canvas();
    count = (count == null || isNaN(count)) ? 200 : Math.max(0, Math.floor(count));
    count = Math.round(count * q);           // [opt 1] respect adaptive quality
    const burst = x != null && y != null && !isNaN(x) && !isNaN(y);
    for (let i = 0; i < count; i++) {
      const side = i % 4;
      if (burst) add(+x, +y, (rnd() - 0.5) * 16, -rnd() * 14 - 3);
      else if (side === 0) add(rnd() * W, -10 - rnd() * H * 0.15, (rnd() - 0.5) * 4, rnd() * 7 + 2); // top
      else if (side === 1) add(rnd() * W, H + 10, (rnd() - 0.5) * 6, -(H * (0.35 + rnd() * 0.5) * 0.045 + 5)); // bottom
      else { // left and right
        const dir = side === 2 ? 1 : -1;
        add(dir === 1 ? -10 : W + 10, rnd() * H * 0.8, dir * W * (0.008 + rnd() * 0.014), -rnd() * 8);
      }
    }
    if (!running && parts.length) { running = true; prev = performance.now(); cv.style.display = 'block'; requestAnimationFrame(tick); }
  }

  /* ---------- Praise ---------- */
  let layer, dim, lastWord = '', rm = 0;
  function pick() {
    let w;
    do { w = WORDS[(rnd() * WORDS.length) | 0]; } while (w === lastWord);
    return (lastWord = w);
  }
  const SPARKS = ['⭐', '✨', '💫'];
  function sparkles() {
    const reach = Math.min(innerWidth, innerHeight);
    for (let i = 0; i < 12; i++) {
      const sp = mk('span', 'gfx-spark'), a = rnd() * Math.PI * 2, d = reach * (0.28 + rnd() * 0.34) + 60;
      sp.textContent = SPARKS[(rnd() * 3) | 0];
      sp.style.setProperty('--dx', Math.cos(a) * d + 'px');
      sp.style.setProperty('--dy', Math.sin(a) * d + 'px');
      sp.style.setProperty('--sr', ((rnd() - 0.5) * 720).toFixed(0) + 'deg');
      sp.style.fontSize = (20 + rnd() * 26).toFixed(0) + 'px';
      layer.appendChild(sp);
    }
  }
  function showWord() {
    css();
    if (!layer) { layer = mk('div', 'gfx-layer'); document.documentElement.appendChild(layer); }
    layer.textContent = '';
    if (dim) dim.remove();
    dim = mk('div', 'gfx-dim');
    document.documentElement.appendChild(dim);
    layer.appendChild(mk('div', 'gfx-rays'));
    sparkles();

    const badge = mk('div', 'gfx-badge'), check = mk('span', 'gfx-tick');
    check.textContent = '✓';
    badge.append(check, 'AD CLOSED');
    layer.appendChild(badge);

    const text = pick().toUpperCase(), th = THEMES[(rnd() * THEMES.length) | 0];
    const w = mk('div', 'gfx-word');
    for (let i = 0; i < text.length; i++) {
      const lw = mk('span', 'gfx-lw'); lw.style.setProperty('--i', i);
      const f = mk('span', 'gfx-fill'); f.textContent = text[i]; f.setAttribute('data-t', text[i]);
      lw.appendChild(f); w.appendChild(lw);
    }
    w.style.setProperty('--rot', (rnd() * 8 - 4).toFixed(2) + 'deg');
    w.style.setProperty('--c1', th[0]); w.style.setProperty('--c2', th[1]);
    w.style.setProperty('--c3', th[2]); w.style.setProperty('--o', th[3]);
    const fs = Math.min(BASE, innerWidth * VW);
    w.style.fontSize = fs + 'px';
    layer.appendChild(w);
    const avail = innerWidth * 0.92, nat = w.offsetWidth;
    if (nat > avail) w.style.fontSize = (fs * avail / nat).toFixed(1) + 'px';
    clearTimeout(rm); rm = setTimeout(() => { layer.textContent = ''; dim.remove(); }, SHOW_MS + 100);
  }

  /* ---------- Sound ---------- */
  const Snd = (function () {
    let ac = null, master = null, enabled = true, volume = 1.0;
    const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
    function init() {
      if (ac) return ac;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ac = new AC();
      const comp = ac.createDynamicsCompressor();
      master = ac.createGain(); master.gain.value = volume;
      const dly = ac.createDelay(); dly.delayTime.value = 0.21;
      const fb = ac.createGain(); fb.gain.value = 0.33;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
      const wet = ac.createGain(); wet.gain.value = 0.3;
      master.connect(comp); comp.connect(ac.destination);
      master.connect(dly); dly.connect(lp); lp.connect(fb); fb.connect(dly);
      lp.connect(wet); wet.connect(comp);
      return ac;
    }
    function note(f, t, dur, g, type) {
      const o = ac.createOscillator(), o2 = ac.createOscillator(), e = ac.createGain(), g2 = ac.createGain();
      o.type = type || 'sine'; o2.type = 'sine';
      o.frequency.value = f; o2.frequency.value = f * 2; g2.gain.value = 0.16;
      o.connect(e); o2.connect(g2); g2.connect(e); e.connect(master);
      e.gain.setValueAtTime(0.0001, t);
      e.gain.exponentialRampToValueAtTime(g, t + 0.012);
      e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
    }
    function play() {
      if (!enabled || !init()) return;
      if (ac.state === 'suspended') ac.resume();
      const n = 5, step = 0.07;
      const start = (rnd() * (SCALE.length - n + 1)) | 0, t0 = ac.currentTime + 0.02;
      for (let i = 0; i < n; i++) note(SCALE[start + i], t0 + i * step, i === n - 1 ? 1.6 : 0.9, 0.16 + i * 0.015);
      note(261.63, t0, 1.9, 0.13, 'triangle');
      note(2093, t0 + n * step, 0.7, 0.04);
      note(2637, t0 + n * step + 0.07, 0.8, 0.03);
    }

    function thickNote(f, t, dur, g) {
      const main = ac.createOscillator(), sub = ac.createOscillator();
      const subGain = ac.createGain(), env = ac.createGain();
      main.type = 'triangle';
      sub.type = 'sine';
      main.frequency.setValueAtTime(f, t);
      sub.frequency.setValueAtTime(f * 0.5, t);
      subGain.gain.value = 0.85;
      main.connect(env);
      sub.connect(subGain);
      subGain.connect(env);
      env.connect(master);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(g, t + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      main.start(t); sub.start(t);
      main.stop(t + dur + 0.04); sub.stop(t + dur + 0.04);
    }

    function playOpen() {
      if (!enabled || !init()) return;
      if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime;
      thickNote(392.00, t, 0.18, 0.28);         // G4 + G3 (0ms)
      thickNote(329.63, t + 0.065, 0.18, 0.30); // E4 + E3 (65ms)
      thickNote(261.63, t + 0.13, 0.48, 0.34);  // C4 + C3 (130ms)
    }

    function unlock() { if (init() && ac.state === 'suspended') ac.resume(); }
    addEventListener('pointerdown', unlock, { once: true, passive: true });
    return {
      play: play,
      open: playOpen,

      set: function (on, v) { enabled = !!on; if (v != null) { volume = Math.max(0, Math.min(1, v)); if (master) master.gain.value = volume; } }
    };
  })();

  // If the pop-under tab is in front, wait until the visitor comes back.
  let pending = null;
  function whenVisible(fn) {
    if (document.hidden) pending = fn; else fn();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden || !pending) return;
    const fn = pending; pending = null;
    setTimeout(fn, 150);
  });

  // The one and only celebration: big confetti from all sides + second wave, random praise word, 5-note chime
  let waveTimer = 0;
  function celebrateBig() {
    whenVisible(() => {
      clearTimeout(waveTimer);               // a re-trigger replaces the pending second wave
      fireConfetti(COUNT);
      showWord();
      Snd.play();
      waveTimer = setTimeout(() => fireConfetti(COUNT2), 350);
    });
  }

  // Load the font early so it is ready before the first ad is closed
  const font = mk('link'); font.rel = 'stylesheet';
  font.href = 'https://fonts.googleapis.com/css2?family=Fredoka:wght@700&display=swap&text=' +
    encodeURIComponent('ABCDEFGHIJKLMNOPQRSTUVWXYZ! '); // [extra] download only the glyphs we use
  font.onload = () => { if (document.fonts) document.fonts.load('700 40px Fredoka'); };
  document.head.appendChild(font);

  // [extra] pre-build the stylesheet and canvas while the browser is idle,
  // so the first celebration doesn't pay that cost (the first-use hitch)
  const warm = () => { css(); if (!REDUCED) canvas(); };
  if (window.requestIdleCallback) requestIdleCallback(warm, { timeout: 3000 });
  else setTimeout(warm, 1500);

  window.celebrate = celebrateBig;      // old name still works
  window.celebrateBig = celebrateBig;
  window.fireConfetti = fireConfetti;
  window.setFxHaptics = function () {}; // kept so old calls don't throw
  window.setFxSound = Snd.set;
  window.adOpenedSound = Snd.open;
})();
