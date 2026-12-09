/* confetti.js: full-screen celebration FX (confetti + praise word + chime) */
(function () {
  'use strict';
  const LITE = innerWidth < 600 || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) < 4;
  const Z = 99999, COLORS = ['#FFD700', '#d900ff', '#ff0033', '#00e5ff', '#ffffff'];
  const GRAVITY = 0.35, MAX_PARTS = 1500;
  const COUNT = { 1: 80, 2: 170, 3: 300 }, BASE = { 1: 120, 2: 170, 3: 230 }, VW = { 1: 0.17, 2: 0.21, 3: 0.26 };
  const THEMES = [
    ['#fff6a8', '#ffd21f', '#ff9d00', '#7a2d00'],
    ['#ffd1ec', '#ff5db1', '#d1117a', '#5a0a3d'],
    ['#d6f7ff', '#3fd0ff', '#1676e8', '#0a2c6b'],
    ['#e4ffc7', '#7be83a', '#1fa84a', '#0b4a1f'],
    ['#f1deff', '#b565ff', '#6b21d9', '#2c0b66']
  ];
  const WORDS = {
    1: ['Nice!', 'Good!', 'Sweet!', 'Cool!', 'Tasty!'],
    2: ['Great!', 'Fabulous!', 'Delicious!', 'Super!', 'Wow!'],
    3: ['Amazing!', 'Incredible!', 'Unreal!', 'Legendary!', 'Divine!', 'Epic!']
  };
  const rnd = Math.random;
  const mk = (t, c) => { const e = document.createElement(t); if (c) e.className = c; return e; };

  function css() {
    if (document.getElementById('gfx-css')) return;
    const s = mk('style'); s.id = 'gfx-css';
    s.textContent = `
.gfx-canvas{position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:${Z - 1}}
.gfx-layer{position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:${Z};overflow:hidden;display:flex;align-items:center;justify-content:center}
.gfx-flash{position:absolute;inset:0;background:#fff;opacity:0;animation:gfx-flash .45s ease-out both}
@keyframes gfx-flash{from{opacity:.5}to{opacity:0}}
.gfx-rays{position:absolute;left:50%;top:50%;width:100vmax;height:100vmax;margin:-50vmax 0 0 -50vmax;opacity:0;
  background:repeating-conic-gradient(rgba(255,255,255,.26) 0 10deg,rgba(255,255,255,0) 10deg 20deg);
  -webkit-mask-image:radial-gradient(circle closest-side,#000 15%,transparent 100%);mask-image:radial-gradient(circle closest-side,#000 15%,transparent 100%);
  will-change:transform,opacity;animation:gfx-rays 1.9s ease-out both}
@keyframes gfx-rays{0%{opacity:0;transform:rotate(0) scale(.55)}18%,70%{opacity:1}100%{opacity:0;transform:rotate(60deg) scale(1.2)}}
.gfx-word{position:relative;isolation:isolate;white-space:nowrap;line-height:1.1;padding:.12em .2em;
  font-family:'Arial Rounded MT Bold','Baloo 2','Comic Sans MS',system-ui,sans-serif;
  font-weight:900;text-transform:uppercase;letter-spacing:.02em;
  will-change:transform,opacity;opacity:0;animation:gfx-pop 1.9s cubic-bezier(.25,.9,.3,1) both}
.gfx-fill{display:block;position:relative;line-height:1.1;
  color:transparent;-webkit-text-fill-color:transparent;
  background-image:linear-gradient(180deg,var(--c1) 18%,var(--c2) 55%,var(--c3) 92%);
  -webkit-background-clip:text;background-clip:text}
.gfx-fill::before{content:attr(data-t);position:absolute;left:0;top:0;z-index:-1;white-space:nowrap;
  color:var(--o);-webkit-text-fill-color:var(--o);-webkit-text-stroke:.16em var(--o);stroke-linejoin:round;
  text-shadow:0 .07em 0 var(--o)}
@keyframes gfx-pop{
  0%{opacity:0;transform:scale(0) rotate(calc(var(--rot,0deg) - 10deg))}
  16%{opacity:1;transform:scale(1.28,.82) rotate(calc(var(--rot,0deg) + 4deg))}
  26%{transform:scale(.92,1.1) rotate(calc(var(--rot,0deg) - 2deg))}
  36%{transform:scale(1) rotate(var(--rot,0deg))}
  76%{opacity:1;transform:scale(1.03) rotate(var(--rot,0deg))}
  100%{opacity:0;transform:scale(1.5) translateY(-40px) rotate(var(--rot,0deg))}}
.gfx-word.gfx-lt{display:flex;gap:.03em;opacity:1;animation:gfx-leave 1.9s linear both}
@keyframes gfx-leave{
  0%,76%{opacity:1;transform:rotate(var(--rot,0deg)) scale(1)}
  100%{opacity:0;transform:rotate(var(--rot,0deg)) scale(1.5) translateY(-40px)}}
.gfx-lw{display:block;transform-origin:50% 70%;will-change:transform,opacity;
  animation:gfx-jelly .75s cubic-bezier(.2,1.6,.4,1) both;animation-delay:calc(var(--i) * .05s)}
@keyframes gfx-jelly{
  0%{opacity:0;transform:scale(0) rotate(-25deg) translateY(60px)}
  25%{opacity:1}
  55%{transform:scale(1.35,.8) rotate(6deg)}
  75%{transform:scale(.9,1.15) rotate(-3deg)}
  100%{opacity:1;transform:scale(1) rotate(0)}}
.gfx-spark{position:absolute;left:50%;top:50%;line-height:1;opacity:0;will-change:transform,opacity;animation:gfx-spark 1.1s ease-out both}
@keyframes gfx-spark{
  0%{opacity:0;transform:translate(-50%,-50%) translate(0,0) rotate(0) scale(.3)}
  12%,65%{opacity:1}
  100%{opacity:0;transform:translate(-50%,-50%) translate(var(--dx),var(--dy)) rotate(var(--sr)) scale(1.15)}}
.gfx-shake{animation:gfx-shake .4s linear}
@keyframes gfx-shake{25%{transform:translate(-6px,3px)}50%{transform:translate(5px,-4px)}75%{transform:translate(-3px,-2px)}}
@media (prefers-reduced-motion:reduce){.gfx-rays{display:none}.gfx-shake{animation:none}}`;
    document.head.appendChild(s);
  }

  /* ---------- Confetti ---------- */
  let cv, cx, W = 0, H = 0, running = false, prev = 0, ci = 0;
  const parts = [], pool = [];

  function resize() {
    const dpr = LITE ? 1 : Math.min(devicePixelRatio || 1, 1.5);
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
  function tick(now) {
    const dt = Math.min((now - prev) / 16.667, 3); prev = now;
    cx.clearRect(0, 0, W, H);
    let n = 0, lastC = -1, lastA = -1;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      p.vy += GRAVITY * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      if (p.life <= 0 || p.y > H + 30) { pool.push(p); continue; }
      parts[n++] = p;
      const a = p.life < 30 ? p.life / 30 : 1;
      if (a !== lastA) { cx.globalAlpha = a; lastA = a; }
      if (p.c !== lastC) { cx.fillStyle = COLORS[p.c]; lastC = p.c; }
      cx.fillRect(p.x, p.y, p.r, p.r * 0.6);
    }
    parts.length = n; cx.globalAlpha = 1;
    if (n) requestAnimationFrame(tick); else { running = false; cx.clearRect(0, 0, W, H); }
  }
  function fireConfetti(count, x, y) {
    canvas();
    count = (count == null || isNaN(count)) ? 260 : Math.max(0, Math.floor(count));
    if (LITE) count = Math.round(count * 0.55);
    x = (x == null || isNaN(x)) ? W / 2 : +x;
    y = (y == null || isNaN(y)) ? H * 0.45 : +y;
    count = Math.min(count, MAX_PARTS - parts.length);
    for (let i = 0; i < count; i++) {
      const p = pool.pop() || {};
      p.x = x; p.y = y; p.vx = (rnd() - 0.5) * 16; p.vy = -rnd() * 14 - 3;
      p.r = rnd() * 6 + 3; p.life = 90 + rnd() * 50; p.c = ci++ % COLORS.length;
      parts.push(p);
    }
    if (!running && parts.length) { running = true; prev = performance.now(); requestAnimationFrame(tick); }
  }

  /* ---------- Praise ---------- */
  let layer, lastWord = '', rm = 0, shakeT = 0;
  function pick(t) {
    const l = WORDS[t]; let w;
    do { w = l[(rnd() * l.length) | 0]; } while (w === lastWord && l.length > 1);
    return (lastWord = w);
  }
  const SPARKS = ['⭐', '✨', '💫'];
  function sparkles(tier) {
    const n = tier * (LITE ? 2 : 5), reach = Math.min(innerWidth, innerHeight);
    for (let i = 0; i < n; i++) {
      const sp = mk('span', 'gfx-spark'), a = rnd() * Math.PI * 2, d = reach * (0.28 + rnd() * 0.34) + 60;
      sp.textContent = SPARKS[(rnd() * 3) | 0];
      sp.style.setProperty('--dx', Math.cos(a) * d + 'px'); sp.style.setProperty('--dy', Math.sin(a) * d + 'px');
      sp.style.setProperty('--sr', ((rnd() - 0.5) * 720).toFixed(0) + 'deg');
      sp.style.fontSize = (20 + rnd() * 26).toFixed(0) + 'px';
      sp.style.animationDuration = (0.9 + rnd() * 0.6).toFixed(2) + 's';
      sp.style.animationDelay = (rnd() * 0.12).toFixed(2) + 's';
      layer.appendChild(sp);
    }
  }
  function showWord(tier) {
    css();
    if (!layer) { layer = mk('div', 'gfx-layer'); document.documentElement.appendChild(layer); }
    layer.textContent = '';
    if (!LITE) {
      if (tier >= 2) layer.appendChild(mk('div', 'gfx-flash'));
      layer.appendChild(mk('div', 'gfx-rays'));
    }
    sparkles(tier);
    const text = pick(tier).toUpperCase(), th = THEMES[(rnd() * THEMES.length) | 0];
    const w = mk('div', LITE ? 'gfx-word' : 'gfx-word gfx-lt');
    w.style.setProperty('--rot', (rnd() * 8 - 4).toFixed(2) + 'deg');
    if (LITE) {
      const f = mk('span', 'gfx-fill'); f.textContent = text; f.setAttribute('data-t', text); w.appendChild(f);
    } else {
      for (let i = 0; i < text.length; i++) {
        const lw = mk('span', 'gfx-lw'); lw.style.setProperty('--i', i);
        const f = mk('span', 'gfx-fill'); f.textContent = text[i]; f.setAttribute('data-t', text[i]);
        lw.appendChild(f); w.appendChild(lw);
      }
    }
    w.style.setProperty('--c1', th[0]); w.style.setProperty('--c2', th[1]);
    w.style.setProperty('--c3', th[2]); w.style.setProperty('--o', th[3]);
    const fs = Math.min(BASE[tier], innerWidth * VW[tier]);
    w.style.fontSize = fs + 'px';
    layer.appendChild(w);
    const avail = innerWidth * 0.92, nat = w.offsetWidth;
    if (nat > avail) w.style.fontSize = (fs * avail / nat).toFixed(1) + 'px';
    if (tier === 3 && !LITE) {
      const b = document.body; b.classList.remove('gfx-shake'); void b.offsetWidth; b.classList.add('gfx-shake');
      clearTimeout(shakeT); shakeT = setTimeout(() => b.classList.remove('gfx-shake'), 450);
    }
    clearTimeout(rm); rm = setTimeout(() => { layer.textContent = ''; }, 2000);
  }

  /* ---------- Sound ---------- */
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

  let buzz = true;
  function celebrate(tier) {
    tier = +tier;
    if (tier !== 1 && tier !== 2 && tier !== 3) { const r = rnd(); tier = r < 0.5 ? 1 : r < 0.85 ? 2 : 3; }
    fireConfetti(COUNT[tier]);
    showWord(tier);
    Snd.play(tier);
    if (buzz && navigator.vibrate) { try { navigator.vibrate(tier === 1 ? 12 : tier === 2 ? [18, 30, 18] : [25, 40, 25, 40, 45]); } catch (e) {} }
    return tier;
  }

  // Big mode for ad close: tier 3 plus extra bursts from left, right and top
  function celebrateBig() {
    const t = celebrate(3);
    fireConfetti(160, W * 0.15, H * 0.55);
    fireConfetti(160, W * 0.85, H * 0.55);
    fireConfetti(120, W * 0.5, H * 0.25);
    return t;
  }

  window.celebrate = celebrate;
  window.celebrateBig = celebrateBig;
  window.fireConfetti = fireConfetti;
  window.setFxHaptics = function (on) { buzz = !!on; };
  window.setFxSound = Snd.set;
})();
