/* confetti.js: "AD CLOSED" celebration (dim + 4-side confetti + praise + chime) */
(function () {
  'use strict';

  /*
  On the main website, just use open and close sound to keep it minimal, no incentivizing anything, and keeping
  everything clean. 

  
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

  /* ---------- Ad notice overlay ---------- */
  const AN_CSS = `
#ad-notice-overlay{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:radial-gradient(circle at 20% 15%,rgba(99,102,241,.28),transparent 55%),radial-gradient(circle at 80% 85%,rgba(236,72,153,.2),transparent 55%),radial-gradient(circle at 50% 50%,rgba(56,189,248,.12),transparent 60%),rgba(15,23,42,.84);font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;box-sizing:border-box}
#ad-notice-overlay[hidden]{display:none!important}
#ad-notice-overlay *{box-sizing:border-box}
.an-card{width:100%;max-width:420px;max-height:94vh;overflow-y:auto;background:#fff;border-radius:24px;padding:20px 18px 18px;box-shadow:0 24px 60px rgba(2,6,23,.38);text-align:center}
.an-title{margin:0 0 4px;font-size:clamp(22px,6vw,26px);line-height:1.2;font-weight:800;color:#0f172a}
.an-sub{margin:0;font-size:clamp(16px,4.4vw,18px);line-height:1.4;color:#475569}
.an-sub b{color:#dc2626}
.an-ph{position:relative;width:150px;height:236px;margin:14px auto;background:#fff;border:4px solid #0f172a;border-radius:24px;overflow:hidden}
.an-top{position:absolute;left:0;right:0;top:0;height:30px;background:#f1f5f9;border-bottom:1px solid #e2e8f0;z-index:5;display:flex;align-items:center;justify-content:space-between;padding:0 8px}
.an-url{width:74px;height:14px;border-radius:8px;background:#e2e8f0}
.an-cnt{position:relative;width:20px;height:20px;border:2px solid #334155;border-radius:6px;background:#fff;animation:an-cb 5s infinite}
.an-cnt i{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:11px;font-weight:800;color:#334155}
.an-cnt .an-d1{animation:an-d1 5s infinite}.an-cnt .an-d2{opacity:0;color:#92400e;animation:an-d2 5s infinite}
.an-site{position:absolute;left:0;right:0;top:30px;bottom:32px;padding:10px 9px;display:flex;flex-direction:column;gap:8px;background:#f8fafc}
.an-bar{height:8px;border-radius:4px;background:#e2e8f0}
.an-tile{position:relative;height:90px;border-radius:12px;background:#dbe4f0;display:flex;align-items:center;justify-content:center}
.an-pb{position:relative;width:44px;height:44px;border-radius:50%;background:#0050c8;display:flex;align-items:center;justify-content:center;animation:an-pp 5s infinite}
.an-pb::before{content:"";margin-left:4px;border-left:15px solid #fff;border-top:9px solid transparent;border-bottom:9px solid transparent}
.an-rip{position:absolute;inset:0;border-radius:50%;border:3px solid #0050c8;opacity:0}
.an-rip.an-r1{animation:an-t1 5s infinite}.an-rip.an-r2{border-color:#4ade80;animation:an-t2 5s infinite}
.an-adp{position:absolute;left:0;right:0;top:30px;bottom:32px;z-index:3;padding:12px 10px;background:#fde047;border-left:3px solid #ca8a04;box-shadow:-6px 0 14px rgba(15,23,42,.2);display:flex;flex-direction:column;gap:8px;transform:translateX(105%);animation:an-ad 5s infinite}
.an-adp .an-tag{align-self:flex-start;background:#78350f;color:#fff;font-size:11px;font-weight:800;padding:2px 8px;border-radius:5px}
.an-adp .an-hero{height:52px;border-radius:8px;background:#facc15}
.an-adp .an-ln{height:8px;border-radius:4px;background:#eab308}
.an-adp .an-cta{height:20px;width:60%;border-radius:7px;background:#ca8a04;margin-top:4px}
.an-nav{position:absolute;left:0;right:0;bottom:0;height:32px;background:#0f172a;z-index:5;display:flex;align-items:center;justify-content:space-around}
.an-bk{position:relative;width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;animation:an-bg 5s infinite}
.an-bk::before{content:"";margin-right:2px;border-right:12px solid #fff;border-top:7px solid transparent;border-bottom:7px solid transparent}
.an-home{width:12px;height:12px;border-radius:50%;background:rgba(255,255,255,.5)}
.an-rec{width:11px;height:11px;border:2px solid rgba(255,255,255,.5);border-radius:3px}
.an-hand{position:absolute;z-index:9;left:0;top:0;font-size:30px;line-height:1;opacity:0;pointer-events:none;will-change:transform;filter:drop-shadow(0 3px 3px rgba(15,23,42,.3));animation:an-hd 5s infinite}
.an-caps{position:relative;height:34px;margin:0 0 12px;font-weight:800;font-size:clamp(20px,5.6vw,24px)}
.an-caps span{position:absolute;inset:0;opacity:0;animation-duration:5s;animation-iteration-count:infinite}
.an-c2{color:#b45309;animation-name:an-c2}.an-c3{color:#16a34a;animation-name:an-c3}.an-c4{color:#0f172a;animation-name:an-c4}
.an-btn{width:100%;border:0;cursor:pointer;padding:15px 18px;border-radius:999px;font-family:inherit;font-size:clamp(18px,4.8vw,20px);font-weight:800;color:#fff;background:#0050c8;box-shadow:0 10px 22px rgba(0,80,200,.35)}
.an-btn:active{transform:translateY(1px)}
.an-btn:focus,.an-btn:focus-visible{outline:none}
@keyframes an-hd{
0%{opacity:0;transform:translate(calc(113.6px - 50%),200.6px) scale(1)}
8%{opacity:1;transform:translate(calc(71px - 50%),102.6px) scale(1)}
12%{transform:translate(calc(71px - 50%),102.6px) scale(.8)}
16%,32%{opacity:1;transform:translate(calc(71px - 50%),102.6px) scale(1)}
44%{opacity:1;transform:translate(calc(31.2px - 50%),209.8px) scale(1)}
50%{transform:translate(calc(31.2px - 50%),209.8px) scale(.8)}
56%,70%{opacity:1;transform:translate(calc(31.2px - 50%),209.8px) scale(1)}
78%,100%{opacity:0;transform:translate(calc(31.2px - 50%),209.8px) scale(1)}}
@keyframes an-ad{0%,16%{transform:translateX(105%)}24%,58%{transform:translateX(0)}66%,100%{transform:translateX(105%)}}
@keyframes an-pp{0%,10%{transform:scale(1)}12%{transform:scale(.86)}16%,100%{transform:scale(1)}}
@keyframes an-t1{0%,11%{opacity:0;transform:scale(.6)}13%{opacity:.9;transform:scale(.8)}22%,100%{opacity:0;transform:scale(1.7)}}
@keyframes an-t2{0%,49%{opacity:0;transform:scale(.7)}51%{opacity:.95;transform:scale(.8)}60%,100%{opacity:0;transform:scale(2)}}
@keyframes an-bg{0%,34%{background:transparent;box-shadow:none}40%,58%{background:#16a34a;box-shadow:0 0 0 5px rgba(74,222,128,.45)}66%,100%{background:transparent;box-shadow:none}}
@keyframes an-d1{0%,22%{opacity:1}24%,64%{opacity:0}66%,100%{opacity:1}}
@keyframes an-d2{0%,22%{opacity:0}24%,64%{opacity:1}66%,100%{opacity:0}}
@keyframes an-cb{0%,22%{border-color:#334155;background:#fff}24%,64%{border-color:#ca8a04;background:#fef08a}66%,100%{border-color:#334155;background:#fff}}
@keyframes an-c2{0%,24%{opacity:0}28%,40%{opacity:1}44%,100%{opacity:0}}
@keyframes an-c3{0%,44%{opacity:0}48%,62%{opacity:1}66%,100%{opacity:0}}
@keyframes an-c4{0%,68%{opacity:0}74%,94%{opacity:1}100%{opacity:0}}
@media (prefers-reduced-motion:reduce){.an-hand,.an-adp,.an-pb,.an-rip,.an-bk,.an-cnt,.an-cnt i,.an-caps span{animation:none!important}.an-hand,.an-rip{display:none}.an-adp{transform:none}.an-cnt .an-d1{opacity:0}.an-cnt .an-d2{opacity:1}.an-c2{opacity:1}}`;

  const AN_HTML = `
<div class="an-card">
  <h2 class="an-title" id="anTitle">Ads can open.</h2>
  <p class="an-sub" id="anSub">Ads are <b>not from us</b>. Tap Back.</p>
  <div class="an-ph" role="img" aria-label="Tap play. An ad opens in a new tab. The tab number changes from 1 to 2. Tap Back to close the ad.">
    <div class="an-top"><div class="an-url"></div><div class="an-cnt"><i class="an-d1">1</i><i class="an-d2">2</i></div></div>
    <div class="an-site">
      <div class="an-bar" style="width:70%"></div>
      <div class="an-tile"><div class="an-pb"><span class="an-rip an-r1"></span></div></div>
      <div class="an-bar" style="width:85%"></div>
      <div class="an-bar" style="width:55%"></div>
    </div>
    <div class="an-adp" aria-hidden="true"><span class="an-tag">AD</span><div class="an-hero"></div><div class="an-ln" style="width:88%"></div><div class="an-ln" style="width:62%"></div><div class="an-cta"></div></div>
    <div class="an-nav"><div class="an-bk"><span class="an-rip an-r2"></span></div><i class="an-home"></i><i class="an-rec"></i></div>
    <div class="an-hand" aria-hidden="true">👆</div>
  </div>
  <div class="an-caps" aria-hidden="true"><span class="an-c2">New tab = AD</span><span class="an-c3">Tap Back</span><span class="an-c4">✅ Done. Play.</span></div>
  <button class="an-btn" id="ad-start-btn" type="button">OK</button>
</div>`;

  let anPrevFocus = null;
  function hideAdNotice() {
    const ov = document.getElementById('ad-notice-overlay');
    if (ov) ov.remove();
    if (anPrevFocus && anPrevFocus.focus) { try { anPrevFocus.focus(); } catch (e) {} }
    anPrevFocus = null;
  }
  // Shows the "ads can open" notice. onOk (optional) runs after the user taps OK.
  function showAdNotice(onOk) {
    if (!document.getElementById('an-css')) {
      const s = mk('style'); s.id = 'an-css'; s.textContent = AN_CSS;
      document.head.appendChild(s);
    }
    const old = document.getElementById('ad-notice-overlay');
    if (old) old.remove();                     // never stack two overlays
    anPrevFocus = document.activeElement;
    const ov = mk('div'); ov.id = 'ad-notice-overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-labelledby', 'anTitle');
    ov.setAttribute('aria-describedby', 'anSub');
    ov.innerHTML = AN_HTML;
    document.body.appendChild(ov);
    const btn = ov.querySelector('#ad-start-btn');
    btn.addEventListener('click', () => {
      hideAdNotice();
      if (typeof onOk === 'function') { try { onOk(); } catch (e) { console.error(e); } }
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
  window.showAdNotice = showAdNotice;   // show the "ads can open" overlay; optional onOk callback
  window.hideAdNotice = hideAdNotice;   // close it from code
})();
