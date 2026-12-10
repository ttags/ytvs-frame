/* confetti.js — "Ad closed" celebration: 4-side confetti + dim + praise word + AD CLOSED badge + chime */
(function () {
  'use strict';

  /* ===== Settings ===== */
  const LABEL       = 'AD CLOSED';        // text on the badge
  const SHOW_COUNT  = true;               // "Ads closed: N" line
  const STORE_KEY   = 'gfx_ads_closed';
  const LOAD_FONT   = true;               // lazy-load Baloo 2 (tiny subset). false = system fonts only
  const Z           = 99999;
  const COLORS      = ['#FFD700', '#d900ff', '#ff0033', '#00e5ff', '#ffffff', '#3dff7a'];
  const GRAVITY     = 0.16, DRAG = 0.96, MAX_PARTS = 600;
  const COUNT       = { 1: 70, 2: 140 };
  const BASE        = { 1: 120, 2: 160, 3: 200 }, VW = { 1: 0.17, 2: 0.21, 3: 0.24 };
  const DUR         = { 1: 1.9, 2: 2.1, 3: 2.4, ad: 3.0 };   // seconds on screen
  const WORD_FONT   = "'Baloo 2','Arial Rounded MT Bold','Trebuchet MS',system-ui,'Segoe UI',Roboto,sans-serif";
  const UI_FONT     = "system-ui,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif";
  const THEMES = [
    ['#fff6a8', '#ffd21f', '#ff9d00', '#7a2d00'],
    ['#ffd1ec', '#ff5db1', '#d1117a', '#5a0a3d'],
    ['#d6f7ff', '#3fd0ff', '#1676e8', '#0a2c6b'],
    ['#e4ffc7', '#7be83a', '#1fa84a', '#0b4a1f'],
    ['#f1deff', '#b565ff', '#6b21d9', '#2c0b66']
  ];
  const WORDS = {
    1: ['Nice!', 'Good!', 'Sweet!', 'Cool!', 'Yes!'],
    2: ['Great!', 'Super!', 'Wow!', 'Superb!', 'Well Done!'],
    3: ['Awesome!', 'Champion!', 'Legend!', 'Perfect!', 'Brilliant!', 'Epic!'],
    ad: ['Awesome!', 'Champion!', 'Legend!', 'Perfect!', 'Brilliant!', 'Superb!', 'Genius!', 'Boom!', 'Well Done!']
  };
  const SPARKS = ['⭐', '✨', '💫'];
  const CHECK_SVG = '<svg viewBox="0 0 24 24" width="1.5em" height="1.5em" style="margin-right:.45em;flex:none">' +
    '<circle cx="12" cy="12" r="12" fill="#fff"/>' +
    '<path d="M6.5 12.5l3.8 3.8 7.2-8" fill="none" stroke="#0e9f4f" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const rnd = Math.random;
  const REDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const mk = (t, c) => { const e = document.createElement(t); if (c) e.className = c; return e; };

  /* ===== CSS ===== */
  function css() {
    if (document.getElementById('gfx-css')) return;
    const s = mk('style'); s.id = 'gfx-css';
    s.textContent = `
.gfx-dim{position:fixed;left:0;top:0;width:100%;height:100%;z-index:${Z - 2};pointer-events:none;display:none;opacity:0;
  background:radial-gradient(ellipse at center,rgba(8,6,28,.40) 0%,rgba(8,6,28,.68) 100%)}
.gfx-dim.on{display:block;animation:gfx-dim var(--d,2.4s) ease-in-out both}
@keyframes gfx-dim{0%{opacity:0}12%,80%{opacity:var(--dim,1)}100%{opacity:0}}
.gfx-canvas{position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:${Z - 1};display:none}
.gfx-layer{position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:${Z};overflow:hidden;
  display:flex;align-items:center;justify-content:center}
.gfx-rays{position:absolute;left:50%;top:50%;width:100vmax;height:100vmax;margin:-50vmax 0 0 -50vmax;opacity:0;
  background:repeating-conic-gradient(rgba(255,255,255,.22) 0 10deg,rgba(255,255,255,0) 10deg 20deg);
  -webkit-mask-image:radial-gradient(circle closest-side,#000 15%,transparent 100%);mask-image:radial-gradient(circle closest-side,#000 15%,transparent 100%);
  will-change:transform,opacity;animation:gfx-rays var(--d,2.4s) ease-out both}
@keyframes gfx-rays{0%{opacity:0;transform:rotate(0) scale(.55)}12%,65%{opacity:1}100%{opacity:0;transform:rotate(60deg) scale(1.2)}}
.gfx-stack{position:relative;display:flex;flex-direction:column;align-items:center;will-change:transform,opacity;
  animation:gfx-leave var(--d,2.4s) linear both}
@keyframes gfx-leave{0%,80%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-30px) scale(1.12)}}
.gfx-word{position:relative;isolation:isolate;display:flex;white-space:nowrap;line-height:1.1;padding:.08em .2em;
  font-family:${WORD_FONT};font-weight:800;letter-spacing:.02em;transform:rotate(var(--rot,0deg))}
.gfx-lw{display:block;transform-origin:50% 70%;will-change:transform,opacity;
  animation:gfx-jelly .75s cubic-bezier(.2,1.6,.4,1) both;animation-delay:calc(var(--i) * .05s)}
@keyframes gfx-jelly{
  0%{opacity:0;transform:scale(0) rotate(-25deg) translateY(60px)}
  25%{opacity:1}
  55%{transform:scale(1.35,.8) rotate(6deg)}
  75%{transform:scale(.9,1.15) rotate(-3deg)}
  100%{opacity:1;transform:scale(1) rotate(0)}}
.gfx-fill{display:block;position:relative;line-height:1.1;
  color:transparent;-webkit-text-fill-color:transparent;
  background-image:linear-gradient(180deg,var(--c1) 18%,var(--c2) 55%,var(--c3) 92%);
  -webkit-background-clip:text;background-clip:text}
.gfx-fill::before{content:attr(data-t);position:absolute;left:0;top:0;z-index:-1;white-space:nowrap;
  color:var(--o);-webkit-text-fill-color:var(--o);-webkit-text-stroke:.16em var(--o);stroke-linejoin:round;
  text-shadow:0 .07em 0 var(--o)}
.gfx-info{display:flex;flex-direction:column;align-items:center;margin-top:.4em;font-family:${UI_FONT}}
.gfx-badge{display:inline-flex;align-items:center;white-space:nowrap;padding:.4em 1em .4em .5em;border-radius:999px;
  background:linear-gradient(#3fe085,#0e9f4f);border:.12em solid #fff;color:#fff;font-weight:800;line-height:1;letter-spacing:.07em;
  text-shadow:0 .08em 0 rgba(0,0,0,.3);box-shadow:0 .2em 0 #06692f,0 .45em .9em rgba(0,0,0,.45);
  animation:gfx-badge .55s cubic-bezier(.2,1.5,.4,1) both}
@keyframes gfx-badge{0%{opacity:0;transform:scale(.3) translateY(24px)}100%{opacity:1;transform:none}}
.gfx-sub{margin-top:.75em;font-size:.72em;font-weight:700;color:#fff;text-shadow:0 .1em .35em rgba(0,0,0,.95);
  animation:gfx-fade .4s ease-out both}
@keyframes gfx-fade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.gfx-spark{position:absolute;left:50%;top:50%;line-height:1;opacity:0;will-change:transform,opacity;animation:gfx-spark 1.1s ease-out both}
@keyframes gfx-spark{
  0%{opacity:0;transform:translate(-50%,-50%) translate(0,0) rotate(0) scale(.3)}
  12%,65%{opacity:1}
  100%{opacity:0;transform:translate(-50%,-50%) translate(var(--dx),var(--dy)) rotate(var(--sr)) scale(1.15)}}
@media (prefers-reduced-motion:reduce){.gfx-rays,.gfx-spark{display:none}.gfx-lw,.gfx-badge,.gfx-sub{animation:none}}`;
    document.head.appendChild(s);
  }

  function loadFont() {
    if (!LOAD_FONT || document.getElementById('gfx-font')) return;
    const l = mk('link'); l.id = 'gfx-font'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&display=swap&text=' +
      encodeURIComponent('ABCDEFGHIJKLMNOPQRSTUVWXYZ! ');
    document.head.appendChild(l);
  }
  if (document.readyState === 'complete') setTimeout(loadFont, 500);
  else addEventListener('load', function () { setTimeout(loadFont, 500); });

  /* ===== Confetti ===== */
  let cv, cx, W = 0, H = 0, running = false, prev = 0, ci = 0, q = 1, slow = 0;
  const parts = [], pool = [];

  function resize() { W = innerWidth; H = innerHeight; cv.width = W; cv.height = H; }
  function canvas() {
    if (cv) return;
    css();
    cv = mk('canvas', 'gfx-canvas');
    document.documentElement.appendChild(cv);
    cx = cv.getContext('2d');
    resize(); addEventListener('resize', resize);
  }
  function add(x, y, vx, vy, life) {
    if (parts.length >= MAX_PARTS) return;
    const p = pool.pop() || {};
    p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.life = life;
    p.r = rnd() * 6 + 5; p.c = ci++ % COLORS.length; p.t = rnd() * 6.28; p.ts = 0.15 + rnd() * 0.25;
    parts.push(p);
  }
  function go() {
    if (running || !parts.length) return;
    running = true; prev = performance.now(); cv.style.display = 'block';
    requestAnimationFrame(tick);
  }
  function thin() { // low FPS detected: drop every 2nd particle
    let k = 0;
    for (let i = 0; i < parts.length; i++) { if (i & 1) pool.push(parts[i]); else parts[k++] = parts[i]; }
    parts.length = k;
  }
  function tick(now) {
    const ms = now - prev; prev = now;
    const dt = Math.max(0, Math.min(ms / 16.667, 3)), dr = Math.pow(DRAG, dt);
    if (ms > 34 && ms < 250) { if (++slow > 8 && q > 0.5) { q = 0.5; thin(); } } else if (slow > 0) slow--;

    let n = 0;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      p.vx *= dr; p.vy = p.vy * dr + GRAVITY * dt;
      p.x += (p.vx + Math.sin(p.t) * 0.4) * dt; p.y += p.vy * dt;
      p.t += p.ts * dt; p.life -= dt;
      if (p.life <= 0 || (p.vy > 0 && p.y > H + 30) || p.x < -150 || p.x > W + 150) { pool.push(p); continue; }
      parts[n++] = p;
    }
    parts.length = n;

    cx.clearRect(0, 0, W, H);
    for (let c = 0; c < COLORS.length; c++) {
      cx.fillStyle = COLORS[c]; let la = -1;
      for (let i = 0; i < n; i++) {
        const p = parts[i]; if (p.c !== c) continue;
        const a = p.life < 40 ? p.life / 40 : 1;
        if (a !== la) { cx.globalAlpha = a; la = a; }
        cx.fillRect(p.x - p.r / 2, p.y, p.r, p.r * 0.6 * (0.15 + 0.85 * Math.abs(Math.cos(p.t))));
      }
    }
    cx.globalAlpha = 1;
    if (n) requestAnimationFrame(tick);
    else { running = false; cx.clearRect(0, 0, W, H); cv.style.display = 'none'; }
  }

  const amount = n => Math.round(n * q * (REDUCED ? 0.25 : 1));

  // Cannon: particles fly from (x,y) in direction `ang` (radians) within `spread`
  function burst(x, y, n, ang, spread, sp) {
    n = amount(n);
    for (let i = 0; i < n; i++) {
      const a = ang + (rnd() - 0.5) * spread, s = sp * (0.45 + rnd() * 0.55);
      add(x, y + (rnd() - 0.5) * H * 0.06, Math.cos(a) * s, Math.sin(a) * s, 150 + rnd() * 90);
    }
  }
  // Confetti from LEFT, RIGHT, BOTTOM and TOP
  function sides(total) {
    canvas();
    const k = total / 330, u = Math.min((W + H) / 52, 38), uv = H / 36;
    burst(-8, H * 0.7, 75 * k, -1.0, 0.8, u);                         // left  -> up/right
    burst(W + 8, H * 0.7, 75 * k, -(Math.PI - 1.0), 0.8, u);          // right -> up/left
    for (let i = 0, n = amount(80 * k); i < n; i++) {                 // bottom -> up
      const x = W * (0.1 + rnd() * 0.8);
      add(x, H + 8, (W / 2 - x) / W * 6 + (rnd() - 0.5) * 4, -uv * (0.5 + rnd() * 0.5), 160 + rnd() * 90);
    }
    for (let i = 0, n = amount(100 * k); i < n; i++) {                // top -> rain down (staggered start heights)
      add(W * rnd(), -10 - rnd() * H * 0.3, (rnd() - 0.5) * 3, 1 + rnd() * 3, 300 + rnd() * 60);
    }
    go();
  }
  // Public single burst (kept from the old API)
  function fireConfetti(count, x, y) {
    canvas();
    count = (count == null || isNaN(count)) ? 200 : Math.max(0, Math.floor(count));
    x = (x == null || isNaN(x)) ? W / 2 : +x;
    y = (y == null || isNaN(y)) ? H * 0.45 : +y;
    burst(x, y, count, -Math.PI / 2, Math.PI * 1.2, Math.min((W + H) / 60, 30));
    go();
  }

  /* ===== Praise ===== */
  let layer, dim, lastWord = '', rm = 0, session = 0;
  function pick(key) {
    const l = WORDS[key]; let w;
    do { w = l[(rnd() * l.length) | 0]; } while (w === lastWord && l.length > 1);
    return (lastWord = w);
  }
  function bump() {
    try {
      const n = (+localStorage.getItem(STORE_KEY) || 0) + 1;
      localStorage.setItem(STORE_KEY, n); return n;
    } catch (e) { return ++session; }
  }
  function sparkles(n) {
    const reach = Math.min(innerWidth, innerHeight);
    for (let i = 0; i < n; i++) {
      const sp = mk('span', 'gfx-spark'), a = rnd() * Math.PI * 2, d = reach * (0.28 + rnd() * 0.34) + 60;
      sp.textContent = SPARKS[(rnd() * 3) | 0];
      sp.style.setProperty('--dx', Math.cos(a) * d + 'px'); sp.style.setProperty('--dy', Math.sin(a) * d + 'px');
      sp.style.setProperty('--sr', ((rnd() - 0.5) * 720).toFixed(0) + 'deg');
      sp.style.fontSize = (20 + rnd() * 24).toFixed(0) + 'px';
      sp.style.animationDuration = (0.9 + rnd() * 0.6).toFixed(2) + 's';
      sp.style.animationDelay = (rnd() * 0.12).toFixed(2) + 's';
      layer.appendChild(sp);
    }
  }
  function showWord(tier, label, count) {
    css();
    if (!layer) {
      dim = mk('div', 'gfx-dim'); layer = mk('div', 'gfx-layer');
      document.documentElement.appendChild(dim); document.documentElement.appendChild(layer);
    }
    const d = label ? DUR.ad : DUR[tier], vw = innerWidth;

    // dim the page (opacity only, no blur)
    dim.classList.remove('on'); void dim.offsetWidth;
    dim.style.setProperty('--d', d + 's');
    dim.style.setProperty('--dim', label ? 1 : tier === 3 ? 0.9 : tier === 2 ? 0.7 : 0.55);
    dim.classList.add('on');

    layer.textContent = '';
    layer.style.setProperty('--d', d + 's');
    layer.appendChild(mk('div', 'gfx-rays'));
    sparkles(label ? 10 : tier * 3);

    const stack = mk('div', 'gfx-stack'), w = mk('div', 'gfx-word');
    const text = pick(label ? 'ad' : tier).toUpperCase(), th = THEMES[(rnd() * THEMES.length) | 0];
    w.style.setProperty('--rot', (rnd() * 8 - 4).toFixed(2) + 'deg');
    w.style.setProperty('--c1', th[0]); w.style.setProperty('--c2', th[1]);
    w.style.setProperty('--c3', th[2]); w.style.setProperty('--o', th[3]);
    const chars = Array.from(text);
    chars.forEach(function (ch, i) {
      ch = ch === ' ' ? '\u00a0' : ch;
      const lw = mk('span', 'gfx-lw'); lw.style.setProperty('--i', i);
      const f = mk('span', 'gfx-fill'); f.textContent = ch; f.setAttribute('data-t', ch);
      lw.appendChild(f); w.appendChild(lw);
    });
    const fs = Math.min(BASE[tier], vw * VW[tier]);
    w.style.fontSize = fs + 'px';
    stack.appendChild(w);

    if (label) {
      const info = mk('div', 'gfx-info'), b = mk('div', 'gfx-badge');
      const bd = Math.min(chars.length * 0.05 + 0.2, 0.7);
      info.style.fontSize = Math.max(18, Math.min(30, vw * 0.055)) + 'px';
      b.innerHTML = CHECK_SVG;
      const t = mk('span'); t.textContent = label; b.appendChild(t);
      b.style.animationDelay = bd + 's';
      info.appendChild(b);
      if (SHOW_COUNT && count) {
        const sub = mk('div', 'gfx-sub');
        sub.textContent = count % 10 === 0 ? '🏆 ' + count + ' ads closed!' : 'Ads closed: ' + count;
        sub.style.animationDelay = (bd + 0.25) + 's';
        info.appendChild(sub);
      }
      stack.appendChild(info);
    }
    layer.appendChild(stack);

    // shrink to fit narrow screens
    const avail = vw * 0.92, nat = w.offsetWidth;
    if (nat > avail) w.style.fontSize = (fs * avail / nat).toFixed(1) + 'px';

    clearTimeout(rm);
    rm = setTimeout(function () { layer.textContent = ''; dim.classList.remove('on'); }, d * 1000 + 100);
  }

  /* ===== Sound ===== */
  const Snd = (function () {
    let ac = null, master = null, enabled = true, volume = 0.5;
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
    function play(tier) {
      if (!enabled || !init()) return;
      if (ac.state === 'suspended') ac.resume();
      const n = tier === 1 ? 2 : tier === 2 ? 3 : 5, step = tier === 3 ? 0.07 : 0.085;
      const start = (rnd() * (SCALE.length - n + 1)) | 0, t0 = ac.currentTime + 0.02;
      for (let i = 0; i < n; i++) {
        const last = i === n - 1;
        note(SCALE[start + i], t0 + i * step, last ? 1.6 : 0.9, 0.16 + i * 0.015);
      }
      if (tier === 3) {
        note(261.63, t0, 1.9, 0.13, 'triangle');
        note(2093, t0 + n * step, 0.7, 0.04);
        note(2637, t0 + n * step + 0.07, 0.8, 0.03);
      }
    }
    function unlock() { if (init() && ac.state === 'suspended') ac.resume(); }
    addEventListener('pointerdown', unlock, { once: true, passive: true });
    return {
      play: play,
      set: function (on, v) { enabled = !!on; if (v != null) { volume = Math.max(0, Math.min(1, v)); if (master) master.gain.value = volume; } }
    };
  })();

  /* ===== Public API ===== */
  let buzz = true;
  function vibrate(tier) {
    if (buzz && navigator.vibrate) {
      try { navigator.vibrate(tier === 1 ? 12 : tier === 2 ? [18, 30, 18] : [25, 40, 25, 40, 45]); } catch (e) {}
    }
  }

  // General celebration (tier 1/2/3, random if omitted)
  function celebrate(tier) {
    tier = +tier;
    if (tier !== 1 && tier !== 2 && tier !== 3) { const r = rnd(); tier = r < 0.5 ? 1 : r < 0.85 ? 2 : 3; }
    if (tier === 3) sides(260); else fireConfetti(COUNT[tier]);
    showWord(tier);
    Snd.play(tier); vibrate(tier);
    return tier;
  }

  // The "user closed the ad" celebration
  function celebrateAdClosed() {
    sides(330);
    showWord(3, LABEL, bump());
    Snd.play(3); vibrate(3);
    return 3;
  }

  window.celebrate = celebrate;
  window.celebrateAdClosed = celebrateAdClosed;
  window.celebrateBig = celebrateAdClosed;     // old name still works
  window.fireConfetti = fireConfetti;
  window.setFxHaptics = function (on) { buzz = !!on; };
  window.setFxSound = Snd.set;
})();
