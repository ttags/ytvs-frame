/* confetti.js: welcome-back mascot + ad open/close chimes + "AD CLOSED" celebration + ad notice */
(function () {
  'use strict';

  /*
  On the main website, just use open and close sound to keep it minimal, no incentivizing anything, and keeping
  everything clean. Just Welcome back with cute mascot animation to keep it warm.

  Did not use the buzz, or vibration as it feels cheap on low end android devices,
  When leaving the site, add a fixed downward going chime so users in long term associate that with ad opening.
  Do not add the ad counter, as that might look like incentivizing or encouraging users to increase that number more.
  Removed tier system as not needed and only one is better
  CPU, GPU aware optimization for low end devices
  Plus UX wise, its not a score to celebrate, its the permanent memory of how much time they were interrupted so dont keep the numbers.

  API
    showWelcomeBack()   mascot + close chime
    adOpenedSound()     leaving chime only
    adClosedSound()     close chime only
    enableAutoWelcome() optional: chime on leave and mascot on return, automatically
    celebrate()         confetti celebration (unchanged behaviour)
    fireConfetti(), setFxSound(on, volume), showAdNotice(onOk), hideAdNotice()
  */

  const Z = 99999, COLORS = ['#FFD700', '#d900ff', '#ff0033', '#00e5ff', '#ffffff'];
  const MAX_PARTS = 520, SHOW_MS = 2400, COUNT = 260, COUNT2 = 200;  // first wave, second wave
  const BASE = 230, VW = 0.26;                                        // word size (px cap, share of screen width)
  const FONT = "system-ui,-apple-system,'Segoe UI',Roboto,'Noto Sans Devanagari',Arial,sans-serif";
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
  border-radius:99px;background:#fff;color:#0b5d2a;font:800 clamp(22px,6.5vw,38px)/1 ${FONT};white-space:nowrap;
  box-shadow:0 .18em 0 #16a34a;animation:gfx-badge ${SHOW_MS}ms ease-out both}
.gfx-tick{display:flex;align-items:center;justify-content:center;width:1.3em;height:1.3em;border-radius:50%;background:#16a34a;color:#fff}
@keyframes gfx-badge{0%{opacity:0;transform:translateY(-30px) scale(.6)}12%{opacity:1;transform:scale(1.1)}18%,80%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-20px)}}
.gfx-word{position:relative;display:flex;gap:.03em;white-space:nowrap;line-height:1.1;padding:.12em .2em;
  font-family:${FONT};font-weight:900;animation:gfx-leave ${SHOW_MS}ms linear both}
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
    canvas(); resize();                      // fixes a canvas first sized at 0 in a background tab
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
  const SPARKS = ['\u2B50', '\u2728', '\u{1F4AB}'];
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
  function clearWord() {
    clearTimeout(rm);
    if (layer) layer.textContent = '';
    if (dim) dim.remove();
  }
  function showWord() {
    css();
    if (!layer) { layer = mk('div', 'gfx-layer'); document.documentElement.appendChild(layer); }
    clearWord();
    dim = mk('div', 'gfx-dim');
    document.documentElement.appendChild(dim);
    layer.appendChild(mk('div', 'gfx-rays'));
    sparkles();

    const badge = mk('div', 'gfx-badge'), check = mk('span', 'gfx-tick');
    check.textContent = '\u2713';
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
    rm = setTimeout(clearWord, SHOW_MS + 100);
  }

  /* ---------- Welcome back mascot (fresh leaf) ---------- */
  const WB_MS = 1900, WB_TEXT = 'Welcome Back';

  function wbCss() {
    if (document.getElementById('wb-css')) return;
    const s = mk('style'); s.id = 'wb-css';
    s.textContent = `
.wb-ov{position:fixed;inset:0;z-index:2147482000;pointer-events:none;display:flex;align-items:center;justify-content:center;
  background:rgba(15,23,42,.54);opacity:0;animation:wb-dim ${WB_MS}ms ease-out both}
.wb-wrap{display:flex;flex-direction:column;align-items:center;gap:16px;animation:wb-card ${WB_MS}ms cubic-bezier(.22,1,.36,1) both}
.wb-svg{width:min(232px,62vw,48vh);height:min(232px,62vw,48vh);display:block;overflow:visible}
.wb-hop{transform-origin:50% 82.5%;animation:wb-hop ${WB_MS}ms ease-out both}
.wb-shadow{transform-origin:50% 90%;animation:wb-shadow ${WB_MS}ms ease-out both}
.wb-arm{transform-origin:75% 55%;animation:wb-wave ${WB_MS}ms ease-in-out both}
.wb-eyes{transform-origin:50% 50%;animation:wb-blink ${WB_MS}ms ease-in-out both}
.wb-sprout{transform-origin:50% 23%;animation:wb-sprout ${WB_MS}ms ease-in-out both}
.wb-pill{padding:12px 30px;border-radius:999px;background:#fff;color:#14300a;font:800 clamp(22px,6.5vw,30px)/1.15 ${FONT};
  letter-spacing:-.01em;white-space:nowrap;box-shadow:0 10px 28px rgba(2,6,23,.26),0 4px 0 #58cc02}
@keyframes wb-dim{0%{opacity:0}12%,80%{opacity:1}100%{opacity:0}}
@keyframes wb-card{0%{opacity:0;transform:translateY(24px) scale(.84)}14%{opacity:1;transform:translateY(-4px) scale(1.04)}
  22%,80%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-10px) scale(.95)}}
@keyframes wb-hop{0%,48%,100%{transform:none}10%{transform:translateY(2px) scale(1.06,.93)}
  24%{transform:translateY(-11px) scale(.95,1.06)}37%{transform:scale(1.04,.96)}}
@keyframes wb-shadow{0%,48%,100%{transform:scaleX(1);opacity:.22}24%{transform:scaleX(.72);opacity:.1}}
@keyframes wb-wave{0%,14%,76%,100%{transform:rotate(0)}26%,50%{transform:rotate(-18deg)}38%,62%{transform:rotate(12deg)}}
@keyframes wb-blink{0%,44%,56%,100%{transform:scaleY(1)}50%{transform:scaleY(.12)}}
@keyframes wb-sprout{0%,16%,68%,100%{transform:rotate(0)}28%{transform:rotate(-13deg)}42%{transform:rotate(11deg)}55%{transform:rotate(-6deg)}}
@media (prefers-reduced-motion:reduce){.wb-wrap,.wb-hop,.wb-shadow,.wb-arm,.wb-eyes,.wb-sprout{animation:none!important}}`;
    document.head.appendChild(s);
  }

  const BODY = 'M60 25C85 25 99 42 99 66C99 88 84 100 60 100C36 100 21 88 21 66C21 42 35 25 60 25Z';
  const STOPS = '<stop offset="0" stop-color="#c6f68d"/><stop offset=".55" stop-color="#58cc02"/><stop offset="1" stop-color="#2f8500"/>';
  const MASCOT_SVG = `
<svg class="wb-svg" viewBox="0 0 120 120" aria-hidden="true"><defs>
<radialGradient id="wbB" cx="38%" cy="28%" r="80%">${STOPS}</radialGradient>
<radialGradient id="wbL" cx="50%" cy="20%" r="90%">${STOPS}</radialGradient>
<radialGradient id="wbE" cx="50%" cy="75%" r="75%"><stop offset="0" stop-color="#31544a"/><stop offset=".55" stop-color="#0b1d18"/><stop offset="1" stop-color="#04100c"/></radialGradient>
<radialGradient id="wbC"><stop offset=".55" stop-color="#ff8fa3"/><stop offset="1" stop-color="#ff8fa3" stop-opacity="0"/></radialGradient>
<linearGradient id="wbR" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#e8ffd0" stop-opacity="0"/><stop offset="1" stop-color="#e8ffd0" stop-opacity=".75"/></linearGradient>
</defs>
<ellipse class="wb-shadow" cx="60" cy="108" rx="30" ry="4.5" fill="#04100c" opacity=".22"/>
<g class="wb-hop">
<g class="wb-sprout"><path d="M60 29Q58 21 60 16" stroke="#2f8500" stroke-width="4" stroke-linecap="round" fill="none"/>
<path d="M60 19C52 6 37 7 37 17C41 26 53 25 60 19Z" fill="url(#wbL)"/><path d="M60 17C66 3 83 4 84 13C81 23 68 24 60 17Z" fill="url(#wbL)"/>
<path d="M57 18Q50 14 42 16M63 16Q71 11 79 12" stroke="#f3ffe6" stroke-width="1" fill="none" opacity=".7" stroke-linecap="round"/></g>
<ellipse cx="45" cy="100" rx="11.5" ry="6.5" fill="#2f8500"/><ellipse cx="75" cy="100" rx="11.5" ry="6.5" fill="#2f8500"/>
<ellipse cx="22" cy="71" rx="9.5" ry="7" transform="rotate(-35 22 71)" fill="#2f8500"/>
<g class="wb-arm"><path d="M89 67Q102 59 104 45" stroke="#2f8500" stroke-width="14" stroke-linecap="round" fill="none"/><path d="M89 67Q102 59 104 45" stroke="#58cc02" stroke-width="10" stroke-linecap="round" fill="none"/><circle cx="102.5" cy="44" r="2.2" fill="#f3ffe6" opacity=".6"/></g>
<path d="${BODY}" fill="url(#wbB)"/><path d="${BODY}" fill="url(#wbR)" opacity=".55"/>
<ellipse cx="60" cy="85" rx="22" ry="11" fill="#f3ffe6" opacity=".28"/>
<ellipse cx="42" cy="38" rx="10" ry="5" transform="rotate(-30 42 38)" fill="#fff" opacity=".45"/><circle cx="33" cy="48" r="2" fill="#fff" opacity=".55"/>
<g class="wb-eyes"><ellipse cx="46" cy="60" rx="7.2" ry="8.2" fill="url(#wbE)"/><circle cx="48.4" cy="56.6" r="2.7" fill="#fff"/><circle cx="43.6" cy="63.6" r="1.3" fill="#fff" opacity=".85"/><ellipse cx="74" cy="60" rx="7.2" ry="8.2" fill="url(#wbE)"/><circle cx="76.4" cy="56.6" r="2.7" fill="#fff"/><circle cx="71.6" cy="63.6" r="1.3" fill="#fff" opacity=".85"/></g>
<ellipse cx="34" cy="71" rx="8" ry="5" fill="url(#wbC)"/><ellipse cx="86" cy="71" rx="8" ry="5" fill="url(#wbC)"/>
<path d="M53 70Q60 72 67 70Q66 79 60 79Q54 79 53 70Z" fill="#14300a"/><path d="M56 76.5Q60 73.5 64 76.5Q60 79.5 56 76.5Z" fill="#ff7b91"/>
</g></svg>`;

  let wbEl = null, wbTimer = 0;
  function clearMascot() {
    clearTimeout(wbTimer);
    if (wbEl) { wbEl.remove(); wbEl = null; }
  }
  function showMascot() {
    wbCss(); clearMascot();
    wbEl = mk('div', 'wb-ov');
    wbEl.setAttribute('role', 'status');
    const wrap = mk('div', 'wb-wrap');
    wrap.innerHTML = MASCOT_SVG;
    const pill = mk('div', 'wb-pill');
    pill.textContent = WB_TEXT;
    wrap.appendChild(pill);
    wbEl.appendChild(wrap);
    document.documentElement.appendChild(wbEl);
    wbTimer = setTimeout(clearMascot, WB_MS + 80);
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
    function resume() {
      if (ac.state === 'suspended' || ac.state === 'interrupted') ac.resume().catch(() => {});
    }
    // Play now, or once audio resumes. If the browser holds it back, drop it so it can't go off on a later tap.
    function whenRunning(fn) {
      if (!enabled || !init()) return;
      if (ac.state === 'running') { fn(); return; }
      const asked = Date.now();
      ac.resume().then(() => { if (enabled && Date.now() - asked < 800) fn(); }).catch(() => {});
    }
    // one enveloped oscillator
    function osc(f, t, dur, g, type, attack) {
      const o = ac.createOscillator(), e = ac.createGain();
      o.type = type || 'sine'; o.frequency.value = f;
      o.connect(e); e.connect(master);
      e.gain.setValueAtTime(0.0001, t);
      e.gain.exponentialRampToValueAtTime(g, t + (attack || 0.012));
      e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.start(t); o.stop(t + dur + 0.05);
    }
    function note(f, t, dur, g, type) {
      osc(f, t, dur, g, type);
      osc(f * 2, t, dur, g * 0.16);
    }
    // close chime
    function close() { whenRunning(closeNotes); }
    function closeNotes() {
      const n = 5, step = 0.07;
      const start = (rnd() * (SCALE.length - n + 1)) | 0, t0 = ac.currentTime + 0.02;
      for (let i = 0; i < n; i++) note(SCALE[start + i], t0 + i * step, i === n - 1 ? 1.6 : 0.9, 0.16 + i * 0.015);
      note(261.63, t0, 1.9, 0.13, 'triangle');
      note(2093, t0 + n * step, 0.7, 0.04);
      note(2637, t0 + n * step + 0.07, 0.8, 0.03);
    }
    // glass-bell voice: body, slightly detuned twin for shimmer, two fast-fading overtones for the "strike"
    function bell(f, t, dur, g) {
      osc(f, t, dur, g, 'sine', 0.006);
      osc(f * 1.004, t, dur * 0.85, g * 0.45, 'sine', 0.01);
      osc(f * 2, t, dur * 0.4, g * 0.22, 'sine', 0.004);
      osc(f * 3.01, t, 0.12, g * 0.1, 'sine', 0.003);
    }
    // leaving chime: fixed, always falling (G5, E5, C5, G4) over a soft low bed
    let lastLeave = 0;
    function open() {
      if (Date.now() - lastLeave < 500) return;   // manual + automatic calls for the same leave
      lastLeave = Date.now();
      whenRunning(openNotes);
    }
    function openNotes() {
      const t = ac.currentTime + 0.01;
      bell(783.99, t, 0.45, 0.17);
      bell(659.25, t + 0.085, 0.5, 0.17);
      bell(523.25, t + 0.17, 0.6, 0.18);
      bell(392.00, t + 0.27, 1.2, 0.21);
      osc(261.63, t + 0.27, 1.1, 0.12, 'triangle', 0.04);
      osc(130.81, t + 0.27, 1.0, 0.10, 'sine', 0.05);
    }

    function unlock() { if (init()) resume(); }
    addEventListener('pointerdown', unlock, { capture: true, passive: true });
    addEventListener('click', unlock, { capture: true, passive: true });
    return {
      close: close,
      open: open,
      set: function (on, v) { enabled = !!on; if (v != null && !isNaN(v)) { volume = Math.max(0, Math.min(1, +v)); if (master) master.gain.value = volume; } }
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
    setTimeout(() => whenVisible(fn), 150);      // wait again if hidden in the meantime
  });

  // Confetti from all sides + second wave, random praise word, close chime
  let waveTimer = 0;
  function celebrateBig() {
    whenVisible(() => {
      clearTimeout(waveTimer);               // a re-trigger replaces the pending second wave
      clearMascot();
      fireConfetti(COUNT);
      showWord();
      Snd.close();
      waveTimer = setTimeout(() => fireConfetti(COUNT2), 350);
    });
  }
  let lastWelcome = 0;
  function welcomeBack() {
    whenVisible(() => {
      if (Date.now() - lastWelcome < 500) return; // manual + automatic calls for the same return
      lastWelcome = Date.now();
      clearTimeout(waveTimer);
      clearWord();
      showMascot();
      Snd.close();
    });
  }

  /* ---------- Optional automatic leave / return ---------- */
  const AUTO = { tapWindowMs: 3000, minAwayMs: 1200, openCooldownMs: 1200, returnCooldownMs: 2500 };
  let autoOn = false, lastTapAt = 0, hiddenAt = 0, openFired = false, lastOpenAt = 0, lastReturnAt = 0;

  function handleLeave() {
    const now = Date.now();
    if (!hiddenAt) hiddenAt = now;
    if (now - lastOpenAt < AUTO.openCooldownMs) return;
    if (now - lastTapAt > AUTO.tapWindowMs) return;   // only when a tap caused the leave
    lastOpenAt = now; openFired = true;
    Snd.open();
  }
  function handleReturn() {
    if (!hiddenAt) return;
    const now = Date.now(), away = now - hiddenAt, hadOpen = openFired;
    hiddenAt = 0; openFired = false;
    if (!hadOpen || away < AUTO.minAwayMs || now - lastReturnAt < AUTO.returnCooldownMs) return;
    lastReturnAt = now;
    setTimeout(() => { if (!document.hidden) welcomeBack(); }, 150);
  }
  function enableAutoWelcome() {
    if (autoOn) return;
    autoOn = true;
    const tap = () => { lastTapAt = Date.now(); };
    document.addEventListener('pointerdown', tap, { capture: true, passive: true });
    document.addEventListener('click', tap, { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden) handleLeave(); else handleReturn(); });
    addEventListener('pagehide', handleLeave);
    addEventListener('pageshow', handleReturn);
  }

  /* ---------- Ad notice overlay ---------- */
  const AN_CSS = `
#ad-notice-overlay{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:radial-gradient(circle at 20% 15%,rgba(99,102,241,.28),transparent 55%),radial-gradient(circle at 80% 85%,rgba(236,72,153,.2),transparent 55%),radial-gradient(circle at 50% 50%,rgba(56,189,248,.12),transparent 60%),rgba(15,23,42,.84);font-family:${FONT};box-sizing:border-box}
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
    <div class="an-hand" aria-hidden="true">&#128070;</div>
  </div>
  <div class="an-caps" aria-hidden="true"><span class="an-c2">New tab = AD</span><span class="an-c3">Tap Back</span><span class="an-c4">&#9989; Done. Play.</span></div>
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

  // [extra] pre-build only the mascot styles while idle; confetti is built the first time it is used
  if (window.requestIdleCallback) requestIdleCallback(wbCss, { timeout: 3000 });
  else setTimeout(wbCss, 1500);

  window.showWelcomeBack = welcomeBack;
  window.adOpenedSound = Snd.open;
  window.adClosedSound = Snd.close;
  window.enableAutoWelcome = enableAutoWelcome;
  window.celebrate = celebrateBig;      // old name still works
  window.celebrateBig = celebrateBig;
  window.fireConfetti = fireConfetti;
  window.setFxHaptics = function () {}; // kept so old calls don't throw
  window.setFxSound = Snd.set;
  window.showAdNotice = showAdNotice;   // show the "ads can open" overlay; optional onOk callback
  window.hideAdNotice = hideAdNotice;   // close it from code
})();
