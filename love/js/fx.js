// 화면 효과(파티클)와 소리 — 전부 코드로 만든다. 이미지·음원 파일 없음.
'use strict';

// ───────── 파티클 ─────────
const FX = (() => {
  let cv, ctx, parts = [], modes = new Set(), last = 0, running = false, acc = {};
  const W = 1280, H = 720, R = Math.random;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function init(canvas) { cv = canvas; ctx = cv.getContext('2d'); }
  function kick() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(loop); } }
  function on(m) { modes.add(m); kick(); }
  function off(m) { modes.delete(m); if (m === 'gust') for (const p of parts) if (p.t === 'leaf') p.life = Math.min(p.life, R() * .45); }   // 바람(v7.2)은 그치면 잎도 바로 사라진다
  function clear(all) { modes.clear(); if (all) parts.length = 0; }   // all: 이미 날리던 입자까지 지운다(화면이 가려졌을 때만)

  const spawn = {
    sakura: () => ({ t: 'petal', x: R() * (W + 300) - 100, y: -20, vx: -30 - R() * 50, vy: 50 + R() * 60, r: 5 + R() * 6, a: R() * 6.28, va: 1 + R() * 3, sw: R() * 6.28, life: 20, col: R() < .5 ? '#ffc4d4' : '#ffe1ea' }),
    rain: () => ({ t: 'rain', x: R() * (W + 200), y: -30, vx: -120, vy: 900 + R() * 300, len: 14 + R() * 16, life: 2 }),
    bokeh: () => ({ t: 'bokeh', x: R() * W, y: H + 40, vx: -8 + R() * 16, vy: -12 - R() * 22, r: 10 + R() * 34, life: 16, max: 16, col: ['255,236,190', '255,200,220', '190,225,255'][Math.floor(R() * 3)] }),
    dust: () => ({ t: 'dust', x: R() * W, y: R() * H, vx: -6 + R() * 12, vy: -4 - R() * 8, r: 1 + R() * 2, life: 7, max: 7 }),
    firefly: () => ({ t: 'bokeh', x: R() * W, y: 300 + R() * 400, vx: -14 + R() * 28, vy: -10 + R() * 12, r: 3 + R() * 4, life: 6, max: 6, col: '255,244,170' }),
    confetti: () => ({ t: 'conf', x: R() * W, y: -20, vx: -40 + R() * 80, vy: 110 + R() * 130, w: 7 + R() * 7, h: 4 + R() * 5, a: R() * 6.28, va: -5 + R() * 10, sw: R() * 6.28, life: 9, col: ['#ff6f91', '#f6c56b', '#8ec5ff', '#b6f0a6', '#d6b8ff', '#ffffff'][Math.floor(R() * 6)] }),
    leaves: () => ({ t: 'leaf', x: R() * (W + 900) - 40, y: -24, vx: -90 - R() * 110, vy: 55 + R() * 70, r: 7 + R() * 7, a: R() * 6.28, va: -2.5 + R() * 5, sw: R() * 6.28, life: 16, col: ['#f08a3c', '#f6c56b', '#e2b23a', '#d9623a', '#8fbf5a', '#6aa84f'][Math.floor(R() * 6)] }),
    snow: () => { const r = 1.3 + R() * R() * 4; return { t: 'snow', x: R() * (W + 120) - 60, y: -10, vx: -12 + R() * 24, vy: 34 + r * 13 + R() * 16, r, sw: R() * 6.28, life: 30, al: .55 + R() * .4 }; },
    steam: () => { const l = 6 + R() * 3; return { t: 'steam', x: R() * W, y: H - 40 - R() * 180, vx: -8 + R() * 16, vy: -30 - R() * 28, r: 26 + R() * 34, sw: R() * 6.28, life: l, max: l }; },
    // v3.2: 수족관 물방울 · 노래방 음표 · 밤하늘 별 반짝임
    bubbles: () => ({ t: 'bub', x: R() * W, y: H + 20, vx: 0, vy: -40 - R() * 60, r: 3 + R() * 9, sw: R() * 6.28, life: 14 }),
    notes: () => ({ t: 'note', x: 80 + R() * (W - 160), y: H - 60 - R() * 160, vx: -20 + R() * 40, vy: -50 - R() * 40, r: 16 + R() * 12, sw: R() * 6.28, life: 4, max: 4, ch: R() < .5 ? '♪' : '♫', col: ['#ff8fb1', '#8ec5ff', '#ffe27a', '#b9f3c6'][Math.floor(R() * 4)] }),
    // v5.5 여름 날씨: 이슬비 · 천둥비 · 바닥 물결 · 바람에 날리는 초록 잎
    drizzle: () => ({ t: 'rain', x: R() * (W + 100), y: -20, vx: -40, vy: 520 + R() * 160, len: 7 + R() * 7, life: 3, al: .55, lw: 1.3 }),
    storm: () => ({ t: 'rain', x: R() * (W + 520), y: -40, vx: -360, vy: 1150 + R() * 350, len: 22 + R() * 24, life: 2, al: .7, lw: 2.2 }),
    ripple: () => { const y = 505 + R() * 205; return { t: 'rip', x: R() * W, y, vx: 0, vy: 0, r: 5 + (y - 500) * .085 + R() * 6, life: .75, max: .75 }; },
    gust: () => ({ t: 'leaf', x: W + 40 + R() * 200, y: R() * H * .8 - 60, vx: -190 - R() * 170, vy: 24 + R() * 46, r: 5 + R() * 6, a: R() * 6.28, va: -4 + R() * 8, sw: R() * 6.28, life: 9, col: ['#7fbf5a', '#a6d46e', '#5fa04a', '#c9e38a'][Math.floor(R() * 4)] }),
    stars: () => ({ t: 'twk', x: R() * W, y: R() * H * .45, vx: 0, vy: 0, r: 1 + R() * 2.2, life: 3 + R() * 3, max: 6 }),
  };
  const rate = { bubbles: 4, notes: 2.4, stars: 5, sakura: 9, rain: 170, bokeh: 2.2, dust: 2.2, firefly: 3, confetti: 24, leaves: 7, snow: 14, steam: 3.2, drizzle: 150, storm: 300, ripple: 26, gust: 4.5 };

  function burst(x, y, kind = 'heart', n = 14) {
    if (reduce) n = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) {
      const a = R() * 6.28, sp = 60 + R() * 220;
      parts.push({ t: kind, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120, r: 7 + R() * 9, life: .9 + R() * .7, max: 1.6, g: 260, col: kind === 'heart' ? ['#ff5c7f', '#ff8fa8', '#ffc4d4'][i % 3] : ['#ffe27a', '#ffffff', '#9fe0ff'][i % 3], a: R() * 6.28 });
    }
    kick();
  }
  function firework(x, y) {
    const hue = Math.floor(R() * 360), n = reduce ? 26 : 70;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.28 + R() * .1, sp = 120 + R() * 190;
      parts.push({ t: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1.3 + R() * .6, max: 1.9, g: 70, col: `hsl(${hue + R() * 40},95%,${60 + R() * 25}%)`, r: 2.4 });
    }
    kick();
  }

  function heartPath(c, x, y, s) {
    c.beginPath(); c.moveTo(x, y + s * .3);
    c.bezierCurveTo(x, y - s * .3, x - s, y - s * .3, x - s, y + s * .15);
    c.bezierCurveTo(x - s, y + s * .6, x - s * .3, y + s * .9, x, y + s * 1.2);
    c.bezierCurveTo(x + s * .3, y + s * .9, x + s, y + s * .6, x + s, y + s * .15);
    c.bezierCurveTo(x + s, y - s * .3, x, y - s * .3, x, y + s * .3); c.fill();
  }

  function loop(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    for (const m of modes) {
      if (m === 'fireworks') { acc.fw = (acc.fw || 0) + dt; if (acc.fw > (reduce ? 1.6 : .75)) { acc.fw = 0; firework(140 + R() * 1000, 70 + R() * 260); } continue; }
      acc[m] = (acc[m] || 0) + dt * rate[m] * (reduce ? .35 : 1);
      while (acc[m] >= 1) { acc[m]--; parts.push(spawn[m]()); }
    }
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.g) p.vy += p.g * dt;
      const k = p.max ? Math.max(0, Math.min(1, p.life / p.max)) : 1;
      if (p.t === 'petal') { p.sw += dt * 2; p.a += p.va * dt; p.x += Math.sin(p.sw) * 30 * dt; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.col; ctx.globalAlpha = .9; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * .55, 0, 0, 6.28); ctx.fill(); ctx.restore(); if (p.y > H + 20) p.life = 0; }
      else if (p.t === 'rain') { ctx.strokeStyle = `rgba(200,225,255,${p.al || .55})`; ctx.lineWidth = p.lw || 1.6; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.vx * .016 * (p.len / 14), p.y + p.len); ctx.stroke(); if (p.y > H) p.life = 0; }
      else if (p.t === 'bokeh') { const al = Math.sin(k * Math.PI) * .5; const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); g.addColorStop(0, `rgba(${p.col},${al})`); g.addColorStop(1, `rgba(${p.col},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill(); }
      else if (p.t === 'dust') { ctx.fillStyle = `rgba(255,255,255,${Math.sin(k * Math.PI) * .4})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill(); }
      else if (p.t === 'conf') { p.sw += dt * 6; p.a += p.va * dt; p.x += Math.sin(p.sw * .4) * 40 * dt; const f = Math.cos(p.sw); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.col; ctx.globalAlpha = .95; ctx.fillRect(-p.w / 2, -p.h * f / 2, p.w, p.h * f); ctx.restore(); if (p.y > H + 20) p.life = 0; }
      else if (p.t === 'leaf') { p.sw += dt * 2.4; p.a += p.va * dt * (.6 + .4 * Math.sin(p.sw)); p.y += Math.sin(p.sw) * 22 * dt; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.col; ctx.globalAlpha = .92; ctx.beginPath(); ctx.moveTo(-p.r, 0); ctx.quadraticCurveTo(0, -p.r * .8, p.r, 0); ctx.quadraticCurveTo(0, p.r * .8, -p.r, 0); ctx.fill(); ctx.strokeStyle = 'rgba(90,60,20,.45)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-p.r * .7, 0); ctx.lineTo(p.r * 1.3, 0); ctx.stroke(); ctx.restore(); if (p.y > H + 30 || p.x < -40) p.life = 0; }
      else if (p.t === 'snow') { p.sw += dt * (1 + p.r * .2); p.x += Math.sin(p.sw) * 16 * dt; ctx.fillStyle = `rgba(255,255,255,${p.al})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill(); if (p.y > H + 10) p.life = 0; }
      else if (p.t === 'steam') { p.sw += dt * .8; p.x += Math.sin(p.sw) * 10 * dt; const rr = p.r * (1 + (1 - k) * 1.2), al = Math.sin(k * Math.PI) * .3; ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1, 1.6); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rr); g.addColorStop(0, `rgba(255,255,255,${al})`); g.addColorStop(.5, `rgba(255,255,255,${al * .4})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rr, 0, 6.28); ctx.fill(); ctx.restore(); }
      else if (p.t === 'bub') { p.sw += dt * 2; p.x += Math.sin(p.sw) * 14 * dt; ctx.strokeStyle = 'rgba(210,240,255,.55)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(p.x - p.r * .35, p.y - p.r * .35, p.r * .25, 0, 6.28); ctx.fill(); if (p.y < -20) p.life = 0; }
      else if (p.t === 'note') { p.sw += dt * 3; p.x += Math.sin(p.sw) * 20 * dt; ctx.globalAlpha = Math.sin(k * Math.PI) * .85; ctx.fillStyle = p.col; ctx.font = `bold ${p.r}px sans-serif`; ctx.fillText(p.ch, p.x, p.y); ctx.globalAlpha = 1; }
      else if (p.t === 'rip') { ctx.strokeStyle = `rgba(215,235,255,${k * .5})`; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * (1.25 - k), p.r * (1.25 - k) * .32, 0, 0, 6.28); ctx.stroke(); }
      else if (p.t === 'twk') { ctx.fillStyle = `rgba(255,250,225,${Math.sin(k * Math.PI) * .85})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill(); }
      else if (p.t === 'heart') { ctx.globalAlpha = k; ctx.fillStyle = p.col; heartPath(ctx, p.x, p.y, p.r * (.6 + k * .6)); ctx.globalAlpha = 1; }
      else if (p.t === 'star') { ctx.globalAlpha = k; ctx.fillStyle = p.col; p.a += dt * 4; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.beginPath(); for (let i = 0; i < 8; i++) { const rr = i % 2 ? p.r * .4 : p.r; ctx.lineTo(Math.cos(i * .785) * rr, Math.sin(i * .785) * rr); } ctx.fill(); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.t === 'spark') { ctx.globalAlpha = k; ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (.5 + k), 0, 6.28); ctx.fill(); ctx.globalAlpha = 1; p.vx *= .985; p.vy *= .985; }
    }
    parts = parts.filter(p => p.life > 0);
    if (parts.length || modes.size) requestAnimationFrame(loop); else { running = false; ctx.clearRect(0, 0, W, H); }
  }
  return { init, on, off, clear, burst, firework, has: m => modes.has(m), modes: () => [...modes] };
})();

// ───────── 소리 ─────────
const SND = (() => {
  // 배경음(v3.1): assets/audio/bgm/<이름>.ogg 를 반복 재생하고, 바꿀 때 1.5초 크로스페이드.
  // 음원을 못 불러오면(파일 없음·브라우저가 OGG 미지원 등) 같은 이름의 Web Audio 합성 음악으로 대신한다.
  // 음량: master(소리 켜기/끄기) ← musicVol(배경음 크기) · sfxGain(효과음 크기) 따로
  let ac, master, bgmGain, musicVol, sfxGain, mood = null, cur = null, want = 0;
  const BGM_DIR = 'assets/audio/bgm/', FADE = 1.5, FILE_LV = .75, raw = {}, dec = new Map(), bad = {};
  // 주제가(보컬, 3분대): 통째로 풀면 용량이 커서 <audio>로 흘려 받으며 재생. 실패하면 fb 합성 음악
  const SONGS = { op: { fb: 'love', lv: .55, t: '오늘은 누구와' }, ed: { fb: 'love', lv: .55, t: '사진 한 장만 더' } }, els = {};
  const st = { on: true, bgm: .5, sfx: .7 };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);

  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    master = ac.createGain(); master.gain.value = st.on ? 1 : 0; master.connect(ac.destination);
    musicVol = ac.createGain(); musicVol.gain.value = st.bgm; musicVol.connect(master);
    bgmGain = ac.createGain(); bgmGain.gain.value = .5; sfxGain = ac.createGain(); sfxGain.gain.value = st.sfx;   // bgmGain: 합성 음악 입구
    const dl = ac.createDelay(); dl.delayTime.value = .31; const fb = ac.createGain(); fb.gain.value = .26; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
    bgmGain.connect(lp); lp.connect(musicVol); lp.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(musicVol);
    sfxGain.connect(master);
    document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else ac.resume(); });
    if (mood) { const m = mood; mood = null; bgm(m); }
    if (ambName) ambPlay(ambName);
  }
  function tone(dest, f, t, dur, type = 'sine', vol = .2, slide = 0) {
    if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + .05);
  }
  function noise(t, dur, vol, f = 1800) {
    if (!ac) return;
    const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = ac.createBufferSource(), g = ac.createGain(), fl = ac.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = f;
    s.buffer = b; g.gain.value = vol; s.connect(fl); fl.connect(g); g.connect(sfxGain); s.start(t);
  }
  const SFX = {
    click: t => tone(sfxGain, 760 * (.95 + Math.random() * .1), t, .07, 'triangle', .12, .8),
    tick: t => tone(sfxGain, 1300 * (.9 + Math.random() * .2), t, .025, 'sine', .025),
    choice: t => { tone(sfxGain, 660, t, .1, 'triangle', .14); tone(sfxGain, 990, t + .07, .16, 'triangle', .14); },
    heart: t => [0, 4, 7, 12].forEach((n, i) => tone(sfxGain, hz(76 + n), t + i * .07, .4, 'sine', .13)),
    down: t => [0, -3, -7].forEach((n, i) => tone(sfxGain, hz(64 + n), t + i * .1, .3, 'triangle', .1)),
    pop: t => tone(sfxGain, 420, t, .12, 'sine', .18, 2.2),
    notify: t => { tone(sfxGain, hz(88), t, .18, 'sine', .14); tone(sfxGain, hz(93), t + .12, .3, 'sine', .14); },
    whoosh: t => noise(t, .35, .16, 900),
    stamp: t => { tone(sfxGain, 120, t, .18, 'sine', .4, .5); noise(t, .08, .25, 500); },
    shock: t => { tone(sfxGain, 200, t, .25, 'sawtooth', .1, .4); noise(t, .12, .12, 300); },
    boom: t => { tone(sfxGain, 90, t, .5, 'sine', .3, .4); noise(t, .5, .14, 1200); },
    fanfare: t => [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => tone(sfxGain, hz(72 + n), t + i * .09, .5, 'triangle', .1)),
    page: t => noise(t, .16, .1, 2600),
    coin: t => { tone(sfxGain, hz(95), t, .08, 'square', .06); tone(sfxGain, hz(100), t + .07, .22, 'square', .06); },
    door: t => { tone(sfxGain, hz(91), t, .5, 'sine', .1); tone(sfxGain, hz(87), t + .18, .6, 'sine', .1); },
    type: t => [0, .06, .13, .2, .26].forEach(d => noise(t + d, .03, .08, 3200)),
    ring: t => [0, .16, .32].forEach(d => { tone(sfxGain, hz(84), t + d, .12, 'sine', .12); tone(sfxGain, hz(88), t + d + .06, .1, 'sine', .1); }),
    // v3.2 새 효과음
    shutter: t => { noise(t, .03, .3, 4200); noise(t + .07, .05, .22, 2600); tone(sfxGain, 2200, t, .02, 'square', .03); },
    vibrate: t => [0, .5].forEach(d => [0, .07, .14, .21].forEach(e => tone(sfxGain, 150, t + d + e, .06, 'sawtooth', .05))),
    chime: t => [0, 4, 7, 11].forEach((n, i) => tone(sfxGain, hz(84 + n), t + i * .11, 1.1, 'sine', .07)),
    ding: t => { tone(sfxGain, hz(88), t, 1.2, 'sine', .12); tone(sfxGain, hz(100), t, .8, 'sine', .04); },
    steps: t => [0, .32, .64, .96].forEach((d, i) => { noise(t + d, .07, .2, 380 + (i % 2) * 90); tone(sfxGain, 90, t + d, .06, 'sine', .12); }),
    clink: t => { tone(sfxGain, 2630, t, .45, 'sine', .07); tone(sfxGain, 3510, t + .004, .3, 'sine', .05); tone(sfxGain, 2790, t + .12, .4, 'sine', .05); },
    pour: t => { noise(t, .7, .14, 1100); noise(t + .1, .6, .1, 2200); },
    applause: t => { for (let i = 0; i < 46; i++) noise(t + Math.random() * 1.6, .025, .12 + Math.random() * .1, 1400 + Math.random() * 2000); },
    heartbeat: t => [0, .2, .9, 1.1].forEach((d, i) => tone(sfxGain, i % 2 ? 52 : 60, t + d, .16, 'sine', i % 2 ? .3 : .42, .7)),
    sparkle: t => [0, 5, 9, 12, 17].forEach((n, i) => tone(sfxGain, hz(91 + n), t + i * .045, .3, 'sine', .05)),
    rustle: t => [0, .08, .17].forEach(d => noise(t + d, .12, .1, 3000 + Math.random() * 1500)),
    msg: t => { tone(sfxGain, hz(83), t, .09, 'sine', .12); tone(sfxGain, hz(90), t + .09, .16, 'sine', .12); },
    gulp: t => { tone(sfxGain, 300, t, .12, 'sine', .2, .45); tone(sfxGain, 260, t + .2, .1, 'sine', .14, .5); },
    knock: t => [0, .18].forEach(d => { tone(sfxGain, 180, t + d, .08, 'sine', .35, .6); noise(t + d, .04, .15, 700); }),
    sigh: t => noise(t, .9, .07, 600),
    thunder: t => { noise(t, .5, .2, 260); noise(t + .18, 1.5, .26, 110); noise(t + .7, 1.9, .16, 75); tone(sfxGain, 58, t, 1.6, 'sine', .16, .6); },   // v5.5
  };
  const blip = (f, type) => { if (ac && st.on) tone(sfxGain, f * (.97 + Math.random() * .06), ac.currentTime, .05, type || 'sine', type === 'triangle' ? .05 : .06); };   // v7.1
  function sfx(name) { if (!ac || !st.on) return; (SFX[name] || SFX.click)(ac.currentTime); }

  // 배경음: 코드 진행 + 아르페지오를 그때그때 예약한다.
  const MOODS = {
    calm: { bpm: 92, wave: 'triangle', chords: [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]], pat: [0, 2, 1, 3, 2, 1, 3, 2], oct: 12 },
    love: { bpm: 74, wave: 'sine', chords: [[53, 57, 60, 64], [55, 59, 62, 67], [52, 55, 59, 62], [57, 60, 64, 67]], pat: [0, 1, 2, 3, 2, 3, 1, 2], oct: 12, bell: 1 },
    night: { bpm: 64, wave: 'sine', chords: [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 67]], pat: [0, 2, 3, 2, 1, 2, 3, 1], oct: 12 },
    fun: { bpm: 126, wave: 'square', chords: [[60, 64, 67, 72], [65, 69, 72, 77], [67, 71, 74, 79], [60, 64, 67, 72]], pat: [0, 2, 1, 2, 3, 2, 1, 2], oct: 0, vol: .5 },
    tense: { bpm: 104, wave: 'triangle', chords: [[50, 53, 57, 62], [46, 50, 53, 58], [43, 46, 50, 55], [45, 49, 52, 57]], pat: [0, 0, 2, 0, 1, 0, 3, 0], oct: 12 },
    jazz: { bpm: 84, wave: 'triangle', chords: [[50, 53, 57, 60], [55, 59, 62, 65], [48, 52, 55, 59], [57, 61, 64, 67]], pat: [0, 3, 1, 2, 3, 1, 2, 0], oct: 12, swing: .34 },
    rain: { bpm: 70, wave: 'sine', chords: [[57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67], [52, 55, 59, 64]], pat: [0, 2, 3, 1, 2, 3, 1, 2], oct: 12, bell: 1, vol: .8 },
    morning: { bpm: 108, wave: 'triangle', chords: [[60, 64, 67, 72], [62, 65, 69, 74], [65, 69, 72, 77], [67, 71, 74, 79]], pat: [0, 1, 2, 1, 3, 2, 1, 2], oct: 12, vol: .8 },
    // v3.2 장소·상황 곡(파일을 못 불러올 때의 합성 대체)
    title: { bpm: 120, wave: 'triangle', chords: [[62, 66, 69, 74], [59, 62, 66, 71], [55, 59, 62, 67], [57, 61, 64, 69]], pat: [0, 1, 2, 3, 2, 1, 3, 2], oct: 12, bell: 1, vol: .8 },
    office: { bpm: 104, wave: 'triangle', chords: [[53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62], [57, 60, 64, 67]], pat: [0, 2, 1, 3, 2, 1, 3, 2], oct: 12, vol: .8 },
    cafe: { bpm: 88, wave: 'sine', chords: [[62, 66, 69, 73], [59, 62, 66, 69], [52, 55, 59, 62], [57, 61, 64, 67]], pat: [0, 2, 1, 3, 2, 3, 1, 2], oct: 12, swing: .3 },
    home: { bpm: 72, wave: 'sine', chords: [[60, 64, 67, 74], [55, 59, 62, 67], [57, 60, 64, 67], [53, 57, 60, 64]], pat: [0, 1, 2, 3, 2, 1, 3, 2], oct: 12, bell: 1 },
    walk: { bpm: 96, wave: 'triangle', chords: [[55, 59, 62, 67], [50, 54, 57, 62], [52, 55, 59, 64], [48, 52, 55, 60]], pat: [0, 1, 2, 1, 3, 2, 1, 2], oct: 12 },
    cinema: { bpm: 66, wave: 'sine', chords: [[57, 60, 64, 71], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 67]], pat: [0, 2, 3, 2, 1, 2, 3, 1], oct: 12, bell: 1 },
    overtime: { bpm: 78, wave: 'triangle', chords: [[52, 55, 59, 62], [48, 52, 55, 59], [57, 60, 64, 67], [59, 63, 66, 69]], pat: [0, 2, 1, 3, 2, 1, 3, 2], oct: 12, vol: .8 },
    sad: { bpm: 64, wave: 'sine', chords: [[57, 60, 64, 69], [53, 57, 60, 65], [48, 52, 55, 60], [52, 56, 59, 64]], pat: [0, 2, 3, 2, 1, 2, 3, 1], oct: 12 },
    weekend: { bpm: 116, wave: 'triangle', chords: [[60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]], pat: [0, 1, 2, 3, 2, 1, 3, 2], oct: 12, bell: 1, vol: .8 },
    party: { bpm: 122, wave: 'triangle', chords: [[60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]], pat: [0, 1, 2, 3, 2, 3, 1, 3], oct: 12, bell: 1 },
  };
  // 합성 음악 한 곡 = 자기 음량(g)과 예약 타이머를 가진 하나의 인스턴스 → 크로스페이드가 가능하다
  function schedule(inst) {
    if (!ac) return;
    const m = MOODS[inst.name], sp = 60 / m.bpm / 2, bgmGain = inst.g;
    let { step, nextT } = inst;
    while (nextT < ac.currentTime + .25) {
      const bar = Math.floor(step / 8) % m.chords.length, i = step % 8, ch = m.chords[bar], v = (m.vol || 1);
      const sw = m.swing && i % 2 ? sp * m.swing : 0, t = nextT + sw;
      tone(bgmGain, hz(ch[m.pat[i]] + m.oct), t, sp * 1.8, m.wave, .09 * v);
      if (i === 0) { tone(bgmGain, hz(ch[0] - 12), t, sp * 7.5, 'sine', .16); ch.forEach(n => tone(bgmGain, hz(n), t, sp * 7.8, 'sine', .035)); }
      if (i === 4) tone(bgmGain, hz(ch[2] - 12), t, sp * 3.5, 'sine', .1);
      if (m.bell && (step % 16 === 6 || step % 16 === 13)) tone(bgmGain, hz(ch[(step >> 3) % 4] + 24), t, sp * 4, 'sine', .05);
      step++; nextT += sp;
    }
    inst.step = step; inst.nextT = nextT;
  }
  const ramp = (g, v) => { const t = ac.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(v, t + FADE); };
  function fadeOutCur() {
    const c = cur; cur = null; if (!c) return;
    ramp(c.g, 0);
    if (c.src) { try { c.src.stop(ac.currentTime + FADE + .05); } catch (e) { /* 이미 멈춤 */ } }
    setTimeout(() => { if (c.timer) clearInterval(c.timer); if (c.el && (!cur || cur.el !== c.el)) c.el.pause(); if (c.node) { try { c.node.disconnect(c.g); } catch (e) { /* */ } } c.g.disconnect(); }, FADE * 1000 + 120);
  }
  function startSynth(name) {
    const g = ac.createGain(); g.gain.value = 0; g.connect(bgmGain);
    const inst = { name, g, step: 0, nextT: ac.currentTime + .08, kind: 'synth', at: ac.currentTime };
    inst.timer = setInterval(() => schedule(inst), 60); schedule(inst);
    cur = inst; ramp(g, 1);
  }
  function startSong(name) {
    const S = SONGS[name];
    let e = els[name];
    if (!e) { e = els[name] = { el: new Audio() }; e.el.preload = 'auto'; e.el.loop = true; e.el.src = BGM_DIR + name + '.ogg'; e.node = ac.createMediaElementSource(e.el); }
    const g = ac.createGain(); g.gain.value = 0; e.node.connect(g); g.connect(musicVol);
    const c = { name, g, kind: 'song', at: ac.currentTime, el: e.el, node: e.node };
    const fail = err => { if (bad[name]) return; bad[name] = String(err && err.message || err || 'error'); console.warn('[BGM] 주제가를 불러오지 못해 합성 음악으로 대신합니다:', name, bad[name]); if (cur === c) { fadeOutCur(); startSynth(S.fb); } };
    e.el.onerror = () => fail(e.el.error && ('media ' + e.el.error.code));
    try { e.el.currentTime = 0; } catch (er) { /* 아직 못 받음 */ }
    const p = e.el.play(); if (p && p.catch) p.catch(fail);
    cur = c; ramp(g, S.lv);
  }
  function startFile(name, buf) {
    const g = ac.createGain(); g.gain.value = 0; g.connect(musicVol);
    const src = ac.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(g); src.start();
    cur = { name, g, src, kind: 'file', at: ac.currentTime, len: buf.duration }; ramp(g, FILE_LV);
  }
  // 받아 둔 원본(압축)은 모두, 풀어 둔 소리(용량 큼)는 최근 3곡만 남긴다
  async function load(name) {
    if (dec.has(name)) { const b = dec.get(name); dec.delete(name); dec.set(name, b); return b; }
    raw[name] = raw[name] || fetch(BGM_DIR + name + '.ogg').then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); });
    let ab; try { ab = await raw[name]; } catch (e) { delete raw[name]; throw e; }
    const buf = await new Promise((res, rej) => { const p = ac.decodeAudioData(ab.slice(0), res, rej); if (p && p.catch) p.catch(rej); });
    dec.set(name, buf);
    for (const k of dec.keys()) { if (dec.size <= 3) break; if (k !== name && (!cur || cur.name !== k)) dec.delete(k); }
    return buf;
  }
  async function play(name) {
    const tk = ++want;
    if (SONGS[name] && location.protocol === 'file:') bad[name] = bad[name] || 'file://';   // 파일로 열면 <audio> 소리를 Web Audio 로 못 받는다
    if (SONGS[name]) { fadeOutCur(); if (bad[name]) startSynth(SONGS[name].fb); else startSong(name); return; }
    if (!bad[name]) {
      try { const buf = await load(name); if (tk !== want) return; fadeOutCur(); startFile(name, buf); return; }
      catch (e) { bad[name] = String(e && e.message || e); console.warn('[BGM] 음원을 불러오지 못해 합성 음악으로 대신합니다:', name, bad[name]); }
      if (tk !== want) return;
    }
    fadeOutCur(); startSynth(name);
  }
  function bgm(name) {
    if (name === 'off' || !(MOODS[name] || SONGS[name])) { mood = null; want++; if (ac) fadeOutCur(); return; }
    if (mood === name) return;           // 같은 곡을 다시 부르면 처음부터 다시 틀지 않는다
    mood = name;
    if (!ac) return;                     // 첫 입력(init) 전에는 이름만 기억했다가 init 에서 튼다
    play(name);
  }
  function set(k, v) {
    st[k] = v;
    if (!ac) return;
    master.gain.value = st.on ? 1 : 0; musicVol.gain.value = st.bgm; sfxGain.gain.value = st.sfx;
  }
  // 장소 환경음(v3.2): assets/audio/amb/<이름>.ogg 를 배경음 밑에 은은하게 깐다. 효과음 크기를 따른다.
  // 못 불러오면 조용히 건너뛴다(합성 대체 없음).
  const AMB_DIR = 'assets/audio/amb/', AMB_LV = .5, ambDec = new Map(), ambBad = {};
  let ambName = null, ambCur = null, ambWant = 0;
  async function ambLoad(name) {
    if (ambDec.has(name)) return ambDec.get(name);
    const r = await fetch(AMB_DIR + name + '.ogg'); if (!r.ok) throw new Error('HTTP ' + r.status);
    const ab = await r.arrayBuffer();
    const buf = await new Promise((res, rej) => { const p = ac.decodeAudioData(ab, res, rej); if (p && p.catch) p.catch(rej); });
    ambDec.set(name, buf);
    for (const k of ambDec.keys()) { if (ambDec.size <= 2) break; if (k !== name) ambDec.delete(k); }
    return buf;
  }
  function ambStop() {
    const c = ambCur; ambCur = null; if (!c) return;
    ramp(c.g, 0); try { c.src.stop(ac.currentTime + FADE + .05); } catch (e) { /* */ }
    setTimeout(() => c.g.disconnect(), FADE * 1000 + 150);
  }
  async function ambPlay(name) {
    const tk = ++ambWant;
    if (!name || ambBad[name]) { ambStop(); return; }
    let buf; try { buf = await ambLoad(name); } catch (e) { ambBad[name] = String(e && e.message || e); console.warn('[AMB] 환경음을 불러오지 못해 건너뜁니다:', name, ambBad[name]); if (tk === ambWant) ambStop(); return; }
    if (tk !== ambWant) return;
    ambStop();
    const g = ac.createGain(); g.gain.value = 0; g.connect(sfxGain);
    const src = ac.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(g);
    src.start(0, Math.random() * buf.duration);   // 매번 다른 지점부터
    ambCur = { name, g, src }; ramp(g, AMB_LV);
  }
  function amb(name) {
    name = name || null;
    if (ambName === name) return;
    ambName = name;
    if (ac) ambPlay(name);
  }
  const status = () => ({ amb: ambName, ambOn: ambCur && ambCur.name, ambBad: { ...ambBad }, mood, playing: cur && cur.name, lv: cur ? +cur.g.gain.value.toFixed(3) : 0, kind: cur && cur.kind, at: cur && cur.at, len: cur && cur.len, loop: !!(cur && (cur.src ? cur.src.loop : cur.el && cur.el.loop)), pos: cur && cur.el ? +cur.el.currentTime.toFixed(2) : null, bad: { ...bad }, cached: [...dec.keys()], ac: ac && ac.state, vol: ac ? { master: master.gain.value, music: musicVol.gain.value, sfx: sfxGain.gain.value } : null });
  return { init, sfx, blip, bgm, amb, set, st, mood: () => mood, status, SONGS, SFX_NAMES: () => Object.keys(SFX) };
})();
