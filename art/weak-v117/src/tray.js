/* ==== 커피 나르기(tray) v11.7 효과 보강 — 복도 5곳 · 컵 20종 · 쟁반 5종 그림과 균형 물리(TRAY_* 상수)는 그대로 · 나르는 사람은 직원 9명 중 한 명(사용자 전신 그림 그대로, 팔만 코드로 그림) · 회의실 장면 ==== */
/* 규칙 · 수치는 v5.3 그대로(사용자가 어렵다고 해서 낮춘 업무라 올리지 않음). 판정은 쟁반 각도 하나뿐이고 효과는 전부 연출
   바닥 자국은 걸음에 맞춰 함께 흐름. 무너질 때는 느린 동작으로 보여 주고 어느 쪽으로 쏟아졌는지 · 어느 쪽을 눌러야 했는지 알려 줌 */
add({ id: 'tray', name: '커피 나르기', cmd: '컵 탑이 쓰러지지 않게 균형을 잡아라', hint: '← → 로 기우는 반대쪽으로 버티기 (화면 좌우 버튼 누르기도 가능)', boss: '회의실에 커피 좀. 한 번에 다 들고 오게.', time: TRAY_CONFIG.TIME_LIMIT, need: TRAY_CONFIG.NORMAL_TRAVEL_TIME, lv: 2, icon: '🫖',
  setup(root, c) {
    if (!document.getElementById('ty-css')) document.head.append(h('style', { id: 'ty-css' }, TRAY_CSS));
    const MAPS = Object.keys(TRAY_HALLS).map(id => ({ id, name: TRAY_HALLS[id].name })), TAG = '', BUSTD = 118, BUSTH = 66;
    /* ---- 공통 그림 도구(art/p3-kit/kit.js 를 블록마다 끼워 넣음 · 이 업무 안에서만 쓰는 지역 이름) ---- */
    const W = 852, H = 548, PH = 430, PF = 538, TST = window.__trayTest || null;
    let sd = TST && TST.seed ? TST.seed : 0; const R = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random; if (sd) for (let k = 0; k < 4; k++) R();
    const RI = (a, b) => a + Math.floor(R() * (b - a + 1)), mixA = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const SNAME = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' }, SIDS = Object.keys(SNAME);
    let mi = TST && TST.map ? Math.max(0, MAPS.findIndex(m => m.id === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map) && mi === G.tray.lastMap) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; G.tray.lastMap = mi; const M = MAPS[mi];
    let ds = 37 + mi * 89; const rr = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; };
    const FACES = {}; for (const f of ['idle', 'smug', 'sus', 'angry', 'shock']) { const im = new Image(); im.src = BOSS_FACE[f] || BOSS_FACE.idle; FACES[f] = im; }
    /* 지부장 상반신: BOSS_FACE 원본(배경 없는 그림)을 그대로 두고, 그림 아래 셔츠를 그림 속 색으로 이어 그림 */
    const mkBust = (im, D, BH) => { const P = 240, tc = document.createElement('canvas'); tc.width = tc.height = P; const tq = tc.getContext('2d'); tq.drawImage(im, 0, 0, P, P);
      const d = tq.getImageData(0, 0, P, P).data, A = (x, y) => d[(y * P + x) * 4 + 3], C = (x, y) => { const i = (y * P + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
      const yb = P - 2, isSkin = c => c[0] > 160 && c[0] - c[2] > 40, isBlue = c => c[2] > c[0] + 25; let xL = 0, xR = P - 1; while (xL < P - 1 && A(xL, yb) < 128) xL++; while (xR > 0 && A(xR, yb) < 128) xR--;
      let sL = -1, sR = -1, sk = [0, 0, 0], ns = 0; for (let x = xL + 12; x <= xR - 12; x++) { const c = C(x, yb); if (isSkin(c) && A(x, yb) > 200) { if (sL < 0) sL = x; sR = x; sk = sk.map((v, j) => v + c[j]); ns++; } }
      let n = 0, bs = [0, 0, 0]; for (let y = P - 16; y < P; y++) for (let x = xL; x <= xR; x++) { if (A(x, y) < 220) continue; const c = C(x, y); if (isBlue(c)) { bs = bs.map((v, j) => v + c[j]); n++; } }
      const base = n ? bs.map(v => v / n) : [67, 86, 148], col = (k2, a) => `rgba(${base.map(v => Math.round(Math.min(255, v * k2))).join(',')},${a == null ? 1 : a})`, skinRGB = ns ? sk.map(v => Math.round(v / ns)) : [228, 154, 117], skinC = `rgb(${skinRGB.join(',')})`, skinA = a => `rgba(${skinRGB.join(',')},${a})`;
      const cutAt = x => { for (let y = 150; y < P; y++) if (A(x, y) > 128) return y; return P; }, cR = xR >= P - 2 ? cutAt(P - 1) : P, cL = xL <= 1 ? cutAt(0) : P;
      const topAt = x => { for (let y = P - 46; y < P; y++) if (A(Math.max(0, Math.min(P - 1, x)), y) > 128) return y; return P - 4; };
      const s = D / P, pad = 34, bh = BH / s, Wp = P + pad * 2, Hp = P + bh, k = document.createElement('canvas'), sc = s * 2; k.width = Math.ceil(Wp * sc); k.height = Math.ceil(Hp * sc); const q = k.getContext('2d'); q.scale(sc, sc); q.translate(pad, 0);
      const yT = P - 6, yB = P + bh, L = cL < P ? [[0, cL + 2], [-18, cL + 12], [-26, cL + 40], [-28, yB]] : [[xL + 2, yT], [xL - 12, yT + 6], [xL - 18, yT + 30], [xL - 20, yB]], Rr = cR < P ? [[P - 1, cR + 2], [P + 17, cR + 12], [P + 25, cR + 40], [P + 27, yB]] : [[xR - 2, yT], [xR + 12, yT + 6], [xR + 18, yT + 30], [xR + 20, yB]];
      const side = (pts, first) => { if (first) q.moveTo(pts[0][0], pts[0][1]); else q.lineTo(pts[0][0], pts[0][1]); q.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); q.lineTo(pts[3][0], pts[3][1]); };
      q.beginPath(); side(L, true); q.lineTo(Rr[3][0], Rr[3][1]); q.lineTo(Rr[2][0], Rr[2][1]); q.quadraticCurveTo(Rr[1][0], Rr[1][1], Rr[0][0], Rr[0][1]);
      for (let x = Rr[0][0]; x >= L[0][0]; x -= 3) q.lineTo(x, topAt(x) + 4); q.closePath();
      const gr = q.createLinearGradient(0, yT, 0, yB); gr.addColorStop(0, col(1)); gr.addColorStop(.55, col(.86)); gr.addColorStop(1, col(.7)); q.fillStyle = gr; q.fill();
      q.beginPath(); side(L, true); q.lineTo(Rr[3][0], Rr[3][1]); q.lineTo(Rr[2][0], Rr[2][1]); q.quadraticCurveTo(Rr[1][0], Rr[1][1], Rr[0][0], Rr[0][1]); q.strokeStyle = '#1d1b22'; q.lineWidth = 3.5; q.lineJoin = 'round'; q.stroke();
      q.strokeStyle = col(.74); q.lineWidth = 3; q.lineCap = 'round'; for (const [x0, dx] of [[L[2][0], 1], [Rr[2][0], -1]]) { q.beginPath(); q.moveTo(x0 + dx * 26, P + 18); q.quadraticCurveTo(x0 + dx * 30, P + bh * .5, x0 + dx * 28, yB); q.stroke(); }
      let vm = P / 2, vd = 0; if (sL >= 0 && sR - sL > 6) { vm = (sL + sR) / 2; vd = Math.min(bh * .45, (sR - sL) * .8 + 10); q.fillStyle = skinC; q.beginPath(); q.moveTo(sL - 1, yT); q.lineTo(sR + 1, yT); q.lineTo(vm, P + vd); q.closePath(); q.fill();
        q.fillStyle = 'rgba(120,60,40,.18)'; q.beginPath(); q.moveTo(vm - (sR - sL) * .25, P); q.lineTo(vm + (sR - sL) * .25, P); q.lineTo(vm, P + vd * .8); q.fill();
        q.strokeStyle = '#cfd8e6'; q.lineWidth = 6; q.lineJoin = 'round'; q.beginPath(); q.moveTo(sL - 3, yT); q.lineTo(vm, P + vd); q.lineTo(sR + 3, yT); q.stroke(); q.strokeStyle = 'rgba(90,100,130,.5)'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(sL - 7, yT); q.lineTo(vm, P + vd + 4); q.lineTo(sR + 7, yT); q.stroke(); }
      q.drawImage(im, 0, 0, P, P);
      q.save(); q.globalCompositeOperation = 'source-atop'; const BND = 30, og = q.createLinearGradient(0, P - BND, 0, P); og.addColorStop(0, col(1, 0)); og.addColorStop(.6, col(1, .55)); og.addColorStop(1, col(1, 1)); q.fillStyle = og;
      if (sL >= 0 && sR - sL > 6) { q.fillRect(-pad, P - BND, sL - 6 + pad, BND); q.fillRect(sR + 6, P - BND, P + pad - sR - 6, BND);
        const kg = q.createLinearGradient(0, P - 14, 0, P); kg.addColorStop(0, skinA(0)); kg.addColorStop(1, skinA(.9)); q.fillStyle = kg; q.beginPath(); q.moveTo(sL + 2, P - 14); q.lineTo(sR - 2, P - 14); q.lineTo(sR, P); q.lineTo(sL, P); q.fill();
        q.globalCompositeOperation = 'source-over'; q.strokeStyle = '#cfd8e6'; q.lineWidth = 6; q.beginPath(); q.moveTo(sL - 3, P - 4); q.lineTo(vm, P + vd); q.lineTo(sR + 3, P - 4); q.stroke(); }
      else q.fillRect(-pad, P - BND, P + pad * 2, BND); q.restore();
      return { c: k, x: pad * s, w: Wp * s, h: Hp * s, shirt: col(1) };
    };
    const BUST = {}, bustOf = (im, key, D, BH) => { if (BUST[key]) return BUST[key]; if (!(im && im.complete && im.naturalWidth)) return null; return BUST[key] = mkBust(im, D, BH); };
    for (const f in FACES) { const go = () => bustOf(FACES[f], f, BUSTD, BUSTH); if (FACES[f].complete && FACES[f].naturalWidth) go(); else FACES[f].addEventListener('load', go, { once: true }); }
    if (!document.getElementById('tyk-css')) document.head.append(h('style', { id: 'tyk-css' }, `
.tyk{position:absolute;inset:0;overflow:hidden;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:manipulation;color:#fff}
.tyk-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.tyk-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 52%,rgba(0,0,0,0) 58%,rgba(8,8,16,.42) 100%)}
.tyk-vig.hurry{animation:tykHurry .7s ease-in-out infinite alternate}
@keyframes tykHurry{from{box-shadow:inset 0 0 0 0 rgba(255,40,40,0)}to{box-shadow:inset 0 0 70px 10px rgba(255,40,40,.55)}}
.tyk-flash{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .4s}
.tyk-flash.ok{background:radial-gradient(ellipse at 50% 55%,rgba(255,244,200,.95),rgba(255,230,150,.25) 60%,rgba(255,230,150,0))}
.tyk-flash.bad{background:rgba(255,50,40,.42)}
.tyk-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.tyk-tag b{display:block;font-size:15px;color:#ffd36b}
.tyk-st{position:absolute;right:12px;top:10px;padding:7px 12px;border-radius:10px;background:rgba(16,14,12,.78);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:14px;white-space:nowrap;pointer-events:none}
.tyk-st.hot{background:rgba(160,110,10,.92);color:#fff6c8;box-shadow:0 0 0 2px #ffd36b inset}
.tyk-st.ok{background:rgba(30,120,60,.92);color:#eaffe8;box-shadow:0 0 0 2px #8affa0 inset}
.tyk-st.bad{background:rgba(150,30,30,.92);color:#ffe8e8;box-shadow:0 0 0 2px #ff8a8a inset}
.tyk-b{position:absolute;margin:0;padding:0;border:0;border-radius:12px;background:transparent;color:transparent;cursor:pointer;font-size:1px;touch-action:manipulation}
.tyk-b:focus{outline:none}.tyk-b:focus-visible{outline:3px solid #ffd36b;outline-offset:1px}
`));
    root.classList.add('tyk');
    const cv = h('canvas', { class: 'tyk-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d'), flashEl = h('div', { class: 'tyk-flash' }), vigEl = h('div', { class: 'tyk-vig' }), stEl = h('div', { class: 'tyk-st' }, ''), tagEl = h('div', { class: 'tyk-tag' }, h('b', null, M.name), TAG);
    root.append(cv, vigEl, flashEl, tagEl, stEl);
    const hot = (x, y, w, hh, label, attr) => { const b = h('button', Object.assign({ class: 'tyk-b', type: 'button', 'aria-label': label, style: `left:${x}px;top:${y}px;width:${w}px;height:${hh}px` }, attr || {}), label); root.append(b); return b; };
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
    const setSt = (s, cl) => { const k = s + '|' + (cl || ''); if (k === lastSt) return; lastSt = k; stEl.textContent = s; stEl.className = 'tyk-st' + (cl ? ' ' + cl : ''); };
    const flash2 = cl => { flashEl.className = 'tyk-flash ' + cl; flashEl.style.opacity = '1'; c.after(200, () => { flashEl.style.opacity = '0'; }); };
    const pop = (s, x, y, col, sz) => pops.push({ s, x, y, t: 0, col: col || '#fff', sz: sz || 22 });
    const burst2 = (x, y, n, col, sp0) => { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, sp = (sp0 || 80) * (.5 + Math.random()); sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, t: 0, life: .6, col: col || '#ffe08a' }); } };
    const ring = (x, y, r, col) => rings.push({ x, y, r: r || 40, t: 0, col: col || '255,220,120' });
    const party = (x, y, n) => { for (let i = 0; i < (n || 56); i++) conf.push({ x: x + (Math.random() - .5) * 320, y: y + (Math.random() - .5) * 130, vx: (Math.random() - .5) * 500, vy: -160 - Math.random() * 230, r: Math.random() * 6, vr: (Math.random() - .5) * 12, t: 0, c: ['#ffd36b', '#8affa0', '#9ad0ff', '#ff9ab0', '#fff'][i % 5] }); };
    /* 사람(원본 그림 그대로, 정수 칸 이동만) · 통통 튀기 */
    const PART = {}, need1 = (sid, hp) => { const k = sid + ':' + (hp || PH); if (!(k in PART)) { PART[k] = null; staffParts(sid, hp || PH, p => { PART[k] = p; }); } return PART[k]; };
    const person = (sid, fx, foot, lift, hp) => { const P2 = need1(sid, hp); if (!P2) return; g.save(); g.setTransform(1, 0, 0, 1, Math.round(OX * 2), Math.round(OY * 2)); const ox = Math.round(fx * 2), oy = Math.round((foot - (lift || 0)) * 2); g.drawImage(P2.l.c, ox + P2.l.x, oy + P2.l.y); g.drawImage(P2.r.c, ox + P2.r.x, oy + P2.r.y); g.drawImage(P2.u.c, ox + P2.u.x, oy + P2.u.y); g.restore(); };
    const mkActor = (sid, x, foot) => ({ sid, x, foot: foot || PF, j: 0, jv: 0, say: '', sayT: 0, mark: '', markT: 0 }), hop = (a, v) => { a.jv = v || 110; }, talk = (a, s, d) => { a.say = s; a.sayT = d || 1.6; hop(a); }, markOf = (a, s, d) => { a.mark = s; a.markT = d || 1.3; };
    const shadow = a => { g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(a.x, a.foot - 1, Math.max(6, 36 - a.j * .3), 6, 0, 0, 7); g.fill(); };
    const actorStep = (a, dt) => { if (a.jv || a.j) { a.jv -= 600 * dt; a.j += a.jv * dt; if (a.j <= 0) { a.j = 0; a.jv = 0; } } a.sayT = Math.max(0, a.sayT - dt); a.markT = Math.max(0, a.markT - dt); };
    const bubble = (s, x, y, px, f, x0, x1) => { F(g, px || 14); const w = g.measureText(s).width + (px || 14) * 1.5, hh = (px || 14) * 2.3, bx = Math.max((x0 || 6) + w / 2, Math.min((x1 || W - 6) - w / 2, x)); RR(g, bx - w / 2, y - hh / 2, w, hh, 10, f || '#fffdf6', '#1d1b22', 2.4); g.beginPath(); g.moveTo(x - 7, y + hh / 2 - 1); g.lineTo(x, y + hh / 2 + 10); g.lineTo(x + 7, y + hh / 2 - 1); g.fillStyle = f || '#fffdf6'; g.fill(); g.stroke(); g.fillRect(x - 6, y + hh / 2 - 4, 12, 4); TX(g, s, bx, y + 1, px || 14, '#1d1b22'); };
    const actorTop = a => { if (a.markT > 0) OT(g, a.mark, a.x + 48, a.foot - 200 - a.j, 24, /[?!]/.test(a.mark) ? '#ff9a8a' : '#ffd36b', 5); if (a.sayT > 0) bubble(a.say, a.x, a.foot - 242 - a.j, 13); };
    const boss = (face, x, y, w) => { const bu = bustOf(FACES[face], face, BUSTD, BUSTH); if (bu) g.drawImage(bu.c, x - BUSTD / 2 - bu.x, y, bu.w, bu.h); };
    const beginFrame = (dt, end, hurryAt) => { t += dt; if (end) endT += dt; shk = Math.max(0, shk - dt * 10); OX = shk ? (Math.random() - .5) * shk * 2 : 0; OY = shk ? (Math.random() - .5) * shk * 1.4 : 0; const hu = !end && (c.limit - c.elapsed()) / 1000 < hurryAt; if (hu !== hurry) { hurry = hu; vigEl.className = 'tyk-vig' + (hu ? ' hurry' : ''); } g.setTransform(2, 0, 0, 2, OX * 2, OY * 2); };
    const drawFx = dt => {
      for (let i = rings.length - 1; i >= 0; i--) { const p = rings[i]; p.t += dt; if (p.t > .5) { rings.splice(i, 1); continue; } const k = p.t / .5; g.strokeStyle = `rgba(${p.col},${1 - k})`; g.lineWidth = 6 * (1 - k) + 1; g.beginPath(); g.arc(p.x, p.y, p.r * (.5 + k), 0, 7); g.stroke(); }
      for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; p.t += dt; if (p.t > p.life) { sparks.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 180 * dt; const s2 = 3.6 * (1 - p.t / p.life); g.fillStyle = p.col; g.fillRect(p.x - s2, p.y - .9, s2 * 2, 1.8); g.fillRect(p.x - .9, p.y - s2, 1.8, s2 * 2); }
      for (let i = conf.length - 1; i >= 0; i--) { const p = conf[i]; p.t += dt; if (p.t > 2) { conf.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.vx *= 1 - dt; p.r += p.vr * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-4, -2.5, 8, 5); g.restore(); }
      for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; if (p.t > .9) { pops.splice(i, 1); continue; } const k = Math.min(1, p.t / .12); g.globalAlpha = Math.min(1, (1 - p.t / .9) * 1.6); OT(g, p.s, p.x, p.y - p.t * 34, Math.round(p.sz * (1.3 - .3 * k)), p.col, 5); g.globalAlpha = 1; } };
    const stamp = (s, ok, x, y, since) => { if (since < 0) return; const k = Math.min(1, since / .12), col = ok ? '#2a9a4a' : '#c8302a'; F(g, 32); const w = Math.max(200, g.measureText(s).width + 50); g.save(); g.translate(x, y); g.rotate(-.09); g.scale(1.6 - .6 * k, 1.6 - .6 * k); g.globalAlpha = k; g.fillStyle = 'rgba(255,255,255,.93)'; g.fillRect(-w / 2, -32, w, 64); g.strokeStyle = col; g.lineWidth = 5; g.strokeRect(-w / 2, -32, w, 64); TX(g, s, 0, 2, 32, col); g.restore(); g.globalAlpha = 1; };
    const dustFx = (col, x0, x1, y1) => { g.fillStyle = col; g.beginPath(); for (const p of amb) g.rect(x0 + p.x * (x1 - x0) + Math.sin(t + p.ph) * 9, (p.y * y1 + t * p.v) % y1, 1.8, 1.8); g.fill(); };
    const rainFx = (x, y, w, hh, col) => { g.save(); g.beginPath(); g.rect(x, y, w, hh); g.clip(); g.strokeStyle = col || 'rgba(190,215,255,.5)'; g.lineWidth = 1.3; g.beginPath(); for (const p of amb) { const yy = y + ((p.y * hh + t * 260) % (hh + 14)) - 7, xx = x + p.x * w; g.moveTo(xx, yy); g.lineTo(xx - 3, yy + 11); } g.stroke(); g.restore(); };
    /* 방 한 칸: 벽 무늬 · 바닥 · 창문(날씨) · 칸막이와 명패 · 후광 */
    const SKYS = { day: ['#7ec4f0', '#e2f4ff'], sunset: ['#ff8a5a', '#ffe0a0'], night: ['#0c1230', '#2a3464'], rain: ['#4a5670', '#7a88a0'], snow: ['#8aa4cc', '#e4eefa'] };
    const room = (q, o) => { const fy = o.fy || 416; q.fillStyle = G2(q, 0, fy, o.wall); q.fillRect(0, 0, W, fy); q.save(); q.beginPath(); q.rect(0, 0, W, fy); q.clip(); q.fillStyle = o.line || 'rgba(0,0,0,.1)';
      if (o.pat === 'tile') { for (let y = 0; y < fy; y += 30) q.fillRect(0, y, W, 1.5); for (let x = 0; x < W; x += 42) q.fillRect(x, 0, 1.5, fy); } else if (o.pat === 'brick') { for (let y = 0; y < fy; y += 24) for (let x = (y / 24 % 2) * 26 - 26; x < W; x += 52) { q.fillRect(x + 1, y + 22, 50, 2); q.fillRect(x, y, 2, 22); } } else if (o.pat === 'wood') { for (let y = 0; y < fy; y += 36) q.fillRect(0, y, W, 3); } else if (o.pat === 'stripe') { for (let x = 0; x < W; x += 72) q.fillRect(x, 0, 36, fy); } else if (o.pat === 'panel') { for (let x = 0; x < W; x += 71) q.fillRect(x, 0, 2, fy); q.fillRect(0, fy - 92, W, 3); }
      q.restore(); for (const w of o.win || []) { RR(q, w[0], w[1], w[2], w[3], 3, G2(q, w[1], w[1] + w[3], SKYS[w[4]]), '#4e4038', 6); q.save(); q.beginPath(); q.rect(w[0] + 3, w[1] + 3, w[2] - 6, w[3] - 6); q.clip(); for (let x = w[0]; x < w[0] + w[2]; x += 19) { const b = w[3] * (.2 + rr() * .34); q.fillStyle = w[4] === 'day' || w[4] === 'snow' ? 'rgba(90,120,150,.55)' : 'rgba(24,30,58,.75)'; q.fillRect(x, w[1] + w[3] - b, 17, b); q.fillStyle = 'rgba(255,226,150,.85)'; if (w[4] !== 'day') for (let yy = w[1] + w[3] - b + 5; yy < w[1] + w[3] - 5; yy += 9) for (let xx = x + 3; xx < x + 15; xx += 6) if (rr() < .4) q.fillRect(xx, yy, 2.6, 3.6); } q.restore(); q.fillStyle = '#4e4038'; q.fillRect(w[0] + w[2] / 2 - 2, w[1], 4, w[3]); }
      q.fillStyle = G2(q, fy, H, o.floor); q.fillRect(0, fy, W, H - fy); q.fillStyle = 'rgba(255,255,255,.26)'; q.fillRect(0, fy, W, 3); q.fillStyle = 'rgba(0,0,0,.09)'; for (let y = fy + 24; y < H; y += 22) q.fillRect(0, y, W, 2); };
    const roomFx = o => { for (const w of o.win || []) { const [x, y, ww, hh, sk] = w; if (sk === 'rain') rainFx(x + 3, y + 3, ww - 6, hh - 6); else if (sk === 'snow') { g.fillStyle = '#fff'; for (const p of amb) g.fillRect(x + 4 + ((p.x * (ww - 10) + Math.sin(t + p.ph) * 6 + ww) % (ww - 10)), y + 4 + (p.y * hh + t * 22) % (hh - 10), 2.5, 2.5); } else if (sk === 'night') { g.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { const p = amb[i]; g.globalAlpha = Math.max(0, .4 + .5 * Math.sin(t * 2 + p.ph)); g.fillRect(x + 6 + p.x * (ww - 14), y + 6 + p.y * hh * .4, 1.8, 1.8); } g.globalAlpha = 1; } else { g.save(); g.beginPath(); g.rect(x + 3, y + 3, ww - 6, hh - 6); g.clip(); g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 2; i++) { const cx = x + ((t * 6 + i * ww * .7) % (ww + 60)) - 30, cy = y + 24 + i * 20; g.beginPath(); g.ellipse(cx, cy, 20, 7, 0, 0, 7); g.ellipse(cx - 6, cy - 5, 10, 8, 0, 0, 7); g.fill(); } g.restore(); } } };
    const partition = (q, x, y) => { q.fillStyle = '#3a4456'; q.fillRect(x + 3, y + 4, W - x, 64); q.fillStyle = G2(q, y + 8, y + 68, ['#8290a6', '#5e6b80']); q.fillRect(x + 7, y + 14, W - x, 54); q.fillStyle = '#dfe6ee'; q.fillRect(x, y, W - x, 9); const cx = x + 68; RR(q, cx - 53, y + 23, 106, 25, 4, '#f2e2b0', '#4a3a1c', 2); TX(q, '지부장 지피티', cx, y + 36, 12.5, '#3a2a10'); };
    const bossBehind = (face, x, y, up) => { g.save(); g.beginPath(); g.rect(x, y - 200, W - x, 200); g.clip(); boss(face, x + 68, y + 2 - BUSTD * 1.262 + Math.sin(t * 1.5) * 2 - (up || 0)); g.restore(); };
    const rays = (x, y, rgb, a, mode) => { g.save(); g.globalCompositeOperation = mode || 'lighter'; g.translate(x, y); g.rotate(t * .55); g.fillStyle = `rgba(${rgb},${a})`; for (let i = 0; i < 11; i++) { g.rotate(Math.PI * 2 / 11); g.beginPath(); g.moveTo(0, 0); g.lineTo(760, -78); g.lineTo(760, 78); g.fill(); } g.restore(); };
    const fitPx = (q, s, w, px) => { for (let p = px; ; p -= .5) { F(q, p); if (p <= 8 || q.measureText(s).width <= w) return p; } };
    const jingle = ok => { if (ok) [523, 659, 784, 1047].forEach((f, i) => tone(f, .1, 'triangle', .05, i * .07)); else { tone(140, .3, 'sawtooth', .06); c.after(170, () => tone(100, .32, 'sawtooth', .06)); } };
    /* 종이 날리기(v11.0): papers(x, y, 장수, 세기) 로 뿌리고 매 프레임 sheetFx(dt) */
    const SHEET = ['#8a94a6', '#c8302a', '#3b5bbd'].map(cc => { const [k, q] = mk(20, 25); RR(q, 1.5, 1.5, 17, 22, 1.5, '#fffdf6', '#1d1b22', 1.8); q.fillStyle = cc; q.fillRect(4.5, 5, 7, 2.6); q.fillStyle = '#b4bac6'; for (let i = 0; i < 4; i++) q.fillRect(4.5, 10 + i * 3, i === 3 ? 6 : 11, 1.4); return k; }), sheets = [];
    const papers = (x, y, n, sp0) => { for (let i = 0; i < n && sheets.length < 90; i++) { const a = Math.random() * Math.PI * 2, sp = (sp0 || 200) * (.35 + Math.random()); sheets.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (sp0 || 200) * .5, r: Math.random() * 6, vr: (Math.random() - .5) * 9, ph: Math.random() * 6, t: 0, life: 1.3 + Math.random() * .6, k: i % 3 }); } };
    const sheetFx = dt => { for (let i = sheets.length - 1; i >= 0; i--) { const p = sheets[i]; p.t += dt; if (p.t > p.life || p.y > H + 30) { sheets.splice(i, 1); continue; } p.vx *= 1 - 1.6 * dt; p.vy += (p.vy < 130 ? 420 : -200) * dt; p.x += (p.vx + Math.sin(p.t * 6 + p.ph) * 40) * dt; p.y += p.vy * dt; p.r += p.vr * dt; g.save(); g.globalAlpha = Math.min(1, (p.life - p.t) * 3); g.translate(p.x, p.y); g.rotate(p.r); g.scale(1, .35 + .65 * Math.abs(Math.cos(p.t * 5 + p.ph))); g.drawImage(SHEET[p.k], -10, -12.5, 20, 25); g.restore(); } };
    /* ---- 여기까지 공통 그림 도구 ---- */
    tagEl.remove(); stEl.remove(); root.classList.add('ty-root'); cv.style.touchAction = 'none';
    const C = TRAY_CONFIG, IMG = TRAY_IMG, MT = TRAY_META, AS = (C.ANIMATION_SPEED || 1) * (C.GAME_SPEED || 1), PI = Math.PI;
    const bagPick = (k, keys) => { if (!TRAY_BAG[k].length) { TRAY_BAG[k] = shuffle(keys.slice()); if (TRAY_BAG[k][0] === TRAY_LAST[k]) TRAY_BAG[k].push(TRAY_BAG[k].shift()); } return TRAY_LAST[k] = TRAY_BAG[k].shift(); };
    const hallId = M.id, HALL = TRAY_HALLS[hallId], trayId = bagPick('tray', Object.keys(TRAY_TRAYS));
    const nCups = c.relax ? C.RELAXED_CUP_COUNT : C.NORMAL_CUP_COUNT, cups = trayPickCups(R, nCups, TRAY_BAG.cup), PR = trayParams(c.relax, TRAY_FAILS), P = PR.P, TRAVEL = PR.travel, S = trayNewState(P, R);
    const sid = TST && TST.staff || SIDS[RI(0, 8)], SF = STAFF_FULL[sid], HP = 344, HP2 = 420, NAME = SNAME[sid]; need1(sid, HP); need1(sid, HP2);
    /* 직원마다: 화면 오른쪽 어깨 자리(전신 그림 좌표) · 재킷 색(밝은 면, 본색, 어두운 면) */
    const SHO = { '02': [135, 175], '03': [163, 184], '04': [156, 178], '05': [168, 188], '06': [153, 183], '07': [145, 192], '08': [162, 188], '09': [152, 190], '10': [153, 190] }[sid];
    const JK = sid === '06' || sid === '10' ? ['#dcc0a0', '#c3a384', '#94745a'] : ['#625d68', '#47434c', '#2c2931'], INK = '#141016', SKIN = ['#ffe9dc', '#fbd3bd', '#d99a80'];

    /* ---------- 그림: 이번 판 것만 불러와 화면 크기로 미리 줄여 둠. 다 될 때까지 시계 정지(4초 넘으면 그냥 시작) ---------- */
    const load = src => new Promise(res => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => res(i)); i.onerror = () => res(null); i.src = src; });
    const bake = (im, w, hh) => { if (!im) return null; const k = document.createElement('canvas'); k.width = Math.round(w); k.height = Math.round(hh); const q = k.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(im, 0, 0, k.width, k.height); return k; };
    const shrink = (im, k) => { if (!im) return null; const w = im.width / MT.art_scale * k, hh = im.height / MT.art_scale * k, b = bake(im, w * 2, hh * 2); b.big = im; b.w = w; b.h = hh; return b; };
    const DM = MT.door[hallId + '_closed'], DW = DM.x1px - DM.x0px, IM = { cup: {} }; c.pause(true);
    const needs = [load(IMG.hall[hallId]).then(i => { IM.hall = bake(i, W * 2 + 1, H * 2); }), load(IMG.door[hallId + '_closed']).then(i => { IM.doorC = bake(i, DW * 2, H * 2); }), load(IMG.door[hallId + '_open']).then(i => { IM.doorO = bake(i, DW * 2, H * 2); }),
      load(IMG.city[HALL.city]).then(i => { IM.city = i && bake(i, i.width * 540 / i.height, 540); if (IM.city) { const k = document.createElement('canvas'); k.width = IM.city.width; k.height = 540; const q = k.getContext('2d'); q.translate(k.width, 0); q.scale(-1, 1); q.drawImage(IM.city, 0, 0); IM.city2 = k; } }), load(IMG.sign).then(i => { IM.sign = i && bake(i, MT.sign.res[0], MT.sign.res[1]); }), load(IMG.tray[trayId]).then(i => { IM.tray = shrink(i, .26); }), load(IMG.tray.coaster).then(i => { IM.coaster = shrink(i, .34); })];
    [...new Set(cups)].forEach(id => needs.push(load(IMG.cup[id]).then(i => { IM.cup[id] = shrink(i, .34); })));

    /* ---------- 소리(공통 음소거 따름 · 같은 소리 연타 제한) ---------- */
    const last = {}, gate = (k, ms) => { const n = performance.now(); if (last[k] && n - last[k] < ms) return false; last[k] = n; return true; };
    const noise = (sec, type, f, vol, qq = 1, when = 0) => { if (opt.muted || !actx) return; try {
      const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0);
      for (let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.6);
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = qq; gn.gain.value = vol;
      s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(actx.currentTime + when); } catch (e) {} };
    const loops = new Set(), hasMug = cups.some(id => TRAY_CUPS[id][1] === 'mug' || TRAY_CUPS[id][1] === 'tumbler');
    const SND = {
      step: k => { noise(.05, 'lowpass', k ? 520 : 440, .05, .9); tone(k ? 92 : 86, .04, 'sine', .035); },
      tray: () => { if (gate('tray', 140)) { noise(.06, 'bandpass', 1500, .05, 2); tone(640, .05, 'triangle', .02); } },
      clink: () => { if (!gate('cup', 160)) return; if (hasMug) { tone(2300, .04, 'triangle', .025); tone(3100, .03, 'triangle', .015, .02); } else noise(.03, 'bandpass', 2400, .04, 3); },
      gust: () => { noise(.26, 'bandpass', 820, .06, .8); },
      slosh: () => { if (gate('slosh', 500)) noise(.22, 'bandpass', 700, .05, 1.4); },
      button: l => { if (gate('btn', 70)) { tone(l ? 760 : 900, .03, 'triangle', .03); noise(.05, 'bandpass', 1100, .03, 1); } },
      good: n => { const b = 784 * Math.pow(1.122, Math.min(6, n)); tone(b, .07, 'triangle', .035); tone(b * 1.335, .1, 'triangle', .035, .06); tone(b * 2, .08, 'sine', .02, .12); },
      warn: () => { if (gate('warn', 1400)) { tone(523, .09, 'square', .03); tone(440, .12, 'square', .03, .1); } },
      heart: k => { if (gate('heart', k ? 320 : 460)) { tone(72, .1, 'sine', .15); tone(58, .12, 'sine', .12, .13); } },
      drop: () => { noise(.35, 'highpass', 1800, .06); tone(520, .3, 'sine', .03); tone(380, .5, 'sine', .03, .1); },
      crash: i => { noise(.22, 'lowpass', 900, .14, .8); noise(.12, 'bandpass', 2600, .05, 1.2, .02); if (hasMug) tone(2100 - i * 160, .06, 'triangle', .03); },
      door: () => { noise(.3, 'bandpass', 380, .08, 1.2); tone(150, .2, 'sine', .04); tone(1700, .05, 'triangle', .02, .02); },
      putdown: () => { noise(.06, 'lowpass', 900, .1, .9); tone(330, .05, 'sine', .04); },
      shine: () => [880, 1175, 1568, 2093].forEach((f, i) => tone(f, .09, 'triangle', .025, i * .05)),
      sip: () => { noise(.28, 'bandpass', 1900, .045, 2.4); tone(1320, .08, 'triangle', .03, .3); },
      stamp: () => { noise(.12, 'lowpass', 420, .2); tone(88, .12, 'sine', .1); }
    };
    let hum = null;   // 복도 환경음(공조기) — 업무가 끝나면 멈춤
    if (!opt.muted && actx) try {
      const o = actx.createOscillator(), gn = actx.createGain(), fl = actx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 58; fl.type = 'lowpass'; fl.frequency.value = 150; gn.gain.value = 0;
      o.connect(fl); fl.connect(gn); gn.connect(out()); o.start(); hum = { o, gn }; loops.add(hum); gn.gain.setTargetAtTime(.008, actx.currentTime, .6);
    } catch (e) {}
    const stopHum = () => { if (!hum) return; try { hum.gn.gain.setTargetAtTime(0, actx.currentTime, .08); const a = hum; setTimeout(() => { try { a.o.stop(); } catch (e) {} loops.delete(a); }, 400); } catch (e) { loops.delete(hum); } hum = null; };
    c.cleanup(() => { for (const a of loops) try { a.o.stop(); } catch (e) {} loops.clear(); });

    /* ---------- 배치 ---------- */
    const FEET = 478, CX = 276, PIV0 = [372, 392], VIS = .42;          // 직원 발 · 쟁반 회전 중심 · 화면 기울기 배율(물리 1 rad → 화면 .42 rad)
    const K = .34, TK = .26, AR = MT.art_scale;                         // 렌더 px → 화면 px · 그림 축소 배율
    const DIST = 1300, TO = DIST + 505 - 426 - 852 * 2, DOOR_TILE = 2, DOORX = TO + DOOR_TILE * 852 + DM.x0px;    // 걸어갈 거리 · 타일 시작 · 문
    const SIGN_X = 1610, SIGN_Y = 455, SC1 = HP / SF.h / 2, SHX = CX + (SHO[0] - SF.cx) * SC1, SHY = FEET - (SF.h - SHO[1]) * SC1;
    const GX0 = 190, GX1 = 662, GY = 17, GH = 26, GC = (GX0 + GX1) / 2, GHW = (GX1 - GX0) / 2;
    const BTN = { L: [14, 436, 150, 100], R: [688, 436, 150, 100] };
    const TM = MT.tray[trayId], CM = MT.tray.coaster, TIP = 51;
    const layers = cups.map(id => ({ id, m: MT.cup[id], kind: TRAY_CUPS[id][1], hot: TRAY_CUPS[id][2] })), LT = layers[layers.length - 1];
    /* 복도마다: 창문 자리(타일 안) · 창 위아래 · 빛줄기 색 · 바닥 반사 세기 · 먼지 색 */
    const HF = { dusk: { win: [[78, 218], [356, 496], [634, 774]], y0: 192, y1: 326, rgb: '255,170,84', a: .5, ref: .22, dust: '255,206,150' }, modern: { win: [[73, 318], [534, 779]], y0: 182, y1: 352, rgb: '255,252,226', a: .42, ref: .42, dust: '255,255,255' }, retro: { win: [[92, 240], [611, 759]], y0: 198, y1: 318, rgb: '255,240,176', a: .46, ref: .32, dust: '255,244,206' }, night: { win: [[78, 216], [356, 496], [634, 774]], y0: 194, y1: 322, rgb: '150,170,255', a: .3, ref: .34, dust: '180,196,255' }, winter: { win: [[78, 218], [356, 496], [634, 774]], y0: 194, y1: 322, rgb: '214,232,255', a: .36, ref: .22, dust: '240,246,255' } }[hallId];

    /* ---------- 미리 굽는 그림 ---------- */
    const soft = rgb => { const [k, q] = mk(48, 48), gr = q.createRadialGradient(24, 24, 0, 24, 24, 24); gr.addColorStop(0, `rgba(${rgb},.8)`); gr.addColorStop(.5, `rgba(${rgb},.32)`); gr.addColorStop(1, `rgba(${rgb},0)`); q.fillStyle = gr; q.fillRect(0, 0, 48, 48); return k; };
    const steamK = soft('255,255,255'), dustK = soft(HF.dust), sunK = soft(HF.rgb), greenK = soft('110,255,150'), redK = soft('255,70,50'), amberK = soft('255,200,80'), goldK = soft('255,224,140');
    const redVig = (() => { const [k, q] = mk(W, H), gr = q.createRadialGradient(W / 2, H / 2, 256, W / 2, H / 2, 540); gr.addColorStop(0, 'rgba(226,44,34,0)'); gr.addColorStop(.5, 'rgba(226,44,34,.3)'); gr.addColorStop(1, 'rgba(200,20,16,.95)'); q.fillStyle = gr; q.fillRect(0, 0, W, H); return k; })();
    /* 창문 하나의 빛줄기: 창에서 바닥까지 비스듬히 + 바닥에 비친 창 모양. 가장자리는 부드럽게 */
    const SKEW = 118, shaftK = (() => { const w = HF.win[0][1] - HF.win[0][0], top = HF.y0, [k, q] = mk(w + SKEW + 60, H - top); q.translate(30 + SKEW, -top);
      for (let i = 0; i < 16; i++) { const e = 14 - i * 2; q.fillStyle = G2(q, HF.y0, 520, [`rgba(${HF.rgb},${HF.a * .053})`, `rgba(${HF.rgb},${HF.a * .034})`, `rgba(${HF.rgb},0)`]); q.beginPath(); q.moveTo(-e, HF.y0); q.lineTo(w + e, HF.y0); q.lineTo(w + e - SKEW, 520); q.lineTo(-e - SKEW, 520); q.fill();
        q.fillStyle = `rgba(${HF.rgb},${HF.a * .042})`; for (const s of [0, 1]) { const x0 = s * w / 2 + 6 - e * .5, x1 = (s + 1) * w / 2 - 6 + e * .5; q.beginPath(); q.moveTo(x0 - SKEW * .82, 458 - e * .5); q.lineTo(x1 - SKEW * .82, 458 - e * .5); q.lineTo(x1 - SKEW * 1.12, 520 + e * .5); q.lineTo(x0 - SKEW * 1.12, 520 + e * .5); q.fill(); } } return k; })();
    /* 회의실 문이 열리며 바닥에 번지는 빛(문 왼쪽 끝 기준 -340 ~ 210) */
    const spillK = (() => { const [k, q] = mk(560, 112); q.translate(345, -440); for (let i = 0; i < 40; i++) { const e = i * 1.8; q.fillStyle = 'rgba(255,232,170,.018)'; q.beginPath(); q.moveTo(70 - e * .25, 440); q.lineTo(168 + e * .25, 440); q.lineTo(110 + e, 552); q.lineTo(-210 - e * 1.8, 552); q.fill(); } return k; })();
    /* 바닥에 고인 커피(쏟았을 때 자라남) */
    const pudK = (() => { const [k, q] = mk(160, 44); q.translate(80, 22); const bl = (dx, dy, rx, ry) => { q.beginPath(); q.ellipse(dx, dy, rx, ry, 0, 0, 7); q.fill(); }; const SHP = [[0, 0, 62, 15], [-44, 4, 28, 9], [40, 5, 32, 10], [-18, -8, 34, 9], [24, -8, 26, 8], [66, -2, 9, 4], [-70, -3, 7, 3]]; q.fillStyle = '#2a1408'; for (const s of SHP) bl(s[0], s[1] + 1, s[2] + 2.4, s[3] + 2); q.fillStyle = '#6b3d1c'; for (const s of SHP) bl(...s); q.fillStyle = '#8a5429'; for (const s of SHP) bl(s[0], s[1] + 1.5, s[2] * .84, s[3] * .66); q.fillStyle = 'rgba(255,236,206,.5)'; bl(-20, -7, 22, 2.4); bl(28, -5, 12, 1.8); return k; })();
    /* 직원 상반신 네모 사진(원본 그림을 잘라 줄이기만 함) */
    const cardK = (() => { const [k, q] = mk(86, 86), im = staffImg(sid), go = () => { RR(q, 1.5, 1.5, 83, 83, 7, G2(q, 0, 86, { dusk: ['#ffdca8', '#e8975a'], modern: ['#dff0ff', '#8fb8dc'], retro: ['#f4ecbc', '#8cb48e'], night: ['#6a70b4', '#2c2c5e'], winter: ['#eef6ff', '#9ab4d4'] }[hallId])); q.save(); q.beginPath(); q.roundRect(3, 3, 80, 80, 6); q.clip(); q.imageSmoothingQuality = 'high'; const [bx, by, bs] = SF.bust; q.drawImage(im, bx, by, bs, bs, 3, 4, 80, 80); q.restore(); RR(q, 1.5, 1.5, 83, 83, 7, null, INK, 3); q.strokeStyle = 'rgba(255,255,255,.55)'; q.lineWidth = 1.4; q.beginPath(); q.roundRect(4, 4, 78, 78, 5); q.stroke(); }; if (im.complete && im.naturalWidth) go(); else im.addEventListener('load', go, { once: true }); return k; })();
    /* 바닥 반사: 발 아래로 뒤집힌 모습(아래로 갈수록 옅어짐) */
    let refK = null; const refl = () => { if (refK) return refK; const p = need1(sid, HP); if (!p) return null; const k = document.createElement('canvas'); k.width = 260; k.height = 130; const q = k.getContext('2d'); q.save(); q.translate(130, 0); q.scale(1, -1); for (const s of [p.l, p.r, p.u]) q.drawImage(s.c, s.x, s.y); q.restore(); q.globalCompositeOperation = 'destination-in'; const gr = q.createLinearGradient(0, 0, 0, 130); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(0, 0, 260, 130); return refK = k; };
    /* 위쪽 판 세 개 */
    const zoneCol = { safe: '#46c878', caution: '#f0cc46', warning: '#f09038', danger: '#e04a3c' };
    const hudK = (() => { const [k, q] = mk(W, 132), pan = (x, w, hh) => { RR(q, x + 1, 11, w, hh, 11, 'rgba(0,0,0,.4)'); RR(q, x, 8, w, hh, 11, G2(q, 8, 8 + hh, ['rgba(52,46,66,.95)', 'rgba(20,17,28,.95)']), INK, 2.6); q.strokeStyle = 'rgba(255,255,255,.2)'; q.lineWidth = 1.4; q.beginPath(); q.roundRect(x + 2.5, 10.5, w - 5, hh - 5, 9); q.stroke(); };
      pan(10, 160, 118); pan(178, 496, 84); pan(682, 160, 118);
      const zw = a => a / P.failAngle * GHW; RR(q, GX0 - 3, GY - 3, GX1 - GX0 + 6, GH + 6, 8, INK); q.save(); q.beginPath(); q.roundRect(GX0, GY, GX1 - GX0, GH, 6); q.clip(); for (const [a, z] of [[P.failAngle, 'danger'], [P.dangerAngle, 'warning'], [P.warningAngle, 'caution'], [P.safeAngle, 'safe']]) { q.fillStyle = zoneCol[z]; q.fillRect(GC - zw(a), GY, zw(a) * 2, GH); }
      q.fillStyle = G2(q, GY, GY + GH, ['rgba(255,255,255,.5)', 'rgba(255,255,255,.08)', 'rgba(0,0,0,.26)']); q.fillRect(GX0, GY, GX1 - GX0, GH); q.fillStyle = 'rgba(0,0,0,.3)'; for (const a of [P.safeAngle, P.warningAngle, P.dangerAngle]) for (const s of [-1, 1]) q.fillRect(GC + s * zw(a) - .8, GY, 1.6, GH); q.fillStyle = 'rgba(255,255,255,.75)'; q.fillRect(GC - 1, GY, 2, GH); q.restore();
      TX(q, '◀ 왼쪽', GX0 + 2, GY + GH + 16, 12, '#e8e2f2', 'left'); TX(q, '오른쪽 ▶', GX1 - 2, GY + GH + 16, 12, '#e8e2f2', 'right'); RR(q, GX0 + 66, GY + GH + 12.5, GX1 - GX0 - 160, 7, 3.5, 'rgba(255,255,255,.2)', 'rgba(0,0,0,.5)', 1.4);
      const dx = GX1 - 86; RR(q, dx, GY + GH + 6, 13, 20, 2, G2(q, GY + GH + 6, GY + GH + 26, ['#c08a56', '#7e4c28']), INK, 1.8); q.fillStyle = '#ffd870'; q.fillRect(dx + 9, GY + GH + 16, 2.4, 2.4);
      TX(q, NAME, 137, 28, NAME.length > 3 ? 13 : 15, '#fff'); return k; })();
    let cupCard = null; const cupIcons = () => { if (cupCard) return cupCard; const [k, q] = mk(160, 118); TX(q, `커피 ${layers.length}잔`, 80, 21, 16, '#fff'); const ic = Math.min(27, 142 / layers.length); q.imageSmoothingQuality = 'high'; layers.forEach((L, i) => { const im = IM.cup[L.id], x = 80 + (i - (layers.length - 1) / 2) * ic; if (!im) return; const s = 29 / (L.m.base[1] - L.m.top[1] + 8); q.fillStyle = 'rgba(0,0,0,.35)'; q.beginPath(); q.ellipse(x, 68, 10, 2.6, 0, 0, 7); q.fill(); q.drawImage(im.big, x - L.m.base[0] * s, 68 - L.m.base[1] * s, im.big.width / AR * s, im.big.height / AR * s); }); TX(q, TRAY_TRAYS[trayId], 80, 87, fitPx(q, TRAY_TRAYS[trayId], 146, 12.5), '#ffd36b'); TX(q, HALL.name, 80, 105, 12, '#cfc8dc'); return cupCard = k; };

    /* ---------- 상태 ---------- */
    let started = false, done = null, clk = 0, prog = 0, walkT = 0, frameI = 0, state = 'IDLE', expr = 'calm', exprT = 0, hint = 0, hintT = 0, prevZone = 'safe', recT = -9, lastGusts = 0, jig = 0, jigV = 0, sway = 0, swayV = 0;
    let falling = null, doorMix = 0, testHold = false, why = null, peak = 0, combo = 0, sayAt = 0, slow = 1, badT = 0, lastSx = 0, room0 = false, bFace = 'idle', bSay = '', cupFly = -1, stampT = -1, roomNod = 0;
    const pushT = [9, 9], steam = [], drops = [], splats = [], puffs = [], winds = [], ripples = [], sweats = [], trail = [], angs = [];
    const me = mkActor(sid, CX, FEET), key = { L: false, R: false }, ptrs = new Map(); let lastInput = 0;
    const resetInput = () => { key.L = key.R = false; ptrs.clear(); };
    const inputNow = () => { let l = key.L, r = key.R; for (const v of ptrs.values()) { if (v.s === 'L') l = true; else r = true; } return (r ? 1 : 0) - (l ? 1 : 0); };   // 동시 = 중립 · 두 입력이 겹쳐도 2배가 되지 않음

    /* ---------- 입력: ←→ · A D · 화면 좌우 대형 버튼 · 화면 왼쪽/오른쪽 절반 누르기 ---------- */
    const pressed = s => { SND.button(s === 'L'); if (done || !started) return; pushT[s === 'L' ? 0 : 1] = 0; const b = BTN[s]; ring(b[0] + b[2] / 2, b[1] + 50, 84, s === 'L' ? '150,220,255' : '255,210,130'); burst2(b[0] + b[2] / 2, b[1] + 26, 8, s === 'L' ? '#a8e4ff' : '#ffd890', 130); };
    const lxy = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    const inR = (b, x, y) => x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3];
    const sideAt = (x, y) => inR(BTN.L, x, y) ? 'L' : inR(BTN.R, x, y) ? 'R' : x < W / 2 ? 'L' : 'R';
    c.on(window, 'keydown', e => { const k = e.code; if (k === 'ArrowLeft' || k === 'KeyA') { e.preventDefault(); if (!e.repeat && !key.L) pressed('L'); key.L = true; } else if (k === 'ArrowRight' || k === 'KeyD') { e.preventDefault(); if (!e.repeat && !key.R) pressed('R'); key.R = true; } });
    c.on(window, 'keyup', e => { const k = e.code; if (k === 'ArrowLeft' || k === 'KeyA') key.L = false; else if (k === 'ArrowRight' || k === 'KeyD') key.R = false; });
    c.on(window, 'blur', resetInput); c.on(document, 'visibilitychange', () => { if (document.hidden) resetInput(); });
    c.on(cv, 'pointerdown', e => { e.preventDefault(); if (!started || done || c.over) return; const p = lxy(e), s = sideAt(p[0], p[1]); ptrs.set(e.pointerId, { s, btn: inR(BTN[s], p[0], p[1]) }); pressed(s); });
    c.on(cv, 'pointermove', e => { const q = ptrs.get(e.pointerId); if (!q || !q.btn) return; const p = lxy(e); if (!inR(BTN[q.s], p[0], p[1])) ptrs.delete(e.pointerId); });   // 버튼 밖으로 나가면 해제
    const up = e => ptrs.delete(e.pointerId);
    c.on(window, 'pointerup', up); c.on(window, 'pointercancel', up); c.on(cv, 'pointerleave', up); c.on(cv, 'contextmenu', e => e.preventDefault());
    c.cleanup(resetInput);

    /* ---------- 그리기 도우미 ---------- */
    const turnP = (p, o, a) => { const cs = Math.cos(a), sn = Math.sin(a), dx = p[0] - o[0], dy = p[1] - o[1]; return [o[0] + dx * cs - dy * sn, o[1] + dx * sn + dy * cs]; };
    const glow = (k, x, y, rx, a, ry) => { if (a <= 0) return; const b = g.globalAlpha; g.globalAlpha = Math.min(1, a); g.drawImage(k, x - rx, y - (ry || rx), rx * 2, (ry || rx) * 2); g.globalAlpha = b; };
    const dot = (k, x, y) => g.drawImage(k, Math.round(x * 2) / 2, y, k.width / 2, k.height / 2);
    const chev = (x, y, d, s, col, a) => { g.globalAlpha = Math.max(0, Math.min(1, a)); g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - d * s * .5, y - s); g.lineTo(x + d * s * .5, y); g.lineTo(x - d * s * .5, y + s); g.strokeStyle = INK; g.lineWidth = s * .9; g.stroke(); g.strokeStyle = col; g.lineWidth = s * .46; g.stroke(); g.globalAlpha = 1; };
    const scroll = () => prog * DIST;
    const shafts = (q, dr) => { q.globalCompositeOperation = 'lighter'; for (const o of [-1, 0, 1]) for (const [a, b] of HF.win) { if (dr && !o && b > DM.x0px - 6 && a < DM.x1px + 6) continue; q.drawImage(shaftK, a + o * 852 - SKEW - 30, HF.y0, shaftK.width / 2, shaftK.height / 2); } q.globalCompositeOperation = 'source-over'; };
    const litDoor = k => { if (!k) return; const q = k.getContext('2d'); q.save(); q.setTransform(2, 0, 0, 2, -DM.x0px * 2, 0); q.beginPath(); q.rect(DM.x0px, 0, DW, H); q.clip(); shafts(q, true); q.restore(); };   // 문 그림 옆 벽에도 같은 빛줄기(이음매가 보이지 않게)
    const HK = {}, hallK = dr => { if (HK[dr]) return HK[dr]; const k = document.createElement('canvas'); k.width = IM.hall.width; k.height = IM.hall.height; const q = k.getContext('2d'); q.drawImage(IM.hall, 0, 0); q.scale(2, 2); shafts(q, dr); return HK[dr] = k; };

    /* 창밖(도시 위 · 복도 그림 뒤라 창문 안에만 보임) */
    const cloudK = (() => { const [k, q] = mk(120, 44); q.fillStyle = 'rgba(255,255,255,.95)'; for (const [x, y, r] of [[28, 30, 13], [50, 22, 18], [76, 26, 15], [94, 32, 10]]) { q.beginPath(); q.ellipse(x, y, r * 1.2, r * .8, 0, 0, 7); q.fill(); } return k; })();
    const skyFx = sx => {
      if (hallId === 'dusk') { const x = 470 - sx * .1; glow(sunK, x, 268, 150, .95); glow(goldK, x, 268, 46, 1); g.fillStyle = '#fff2c8'; g.beginPath(); g.arc(x, 268, 21, 0, 7); g.fill(); }
      if (hallId === 'modern' || hallId === 'retro') for (let i = 0; i < 6; i++) { const x = ((i * 226 - sx * .16 + t * 7) % 1360 + 1360) % 1360 - 180; g.globalAlpha = .9; g.drawImage(cloudK, x, 200 + (i % 3) * 20, 120, 44); g.globalAlpha = 1; }
      if (hallId === 'night') { const x = 560 - sx * .06; glow(goldK, x, 226, 62, .55); g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(x, 226, 16, 0, 7); g.fill(); g.fillStyle = '#efdcae'; for (const [dx, dy, r] of [[-5, -4, 3.4], [5, 3, 4], [-3, 7, 2.2]]) { g.beginPath(); g.arc(x + dx, 226 + dy, r, 0, 7); g.fill(); } g.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { const p = amb[i]; g.globalAlpha = Math.max(0, .35 + .6 * Math.sin(t * 2.4 + p.ph)); g.fillRect((p.x * 1700 + i * 31 - sx * .1 + 1700) % 900, 190 + p.y * 70, 2, 2); } g.globalAlpha = 1; const k = (t * .55) % 2.4; if (k < .5) { const x1 = 700 - k * 560, y1 = 196 + k * 90; g.strokeStyle = `rgba(255,255,255,${(1 - k * 2).toFixed(2)})`; g.lineWidth = 2; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 + 44, y1 - 8); g.stroke(); } const ax = 900 - ((t * 38) % 1000); g.fillStyle = Math.sin(t * 9) > 0 ? '#ff5a4a' : '#5a2a3a'; g.fillRect(ax, 212, 3, 3); g.fillStyle = '#fff'; g.fillRect(ax + 7, 211, 2, 2); }
      if (hallId === 'winter') { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 78; i++) { const p = amb[i % 26], s = 1.8 + (i % 3) * .9, x = ((p.x * 860 + i * 113 - sx * .42 + Math.sin(t * 1.4 + p.ph + i) * 10) % 880 + 880) % 880 - 10; g.rect(x, 186 + ((p.y * 150 + i * 29 + t * (26 + (i % 3) * 16)) % 146), s, s); } g.fill(); }
      if (hallId === 'dusk' || hallId === 'modern') { g.strokeStyle = hallId === 'dusk' ? '#5a3a4a' : '#4a5a70'; g.lineWidth = 2; g.lineCap = 'round'; for (let i = 0; i < 5; i++) { const x = ((t * 34 + i * 22 + (i % 2) * 9 - sx * .12) % 1000 + 1000) % 1000 - 40, y = 222 + (i % 2) * 11 - i * 3, f = Math.sin(t * 9 + i) * 4; g.beginPath(); g.moveTo(x - 6, y - f); g.quadraticCurveTo(x - 2, y - 2, x, y); g.quadraticCurveTo(x + 2, y - 2, x + 6, y - f); g.stroke(); } } };

    /* 배경: 창밖 도시(0.3배로 느리게) → 창밖 효과 → 복도 타일 → 회의실 문 → 입간판 → 빛줄기 */
    const drawBack = () => {
      const sx = scroll(); if (shk > 0 || !IM.hall || !IM.city) { g.fillStyle = '#1d1a24'; g.fillRect(-10, -10, W + 20, H + 20); }
      if (IM.city) { const cw = IM.city.width / 2, off = (sx * .3) % (cw * 2), kw = Math.floor((sx - TO) / 852) - 1;   /* 창문 자리에만 그림(나머지는 벽이 덮음) */
        for (let n = kw; n <= kw + 2; n++) for (const [a, b] of HF.win) { const x0 = Math.max(0, Math.floor(TO + n * 852 + a - sx - 7)), x1 = Math.min(W, Math.ceil(TO + n * 852 + b - sx + 7)); if (x1 <= x0) continue; g.save(); g.beginPath(); g.rect(x0, HF.y0 - 12, x1 - x0, HF.y1 - HF.y0 + 26); g.clip(); for (let k = -1; k < W / cw + 2; k++) { const x = k * cw - off; if (x < x1 && x + cw > x0) dot(k & 1 ? IM.city2 : IM.city, x, 140); } g.restore(); } }
      skyFx(sx);
      if (IM.hall) { const k0 = Math.floor((sx - TO) / 852) - 1; for (let k = k0; k <= k0 + 2; k++) { const x = TO + k * 852 - sx; if (x > W || x + 852 < 0) continue; dot(hallK(k === DOOR_TILE), x, 0); } }
      else { g.fillStyle = '#ecdcc6'; g.fillRect(0, 60, W, 380); g.fillStyle = '#7a5236'; g.fillRect(0, 438, W, 110); }
      const dx = DOORX - sx; if (dx < W && dx + DW > 0) { if (IM.doorC && doorMix < 1) dot(IM.doorC, dx, 0); if (IM.doorO && doorMix > 0) { g.globalAlpha = doorMix; dot(IM.doorO, dx, 0); g.globalAlpha = 1; } }
      if (IM.sign) { const sm = MT.sign, s = .5, x = SIGN_X - sx - sm.foot[0] * s, y = SIGN_Y - sm.foot[1] * s; if (x < W && x + sm.res[0] * s > 0) { g.fillStyle = 'rgba(20,14,10,.22)'; g.beginPath(); g.ellipse(SIGN_X - sx, SIGN_Y + 2, 46, 5, 0, 0, 7); g.fill(); g.drawImage(IM.sign, x, y, sm.res[0] * s, sm.res[1] * s); } }
      g.globalCompositeOperation = 'lighter';
      /* 빛 속 먼지 */ g.fillStyle = `rgba(${HF.rgb},.62)`; g.beginPath(); for (let i = 0; i < 40; i++) { const p = amb[i % 26], x = ((p.x * 880 + i * 97 - sx * (.9 + (i % 3) * .1) + Math.sin(t * .8 + p.ph + i) * 12) % 880 + 880) % 880 - 14, y = 200 + ((p.y * 300 + i * 41 + t * p.v * .5) % 320), s = 1.4 + (i % 3) * .6; g.rect(x, y, s, s); } g.fill(); g.globalCompositeOperation = 'source-over'; };

    /* 컵 탑(위로 갈수록 조금 더 흔들림 · 판정과 무관) */
    const cupH = L => (L.m.base[1] - L.m.top[1]) * K, coastH = (CM.base[1] - CM.center[1]) * K, topRim = (LT.m.rimR[0] - LT.m.rimL[0]) * K / 2;
    const drawCup = (L, x, y) => { const im = IM.cup[L.id]; if (!im) { g.fillStyle = '#f2bb66'; g.fillRect(x - 12, y - cupH(L), 24, cupH(L)); return; } g.drawImage(im, x - L.m.base[0] * K, y - L.m.base[1] * K, im.w, im.h); };
    const drawCoaster = (x, y) => { if (IM.coaster) g.drawImage(IM.coaster, x - CM.base[0] * K, y - CM.base[1] * K, IM.coaster.w, IM.coaster.h); };
    const joint = i => { const f = (i + 1) / layers.length; return S.a * VIS * .07 * f + sway * .05 * f + jig * .045 * f + Math.sin(t * 4.7 + i * 1.9) * .006 * f; };
    let topPos = null;
    const drawTray = () => { if (IM.tray) g.drawImage(IM.tray, -TM.center[0] * TK, -TM.center[1] * TK, IM.tray.w, IM.tray.h); else { g.fillStyle = '#8a5634'; g.fillRect(-52, -2, 104, 6); } };
    /* flat: 회의실 책상 위처럼 반듯하게 · skip: 맨 위 잔 빼기 · ghost: 잔상 */
    const drawStack = (pv, ang, o) => { o = o || {}; g.save(); g.translate(pv[0], pv[1]); g.rotate(ang); if (!o.ghost) drawTray(); let y = 0;
      for (let i = 0; i < layers.length - (o.skip || 0); i++) { const L = layers[i]; if (!o.flat && falling && falling.cups[i].off) break; if (i > 0) { if (!o.ghost) drawCoaster(0, y); y -= coastH; } if (!o.flat) g.rotate(joint(i)); drawCup(L, 0, y);
        if (!o.ghost && (L.kind === 'paper' || L.kind === 'mug') && i === layers.length - 1) { const rw = (L.m.rimR[0] - L.m.rimL[0]) * K * .42, tilt = o.flat ? 0 : -(S.a * VIS + jig * .1) * .9; g.save(); g.translate(0, y - cupH(L) + 2); g.rotate(tilt); g.fillStyle = '#4a2a16'; g.beginPath(); g.ellipse(0, 0, rw, 2.4, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,240,220,.4)'; g.fillRect(-rw * .5, -1, rw * .4, 1); g.restore(); }
        if (!o.ghost && L.kind === 'iced') { g.fillStyle = 'rgba(255,255,255,.75)'; for (const [dx, dy] of [[-8, -14], [6, -24], [-3, -33]]) g.fillRect(dx, y + dy, 1.5, 2.5); }
        y -= cupH(L); }
      if (!o.ghost) { const m = g.getTransform(); topPos = [(m.c * y + m.e) / 2 - OX, (m.d * y + m.f) / 2 - OY]; } g.restore(); };

    /* 직원(원본 그림 그대로 · 다리 조각만 정수 칸으로 번갈아 들기 · 몸은 1~2칸 들썩임) */
    const drawMe = (lift, dxp, bob) => { const p = need1(sid, HP); if (!p) return; g.save(); g.setTransform(1, 0, 0, 1, Math.round(OX * 2), Math.round(OY * 2)); const ox = Math.round(CX * 2) + dxp, oy = Math.round((FEET - me.j) * 2); g.drawImage(p.l.c, ox + p.l.x, oy + p.l.y - lift[0]); g.drawImage(p.r.c, ox + p.r.x, oy + p.r.y - lift[1]); g.drawImage(p.u.c, ox + p.u.x, oy + p.u.y - bob); g.restore(); };
    /* 쟁반을 받치는 팔: 어깨 → 팔꿈치 → 손목 두 마디. 재킷 소매 · 셔츠 끝단 · 팔에 걸친 서빙 수건 */
    const elbow = (s, w) => { const L1 = 30, dx = w[0] - s[0], dy = w[1] - s[1], dd = Math.hypot(dx, dy) || 1, d = Math.min(L1 * 2 - .5, dd), ux = dx / dd, uy = dy / dd, hh = Math.sqrt(Math.max(0, L1 * L1 - d * d / 4)), e = [s[0] + ux * d / 2 - uy * hh, s[1] + uy * d / 2 + ux * hh], w2 = [s[0] + ux * d, s[1] + uy * d]; return [e, w2]; };
    const arm = (s, e, w2) => {
      const path = () => { g.beginPath(); g.moveTo(s[0], s[1]); g.lineTo(e[0], e[1]); g.lineTo(w2[0], w2[1]); }; g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 16; path(); g.stroke(); g.strokeStyle = JK[2]; g.lineWidth = 11.6; path(); g.stroke(); g.save(); g.translate(0, -1.4); g.strokeStyle = JK[1]; g.lineWidth = 8.8; path(); g.stroke(); g.translate(0, -2.6); g.strokeStyle = JK[0]; g.lineWidth = 2; path(); g.stroke(); g.restore();
      /* 어깨 이음새는 몸 쪽으로 자연스럽게 */ g.fillStyle = JK[1]; g.beginPath(); g.arc(s[0] - 2, s[1] + 1, 5.6, 0, 7); g.fill(); g.strokeStyle = JK[2]; g.lineWidth = 1.2; g.beginPath(); g.moveTo(e[0] - 3, e[1] - 4); g.lineTo(e[0] + 1, e[1] - 1); g.moveTo(e[0] - 1, e[1] - 5.6); g.lineTo(e[0] + 3, e[1] - 3); g.stroke();
      const vx = w2[0] - e[0], vy = w2[1] - e[1], vl = Math.hypot(vx, vy) || 1, cx = vx / vl, cy = vy / vl; g.lineCap = 'butt'; g.strokeStyle = INK; g.lineWidth = 13.6; g.beginPath(); g.moveTo(w2[0] - cx * 1, w2[1] - cy); g.lineTo(w2[0] + cx * 6, w2[1] + cy * 6); g.stroke(); g.strokeStyle = '#f8f5ee'; g.lineWidth = 9.6; g.beginPath(); g.moveTo(w2[0] + cx * .6, w2[1] + cy * .6); g.lineTo(w2[0] + cx * 4.4, w2[1] + cy * 4.4); g.stroke(); };
    const towel = (s, e, sw) => { const x0 = s[0] - 7, y0 = s[1] - 1, x1 = e[0] + 3, y1 = e[1] - 1, yb = 437, k = sw * 5, wv = Math.sin(t * 5) * 1.2, p = new Path2D(); p.moveTo(x0, y0); p.lineTo(x1, y1); p.quadraticCurveTo(x1 + 2, (y1 + yb) / 2, x1 + k + wv, yb - 1); p.quadraticCurveTo((x0 + x1) / 2 + k, yb + 3 - wv, x0 + k + wv, yb - 3); p.quadraticCurveTo(x0 - 1, (y0 + yb) / 2, x0, y0); p.closePath(); g.fillStyle = '#fbfaf5'; g.fill(p); g.save(); g.clip(p); g.fillStyle = 'rgba(110,120,156,.3)'; g.beginPath(); g.moveTo(x1 - 7, y1); g.lineTo(x1 + 12, y1); g.lineTo(x1 + 12 + k, yb + 4); g.lineTo(x1 - 7 + k, yb + 4); g.fill(); g.fillStyle = 'rgba(60,64,92,.3)'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 + 4, y1 + 4); g.lineTo(x1 + 4, y1 + 13); g.lineTo(x0, y0 + 14); g.fill(); g.strokeStyle = 'rgba(110,120,150,.45)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0 + 9, y0 + 14); g.lineTo(x0 + 9 + k + wv, yb); g.stroke(); g.fillStyle = '#3b6fc4'; g.fillRect(x0 - 14, yb - 12, 66, 3.4); g.fillRect(x0 - 14, yb - 6.6, 66, 1.6); g.restore(); g.strokeStyle = INK; g.lineWidth = 2.4; g.lineJoin = 'round'; g.stroke(p); };
    const palm = (pv, ang) => { g.save(); g.translate(pv[0], pv[1]); g.rotate(ang); g.lineJoin = 'round'; RR(g, -34, 4.5, 28, 8.6, 4.3, SKIN[1], INK, 2.2); g.fillStyle = SKIN[0]; g.fillRect(-30, 6, 20, 2.2); g.strokeStyle = SKIN[2]; g.lineWidth = 1; g.beginPath(); for (const x of [-24, -18, -12]) { g.moveTo(x, 8.4); g.lineTo(x, 12); } g.stroke(); g.restore(); };
    const thumb = (pv, ang) => { g.save(); g.translate(pv[0], pv[1]); g.rotate(ang); g.translate(-35, 9); g.rotate(-.62); RR(g, -3, -3, 13, 6, 3, SKIN[1], INK, 1.9); g.fillStyle = SKIN[0]; g.fillRect(2, -1.5, 6, 1.7); g.restore(); };

    /* 쟁반 둘레 빛 고리: 초록 = 안정, 노랑 · 주황 · 빨강 = 기우는 중 */
    const RGB = { safe: '110,255,160', caution: '255,226,100', warning: '255,160,60', danger: '255,80,60', fail: '255,80,60' };
    const aura = (pv, z, ang) => { const safe = z === 'safe', k = .5 + .5 * Math.sin(t * (safe ? 3 : 11)), y = pv[1] + 10; glow(safe ? greenK : z === 'caution' ? amberK : redK, pv[0], y, 92, (safe ? .3 : .42) + k * .16, 26); g.save(); g.translate(pv[0], y); g.rotate(ang); g.setLineDash([14, 8]); g.lineDashOffset = -t * 40; g.strokeStyle = `rgba(${RGB[z]},${(.5 + k * .35).toFixed(2)})`; g.lineWidth = 2.6; g.beginPath(); g.ellipse(0, 0, 66 + k * 2, 12, 0, 0, 7); g.stroke(); g.setLineDash([]);
      /* 버틸 수 있는 시간(빨간 띠가 다 줄면 쏟아짐) */ if (S.danger > 0) { const f = Math.max(0, 1 - S.danger / P.failGraceTime); g.lineWidth = 6; g.strokeStyle = 'rgba(20,10,12,.75)'; g.beginPath(); g.ellipse(0, 0, 75, 17, 0, 0, 7); g.stroke(); g.lineWidth = 3.4; g.strokeStyle = '#ff5a48'; g.beginPath(); g.ellipse(0, 0, 75, 17, 0, -PI / 2 - PI * f, -PI / 2 + PI * f); g.stroke(); } g.restore(); };

    /* ---------- 위쪽 HUD ---------- */
    const tear = (x, y, s) => { g.fillStyle = '#8ad8ff'; g.strokeStyle = '#1a3a66'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y - s * 1.6); g.quadraticCurveTo(x + s, y - s * .2, x + s * .8, y + s * .4); g.arc(x, y + s * .4, s * .8, 0, PI); g.quadraticCurveTo(x - s, y - s * .2, x, y - s * 1.6); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(x - s * .4, y, s * .4, s * .5); };
    const star = (x, y, s) => { g.beginPath(); g.moveTo(x, y - s * 1.5); g.lineTo(x + s * .4, y - s * .4); g.lineTo(x + s * 1.5, y); g.lineTo(x + s * .4, y + s * .4); g.lineTo(x, y + s * 1.5); g.lineTo(x - s * .4, y + s * .4); g.lineTo(x - s * 1.5, y); g.lineTo(x - s * .4, y - s * .4); g.closePath(); g.fill(); };
    const zx = a => GC + Math.max(-1, Math.min(1, a / P.failAngle)) * GHW;
    const drawHud = () => {
      const z = trayZone(P, S.a), bad = !done && (z === 'danger' || z === 'fail') || done === 'fail', k = .5 + .5 * Math.sin(t * 13); dot(hudK, 0, 0);
      const px = bad ? Math.round(Math.sin(t * 46) * 2) / 2 : 0; g.drawImage(cardK, 17 + px, 15, 86, 86); if (bad) { g.globalAlpha = .08; g.fillStyle = '#ff3a2a'; g.beginPath(); g.roundRect(18 + px, 16, 84, 84, 7); g.fill(); g.globalAlpha = .55 + k * .45; g.strokeStyle = '#ff5a48'; g.lineWidth = 4; g.stroke(); g.globalAlpha = 1; }
      const E = TRAY_EXPR[expr]; if (E[2] === 'sweat' || bad) for (let i = 0; i < 2; i++) { const kk = (t * 1.6 + i * .5) % 1; g.globalAlpha = 1 - kk; tear(92 - i * 66 + px, 32 + kk * 26, 4.4); g.globalAlpha = 1; } else if (E[2] === 'spark' || z === 'safe') { g.fillStyle = '#ffe07a'; star(94, 26, 4 + Math.sin(t * 7) * 2); }
      RR(g, 111, 42, 52, 21, 10, bad ? '#d8443a' : z === 'safe' ? '#2f9a5a' : '#c98a1e', INK, 1.8); TX(g, E[0], 137, 53, 12, '#fff'); if (combo > 0) { TX(g, '균형', 137, 76, 11, '#cfc8dc'); TX(g, `×${combo}`, 137, 92, 16, '#8affb0'); }
      const sT = TRAY_STATES[state][0]; TX(g, sT, 90, 113, fitPx(g, sT, 148, 13), bad ? '#ffb0a4' : '#fff');
      /* 바늘 */ const mx = zx(S.a), col = `rgb(${RGB[z]})`; glow(z === 'safe' ? greenK : z === 'caution' ? amberK : redK, mx, GY + GH / 2, 30, .75 + k * .25); g.fillStyle = INK; g.fillRect(mx - 4.4, GY - 5, 8.8, GH + 10); g.fillStyle = '#fff'; g.fillRect(mx - 2.2, GY - 3, 4.4, GH + 6); g.beginPath(); g.moveTo(mx - 8, GY - 9); g.lineTo(mx + 8, GY - 9); g.lineTo(mx, GY); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
      if (S.danger > 0 && !done) { const f = Math.min(1, S.danger / P.failGraceTime), l = S.a < 0; g.fillStyle = INK; g.fillRect(l ? GX0 : GX1 - 80, GY + GH + 3, 80, 6); g.fillStyle = '#ff5a48'; g.fillRect(l ? GX0 + 1 : GX1 - 79 + 78 * f, GY + GH + 4, 78 * (1 - f), 4); }
      /* 진행 줄 */ const px0 = GX0 + 66, pw = GX1 - GX0 - 160, py = GY + GH + 16; if (prog > .01) { g.fillStyle = '#ffd36b'; g.beginPath(); g.roundRect(px0, py - 3.5, pw * prog, 7, 3.5); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(px0 + 3, py - 2.4, Math.max(0, pw * prog - 6), 1.6); } const cx = px0 + pw * prog; glow(goldK, cx, py, 13, .8); g.beginPath(); g.moveTo(cx - 6, py - 7); g.lineTo(cx + 6, py - 7); g.lineTo(cx + 4.4, py + 6); g.lineTo(cx - 4.4, py + 6); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); g.fillStyle = '#c98a4a'; g.fillRect(cx - 4, py - 2, 8, 4);
      const sec = Math.max(0, (c.limit - c.elapsed()) / 1000); TX(g, `회의실까지 ${Math.round((1 - prog) * 100)}% 남음  ·  남은 시간 ${sec.toFixed(1)}초`, GC, GY + GH + 37, 12.5, '#fff');
      /* 오른쪽 판: 컵 카드, 쏟으면 인터폰 속 지부장 */
      if (done === 'fail' && endT > 1.05) { const e = Math.min(1, (endT - 1.05) / .16), y0 = 8, f = endT > 1.7 ? 'angry' : 'shock'; RR(g, 682, y0, 160, 142, 11, '#2a1c22', INK, 3); g.save(); g.beginPath(); g.roundRect(688, y0 + 6, 148, 102, 6); g.clip(); g.fillStyle = '#8e3a34'; g.fillRect(688, y0 + 6, 148, 102); g.translate(762, y0 + 108); g.fillStyle = 'rgba(255,190,120,.3)'; for (let i = 0; i < 9; i++) { const a = i * .7 + t * .6; g.beginPath(); g.moveTo(0, -40); g.lineTo(Math.cos(a) * 160, -40 + Math.sin(a) * 160); g.lineTo(Math.cos(a + .3) * 160, -40 + Math.sin(a + .3) * 160); g.fill(); } const bu = bustOf(FACES[f], f, BUSTD, BUSTH); if (bu) { const s = .78; g.drawImage(bu.c, -(BUSTD / 2 + bu.x) * s + Math.round(Math.sin(t * 40) * (endT < 2.1 ? 1 : 0)), 2 - BUSTD * 1.262 * s + (1 - e) * 60, bu.w * s, bu.h * s); } g.restore(); RR(g, 688, y0 + 6, 148, 102, 6, null, INK, 2.4); TX(g, '지부장 지피티', 762, y0 + 117, 11, '#ffd8a0'); TX(g, '내 커피…!', 762, y0 + 131, 13, '#ff9a8a'); }
      else dot(cupIcons(), 682, 8); };

    /* ---------- 아래: 좌우 대형 버튼 · 방향 안내 ---------- */
    const BC = [['#d8f0ff', '#8cc4ec', '#3f86c4'], ['#fff0cc', '#f8c868', '#cf8e24']], btnK = [0, 1].map(i => [0, 1].map(on => { const [k, q] = mk(162, 118), dy = on ? 5 : 0; q.translate(6, 4); RR(q, 1, 9, 150, 98, 18, '#0e0b14'); RR(q, 0, dy, 150, 98, 18, G2(q, dy, 98 + dy, on ? ['#fffbe0', '#ffe07a', '#f0ac2a'] : BC[i]), INK, 3); q.fillStyle = 'rgba(255,255,255,.55)'; q.beginPath(); q.roundRect(8, 6 + dy, 134, 26, 11); q.fill(); q.beginPath(); const x = 75, y = 34 + dy, d = i ? 1 : -1; q.moveTo(x + d * 21, y); q.lineTo(x - d * 13, y - 18); q.lineTo(x - d * 13, y + 18); q.closePath(); q.lineJoin = 'round'; q.fillStyle = '#fff'; q.strokeStyle = INK; q.lineWidth = 7; q.stroke(); q.fill(); TX(q, i ? '오른쪽' : '왼쪽', 75, 71 + dy, 16, INK); TX(q, i ? 'D  ·  →' : 'A  ·  ←', 75, 88 + dy, 12, 'rgba(20,16,26,.72)'); return k; }));
    const pill = (s, col, al, edge) => { g.globalAlpha = al; F(g, 16); const w = Math.max(280, g.measureText(s).width + 44); RR(g, W / 2 - w / 2, 498, w, 38, 19, 'rgba(22,18,32,.94)', edge, 2.6); TX(g, s, W / 2, 518, 16, col); g.globalAlpha = 1; };
    const drawButtons = () => { const inp = done ? 0 : inputNow(); for (const [s, i] of [['L', 0], ['R', 1]]) { const b = BTN[s], on = !done && (key[s] || (i ? inp > 0 : inp < 0)), ans = done === 'fail' && endT > 1.3 && (falling.dir < 0) === !!i, hl = ans || hint === (i ? 1 : -1) && !done, k = .5 + .5 * Math.sin(t * 10);
        if (hl) { glow(ans ? greenK : goldK, b[0] + 75, b[1] + 50, 118 + k * 10, .75, 84 + k * 8); g.strokeStyle = ans ? `rgba(130,255,160,${(.6 + k * .4).toFixed(2)})` : `rgba(255,226,110,${(.55 + k * .45).toFixed(2)})`; g.lineWidth = 5; g.beginPath(); g.roundRect(b[0] - 5 - k * 2, b[1] - 5 - k * 2, b[2] + 10 + k * 4, b[3] + 8 + k * 4, 22); g.stroke(); }
        g.drawImage(btnK[i][on ? 1 : 0], b[0] - 6, b[1] - 4, 162, 118); }
      if (done === 'fail') { if (endT < .95) pill('앗, 커피가…!', '#ffe0d8', 1, '#ff8a7a'); }
      else if (hint && !done) { const l = hint < 0; pill(l ? '오른쪽으로 기울어요!  ◀ 왼쪽을 꾹' : '왼쪽으로 기울어요!  ▶ 오른쪽을 꾹', l ? '#a8e4ff' : '#ffd890', Math.min(1, (clk - hintT) * 7), l ? '#7ac8ff' : '#ffc050'); }
      else if (!done && clk < 2.2) pill(TRAY_TEXT.start, '#fff', Math.min(1, (2.2 - clk) * 2), '#ffd36b'); };

    /* ---------- 입자: 김 · 커피 방울 · 얼룩 · 먼지 · 바람 · 물결 · 땀 ---------- */
    const puffS = (x, y, vx) => { if (steam.length < 60) steam.push({ x, y, vx: vx == null ? rand(-22, -8) : vx, vy: rand(-30, -18), r: rand(5, 8), t: 0, L: rand(1.2, 1.8) }); };
    const drop = (x, y, vx, vy, s) => { if (drops.length < 130) drops.push({ x, y, vx, vy, r: (s || 1) * rand(1.9, 3.4), t: 0 }); };
    const dust = (x, y, n, sp, r) => { for (let i = 0; i < n && puffs.length < 70; i++) puffs.push({ x: x + rand(-6, 6), y: y + rand(-3, 2), vx: rand(-1, 1) * (sp || 40), vy: rand(-18, -4), r: (r || 7) * rand(.7, 1.4), t: 0, L: rand(.35, .65) }); };
    const moveFx = (dt, ds) => {
      for (let i = steam.length - 1; i >= 0; i--) { const p = steam[i]; p.t += dt; if (p.t > p.L) { steam.splice(i, 1); continue; } p.x += (p.vx + Math.sin(p.t * 5 + p.r) * 9) * dt; p.y += p.vy * dt; p.r += dt * 9; }
      for (let i = drops.length - 1; i >= 0; i--) { const p = drops[i]; p.t += dt; p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > FEET + 6) { if (splats.length < 60) splats.push({ x: p.x, y: FEET + 8 + rand(-4, 12), r: p.r * rand(1.8, 3), t: 0 }); drops.splice(i, 1); } else if (p.t > 2.4) drops.splice(i, 1); }
      for (let i = splats.length - 1; i >= 0; i--) { const p = splats[i]; p.t += dt; p.x -= ds; if (p.x < -30) splats.splice(i, 1); }
      for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]; p.t += dt; if (p.t > p.L) { puffs.splice(i, 1); continue; } p.x += p.vx * dt - ds; p.y += p.vy * dt; p.vx *= 1 - 3 * dt; }
      for (let i = ripples.length - 1; i >= 0; i--) { const p = ripples[i]; p.t += dt; p.x -= ds; if (p.t > .6) ripples.splice(i, 1); }
      for (let i = winds.length - 1; i >= 0; i--) { winds[i].t += dt; if (winds[i].t > .5) winds.splice(i, 1); }
      for (let i = sweats.length - 1; i >= 0; i--) { const p = sweats[i]; p.t += dt; if (p.t > .55) { sweats.splice(i, 1); continue; } p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } };
    const floorFx = () => { for (const p of ripples) { const k = p.t / .6; g.strokeStyle = `rgba(${HF.dust},${((1 - k) * .55).toFixed(2)})`; g.lineWidth = 2 * (1 - k) + .5; g.beginPath(); g.ellipse(p.x, p.y, 8 + k * 26, 2.4 + k * 6, 0, 0, 7); g.stroke(); }
      for (const p of splats) { const k = Math.min(1, p.t * 9); g.fillStyle = '#4a2812'; g.beginPath(); g.ellipse(p.x, p.y, p.r * 1.7 * k, p.r * .55 * k, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,226,190,.5)'; g.fillRect(p.x - p.r * .7 * k, p.y - p.r * .22, p.r * .7 * k, 1); }
      if (falling) for (const p of falling.pud) { p.k += (1 - p.k) * Math.min(1, p.dt * 5); g.drawImage(pudK, p.x - 80 * p.s * p.k, p.y - 17 * p.s * p.k, 160 * p.s * p.k, 35 * p.s * p.k); }
      for (const p of puffs) glow(dustK, p.x, p.y, p.r * (1 + p.t * 2), .7 * (1 - p.t / p.L), p.r * (.7 + p.t)); };
    const airFx = () => { for (const p of steam) glow(steamK, p.x, p.y, p.r, .5 * Math.min(1, p.t * 6) * (1 - p.t / p.L));
      if (drops.length) { for (const ps of [0, 1]) { g.fillStyle = ps ? '#93562a' : '#3a1c0a'; g.beginPath(); for (const p of drops) { const a = Math.atan2(p.vy, p.vx), sp = Math.hypot(p.vx, p.vy), L = p.r * Math.min(2.6, .6 + sp / 200), r = p.r * (ps ? .92 : 1.22) + (ps ? 0 : .5), cs = Math.cos(a), sn = Math.sin(a), hx = p.x + cs * L * .4, hy = p.y + sn * L * .4; g.moveTo(hx + r * Math.cos(a - PI / 2), hy + r * Math.sin(a - PI / 2)); g.arc(hx, hy, r, a - PI / 2, a + PI / 2); g.lineTo(p.x - cs * L * 1.5, p.y - sn * L * 1.5); g.closePath(); } g.fill(); } g.fillStyle = 'rgba(255,238,214,.9)'; g.beginPath(); for (const p of drops) { g.moveTo(p.x, p.y - p.r * .4); g.arc(p.x - p.r * .2, p.y - p.r * .4, p.r * .26, 0, 7); } g.fill(); }
      g.lineCap = 'round'; for (const w of winds) { const k = w.t / .5; g.globalAlpha = (1 - k) * .95; g.strokeStyle = '#e8f6ff'; for (let i = 0; i < 4; i++) { const y = w.y + (i - 1.5) * 26, x = w.x - w.d * (96 - k * 120 - i * 7), l = 34 - i * 4; g.lineWidth = 3 - i * .4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w.d * l * .5, y - 6, x + w.d * l, y); g.stroke(); } g.globalAlpha = 1; }
      for (const p of sweats) { g.globalAlpha = 1 - p.t / .55; tear(p.x, p.y, 3.6); g.globalAlpha = 1; } };

    /* ---------- 상태 이름 ---------- */
    const setState = s => { state = s; let e = TRAY_STATES[s][1]; if (s === 'UNSTABLE' && S.danger === 0 && t - recT > 1.2 && Math.abs(S.w) > .6) e = 'sweat'; if (e !== expr && (t - exprT >= TRAY_EXPR_HOLD || s === 'NEAR_FALL' || s === 'FAILURE' || s === 'SUCCESS' || s === 'ARRIVED')) { expr = e; exprT = t; } };
    const pickState = inp => { const z = trayZone(P, S.a); if (z === 'danger' || z === 'fail') return 'NEAR_FALL'; if (z === 'warning') return 'UNSTABLE'; if (t - recT < .7) return 'RECOVERING'; if (inp) return inp < 0 ? 'BALANCE_LEFT' : 'BALANCE_RIGHT'; if (z === 'caution') return S.a < 0 ? 'LEAN_LEFT' : 'LEAN_RIGHT'; return Math.abs(S.w) < .12 ? 'WALK_STABLE' : 'WALK_NORMAL'; };

    /* ---------- 끝: 도착(문이 열리고 회의실 장면) · 무너짐(느린 동작 → 얼룩 → 이유와 정답) ---------- */
    const win = () => { if (done) return; done = 'win'; endT = 0; c.pause(true); resetInput(); hint = 0; stopHum(); TRAY_FAILS = 0; S.w = 0; setState('ARRIVED'); pop('도착!', 286, 190, '#8affb0', 34); ring(PIV0[0], PIV0[1], 70, '120,255,170'); sfx.ok();
      c.after(180, () => { SND.door(); }); c.after(380, () => { SND.shine(); burst2(DOORX - scroll() + 118, 330, 26, '#fff0b8', 260); });
      c.after(960, () => { room0 = true; pops.length = rings.length = sparks.length = steam.length = drops.length = splats.length = puffs.length = ripples.length = winds.length = sweats.length = 0; setState('SUCCESS'); });
      c.after(1130, () => { SND.putdown(); shk = Math.max(shk, 2.5); dust(440, 392, 10, 110, 9); });
      c.after(1500, () => { cupFly = 0; tone(700, .06, 'triangle', .03); tone(990, .08, 'triangle', .03, .06); });
      c.after(1980, () => { SND.sip(); bFace = 'smug'; roomNod = 1; bSay = LT.hot ? '음, 아직 따끈하군!' : '음, 시원하고 좋군!'; ring(566, 372, 40, '255,226,130'); burst2(566, 366, 18, '#ffe08a', 170); });
      c.after(2180, () => { stampT = 0; SND.stamp(); shk = Math.max(shk, 4); flash2('ok'); jingle(true); party(250, 190, 46); party(610, 170, 40); burst2(326, 186, 20, '#a4f5b0', 240); me.x = 200; me.foot = 500; talk(me, '커피 나왔습니다!', 9); });
      c.after(2560, () => hop(me, 130)); c.after(2950, () => hop(me, 110)); c.after(3900, () => { if (!c.over) c.win(); }); };
    const fail = () => { if (done) return; done = 'fail'; endT = 0; c.pause(true); resetInput(); hint = 0; stopHum(); TRAY_FAILS++; combo = 0; setState('FAILURE'); SND.drop(); slow = .26;
      const dir = S.a < 0 ? -1 : 1, n = layers.length; why = `커피 탑이 ${dir > 0 ? '오른쪽' : '왼쪽'}으로 와르르 쏟아졌습니다!\n기울면 반대쪽(${dir > 0 ? '◀ 왼쪽' : '▶ 오른쪽'})을 눌러 버티세요.`;
      falling = { dir, t: 0, pud: [], cups: layers.map((L, i) => ({ off: false, land: false, delay: (n - 1 - i) * .045, x: 0, y: 0, vx: dir * rand(110, 190) * (.55 + i / n), vy: rand(-150, -70), r: 0, vr: dir * rand(5, 9), bn: 0 })) }; me.say = ''; me.sayT = 0; markOf(me, '!!', 9); pop('앗!', 372, 176, '#ff8a7a', 40); shk = Math.max(shk, 5); flash2('bad');
      c.after(900, () => { slow = 1; }); c.after(1300, () => { jingle(false); }); c.after(3100, () => { if (!c.over) c.fail(why); }); };

    /* 회의실: 창밖 날씨는 복도와 같게 */
    const SKY = { dusk: 'sunset', modern: 'day', retro: 'day', night: 'night', winter: 'snow' }[hallId], RO = { fy: 416, pat: 'panel', wall: { dusk: ['#ecd2ac', '#caa57c'], modern: ['#eef3f8', '#c6d2e0'], retro: ['#efe8c0', '#cfc48c'], night: ['#566090', '#363c66'], winter: ['#ead8c6', '#c8ae98'] }[hallId], floor: { dusk: ['#a8713f', '#6e4522'], modern: ['#b4bfce', '#818ea2'], retro: ['#8fa078', '#5e6e50'], night: ['#3e4468', '#242846'], winter: ['#a87248', '#6c4428'] }[hallId], line: 'rgba(60,34,14,.12)', win: [[556, 116, 190, 148, SKY]] };
    let roomK = null; const roomBake = () => { if (roomK) return roomK; const [k, q] = mk(W, H); room(q, RO);
      /* 화이트보드 */ q.save(); q.translate(0, -18); q.fillStyle = 'rgba(0,0,0,.2)'; q.fillRect(42, 126, 168, 120); RR(q, 36, 118, 168, 120, 5, G2(q, 118, 238, ['#ffffff', '#e6ebf2']), '#6a7280', 5); TX(q, '회의 안건', 120, 142, 17, '#28407c'); q.fillStyle = '#28407c'; q.fillRect(70, 154, 100, 2); TX(q, '1. 커피', 66, 176, 15, '#2a2e38', 'left'); TX(q, '2. 실적', 66, 202, 15, '#2a2e38', 'left'); RR(q, 80, 236, 80, 7, 2, '#9aa3b1', INK, 1.6); q.fillStyle = '#d8443a'; q.fillRect(92, 233, 18, 4); q.fillStyle = '#2a62c4'; q.fillRect(116, 233, 18, 4); q.restore();
      /* 천장 등 */ RR(q, 250, 14, 352, 12, 5, '#fffdf0', '#8a8478', 2); q.fillStyle = 'rgba(255,250,220,.015)'; for (let i = 0; i < 28; i++) { q.beginPath(); q.moveTo(268 - i * 2.4, 26); q.lineTo(584 + i * 2.4, 26); q.lineTo(650 + i * 6.4, 416); q.lineTo(200 - i * 6.4, 416); q.fill(); }
      q.fillStyle = 'rgba(0,0,0,.3)'; q.beginPath(); q.ellipse(594, 524, 250, 12, 0, 0, 7); q.fill(); return roomK = k; };
    const deskK = (() => { const [k, q] = mk(500, 150); q.translate(10, 6); RR(q, 12, 20, 456, 112, 5, G2(q, 20, 132, ['#a8693a', '#6e3f1e']), INK, 3); q.fillStyle = 'rgba(255,230,190,.16)'; for (let y = 34; y < 128; y += 14) q.fillRect(16, y, 448, 1.6); for (const x of [30, 150]) { RR(q, x, 42, 106, 76, 5, 'rgba(60,28,10,.22)', 'rgba(50,24,8,.6)', 2); q.fillStyle = 'rgba(255,240,210,.22)'; q.fillRect(x + 3, 44, 100, 2); } RR(q, 0, 0, 480, 22, 6, G2(q, 0, 22, ['#e8b27a', '#b87a44']), INK, 3); q.fillStyle = 'rgba(255,255,255,.45)'; q.fillRect(6, 3, 468, 2.4); RR(q, 271, 44, 130, 30, 5, G2(q, 44, 74, ['#fbeec0', '#e6cc84']), '#4a3a1c', 2.6); TX(q, '지부장 지피티', 336, 60, 14.5, '#3a2a10'); return k; })();
    const DY = 384, DX = 354, TRX = 440, BX = 690, SX2 = 200, SF2 = 500;
    const drawRoom = dt => { const u = endT - .96; g.drawImage(roomBake(), 0, 0, W, H); roomFx(RO); if (stampT >= 0) rays(426, 330, '255,226,140', .05);
      if (u > .1) { g.globalAlpha = Math.min(1, (u - .1) * 5); TX(g, '✔', 142, 157, 20, '#2a9a4a'); g.globalAlpha = 1; }
      roomNod = Math.max(0, roomNod - dt * 1.2); g.save(); g.beginPath(); g.rect(DX, 0, W - DX, DY + 4); g.clip(); boss(bFace, BX, DY + 6 - BUSTD * 1.262 + Math.sin(t * 1.6) * 1.5 + Math.abs(Math.sin(roomNod * PI * 2)) * 5); g.restore();
      g.drawImage(deskK, DX - 10, DY - 6, 500, 150);
      /* 탑이 책상에 내려앉고, 맨 위 잔이 지부장 앞으로 */ const k = Math.max(0, Math.min(1, u / .17)), ty = DY + 8 - (1 - k * k) * 26, fly = cupFly < 0 ? 0 : Math.min(1, cupFly / .44); g.fillStyle = 'rgba(40,18,6,.35)'; g.beginPath(); g.ellipse(TRX, DY + 11, 56, 5, 0, 0, 7); g.fill(); glow(greenK, TRX, DY + 6, 90, .35, 22); drawStack([TRX, ty], 0, { flat: 1, skip: cupFly >= 0 ? 1 : 0 });
      const x1 = 582, y1 = DY + 11; g.fillStyle = 'rgba(40,18,6,.35)'; g.beginPath(); g.ellipse(x1, y1 + 2, 19, 3.8, 0, 0, 7); g.fill(); g.fillStyle = '#fffdf6'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.ellipse(x1, y1 - 1, 17, 3.4, 0, 0, 7); g.fill(); g.stroke();
      if (cupFly >= 0) { cupFly += dt; let hh = 0; for (let i = 0; i < layers.length - 1; i++) hh += cupH(layers[i]) + coastH; const y0 = ty - hh, e = fly * fly * (3 - 2 * fly), x = TRX + (x1 - TRX) * e, y = y0 + (y1 - 2 - y0) * e - Math.sin(fly * PI) * 46; if (fly < 1) glow(goldK, x, y - 14, 34, .7); drawCup(LT, x, y); if (LT.hot && Math.random() < dt * 9) puffS(x + rand(-4, 4), y - cupH(LT) - 2, rand(-5, 5)); }
      if (Math.random() < dt * 5 && layers[0].hot) puffS(TRX + rand(-4, 4), topPos[1] - 4, rand(-6, 6));
      actorStep(me, dt); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(SX2, SF2 - 1, Math.max(14, 40 - me.j * .3), 7, 0, 0, 7); g.fill(); person(sid, SX2, SF2, Math.round(me.j), HP2);
      floorFx(); airFx(); sheetFx(dt);
      if (stampT >= 0) { stampT += dt; OT(g, TRAY_TEXT.win[0], 426, 56, 34, '#ffe07a', 8); OT(g, TRAY_TEXT.win[1], 426, 91, 16, '#fff', 5); stamp('무사 도착!', true, 326, 186, stampT); }
      if (bSay) bubble(bSay, BX, 194, 15); if (me.sayT > 0) bubble(me.say, SX2, SF2 - HP2 / 2 - 22 - me.j, 14); drawFx(dt); };

    /* ---------- 시작 ---------- */
    const go = () => { if (started || c.over) return; started = true; c.pause(false); talk(me, '조심조심…', 1.5); me.jv = 0; };
    Promise.all(needs).then(() => { if (IM.hall) { hallK(true); hallK(false); litDoor(IM.doorC); litDoor(IM.doorO); } go(); }); const fb = setTimeout(go, 4000); c.cleanup(() => clearTimeout(fb));

    /* ---------- 매 프레임 ---------- */
    c.frame(dt0 => {
      const dt = Math.min(.1, dt0 / (c.speed || 1)) * AS;   // 공통 가속을 되돌려 1.0배 고정
      if (!started) { g.setTransform(2, 0, 0, 2, 0, 0); g.fillStyle = '#1d1a24'; g.fillRect(0, 0, W, H); TX(g, '커피 내리는 중…', W / 2, H / 2, 18, '#ffd36b'); return; }
      beginFrame(dt, !!done, -1); clk += done ? 0 : dt; const sdt = done === 'fail' ? dt * slow : dt;
      if (room0) { moveFx(dt, 0); drawRoom(dt); const k = 1 - (endT - .96) / .3; if (k > 0) { g.globalAlpha = Math.min(1, k) * .8; g.fillStyle = '#ffe9b8'; g.fillRect(-10, -10, W + 20, H + 20); g.globalAlpha = 1; } return; }
      const inp = done || c.over ? 0 : inputNow(); if (inp !== lastInput && inp) SND.tray(); lastInput = inp;
      if (!done && !testHold) {
        trayAdvance(S, P, inp, dt, R); prog = Math.min(1, prog + dt / TRAVEL);
        if (S.gusts !== lastGusts) { lastGusts = S.gusts; const d = S.lastGustDir || 1; jigV += d * 7; SND.tray(); SND.clink(); SND.gust(); winds.push({ t: 0, d, x: PIV0[0], y: 300 }); if (topPos) burst2(topPos[0], topPos[1] + 6, 6, '#e8f6ff', 90); }
        const z = trayZone(P, S.a), order = ['safe', 'caution', 'warning', 'danger', 'fail'], zi = order.indexOf(z), pzi = order.indexOf(prevZone); peak = Math.max(peak, Math.abs(S.a));
        /* 균형 잡기 성공: 노랑 이상 갔다가 초록으로 돌아오면 '좋아!' · 주황 이상이었으면 더 크게 */
        if (zi === 0 && pzi > 0) { if (peak >= P.safeAngle + (P.warningAngle - P.safeAngle) * .25) { const big = peak >= P.warningAngle; combo++; recT = t; SND.good(combo); ring(PIV0[0], PIV0[1] + 4, big ? 96 : 66, '120,255,160'); if (big) c.after(90, () => ring(PIV0[0], PIV0[1] + 4, 66, '200,255,170')); burst2(PIV0[0], PIV0[1], big ? 26 : 13, '#a4ffb8', big ? 230 : 150); pop(big ? '멋진 균형!' : '좋아!', 500, 346, '#8affb0', big ? 28 : 23); if (big) hop(me, 70); } peak = 0; } else if (pzi >= 2 && zi <= 1) recT = t;
        if (z === 'warning' && pzi < 2) { SND.warn(); SND.slosh(); markOf(me, '!', .8); if (topPos) for (let i = 0; i < 4; i++) { const d = S.a < 0 ? -1 : 1; drop(topPos[0] + d * topRim, topPos[1] + 2, d * rand(20, 90), rand(-130, -40)); } }
        if (zi >= 3) { SND.heart(S.danger > 0); if (pzi < 3) { shk = Math.max(shk, 3); pop('위험!', 500, 346, '#ff7a68', 26); } }
        prevZone = z;
        const aa = Math.abs(S.a), on = P.safeAngle + .03, off = P.safeAngle - .05;   // 방향 안내(노랑부터 · 깜빡임 없게 여유)
        if (!hint && aa >= on) { hint = S.a < 0 ? 1 : -1; hintT = clk; } else if (hint && (aa < off || (hint === 1 && S.a > 0) || (hint === -1 && S.a < 0))) hint = 0;
        if (sayAt === 0 && prog > .5) { sayAt = 1; talk(me, '절반 왔어요!', 1.3); me.jv = 0; tone(988, .07, 'triangle', .03); tone(1319, .09, 'triangle', .03, .07); burst2(GX0 + 66 + (GX1 - GX0 - 160) / 2, GY + GH + 16, 14, '#ffe08a', 120); } else if (sayAt === 1 && prog > .84) { sayAt = 2; talk(me, '문이 보여요!', 1.2); me.jv = 0; tone(1175, .08, 'triangle', .03); }
        if (S.failed) fail(); else if (prog >= 1) win(); if (!done) setState(pickState(inp));
        walkT += dt; const fi = Math.floor(walkT * 11) % 8; if (fi !== frameI) { frameI = fi; if (fi === 0 || fi === 4) { SND.step(fi === 4); const fx = CX + (fi ? 9 : -9); dust(fx - 4, FEET, 4, 46, 7); ripples.push({ x: fx, y: FEET + 3, t: 0 }); } }
      } else setState(state);
      const z = trayZone(P, S.a); badT = z === 'danger' || z === 'fail' ? Math.min(1, badT + dt * 6) : Math.max(0, badT - dt * 4); pushT[0] += dt; pushT[1] += dt;
      /* 연출용 출렁임(스프링) — 판정과 무관 */ jigV += (-jig * 60 - jigV * 7) * dt; jig += jigV * dt; swayV += ((S.w * 1.2) - sway) * 18 * dt - swayV * 6 * dt; sway += swayV * dt;
      if (done === 'win') { doorMix = Math.max(0, Math.min(1, (endT - .18) / .25)); S.a *= Math.exp(-6 * dt); }
      actorStep(me, dt);
      /* 걸음 여덟 토막: 0~3 왼발 들기, 4~7 오른발 들기(기기 픽셀 정수) */
      const walking = !done && !testHold, LF = [0, 4, 6, 3], lift = walking ? frameI < 4 ? [LF[frameI], 0] : [0, LF[frameI - 4]] : [0, 0], bob = walking ? [0, 2, 3, 2][frameI % 4] : 0;
      const pv = [PIV0[0], PIV0[1] - bob / 2], ang = Math.max(-.62, Math.min(.62, S.a * VIS + (falling ? falling.dir * Math.min(.2, falling.t * 1.2) : 0))), dxp = Math.round(Math.max(-3, Math.min(3, -S.a * 4))), sx = scroll(), sd2 = S.a < 0 ? -1 : 1;
      angs.push(ang); if (angs.length > 14) angs.shift();
      if (topPos && !falling && LT.hot && Math.random() < dt * 11) puffS(topPos[0] + rand(-5, 5), topPos[1] - 3);
      if (topPos && !done && Math.abs(S.a) >= P.warningAngle && Math.random() < dt * (Math.abs(S.a) >= P.dangerAngle ? 16 : 6)) drop(topPos[0] + sd2 * topRim, topPos[1] + 2, sd2 * rand(20, 80), rand(-70, -10));
      /* 쟁반 끝 불꽃: 기우는 쪽에서 */ if (!done && z !== 'safe' && Math.random() < dt * (z === 'caution' ? 16 : 42)) { const p = turnP([pv[0] + sd2 * TIP, pv[1]], pv, ang); sparks.push({ x: p[0], y: p[1], vx: sd2 * rand(20, 120), vy: rand(-90, 20), t: 0, life: rand(.3, .55), col: z === 'caution' ? '#ffe27a' : Math.random() < .5 ? '#ff9a4a' : '#ff5a48' }); }
      if (badT > .5 && !done && Math.random() < dt * 9) { const d = Math.random() < .5 ? -1 : 1; sweats.push({ x: CX + d * 34, y: FEET - 138, vx: d * rand(50, 110), vy: rand(-130, -70), t: 0 }); }
      moveFx(sdt, sx - lastSx); lastSx = sx;
      if (falling) { falling.t += sdt; for (const p of falling.pud) p.dt = sdt; falling.cups.forEach((f, i) => { const L = layers[i], ch = cupH(L); if (falling.t < f.delay) return; if (!f.off) { f.off = true; let y = 0; for (let j = 0; j < i; j++) y -= cupH(layers[j]) + coastH; const p = turnP([pv[0], pv[1] + y - ch / 2], pv, ang); f.x = p[0]; f.y = p[1]; f.r = ang; for (let j = 0; j < 7; j++) drop(f.x + falling.dir * 8, f.y - ch * .4, falling.dir * rand(30, 200), rand(-260, -60), 1.3); }
          if (f.land) return; f.vy += 1300 * sdt; f.x += f.vx * sdt; f.y += f.vy * sdt; f.r += f.vr * sdt; const gy = FEET + 2 + (i % 3) * 9; if (Math.random() < sdt * (falling.dir < 0 ? 16 : 40)) drop(f.x, f.y, f.vx * .5 + rand(-40, 40), rand(-80, 20), 1.1);
          if (f.y > gy) { f.y = gy; if (!f.bn) { f.bn = 1; f.vy = -170; f.vx *= .55; f.vr *= .6; SND.crash(i); shk = Math.max(shk, 7); for (let j = 0; j < 12; j++) drop(f.x, FEET - 4, rand(-190, 190), rand(-330, -90), 1.4); falling.pud.push({ x: f.x + falling.dir * 8, y: FEET + 9 + (i % 3) * 7, s: rand(.72, 1.05), k: .15, dt: 0 }); dust(f.x, FEET, 5, 120, 12); } else { f.land = true; f.r = Math.sign(f.r || 1) * PI / 2 + rand(-.12, .12); } } }); }

      /* ---------- 그리기 ---------- */
      drawBack();
      /* 문이 열리며 쏟아지는 빛 */ if (doorMix > 0) { const dx = DOORX - sx; g.globalCompositeOperation = 'lighter'; glow(goldK, dx + 118, 340, 190, doorMix * .3, 210); g.globalAlpha = doorMix * .9; g.drawImage(spillK, dx - 345, 440, 560, 112); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      /* 바닥 반사 · 그림자 */ const rk = refl(); if (rk) { g.globalAlpha = HF.ref; g.drawImage(rk, CX - 65 + dxp / 2, FEET + 1 + Math.max(...lift) / 4, 130, 65); g.globalAlpha = 1; }
      g.fillStyle = 'rgba(16,10,14,.34)'; g.beginPath(); g.ellipse(CX, FEET, 38, 6.4, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(16,10,14,.2)'; g.beginPath(); g.ellipse(pv[0] + ang * 60, FEET + 8, 50 - Math.abs(ang) * 20, 5, 0, 0, 7); g.fill();
      floorFx(); if (!done) { aura(pv, z, ang); if (z === 'safe') glow(greenK, CX, FEET - 70, 74, .13, 110); if (badT > 0) glow(redK, CX, FEET - 80, 96, badT * .3, 124); }
      drawMe(lift, dxp, bob);
      if (me.sayT > 0) bubble(me.say, 206, 292, 13);
      /* 팔 → 쟁반과 컵 탑 → 엄지 */ const sh = [SHX + dxp / 2, SHY - bob / 2 - me.j], pw = turnP([pv[0] - 38, pv[1] + 12], pv, ang); const [el, w2] = elbow(sh, pw); towel(sh, el, -S.w + jig * .4); palm(pv, ang); arm(sh, el, w2);
      /* 흔들릴 때 잔상 */ const mv = Math.min(1, (Math.abs(S.w) - .32) / .5); if (mv > 0 && !done && angs.length > 10) for (const [b, a] of [[10, .1], [5, .2]]) { g.globalAlpha = a * (.5 + mv * .7); drawStack(pv, angs[angs.length - 1 - b], { ghost: 1 }); g.globalAlpha = 1; }
      drawStack(pv, ang); thumb(pv, ang);
      /* 꼭대기 궤적 */ if (!falling && topPos) { trail.push([topPos[0], topPos[1] + 10]); if (trail.length > 16) trail.shift(); if (!done && trail.length > 3) { g.lineCap = 'round'; for (let i = 1; i < trail.length; i++) { const a = trail[i - 1], b = trail[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .35) continue; const k = i / trail.length; g.strokeStyle = `rgba(${RGB[z]},${(k * .6 * Math.min(1, l / 1.4)).toFixed(2)})`; g.lineWidth = 7 * k; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } } }
      /* 버티는 힘 화살표(누른 쪽) · 기우는 쪽 화살표 */ if (!done) { for (const i of [0, 1]) if (pushT[i] < .45 || inp === (i ? 1 : -1)) { const d = i ? 1 : -1, k = (t * 3) % 1; for (let j = 0; j < 3; j++) chev(pv[0] + d * (8 + j * 14 + k * 8), pv[1] + 34, d, 7.5, i ? '#ffd070' : '#8adcff', .95 - j * .24 - k * .2); }
        if (z !== 'safe' && topPos) { const k = (t * 2.4) % 1, col = z === 'caution' ? '#ffe27a' : '#ff6a58'; for (let j = 0; j < 2; j++) chev(topPos[0] + sd2 * (30 + j * 14 + k * 8), topPos[1] + 14, sd2, 8, col, 1 - k * .5 - j * .25); } }
      /* 떨어지는 컵 */ if (falling) falling.cups.forEach((f, i) => { if (!f.off) return; const L = layers[i], ch = cupH(L); if (!f.land && slow < 1) for (const b of [2, 1]) { g.save(); g.globalAlpha = .2 / b; g.translate(f.x - f.vx * .03 * b, f.y - f.vy * .03 * b); g.rotate(f.r - f.vr * .03 * b); drawCup(L, 0, ch / 2); g.restore(); } g.save(); g.translate(f.x, f.y); g.rotate(f.r); drawCup(L, 0, ch / 2); g.restore(); });
      airFx(); if (me.markT > 0) OT(g, me.mark, CX - 54, FEET - 164 - me.j, 26, '#ff8a7a', 6);
      /* 위험: 붉은 맥박 */ const late = !done && c.limit - c.elapsed() < 2500; if ((badT > 0 || late) && done !== 'win') { const beat = Math.pow(.5 + .5 * Math.sin(t * (S.danger > 0 ? 17 : 12)), 2); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = Math.max(badT * (done ? .45 : .4 + beat * .5), late ? .2 + beat * .3 : 0); g.drawImage(redVig, 0, 0); g.restore(); }
      drawHud(); drawButtons();
      if (done === 'fail' && endT > .95) { const e = Math.min(1, (endT - .95) / .14), d = falling.dir, x = W / 2, y = 196, s = 1.35 - .35 * e; g.save(); g.globalAlpha = e; g.translate(x, y); g.scale(s, s); RR(g, -214, -42, 428, 84, 16, 'rgba(94,24,20,.96)', '#ffb0a0', 3); TX(g, `${d > 0 ? '오른쪽' : '왼쪽'}으로 쏟아졌어요!`, 0, -14, 25, '#fff'); TX(g, `${d > 0 ? '◀ 왼쪽' : '▶ 오른쪽'}을 눌러 버텨야 했어요`, 0, 18, 16, '#ffe0a0'); g.restore(); for (let j = 0; j < 3; j++) chev(x + d * (166 + j * 15), y - 13, d, 9, '#ff9a8a', e * (.4 + .6 * Math.max(0, Math.sin(t * 9 - j * .9)))); }
      sheetFx(dt); drawFx(dt);
      if (done === 'win' && endT > .66) { g.globalAlpha = Math.min(1, (endT - .66) / .3) * .85; g.fillStyle = '#ffe9b8'; g.fillRect(-10, -10, W + 20, H + 20); g.globalAlpha = 1; }
    });

    window.__toegun.tray = {
      st: () => ({ st: done === 'win' ? 'won' : done === 'fail' ? 'fail' : 'play', t: +clk.toFixed(3), endT: +endT.toFixed(2), ready: started && !!need1(sid, HP) && !!need1(sid, HP2) && !!FACES.idle.naturalWidth, map: hallId, staff: sid, a: S.a, w: S.w, prog, zone: trayZone(P, S.a), hint, combo, danger: S.danger, relax: !!c.relax, parts: steam.length + drops.length + splats.length + puffs.length + sparks.length }),
      info: () => ({ started, done, a: +S.a.toFixed(4), w: +S.w.toFixed(4), danger: +S.danger.toFixed(3), failed: S.failed, prog: +prog.toFixed(4), t: +clk.toFixed(2), zone: trayZone(P, S.a), state, expr, hint, input: inputNow(), keys: Object.assign({}, key), ptrs: ptrs.size, hall: hallId, tray: trayId, cups: cups.slice(), travel: TRAVEL, relax: c.relax, P: Object.assign({}, P), gusts: S.gusts, maxA: +S.maxA.toFixed(3), limit: c.limit, elapsed: c.elapsed(), cover: c.over, loops: loops.size, fails: TRAY_FAILS, level: PR.level, doorMix }),
      xy: (x, y) => { const r = cv.getBoundingClientRect(); return [r.left + x / W * r.width, r.top + y / H * r.height]; }, btn: s => BTN[s].slice()
    };
    if (TST) Object.assign(window.__toegun.tray, { set: s => { if (s < 0 && !key.L) pressed('L'); if (s > 0 && !key.R) pressed('R'); key.L = s < 0; key.R = s > 0; }, force: (a, w = 0) => { S.a = a; S.w = w; }, setProg: p => { prog = p; }, hold: b => { testHold = !!b; }, fail, win });
    c.cleanup(() => { window.__trayLast = { st: done === 'win' ? 'won' : done === 'fail' ? 'fail' : 'late', map: hallId, staff: sid, why, relax: !!c.relax, t: +clk.toFixed(2), maxA: +S.maxA.toFixed(2), combo }; delete window.__toegun.tray; });
  } });
