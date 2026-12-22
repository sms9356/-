    /* ---- 공통 그림 도구(art/p3-kit/kit.js 를 블록마다 끼워 넣음 · 이 업무 안에서만 쓰는 지역 이름) ---- */
    const W = 852, H = 548, PH = 430, PF = 538, TST = window.__@ID@Test || null;
    let sd = TST && TST.seed ? TST.seed : 0; const R = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random; if (sd) for (let k = 0; k < 4; k++) R();
    const RI = (a, b) => a + Math.floor(R() * (b - a + 1)), mixA = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const SNAME = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' }, SIDS = Object.keys(SNAME);
    let mi = TST && TST.map ? Math.max(0, MAPS.findIndex(m => m.id === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map) && mi === G.@ID@.lastMap) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; G.@ID@.lastMap = mi; const M = MAPS[mi];
    let ds = 37 + mi * 89; const rr = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; };
    const FACES = {}; for (const f of ['idle', 'smug', 'sus', 'angry', 'shock']) { const im = new Image(); im.src = BOSS_FACE[f] || BOSS_FACE.idle; FACES[f] = im; }
/*@MKBUST*/
    for (const f in FACES) { const go = () => bustOf(FACES[f], f, BUSTD, BUSTH); if (FACES[f].complete && FACES[f].naturalWidth) go(); else FACES[f].addEventListener('load', go, { once: true }); }
    if (!document.getElementById('@@-css')) document.head.append(h('style', { id: '@@-css' }, `
.@@{position:absolute;inset:0;overflow:hidden;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:manipulation;color:#fff}
.@@-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.@@-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 52%,rgba(0,0,0,0) 58%,rgba(8,8,16,.42) 100%)}
.@@-vig.hurry{animation:@@Hurry .7s ease-in-out infinite alternate}
@keyframes @@Hurry{from{box-shadow:inset 0 0 0 0 rgba(255,40,40,0)}to{box-shadow:inset 0 0 70px 10px rgba(255,40,40,.55)}}
.@@-flash{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .4s}
.@@-flash.ok{background:radial-gradient(ellipse at 50% 55%,rgba(255,244,200,.95),rgba(255,230,150,.25) 60%,rgba(255,230,150,0))}
.@@-flash.bad{background:rgba(255,50,40,.42)}
.@@-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.@@-tag b{display:block;font-size:15px;color:#ffd36b}
.@@-st{position:absolute;right:12px;top:10px;padding:7px 12px;border-radius:10px;background:rgba(16,14,12,.78);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:14px;white-space:nowrap;pointer-events:none}
.@@-st.hot{background:rgba(160,110,10,.92);color:#fff6c8;box-shadow:0 0 0 2px #ffd36b inset}
.@@-st.ok{background:rgba(30,120,60,.92);color:#eaffe8;box-shadow:0 0 0 2px #8affa0 inset}
.@@-st.bad{background:rgba(150,30,30,.92);color:#ffe8e8;box-shadow:0 0 0 2px #ff8a8a inset}
.@@-b{position:absolute;margin:0;padding:0;border:0;border-radius:12px;background:transparent;color:transparent;cursor:pointer;font-size:1px;touch-action:manipulation}
.@@-b:focus{outline:none}.@@-b:focus-visible{outline:3px solid #ffd36b;outline-offset:1px}
`));
    root.classList.add('@@');
    const cv = h('canvas', { class: '@@-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d'), flashEl = h('div', { class: '@@-flash' }), vigEl = h('div', { class: '@@-vig' }), stEl = h('div', { class: '@@-st' }, ''), tagEl = h('div', { class: '@@-tag' }, h('b', null, M.name), TAG);
    root.append(cv, vigEl, flashEl, tagEl, stEl);
    const hot = (x, y, w, hh, label, attr) => { const b = h('button', Object.assign({ class: '@@-b', type: 'button', 'aria-label': label, style: `left:${x}px;top:${y}px;width:${w}px;height:${hh}px` }, attr || {}), label); root.append(b); return b; };
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = Math.ceil(w * 2); k.height = Math.ceil(hh * 2); const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };
    const F = (q, px, wt) => { q.font = `${wt || 900} ${px}px 'Galmuri11',sans-serif`; };
    const G2 = (q, y0, y1, cols) => { const gr = q.createLinearGradient(0, y0, 0, y1); cols.forEach((cc, i) => gr.addColorStop(i / (cols.length - 1), cc)); return gr; }, GX = (q, x0, x1, cols) => { const gr = q.createLinearGradient(x0, 0, x1, 0); cols.forEach((cc, i) => gr.addColorStop(i / (cols.length - 1), cc)); return gr; };
    const RR = (q, x, y, w, hh, r, f, s, lw) => { q.beginPath(); q.roundRect(x, y, w, hh, r); if (f) { q.fillStyle = f; q.fill(); } if (s) { q.strokeStyle = s; q.lineWidth = lw || 2; q.stroke(); } };
    const TX = (q, s, x, y, px, col, al, wt) => { F(q, px, wt); q.textAlign = al || 'center'; q.textBaseline = 'middle'; q.fillStyle = col; q.fillText(s, x, y); q.textBaseline = 'alphabetic'; };
    const OT = (q, s, x, y, px, col, lw) => { F(q, px); q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.lineWidth = lw || 6; q.strokeStyle = '#141210'; q.strokeText(s, x, y); q.fillStyle = col; q.fillText(s, x, y); q.textBaseline = 'alphabetic'; };
    const glowOf = (r1, g1, b1) => { const [k, q] = mk(64, 64), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${r1},${g1},${b1},.95)`); gr.addColorStop(1, `rgba(${r1},${g1},${b1},0)`); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return k; };
    const glowW = glowOf(255, 236, 180), glowG = glowOf(110, 255, 150), glowR = glowOf(255, 70, 50);
    let t = 0, endT = 0, shk = 0, OX = 0, OY = 0, hurry = false, lastSt = '';
    const sparks = [], rings = [], conf = [], pops = [], amb = []; for (let i = 0; i < 26; i++) amb.push({ x: Math.random(), y: Math.random(), ph: Math.random() * 6, v: 6 + Math.random() * 12 });
    const setSt = (s, cl) => { const k = s + '|' + (cl || ''); if (k === lastSt) return; lastSt = k; stEl.textContent = s; stEl.className = '@@-st' + (cl ? ' ' + cl : ''); };
    const flash2 = cl => { flashEl.className = '@@-flash ' + cl; flashEl.style.opacity = '1'; c.after(200, () => { flashEl.style.opacity = '0'; }); };
    const pop = (s, x, y, col, sz) => pops.push({ s, x, y, t: 0, col: col || '#fff', sz: sz || 22 });
    const burst2 = (x, y, n, col, sp0) => { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, sp = (sp0 || 80) * (.5 + Math.random()); sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, t: 0, life: .6, col: col || '#ffe08a' }); } };
    const ring = (x, y, r, col) => rings.push({ x, y, r: r || 40, t: 0, col: col || '255,220,120' });
    const party = (x, y, n) => { for (let i = 0; i < (n || 56); i++) conf.push({ x: x + (Math.random() - .5) * 320, y, vx: (Math.random() - .5) * 500, vy: -160 - Math.random() * 230, r: Math.random() * 6, vr: (Math.random() - .5) * 12, t: 0, c: ['#ffd36b', '#8affa0', '#9ad0ff', '#ff9ab0', '#fff'][i % 5] }); };
    /* 사람(원본 그림 그대로, 정수 칸 이동만) · 통통 튀기 */
    const PART = {}, need1 = (sid, hp) => { const k = sid + ':' + (hp || PH); if (!(k in PART)) { PART[k] = null; staffParts(sid, hp || PH, p => { PART[k] = p; }); } return PART[k]; };
    const person = (sid, fx, foot, lift, hp) => { const P2 = need1(sid, hp); if (!P2) return; g.save(); g.setTransform(1, 0, 0, 1, Math.round(OX * 2), Math.round(OY * 2)); const ox = Math.round(fx * 2), oy = Math.round((foot - (lift || 0)) * 2); g.drawImage(P2.l.c, ox + P2.l.x, oy + P2.l.y); g.drawImage(P2.r.c, ox + P2.r.x, oy + P2.r.y); g.drawImage(P2.u.c, ox + P2.u.x, oy + P2.u.y); g.restore(); };
    const mkActor = (sid, x, foot) => ({ sid, x, foot: foot || PF, j: 0, jv: 0, say: '', sayT: 0, mark: '', markT: 0 }), hop = (a, v) => { a.jv = v || 110; }, talk = (a, s, d) => { a.say = s; a.sayT = d || 1.6; hop(a); }, markOf = (a, s, d) => { a.mark = s; a.markT = d || 1.3; };
    const shadow = a => { g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(a.x, a.foot - 1, 36 - a.j * .3, 6, 0, 0, 7); g.fill(); };
    const actorStep = (a, dt) => { if (a.jv || a.j) { a.jv -= 600 * dt; a.j += a.jv * dt; if (a.j <= 0) { a.j = 0; a.jv = 0; } } a.sayT = Math.max(0, a.sayT - dt); a.markT = Math.max(0, a.markT - dt); };
    const bubble = (s, x, y, px, f, x0, x1) => { F(g, px || 14); const w = g.measureText(s).width + (px || 14) * 1.5, hh = (px || 14) * 2.3, bx = Math.max((x0 || 6) + w / 2, Math.min((x1 || W - 6) - w / 2, x)); RR(g, bx - w / 2, y - hh / 2, w, hh, 10, f || '#fffdf6', '#1d1b22', 2.4); g.beginPath(); g.moveTo(x - 7, y + hh / 2 - 1); g.lineTo(x, y + hh / 2 + 10); g.lineTo(x + 7, y + hh / 2 - 1); g.fillStyle = f || '#fffdf6'; g.fill(); g.stroke(); g.fillRect(x - 6, y + hh / 2 - 4, 12, 4); TX(g, s, bx, y + 1, px || 14, '#1d1b22'); };
    const actorTop = a => { if (a.markT > 0) OT(g, a.mark, a.x + 48, a.foot - 200 - a.j, 24, /[?!]/.test(a.mark) ? '#ff9a8a' : '#ffd36b', 5); if (a.sayT > 0) bubble(a.say, a.x, a.foot - 242 - a.j, 13); };
    const boss = (face, x, y, w) => { const bu = bustOf(FACES[face], face, BUSTD, BUSTH); if (bu) g.drawImage(bu.c, x - BUSTD / 2 - bu.x, y, bu.w, bu.h); };
    const beginFrame = (dt, end, hurryAt) => { t += dt; if (end) endT += dt; shk = Math.max(0, shk - dt * 10); OX = shk ? (Math.random() - .5) * shk * 2 : 0; OY = shk ? (Math.random() - .5) * shk * 1.4 : 0; const hu = !end && (c.limit - c.elapsed()) / 1000 < hurryAt; if (hu !== hurry) { hurry = hu; vigEl.className = '@@-vig' + (hu ? ' hurry' : ''); } g.setTransform(2, 0, 0, 2, OX * 2, OY * 2); };
    const drawFx = dt => {
      for (let i = rings.length - 1; i >= 0; i--) { const p = rings[i]; p.t += dt; if (p.t > .5) { rings.splice(i, 1); continue; } const k = p.t / .5; g.strokeStyle = `rgba(${p.col},${1 - k})`; g.lineWidth = 6 * (1 - k) + 1; g.beginPath(); g.arc(p.x, p.y, p.r * (.5 + k), 0, 7); g.stroke(); }
      for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; p.t += dt; if (p.t > p.life) { sparks.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 180 * dt; const s2 = 3.6 * (1 - p.t / p.life); g.fillStyle = p.col; g.fillRect(p.x - s2, p.y - .9, s2 * 2, 1.8); g.fillRect(p.x - .9, p.y - s2, 1.8, s2 * 2); }
      for (let i = conf.length - 1; i >= 0; i--) { const p = conf[i]; p.t += dt; if (p.t > 2) { conf.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.vx *= 1 - dt; p.r += p.vr * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-4, -2.5, 8, 5); g.restore(); }
      for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; if (p.t > .9) { pops.splice(i, 1); continue; } const k = Math.min(1, p.t / .12); g.globalAlpha = Math.min(1, (1 - p.t / .9) * 1.6); OT(g, p.s, p.x, p.y - p.t * 34, Math.round(p.sz * (1.3 - .3 * k)), p.col, 5); g.globalAlpha = 1; } };
    const stamp = (s, ok, x, y, since) => { if (since < 0) return; const k = Math.min(1, since / .12), col = ok ? '#2a9a4a' : '#c8302a'; F(g, 32); const w = Math.max(200, g.measureText(s).width + 50); g.save(); g.translate(x, y); g.rotate(-.09); g.scale(1.6 - .6 * k, 1.6 - .6 * k); g.globalAlpha = k; g.fillStyle = 'rgba(255,255,255,.93)'; g.fillRect(-w / 2, -32, w, 64); g.strokeStyle = col; g.lineWidth = 5; g.strokeRect(-w / 2, -32, w, 64); TX(g, s, 0, 2, 32, col); g.restore(); g.globalAlpha = 1; };
    const dustFx = (col, x0, x1, y1) => { g.fillStyle = col; g.beginPath(); for (const p of amb) g.rect(x0 + p.x * (x1 - x0) + Math.sin(t + p.ph) * 9, (p.y * y1 + t * p.v) % y1, 1.8, 1.8); g.fill(); };
    const rainFx = (x, y, w, hh, col) => { g.save(); g.beginPath(); g.rect(x, y, w, hh); g.clip(); g.strokeStyle = col || 'rgba(190,215,255,.5)'; g.lineWidth = 1.3; g.beginPath(); for (const p of amb) { const yy = y + ((p.y * hh + t * 260) % (hh + 14)) - 7, xx = x + p.x * w; g.moveTo(xx, yy); g.lineTo(xx - 3, yy + 11); } g.stroke(); g.restore(); };
    /* ---- 여기까지 공통 그림 도구 ---- */
