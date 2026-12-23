/* ==== 파티션 미로(maze) v11.6 효과 보강 — 실내 사무실 맵 5종(MZ_DATA · MZ_ART 읽기만) · 조명 지도 · 사원증 빛기둥 · 출구 빛 · 고급 HUD · 탈출 장면 · 사내 방송 지부장 ==== */
/* 규칙은 v5.9 그대로: 칸 단위 이동(0.11초) · 방향키/WASD · 가려는 쪽 누르기 · 사원증을 주워야 출구가 열림 · 맵 셔플 백 · 배치 조건
   보통: 34초 → 32초, 먼 곳만 아주 조금 어둡게. 완화: 34초 기준 그대로(time 이 완화일 때 34), 어둡게 하지 않음
   지부장(지피티)은 전신 금지라 조종하는 직원에서 뺌(직원 9명). 시간이 다 되면 바로 끝나지 않고 불이 꺼지며 사원증(또는 출구) 자리와 길을 보여 줌 */
let MZ_BAG = [], MZ_LAST = -1;
const MZ_LASTCARD = {};
add({ id: 'maze', name: '파티션 미로', cmd: '사원증을 챙겨 출구로 빠져나가라', hint: '방향키로 이동 (가려는 쪽 누르기도 가능) · 사원증이 있어야 출구가 열립니다', boss: '자리 배치를 좀 바꿨네. 길은 알아서 찾게.', get time() { return opt.relax ? 34 : 32; }, need: 12, lv: 2, icon: '🧭',
  setup(root, c) {
    const D = MZ_DATA, A = MZ_ART, TS = A.TS, T = window.__mazeTest || null, MAPS = D.MAPS.map(m => ({ id: m.id, name: m.name })), TAG = '', BUSTD = 96, BUSTH = 34;
    /* ---- 공통 그림 도구(art/p3-kit/kit.js 를 블록마다 끼워 넣음 · 이 업무 안에서만 쓰는 지역 이름) ---- */
    const W = 852, H = 548, PH = 430, PF = 538, TST = window.__mazeTest || null;
    let sd = TST && TST.seed ? TST.seed : 0; const R = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random; if (sd) for (let k = 0; k < 4; k++) R();
    const RI = (a, b) => a + Math.floor(R() * (b - a + 1)), mixA = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const SNAME = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' }, SIDS = Object.keys(SNAME);
    let mi = TST && TST.map ? Math.max(0, MAPS.findIndex(m => m.id === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map) && mi === G.maze.lastMap) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; G.maze.lastMap = mi; const M = MAPS[mi];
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
    if (!document.getElementById('mzk-css')) document.head.append(h('style', { id: 'mzk-css' }, `
.mzk{position:absolute;inset:0;overflow:hidden;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:manipulation;color:#fff}
.mzk-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.mzk-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 52%,rgba(0,0,0,0) 58%,rgba(8,8,16,.42) 100%)}
.mzk-vig.hurry{animation:mzkHurry .7s ease-in-out infinite alternate}
@keyframes mzkHurry{from{box-shadow:inset 0 0 0 0 rgba(255,40,40,0)}to{box-shadow:inset 0 0 70px 10px rgba(255,40,40,.55)}}
.mzk-flash{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .4s}
.mzk-flash.ok{background:radial-gradient(ellipse at 50% 55%,rgba(255,244,200,.95),rgba(255,230,150,.25) 60%,rgba(255,230,150,0))}
.mzk-flash.bad{background:rgba(255,50,40,.42)}
.mzk-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.mzk-tag b{display:block;font-size:15px;color:#ffd36b}
.mzk-st{position:absolute;right:12px;top:10px;padding:7px 12px;border-radius:10px;background:rgba(16,14,12,.78);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:14px;white-space:nowrap;pointer-events:none}
.mzk-st.hot{background:rgba(160,110,10,.92);color:#fff6c8;box-shadow:0 0 0 2px #ffd36b inset}
.mzk-st.ok{background:rgba(30,120,60,.92);color:#eaffe8;box-shadow:0 0 0 2px #8affa0 inset}
.mzk-st.bad{background:rgba(150,30,30,.92);color:#ffe8e8;box-shadow:0 0 0 2px #ff8a8a inset}
.mzk-b{position:absolute;margin:0;padding:0;border:0;border-radius:12px;background:transparent;color:transparent;cursor:pointer;font-size:1px;touch-action:manipulation}
.mzk-b:focus{outline:none}.mzk-b:focus-visible{outline:3px solid #ffd36b;outline-offset:1px}
`));
    root.classList.add('mzk');
    const cv = h('canvas', { class: 'mzk-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d'), flashEl = h('div', { class: 'mzk-flash' }), vigEl = h('div', { class: 'mzk-vig' }), stEl = h('div', { class: 'mzk-st' }, ''), tagEl = h('div', { class: 'mzk-tag' }, h('b', null, M.name), TAG);
    root.append(cv, vigEl, flashEl, tagEl, stEl);
    const hot = (x, y, w, hh, label, attr) => { const b = h('button', Object.assign({ class: 'mzk-b', type: 'button', 'aria-label': label, style: `left:${x}px;top:${y}px;width:${w}px;height:${hh}px` }, attr || {}), label); root.append(b); return b; };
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
    const setSt = (s, cl) => { const k = s + '|' + (cl || ''); if (k === lastSt) return; lastSt = k; stEl.textContent = s; stEl.className = 'mzk-st' + (cl ? ' ' + cl : ''); };
    const flash2 = cl => { flashEl.className = 'mzk-flash ' + cl; flashEl.style.opacity = '1'; c.after(200, () => { flashEl.style.opacity = '0'; }); };
    const pop = (s, x, y, col, sz) => pops.push({ s, x, y, t: 0, col: col || '#fff', sz: sz || 22 });
    const burst2 = (x, y, n, col, sp0) => { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, sp = (sp0 || 80) * (.5 + Math.random()); sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, t: 0, life: .6, col: col || '#ffe08a' }); } };
    const ring = (x, y, r, col) => rings.push({ x, y, r: r || 40, t: 0, col: col || '255,220,120' });
    const party = (x, y, n) => { for (let i = 0; i < (n || 56); i++) conf.push({ x: x + (Math.random() - .5) * 320, y, vx: (Math.random() - .5) * 500, vy: -160 - Math.random() * 230, r: Math.random() * 6, vr: (Math.random() - .5) * 12, t: 0, c: ['#ffd36b', '#8affa0', '#9ad0ff', '#ff9ab0', '#fff'][i % 5] }); };
    /* 사람(원본 그림 그대로, 정수 칸 이동만) · 통통 튀기 */
    const PART = {}, need1 = (sid, hp) => { const k = sid + ':' + (hp || PH); if (!(k in PART)) { PART[k] = null; staffParts(sid, hp || PH, p => { PART[k] = p; }); } return PART[k]; };
    const person = (sid, fx, foot, lift, hp) => { const P2 = need1(sid, hp); if (!P2) return; g.save(); g.setTransform(1, 0, 0, 1, Math.round(OX * 2), Math.round(OY * 2)); const ox = Math.round(fx * 2), oy = Math.round((foot - (lift || 0)) * 2); g.drawImage(P2.l.c, ox + P2.l.x, oy + P2.l.y); g.drawImage(P2.r.c, ox + P2.r.x, oy + P2.r.y); g.drawImage(P2.u.c, ox + P2.u.x, oy + P2.u.y); g.restore(); };
    const mkActor = (sid, x, foot) => ({ sid, x, foot: foot || PF, j: 0, jv: 0, say: '', sayT: 0, mark: '', markT: 0 }), hop = (a, v) => { a.jv = v || 110; }, talk = (a, s, d) => { a.say = s; a.sayT = d || 1.6; hop(a); }, markOf = (a, s, d) => { a.mark = s; a.markT = d || 1.3; };
    const shadow = a => { g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(a.x, a.foot - 1, Math.max(6, 36 - a.j * .3), 6, 0, 0, 7); g.fill(); };
    const actorStep = (a, dt) => { if (a.jv || a.j) { a.jv -= 600 * dt; a.j += a.jv * dt; if (a.j <= 0) { a.j = 0; a.jv = 0; } } a.sayT = Math.max(0, a.sayT - dt); a.markT = Math.max(0, a.markT - dt); };
    const bubble = (s, x, y, px, f, x0, x1) => { F(g, px || 14); const w = g.measureText(s).width + (px || 14) * 1.5, hh = (px || 14) * 2.3, bx = Math.max((x0 || 6) + w / 2, Math.min((x1 || W - 6) - w / 2, x)); RR(g, bx - w / 2, y - hh / 2, w, hh, 10, f || '#fffdf6', '#1d1b22', 2.4); g.beginPath(); g.moveTo(x - 7, y + hh / 2 - 1); g.lineTo(x, y + hh / 2 + 10); g.lineTo(x + 7, y + hh / 2 - 1); g.fillStyle = f || '#fffdf6'; g.fill(); g.stroke(); g.fillRect(x - 6, y + hh / 2 - 4, 12, 4); TX(g, s, bx, y + 1, px || 14, '#1d1b22'); };
    const actorTop = a => { if (a.markT > 0) OT(g, a.mark, a.x + 48, a.foot - 200 - a.j, 24, /[?!]/.test(a.mark) ? '#ff9a8a' : '#ffd36b', 5); if (a.sayT > 0) bubble(a.say, a.x, a.foot - 242 - a.j, 13); };
    const boss = (face, x, y, w) => { const bu = bustOf(FACES[face], face, BUSTD, BUSTH); if (bu) g.drawImage(bu.c, x - BUSTD / 2 - bu.x, y, bu.w, bu.h); };
    const beginFrame = (dt, end, hurryAt) => { t += dt; if (end) endT += dt; shk = Math.max(0, shk - dt * 10); OX = shk ? (Math.random() - .5) * shk * 2 : 0; OY = shk ? (Math.random() - .5) * shk * 1.4 : 0; const hu = !end && (c.limit - c.elapsed()) / 1000 < hurryAt; if (hu !== hurry) { hurry = hu; vigEl.className = 'mzk-vig' + (hu ? ' hurry' : ''); } g.setTransform(2, 0, 0, 2, OX * 2, OY * 2); };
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
    tagEl.remove(); stEl.remove(); vigEl.remove(); cv.style.touchAction = 'none'; cv.style.cursor = 'pointer'; root.style.touchAction = 'none';
    const MX = 6, MY = 72, MW = D.W * TS, MH = D.H * TS, STEP = .11, relax = !!c.relax;
    const FL = (x, y, w, hh, col) => { g.fillStyle = col; g.fillRect(x, y, w, hh); }, ease = k => 1 - (1 - k) * (1 - k), cl01 = v => Math.max(0, Math.min(1, v));

    /* ---------- 맵 · 배치(셔플 백, 같은 맵 직전 사원증 자리 피함) ---------- */
    const tMap = T && T.map != null ? (typeof T.map === 'string' ? Math.max(0, MAPS.findIndex(m => m.id === T.map)) : T.map) : null;
    mi = tMap != null ? tMap : D.bagNext(MZ_BAG, Math.random, MZ_LAST); MZ_LAST = mi;
    const MAP = D.prep(D.MAPS[mi]);
    let pl = D.place(mi, R, MZ_LASTCARD[mi] == null || T && T.seed ? -1 : MZ_LASTCARD[mi]);
    if (T && (T.start != null || T.exit != null || T.card != null)) {
      const s = MAP.starts[T.start != null ? T.start : MAP.starts.indexOf(pl.start)], e = MAP.exits[T.exit != null ? T.exit : MAP.exits.indexOf(pl.exit)], ci = T.card != null ? T.card : pl.card;
      pl = { map: mi, start: s, exit: e, card: ci, d1: D.bfs(MAP, s[0], s[1], e)[MAP.cards[ci].y][MAP.cards[ci].x], d2: D.bfs(MAP, MAP.cards[ci].x, MAP.cards[ci].y, e)[e[1]][e[0]], tries: 0, forced: true };
    }
    MZ_LASTCARD[mi] = pl.card;
    const CARDP = MAP.cards[pl.card], EX = pl.exit, ST0 = pl.start, ART = A.build(MAP, pl, (T && T.seed) || Math.floor(Math.random() * 1e9) + 1);
    const isExit = (x, y) => x === EX[0] && y === EX[1], walk = (x, y) => x >= 0 && y >= 0 && x < D.W && y < D.H && !!D.WALK[MAP.g[y][x]];
    const jong = w => { const k = w.charCodeAt(w.length - 1) - 0xAC00; return k >= 0 && k < 11172 ? k % 28 : 0; }, jo = (w, a, b) => w + (jong(w) ? a : b), ro = w => w + (jong(w) && jong(w) !== 8 ? '으로' : '로');   // 받침 따라 조사
    const exitDir = EX[0] === 0 ? [-1, 0] : EX[0] === D.W - 1 ? [1, 0] : EX[1] === 0 ? [0, -1] : [0, 1], exitSide = EX[0] === 0 ? '왼쪽' : EX[0] === D.W - 1 ? '오른쪽' : EX[1] === 0 ? '위쪽' : '아래쪽';
    const EXX = MX + EX[0] * TS + 12, EXY = MY + EX[1] * TS + 12, CDX = MX + CARDP.x * TS + 12, CDY = MY + CARDP.y * TS + 9;

    /* ---------- 캐릭터: 직원 9명 중 한 명(정장) — 인물 찾기 그림 원래 크기 그대로 ---------- */
    const CI = T && T.char != null ? T.char : T && T.staff ? +T.staff - 1 : 1 + Math.floor(Math.random() * 9), sid = String(Math.max(1, CI) + 1).padStart(2, '0');
    const LOOK = (() => { const L = SPOT.spotLook(SPOT.spotStaff(CI, 0)); delete L.held; return L; })(), CHAR_NAME = SPOT.SPOT_CHARACTERS[CI].name; need1(sid, 330);
    const FR = new Map(); let paints = 0;
    const frame = (dir, walkF, pose, tk, expr) => {
      const key = dir + walkF + pose + tk + expr; let f = FR.get(key); if (f) return f;
      const d = SPOT_PAINT.paint(LOOK, { dir, walk: walkF, pose, t: tk, expr }); paints++;
      const k = document.createElement('canvas'); k.width = SPOT_PAINT.W; k.height = SPOT_PAINT.H; k.getContext('2d').putImageData(new ImageData(d, SPOT_PAINT.W, SPOT_PAINT.H), 0, 0);
      FR.set(key, k); return k;
    };
    /* 맵 줄 그림(18장)은 대부분 빈칸 — 그림이 있는 칸만 골라 그려 채우는 넓이를 줄임(모양은 그대로) */
    const SEG = (() => { const k = document.createElement('canvas'), q = k.getContext('2d', { willReadFrequently: true }); return ART.strips.map(s => { const w = k.width = s.c.width, hh = k.height = s.c.height; q.drawImage(s.c, 0, 0); const d = new Uint32Array(q.getImageData(0, 0, w, hh).data.buffer), out = []; let cur = null, gap = 0;
      for (let x0 = 0; x0 < w; x0 += TS) { let a = -1, b = -1; const x1 = Math.min(w, x0 + TS); for (let y = 0; y < hh; y++) for (let x = x0, i = y * w + x0; x < x1; x++, i++) if (d[i] >>> 24) { if (a < 0) a = y; b = y; break; }
        if (a < 0) { gap++; continue; } if (cur && gap < 2 && Math.abs(cur.a - a) < 40 && Math.abs(cur.b - b) < 40) { cur.x1 = x1; cur.a = Math.min(cur.a, a); cur.b = Math.max(cur.b, b); } else out.push(cur = { x0, x1, a, b }); gap = 0; }
      return out; }); })();
    /* 처음 쓰일 그림은 미리, 나머지는 판이 도는 동안 프레임마다 한 장씩 */
    for (const dr of ['F', 'B', 'L', 'R']) { frame(dr, -1, 'idle', 0, 'normal'); for (let w = 0; w < 8; w++) frame(dr, w, 'walk', 0, 'normal'); }
    const PRE = [];
    for (const dr of ['F', 'B', 'L', 'R']) PRE.push([dr, -1, 'surprised', 0, 'surprised']);
    for (let k = 0; k < 12; k++) PRE.push(['F', -1, 'found', k, 'normal']);
    PRE.push(['F', -1, 'doc', 0, 'smile'], ['F', -1, 'doc', 1, 'smile']);
    for (const dr of ['F', 'B', 'L', 'R']) for (let w = 0; w < 8; w++) PRE.push([dr, w, 'walk', 0, 'smile']);
    for (let k = 0; k < 4; k++) PRE.push([['L', 'F', 'R', 'F'][k], -1, 'look', k, 'normal'], ['F', -1, 'happy', k, 'smile']);
    for (const dr of ['F', 'B', 'L', 'R']) for (let k = 1; k < 4; k++) PRE.push([dr, -1, 'idle', k, 'normal']);
    for (const dr of ['F', 'B', 'L', 'R']) for (let w = 0; w < 8; w++) PRE.push([dr, w, 'walk', 0, 'surprised']);
    for (const dr of ['F', 'B', 'L', 'R']) PRE.push([dr, -1, 'surprised', 1, 'surprised']);

    /* ---------- 소리 ---------- */
    const noise = (sec, type, f, vol, qq = 1, when = 0) => { if (opt.muted || !actx) return; try {
      const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0);
      for (let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.4);
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = qq; gn.gain.value = vol;
      s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(actx.currentTime + when); } catch (e) {} };
    let stepN = 0;
    const SND = {
      start: () => { tone(523, .07, 'square', .02); tone(659, .07, 'square', .02, .07); tone(784, .1, 'square', .02, .14); },
      step: () => { stepN++; noise(.03, 'bandpass', stepN % 2 ? 1500 : 1200, .018, 2); },
      bump: () => { tone(130, .06, 'triangle', .05); noise(.05, 'bandpass', 700, .03, 2); },
      glass: () => noise(.22, 'highpass', 2400, .016, .7),
      door: () => { tone(196, .05, 'triangle', .016); noise(.08, 'bandpass', 600, .014, 3); },
      close: () => noise(.05, 'lowpass', 320, .02),
      found: () => { tone(988, .06, 'triangle', .024); tone(1319, .09, 'triangle', .024, .07); },
      get: () => { [784, 988, 1175, 1568, 2093].forEach((f, i) => tone(f, .1, 'triangle', .04, i * .055)); tone(98, .22, 'sine', .08); noise(.3, 'highpass', 3000, .02, .7); },
      dock: () => { tone(1760, .05, 'square', .02); tone(2349, .07, 'triangle', .03, .05); },
      auth: () => { tone(1760, .05, 'square', .016); tone(1760, .07, 'square', .016, .08); },
      unlock: () => { noise(.06, 'bandpass', 900, .04, 2); tone(523, .08, 'triangle', .034, .06); tone(784, .12, 'triangle', .034, .14); tone(1047, .16, 'triangle', .03, .24); },
      nocard: () => { tone(220, .12, 'square', .03); tone(185, .16, 'square', .03, .12); },
      tick: () => { tone(1400, .03, 'square', .014); tone(92, .12, 'sine', .07); },
      arrive: () => { tone(659, .06, 'triangle', .03); tone(880, .08, 'triangle', .03, .06); noise(.35, 'highpass', 1800, .02, .6); },
      win: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .14, 'triangle', .045, .05 + i * .08)); },
      off: () => { tone(330, .14, 'sawtooth', .03); tone(196, .22, 'sawtooth', .03, .13); tone(82, .5, 'sine', .12, .3); noise(.12, 'lowpass', 500, .07, 1, .3); },
      air: () => { noise(.3, 'bandpass', 2200, .035, .8); [659, 523].forEach((f, i) => tone(f, .16, 'triangle', .035, .24 + i * .15)); },
      hvac: () => noise(1.2, 'lowpass', 180, .01, .5), pc: () => tone(2093 + Math.random() * 300, .03, 'sine', .004), office: () => noise(.6, 'bandpass', 420, .006, .8),
      copier: () => { noise(.25, 'bandpass', 1100, .007, 4); noise(.25, 'bandpass', 1100, .007, 4, .3); }, ding: () => { tone(1047, .12, 'sine', .008); tone(1319, .18, 'sine', .008, .12); }
    };

    /* ---------- 미리 굽는 그림 ---------- */
    const glowY = glowOf(255, 206, 96), glowB = glowOf(90, 200, 255), glowD = glowOf(226, 220, 208), glowK = glowOf(0, 0, 0);
    /* 부채꼴 빛(문 · 출구): 왼쪽 가운데에서 오른쪽으로 퍼짐 */
    const mkBeam = rgb => { const [k, q] = mk(140, 120); for (const [s, a] of [[1, .16], [.78, .2], [.55, .26], [.34, .3]]) { q.fillStyle = GX(q, 0, 140, [`rgba(${rgb},${a})`, `rgba(${rgb},${a * .55})`, `rgba(${rgb},0)`]); q.beginPath(); q.moveTo(0, 60 - 10 * s); q.lineTo(140, 60 - 58 * s); q.lineTo(140, 60 + 58 * s); q.lineTo(0, 60 + 10 * s); q.fill(); } return k; };
    const beamG = mkBeam('90,255,150'), beamW = mkBeam('255,240,196'), beamR = mkBeam('255,60,40');
    const beam = (k, x, y, ang, len, wid, a) => { if (a <= .01) return; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, a); g.translate(x, y); g.rotate(ang); g.drawImage(k, 0, -wid / 2, len, wid); g.restore(); };
    /* 빛기둥 */
    const mkPil = (rgb, core) => { const [k, q] = mk(48, 128); q.fillStyle = G2(q, 0, 128, [`rgba(${rgb},0)`, `rgba(${rgb},.5)`, `rgba(${rgb},.95)`]); q.fillRect(0, 0, 48, 128); q.globalCompositeOperation = 'destination-in'; q.fillStyle = GX(q, 0, 48, ['rgba(0,0,0,0)', 'rgba(0,0,0,.35)', 'rgba(0,0,0,1)', 'rgba(0,0,0,.35)', 'rgba(0,0,0,0)']); q.fillRect(0, 0, 48, 128); q.globalCompositeOperation = 'source-over'; for (const [w, a] of [[14, .16], [9, .22], [5, .3]]) { q.fillStyle = G2(q, 24, 128, [`rgba(${core},0)`, `rgba(${core},${a})`]); q.fillRect(24 - w / 2, 24, w, 104); } return k; };
    const pilB = mkPil('70,190,255', '240,252,255'), pilY = mkPil('255,205,90', '255,250,225'), pilG = mkPil('70,240,130', '235,255,240');
    /* 별 반짝임 */
    const [starC, sq] = mk(24, 24); { sq.translate(12, 12); sq.fillStyle = '#fff'; sq.beginPath(); for (let i = 0; i < 8; i++) { const a = i * .7854, r = i % 2 ? 2 : 11; sq.lineTo(Math.cos(a) * r, Math.sin(a) * r); } sq.fill(); }
    const star = (x, y, s, a) => { g.globalAlpha = cl01(a); g.drawImage(starC, x - s / 2, y - s / 2, s, s); g.globalAlpha = 1; };
    /* 조명 지도: 1/4 크기로 어둠을 깔고 등 · 직원 · 사원증 · 출구 둘레를 지워 부드럽게 확대 */
    const LW = Math.round(MW / 4), LH = Math.round(MH / 4), raw = (w, hh) => { const k = document.createElement('canvas'); k.width = w; k.height = hh; return [k, k.getContext('2d')]; }, [lmC, lq] = raw(LW, LH), [lampC, lpq] = raw(LW, LH);
    for (const [x, y] of ART.lights) { lpq.globalAlpha = .5; lpq.drawImage(glowK, x / 4 - 15, y / 4 - 14, 30, 28); }
    const hole = (x, y, r, a) => { lq.globalAlpha = cl01(a); lq.drawImage(glowK, (x - MX - r) / 4, (y - MY - r) / 4, r / 2, r / 2); };

    /* HUD 바탕 */
    const pnl = (q, x, y, w, hh, on) => { q.fillStyle = 'rgba(0,0,0,.4)'; q.beginPath(); q.roundRect(x + 1, y + 3, w, hh, 8); q.fill(); RR(q, x, y, w, hh, 8, G2(q, y, y + hh, on || ['#3a4578', '#242c55', '#191f40']), '#080b1a', 2.4); q.strokeStyle = 'rgba(160,180,255,.28)'; q.lineWidth = 1.2; q.beginPath(); q.roundRect(x + 2.4, y + 2.4, w - 4.8, hh - 4.8, 6); q.stroke(); q.fillStyle = 'rgba(255,255,255,.1)'; q.beginPath(); q.roundRect(x + 3, y + 3, w - 6, hh * .36, 5); q.fill(); };
    const [topC, tq] = mk(W, 72); { tq.fillStyle = '#0d1128'; tq.fillRect(0, 0, W, 72); tq.fillStyle = G2(tq, 0, 60, ['#2b3463', '#1a2044', '#11152f']); tq.fillRect(0, 0, W, 60); tq.fillStyle = 'rgba(255,255,255,.035)'; for (let x = -60; x < W; x += 16) { tq.beginPath(); tq.moveTo(x, 60); tq.lineTo(x + 60, 0); tq.lineTo(x + 66, 0); tq.lineTo(x + 6, 60); tq.fill(); }
      tq.fillStyle = G2(tq, 59, 63, ['#fff0b4', '#e4a529', '#8a5a12']); tq.fillRect(0, 59, W, 4); tq.fillStyle = G2(tq, 63, 72, ['rgba(0,0,0,.6)', 'rgba(0,0,0,.1)']); tq.fillRect(0, 63, W, 9);
      pnl(tq, 8, 7, 180, 45); pnl(tq, 196, 7, 352, 45); pnl(tq, 556, 7, 142, 45); pnl(tq, 706, 7, 138, 45);
      tq.save(); tq.imageSmoothingEnabled = false; tq.translate(17, 14); tq.scale(1.5, 1.5); A.icon(tq, 'building', 0, 0); tq.restore(); TX(tq, '지력상사', 46, 21, 12, '#ffd36b', 'left'); const nm = MAPS[mi].name, np = fitPx(tq, nm, 134, 14); TX(tq, nm, 46, 40, np, '#f3f7ff', 'left');
      /* 사원증 자리 */ RR(tq, 563, 12, 48, 35, 5, '#0b0e20', '#050713', 2); tq.setLineDash([3, 3]); tq.strokeStyle = 'rgba(140,170,230,.6)'; tq.lineWidth = 1.4; tq.strokeRect(569, 17, 36, 25); tq.setLineDash([]); TX(tq, '사원증', 620, 20, 11, '#a8b6e0', 'left'); TX(tq, '남은 시간', 752, 20, 11, '#a8b6e0', 'left'); }
    const [botC, bq] = mk(W, 44); { bq.fillStyle = G2(bq, 0, 44, ['#1c2348', '#0f132b']); bq.fillRect(0, 0, W, 44); bq.fillStyle = G2(bq, 0, 3, ['#ffe39a', '#a8731c']); bq.fillRect(0, 0, W, 2.5); pnl(bq, 8, 6, 288, 33); pnl(bq, 304, 6, 262, 33); pnl(bq, 574, 6, 270, 33);
      bq.save(); bq.imageSmoothingEnabled = false; bq.translate(16, 13); A.icon(bq, 'arrows', 0, 0); bq.restore(); TX(bq, '방향키 · WASD · 가려는 쪽 누르기', 52, 23.5, 12, '#e6ebfb', 'left'); RR(bq, 580, 9, 30, 27, 4, '#0b0e20', '#050713', 1.6); }
    const pillC = [0, 1, 2].map(k => { const [q0, q] = mk(140, 26); RR(q, 2, 2, 136, 21, 10.5, G2(q, 2, 23, [['#3a4166', '#262c4c'], ['#ffe08a', '#d8921e'], ['#6af09a', '#1f9a52']][k]), ['#11152c', '#5a3808', '#0c4a26'][k], 2); q.fillStyle = 'rgba(255,255,255,.25)'; q.beginPath(); q.roundRect(8, 4, 124, 6, 3); q.fill(); return q0; });

    /* 방 이름 · 출구 표지 */
    const plate = (s, px, cols, ink, bd, icon) => { F(g, px); const w = Math.ceil(g.measureText(s).width) + 12 + (icon ? 14 : 0), hh = px + 6, [k, q] = mk(w + 4, hh + 4); q.fillStyle = 'rgba(0,0,0,.4)'; q.beginPath(); q.roundRect(2, 3, w, hh, 3); q.fill(); RR(q, 1, 1, w, hh, 3, G2(q, 1, hh, cols), bd, 1.6); q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(4, 2.4, w - 6, 1.6); TX(q, s, 1 + w / 2 + (icon ? 7 : 0), 2 + hh / 2, px, ink);
      if (icon) { q.strokeStyle = ink; q.lineWidth = 2; q.lineCap = q.lineJoin = 'round'; q.beginPath(); q.arc(11, 5.6, 1.6, 0, 7); q.moveTo(11, 8); q.lineTo(10, 11.5); q.lineTo(7, 14.5); q.moveTo(10, 11.5); q.lineTo(13.5, 14.5); q.moveTo(7, 9.5); q.lineTo(14.5, 10); q.stroke(); } return { k, w: w + 4, h: hh + 4 }; };
    /* 가구에 적힌 글씨: 그 자리를 마지막으로 덮는 줄 다음에 찍어야 앞에 선 직원이 글씨에 가리지 않음 */
    const rowOf = L => { const k = document.createElement('canvas'), q = k.getContext('2d', { willReadFrequently: true }); k.width = k.height = 1; for (let y = D.H - 1; y >= 0; y--) { const s = ART.strips[y], ly = Math.round(L.y - y * TS + s.top); if (ly < 0 || ly >= s.c.height) continue; q.clearRect(0, 0, 1, 1); q.drawImage(s.c, -Math.round(L.x), -ly); if (q.getImageData(0, 0, 1, 1).data[3] > 99) return y; } return 0; };
    const LAB = ART.labels.map(L => { if (L.exit) { const side = exitDir[1] !== 0, a = plate(L.s, 11, ['#d8424a', '#8a1f2a'], '#fff4ee', '#2a060a', 1), b = plate(L.s, 11, ['#4ae084', '#148a46'], '#f2fff5', '#04301a', 1), x = side ? EX[0] * TS + (EX[0] * TS + 26 + a.w > MW ? -a.w / 2 : 24 + a.w / 2) : Math.max(a.w / 2 + 1, Math.min(MW - 1 - a.w / 2, L.x)); return { exit: 1, a, b, x, y: side ? EX[1] * TS + (exitDir[1] > 0 ? 14 : 13) : Math.max(a.h / 2 + 2, L.y - 2) }; }
      if (L.plate) { const a = plate(L.s, 11, ['#ffffff', '#d5def0'], '#1d2648', '#1c2342'); return { a, x: L.x, y: L.y - 1, room: 1 }; } return { txt: L, row: rowOf(L) }; });

    /* 탈출 장면(창): 열린 문 밖 노을 진 거리 */
    const WX = 186, WY = 122, WW = 480, WH = 300, winC = (() => { const [k, q] = mk(WW, WH), ty = EX[3]; RR(q, 2, 2, WW - 4, WH - 4, 10, '#0c1024', '#050713', 4); q.save(); q.beginPath(); q.roundRect(8, 8, WW - 16, WH - 16, 6); q.clip();
      q.fillStyle = G2(q, 0, 212, ['#46548a', '#2c3560']); q.fillRect(0, 0, WW, 212); q.fillStyle = 'rgba(255,255,255,.05)'; for (let x = 20; x < WW; x += 48) q.fillRect(x, 0, 2, 212); q.fillStyle = G2(q, 196, 214, ['#1a2042', '#0f1430']); q.fillRect(0, 198, WW, 14); q.fillStyle = G2(q, 212, WH, ['#8a86a8', '#3c3c60']); q.fillRect(0, 212, WW, WH - 212); q.fillStyle = 'rgba(255,255,255,.1)'; for (let i = -7; i < 8; i++) { q.beginPath(); q.moveTo(240 + i * 44, 212); q.lineTo(240 + i * 96, WH); q.lineTo(242 + i * 96, WH); q.lineTo(241 + i * 44, 212); q.fill(); }
      /* 문 밖 */ q.save(); q.beginPath(); q.rect(146, 40, 188, 172); q.clip(); q.fillStyle = G2(q, 40, 200, ['#4a3a86', '#c85a7e', '#ff9e58', '#ffe6a0']); q.fillRect(146, 40, 188, 172); q.drawImage(glowW, 170, 70, 140, 140); q.fillStyle = '#fff3c8'; q.beginPath(); q.arc(240, 148, 25, 0, 7); q.fill(); for (let x = 140; x < 340;) { const w2 = 20 + rr() * 22, h2 = 30 + rr() * 66; if (x + w2 > 214 && x < 262 && h2 > 44) { x += 6; continue; } q.fillStyle = G2(q, 196 - h2, 196, ['#4a2c5c', '#2a1a3e']); q.fillRect(x, 196 - h2, w2, h2); q.fillStyle = '#ffd98a'; for (let yy = 202 - h2; yy < 190; yy += 9) for (let xx = x + 4; xx < x + w2 - 5; xx += 7) if (rr() < .5) q.fillRect(xx, yy, 3, 4.4); x += w2 + 2; } q.fillStyle = G2(q, 194, 212, ['#7a5a78', '#c89a86']); q.fillRect(146, 194, 188, 18); q.restore();
      /* 문틀 · 문짝 */ const fc = ty === 'glass' ? ['#e6eef8', '#8a9ab4'] : ty === 'emergency' ? ['#e05a56', '#8a2026'] : ['#aab2c2', '#5c6476']; for (const [x, y, w2, h2] of [[136, 30, 208, 12], [136, 30, 12, 184], [332, 30, 12, 184]]) { q.fillStyle = G2(q, y, y + h2, fc); q.fillRect(x, y, w2, h2); q.strokeStyle = '#0a0d1e'; q.lineWidth = 2; q.strokeRect(x, y, w2, h2); }
      for (const s of [-1, 1]) { const x0 = s < 0 ? 138 : 342, x1 = x0 + s * 58; q.beginPath(); q.moveTo(x0, 40); q.lineTo(x1, 26); q.lineTo(x1, 236); q.lineTo(x0, 213); q.closePath(); q.fillStyle = ty === 'glass' ? 'rgba(180,226,255,.42)' : GX(q, Math.min(x0, x1), Math.max(x0, x1), ty === 'emergency' ? ['#c03a3c', '#f07068', '#a82a30'] : ['#6a7284', '#b4bccc', '#5c6476']); q.fill(); q.strokeStyle = '#0a0d1e'; q.lineWidth = 2.6; q.stroke(); q.fillStyle = 'rgba(255,255,255,.4)'; q.beginPath(); q.moveTo(x0 + s * 12, 60); q.lineTo(x0 + s * 26, 56); q.lineTo(x0 + s * 18, 190); q.lineTo(x0 + s * 12, 188); q.fill(); RR(q, x1 - s * 10 - 3, 118, 6, 34, 3, '#ffd36b', '#5a3808', 1.6); }
      /* 바닥에 쏟아지는 빛 */ q.save(); q.globalCompositeOperation = 'lighter'; for (const [s, a] of [[1, .16], [.75, .18], [.5, .2]]) { q.fillStyle = G2(q, 206, WH, [`rgba(255,224,150,${a * 1.6})`, `rgba(255,200,110,${a * .3})`]); q.beginPath(); q.moveTo(240 - 94 * s, 212); q.lineTo(240 + 94 * s, 212); q.lineTo(240 + 190 * s, WH); q.lineTo(240 - 190 * s, WH); q.fill(); } q.restore();
      /* 표지 · 단말 · 화분 */ RR(q, 196, 11, 88, 18, 3, G2(q, 11, 29, ['#4ae084', '#148a46']), '#04301a', 2); TX(q, EX[2], 240, 21, fitPx(q, EX[2], 80, 12), '#f4fff6'); RR(q, 412, 104, 24, 36, 4, G2(q, 104, 140, ['#3c4258', '#1c2032']), '#0a0d1e', 2); q.fillStyle = '#5aff9a'; q.fillRect(417, 110, 14, 9); q.drawImage(glowG, 402, 92, 44, 44); RR(q, 42, 190, 38, 34, 4, G2(q, 190, 224, ['#e8ecf6', '#98a2ba']), '#0a0d1e', 2); for (let i = 0; i < 9; i++) { q.save(); q.translate(61, 190); q.rotate((i - 4) * .3); q.fillStyle = i % 2 ? '#3f9a54' : '#2b7440'; q.beginPath(); q.ellipse(0, -30, 6.5, 32, 0, 0, 7); q.fill(); q.restore(); }
      q.restore(); q.strokeStyle = '#e4a529'; q.lineWidth = 2.4; q.beginPath(); q.roundRect(7, 7, WW - 14, WH - 14, 7); q.stroke(); return k; })();

    /* 사내 방송 화면(지부장) */
    const NW = 252, NH = 206, monC = (() => { const [k, q] = mk(NW, NH + 20); q.fillStyle = '#0a0d1e'; for (const x of [70, 176]) q.fillRect(x, 0, 6, 24); q.translate(0, 18); q.fillStyle = 'rgba(0,0,0,.5)'; q.beginPath(); q.roundRect(5, 6, NW - 6, NH - 6, 10); q.fill(); RR(q, 2, 2, NW - 8, NH - 8, 10, G2(q, 0, NH, ['#5a6178', '#2c3142', '#1a1d2a']), '#05060e', 3); q.strokeStyle = 'rgba(255,255,255,.22)'; q.lineWidth = 1.4; q.beginPath(); q.roundRect(5, 5, NW - 14, NH - 14, 7); q.stroke(); TX(q, '사내 방송', 16, 18, 12.5, '#ffd36b', 'left'); for (const [x, y] of [[9, NH - 14], [NW - 15, NH - 14]]) { q.fillStyle = '#0a0c14'; q.beginPath(); q.arc(x + 1, y, 2.6, 0, 7); q.fill(); }
      RR(q, 11, 28, NW - 26, 134, 4, G2(q, 28, 162, ['#2f4a78', '#1a2850']), '#05060e', 2.6); q.save(); q.beginPath(); q.rect(12, 29, NW - 28, 132); q.clip(); q.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 6; i++) q.fillRect(20 + i * 40, 40, 30, 60); q.restore(); RR(q, 11, 166, NW - 26, 27, 4, '#0b0e1c', '#05060e', 2); return k; })();
    const lineC = (() => { const [k, q] = mk(NW - 28, 132); q.fillStyle = 'rgba(8,12,34,.24)'; for (let y = 0; y < 132; y += 3) q.fillRect(0, y, NW, 1.2); q.fillStyle = GX(q, 0, NW, ['rgba(255,255,255,.12)', 'rgba(255,255,255,0)', 'rgba(255,255,255,0)']); q.fillRect(0, 0, NW, 132); return k; })();
    const nameC = (() => { const [k, q] = mk(NW - 28, 22); q.fillStyle = G2(q, 0, 22, ['#c8323a', '#7a141e']); q.fillRect(0, 2, NW, 20); q.fillStyle = '#ffd36b'; q.fillRect(0, 0, NW, 2.2); TX(q, '지부장 지피티', 10, 12.5, 12.5, '#fff', 'left'); return k; })();
    const torchC = (() => { const [k, q] = mk(76, 34); RR(q, 26, 10, 46, 14, 4, G2(q, 10, 24, ['#6a7086', '#2c3042', '#171a26']), '#05060e', 2); q.fillStyle = 'rgba(0,0,0,.4)'; for (let i = 0; i < 5; i++) q.fillRect(44 + i * 5, 11, 2, 12); q.beginPath(); q.moveTo(28, 9); q.lineTo(10, 3); q.lineTo(10, 31); q.lineTo(28, 25); q.closePath(); q.fillStyle = G2(q, 3, 31, ['#ffe08a', '#e4a529', '#8a5a12']); q.fill(); q.strokeStyle = '#05060e'; q.lineWidth = 2; q.stroke(); q.fillStyle = '#fffdf0'; q.beginPath(); q.ellipse(10, 17, 3.6, 13, 0, 0, 7); q.fill(); q.stroke(); RR(q, 34, 7, 8, 4, 1.5, '#ff5a48', '#05060e', 1.2); return k; })();

    /* ---------- 상태 ---------- */
    let px = ST0[0], py = ST0[1], fx = px, fy = py, prog = 1, moving = false, dir = 'F', walkPh = 0, pt = 0, idleT = 0;
    let has = false, unlocked = false, gotT = -1, unT = 9, found = false, foundT = -9, ended = null, st = 'play', why = null, exitT = -1;
    let msg = null, lastTick = -1, nocardCd = 0, noCardN = 0, noT = 9, bumpCd = 0, bumpT = 9, bumpD = [0, 0], bumpAt = '', fly = null, dockT = 9, wave = null, comet = null, status = 'none', envCd = [2, 1.2, 3, 4, 5], face = 'angry', route = [], mon = null, stampP = [426, 300], emT = 0;
    const dust = [], prints = [], motes = [], doorAt = new Map(ART.doors.map(d => [d.x + ',' + d.y, d])), doorFl = new Map();
    const toast = (s, col, sec) => { msg = { s, col, t: 0, dur: sec }; }, remain = () => Math.max(0, c.limit - c.elapsed());

    /* ---------- 입력: 방향키 · WASD(누르는 동안 0.11초마다 한 칸) · 화면 누르기(누른 쪽으로) ---------- */
    const KEYD = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] };
    const held = []; let queued = null, ptr = null, tapQ = null; // tapQ: 움직이는 사이 짧게 누른 자리(다음 칸으로 이어 감)
    const release = () => { held.length = 0; ptr = null; queued = null; tapQ = null; };
    const visPos = () => moving ? [fx + (px - fx) * prog, fy + (py - fy) * prog] : [px, py];
    c.on(window, 'keydown', e => { const d = KEYD[e.code]; if (!d) return; e.preventDefault(); if (e.repeat) return; const i = held.indexOf(e.code); if (i >= 0) held.splice(i, 1); held.push(e.code); if (moving) queued = d; else if (!ended) tryStep(d); });
    c.on(window, 'keyup', e => { const i = held.indexOf(e.code); if (i >= 0) held.splice(i, 1); });
    c.on(window, 'blur', release); c.on(document, 'visibilitychange', () => { if (document.hidden) release(); });
    const lxy = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    c.on(cv, 'pointerdown', e => { e.preventDefault(); if (ended) return; const [x, y] = lxy(e); ptr = { id: e.pointerId, x, y }; ring(x, y, 12, '160,220,255'); if (moving) tapQ = { x, y }; else { const d = ptrDir(); if (d) tryStepAny(d); } });
    c.on(window, 'pointermove', e => { if (ptr && ptr.id === e.pointerId) { const [x, y] = lxy(e); ptr.x = x; ptr.y = y; } });
    const up = e => { if (ptr && ptr.id === e.pointerId) ptr = null; }; c.on(window, 'pointerup', up); c.on(window, 'pointercancel', up);
    /* 누른 곳 방향: 큰 축 먼저, 막혔으면 다른 축 */
    function ptrDir(p = ptr) {
      if (!p) return null; const [sx, sy] = visPos(), dx = p.x - (MX + sx * TS + 12), dy = p.y - (MY + sy * TS + 10);
      if (Math.abs(dx) < 9 && Math.abs(dy) < 9) return null;
      return Math.abs(dx) > Math.abs(dy) ? [[Math.sign(dx), 0], Math.abs(dy) > 9 ? [0, Math.sign(dy)] : null] : [[0, Math.sign(dy)], Math.abs(dx) > 9 ? [Math.sign(dx), 0] : null];
    }
    const canGo = d => isExit(px + d[0], py + d[1]) ? has : walk(px + d[0], py + d[1]);
    function tryStepAny(a) { return !canGo(a[0]) && a[1] && canGo(a[1]) ? tryStep(a[1]) : tryStep(a[0]); }
    const wantDir = () => held.length ? KEYD[held[held.length - 1]] : null, DIRN = (dx, dy) => dx > 0 ? 'R' : dx < 0 ? 'L' : dy > 0 ? 'F' : 'B';
    const bump = d => { const at = px + ',' + py + DIRN(d[0], d[1]), first = at !== bumpAt; if (bumpCd > 0 && !first) return; bumpCd = .5; bumpAt = at; bumpT = 0; bumpD = d; const x = MX + px * TS + 12 + d[0] * 12, y = MY + py * TS + 8 + d[1] * 11; burst2(x, y, first ? 9 : 3, '#ffd98a', first ? 95 : 50); if (first) { burst2(x, y, 4, '#ffffff', 60); SND.bump(); shk = Math.max(shk, 1.6); buzz(12, .2); } };
    function tryStep(d) {
      if (ended || !d) return false;
      const nx = px + d[0], ny = py + d[1]; dir = DIRN(d[0], d[1]);
      if (isExit(nx, ny) && !has) { if (nocardCd <= 0) { SND.nocard(); buzz(40, .3); toast('사원증이 있어야 열립니다!', '#ff8a80', 1.5); nocardCd = .9; noCardN++; noT = 0; shk = Math.max(shk, 4); ring(EXX, EXY, 34, '255,80,70'); burst2(EXX - exitDir[0] * 12, EXY - exitDir[1] * 12, 14, '#ff6a55', 130); pop('삐빅!', EXX - exitDir[0] * 92, Math.max(134, EXY - 34 - exitDir[1] * 20), '#ff8a80', 20); } return false; }
      if (!canGo(d)) { bump(d); return false; }
      fx = px; fy = py; px = nx; py = ny; prog = 0; moving = true; idleT = 0; bumpAt = ''; SND.step();
      const X = MX + fx * TS + 12, Y = MY + fy * TS + 21; for (let i = 0; i < 3; i++) dust.push({ x: X + (Math.random() - .5) * 9, y: Y + (Math.random() - .5) * 3, vx: -d[0] * 16 + (Math.random() - .5) * 16, vy: -d[1] * 10 - 5 - Math.random() * 7, t: 0, r: 3 + Math.random() * 2.4 });
      prints.push({ x: X + (stepN % 2 ? 3 : -3) * (d[1] ? 1 : 0), y: Y + (stepN % 2 ? 2 : -1), t: 0, g: has }); if (prints.length > 26) prints.shift();
      if (has) burst2(X, Y - 6, 2, stepN % 2 ? '#ffd36b' : '#fff2b0', 34);
      return true;
    }

    /* ---------- 도착 처리: 사원증 · 출구 ---------- */
    function arrive() {
      if (!has && px === CARDP.x && py === CARDP.y) {
        has = true; gotT = pt; SND.get(); buzz(30, .25); shk = Math.max(shk, 6); fly = { t: 0 }; motes.length = 0;
        ring(CDX, CDY, 46, '255,220,110'); ring(CDX, CDY, 78, '255,240,190'); burst2(CDX, CDY, 26, '#ffd34a', 190); burst2(CDX, CDY, 14, '#ffffff', 120); burst2(CDX, CDY, 10, '#8adfff', 150); { const low = CDY >= 440, lf = CDX > W - 190 || CDX >= 190 && CDX < 587; pop('사원증 획득!', Math.max(82, Math.min(W - 82, low ? CDX + (lf ? -98 : 98) : CDX)), low ? CDY + 28 : CDY + 58, '#ffe08a', 22); }
        wave = { t: 0, x: CDX, y: CDY, d: Math.hypot(EXX - CDX, EXY - CDY) }; comet = { t: 0 };
        c.after(350, () => { if (ended) return; status = 'got'; });
        c.after(850, () => { if (ended) return; unlocked = true; unT = 0; status = 'exit'; SND.auth(); c.after(140, () => { if (!ended) SND.unlock(); }); toast(`${jo(EX[2], '이', '가')} 열렸습니다! 초록 빛으로!`, '#8affa8', 2.2); ring(EXX, EXY, 50, '110,255,150'); ring(EXX, EXY, 86, '110,255,150'); burst2(EXX - exitDir[0] * 14, EXY - exitDir[1] * 14, 24, '#7dffa0', 170); const d = doorAt.get(EX[0] + ',' + EX[1]); if (d) d.state = 'EXIT_UNLOCKED'; });
      }
      if (has && isExit(px, py)) win();
    }
    function win() {
      if (ended) return;
      ended = 'win'; st = 'won'; endT = 0; c.pause(true); release(); SND.arrive(); unlocked = true; status = 'exit'; exitT = 0; msg = null; fly = null; dockT = Math.min(dockT, 1);
      const d = doorAt.get(EX[0] + ',' + EX[1]); if (d) { d.state = 'EXIT_UNLOCKED'; d.open = 1; }
      ring(EXX, EXY, 70, '255,240,180'); burst2(EXX, EXY, 26, '#fff2b0', 210); shk = 5;
      c.after(380, () => { SND.win(); flash2('ok'); shk = 7; party(Math.max(180, Math.min(W - 180, EXX)), Math.max(150, EXY), 46); papers(EXX, EXY, 16, 280); });
      c.after(980, () => { party(230, 150, 36); party(622, 150, 36); jingle(true); });
      c.after(2600, () => c.win());
    }
    /* 시간이 다 됨: 불이 꺼지고, 방송 화면의 지부장이 손전등을 비춤 + 사원증(또는 출구) 자리와 길을 알려 줌 */
    function lose() {
      if (ended) return;
      ended = 'fail'; st = 'fail'; endT = 0; c.pause(true); release(); msg = null; fly = null; prog = 1; moving = false; SND.off(); flash2('bad'); shk = 9; status = has ? 'exit' : 'none';
      why = has ? `시간이 다 되어 사무실 불이 꺼졌습니다.\n출구는 ${exitSide} ‘${EX[2]}’였습니다.` : `시간이 다 되어 사무실 불이 꺼졌습니다.\n사원증은 ‘${CARDP.label}’에 있었습니다.`;
      if (has && jong(EX[2])) why = why.replace('’였', '’이었');
      route = []; { let x = px, y = py; for (const [dx, dy] of pathTo(null) || []) { x += dx; y += dy; route.push([MX + x * TS + 12, MY + y * TS + 14]); } }
      const P0 = [MX + px * TS + 12, MY + py * TS + 6], TG = has ? [EXX, EXY] : [CDX, CDY], keep = [P0, TG], far = (x, y) => Math.min(...keep.map(k => Math.hypot(k[0] - x, (k[1] - y) * 1.3)));
      mon = [[16, 82], [584, 82], [16, 292], [584, 292], [300, 82], [300, 292]].map(p => ({ x: p[0], y: p[1], s: far(p[0] + NW / 2, p[1] + NH / 2) })).sort((a, b) => b.s - a.s)[0];
      const near = (x, y) => Math.abs(x - mon.x - NW / 2) < NW / 2 + 126 && Math.abs(y - mon.y - NH / 2) < NH / 2 + 44; let bs = -1; for (const x of [150, 290, 426, 562, 702]) for (const y of [130, 210, 290, 370, 450]) { if (near(x, y)) continue; const q = Math.min(...keep.map(k => Math.max(Math.abs(k[0] - x) - 124, (Math.abs(k[1] - y) - 44) * 1.4))) - Math.abs(x - 426) * .05; if (bs < q || bs === -1) { bs = q; stampP = [x, y]; } }
      c.after(360, () => { SND.air(); shk = 5; }); c.after(1050, () => { ring(P0[0], P0[1], 40, '255,244,190'); tone(988, .06, 'square', .04); tone(1319, .08, 'square', .04, .07); }); c.after(1450, () => { ring(TG[0], TG[1], 46, has ? '110,255,150' : '110,210,255'); burst2(TG[0], TG[1], 16, has ? '#8affa0' : '#9fe4ff', 130); tone(784, .1, 'triangle', .04); });
      c.after(3100, () => c.fail(why));
    }
    const pathTo = to => { const tgt = to || (has ? [EX[0], EX[1]] : [CARDP.x, CARDP.y]), dist = D.bfs(MAP, tgt[0], tgt[1], EX), res = []; let x = px, y = py; if (dist[y][x] < 0) return null;
      while (dist[y][x] > 0) { let nx = null; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < D.W && b < D.H && dist[b][a] === dist[y][x] - 1 && (walk(a, b) || isExit(a, b))) { nx = [dx, dy]; break; } } if (!nx) return null; res.push(nx); x += nx[0]; y += nx[1]; } return res; };

    /* ---------- 문: 가까이 오면 저절로 열림(출구는 사원증 인증 뒤에만) ---------- */
    function updDoors(dt) {
      for (const d of ART.doors) {
        const near = (a, b) => (a === d.x && Math.abs(b - d.y) <= 1) || (b === d.y && Math.abs(a - d.x) <= 1);
        let want = near(px, py) || (moving && near(fx, fy));
        if (d.type === 'exit') want = (unlocked || has) && (want || ended === 'win'); if (ended === 'fail') want = false;
        const sp = d.type === 'wood' || d.type === 'metal' || (d.type === 'exit' && d.ex !== 'glass') ? 1 / .16 : 1 / .24, before = d.open;
        d.open = cl01(d.open + (want ? 1 : -1) * sp * dt);
        if (before === 0 && d.open > 0) { if (d.type === 'glass' || d.type === 'auto' || d.ex === 'glass') SND.glass(); else SND.door(); doorFl.set(d, 1); const X = MX + d.x * TS + 12, Y = MY + d.y * TS + 14; burst2(X, Y, 6, d.type === 'exit' ? '#8affa8' : '#fff2c4', 60); }
        if (before > 0 && d.open === 0 && d.type !== 'glass' && d.type !== 'auto') SND.close();
        if (d.type === 'exit') d.state = unlocked || has ? (d.open > 0 && d.open < 1 ? (want ? 'OPENING' : 'CLOSING') : 'EXIT_UNLOCKED') : 'EXIT_LOCKED';
        else d.state = d.open === 0 ? 'CLOSED' : d.open === 1 ? 'OPEN' : want ? 'OPENING' : 'CLOSING';
        const f = doorFl.get(d); if (f) doorFl.set(d, Math.max(0, f - dt * 1.6));
      }
    }

    /* ---------- 한 프레임 ---------- */
    c.frame(dt => {
      dt = Math.min(dt, .07); beginFrame(dt, !!ended, 6); OX = Math.round(OX * 2) / 2; OY = Math.round(OY * 2) / 2; g.setTransform(2, 0, 0, 2, OX * 2, OY * 2);
      nocardCd -= dt; bumpCd -= dt; bumpT += dt; noT += dt; dockT += dt; unT += dt; emT = Math.max(0, Math.min(1, emT + (hurry ? dt : -dt) * 2.5)); if (PRE.length) frame(...PRE.shift());
      if (!ended) {
        pt += dt;
        if (moving) {
          prog += dt / STEP; walkPh += dt / STEP;
          if (prog >= 1) { const over = (prog - 1) * STEP; prog = 1; moving = false; arrive();
            if (!ended) { const d = queued || wantDir(); queued = null; let ok = false; if (d) ok = tryStep(d); else if (ptr || tapQ) { const a = ptrDir(ptr || tapQ); if (a) ok = tryStepAny(a); } tapQ = null; if (ok) prog = Math.min(.9, over / STEP); } }
        } else { idleT += dt; const d = wantDir(); if (d) tryStep(d); else if (ptr) { const a = ptrDir(); if (a) tryStepAny(a); } }
        if (!found && !has && Math.abs(px - CARDP.x) + Math.abs(py - CARDP.y) <= 4) { found = true; foundT = pt; SND.found(); ring(CDX, CDY, 30, '130,220,255'); burst2(CDX, CDY, 8, '#9fe4ff', 80); }
        const rem = remain();
        if (rem < 5000 && rem > 0) { const s = Math.ceil(rem / 1000); if (s !== lastTick) { lastTick = s; SND.tick(); } }
        if (rem <= 60 && !ended) lose();
        for (let i = 0; i < envCd.length; i++) { envCd[i] -= dt; if (envCd[i] <= 0) { envCd[i] = [6, 3.5, 7, 9, 11][i] + Math.random() * 4; [SND.hvac, SND.pc, SND.office, SND.copier, SND.ding][i](); } }
      } else if (ended === 'win' && exitT >= 0) exitT += dt;
      updDoors(dt);
      if (msg) { msg.t += dt; if (msg.t > msg.dur) msg = null; }
      if (fly) { fly.t += dt; if (fly.t >= .95) { fly = null; dockT = 0; SND.dock(); ring(587, 30, 30, '255,226,130'); burst2(587, 30, 16, '#ffe08a', 120); } }
      if (wave && (wave.t += dt) > 1.05) wave = null; if (comet && (comet.t += dt) > .95) comet = null;
      for (let i = dust.length - 1; i >= 0; i--) { const p = dust[i]; p.t += dt; if (p.t > .42) { dust.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; }
      for (let i = prints.length - 1; i >= 0; i--) { prints[i].t += dt; if (prints[i].t > 1.5) prints.splice(i, 1); }
      draw(dt);
    });

    /* ---------- 그리기: 맵 ---------- */
    const nearOf = (x, y) => { const [sx, sy] = visPos(); return Math.abs(sx - x) + Math.abs(sy - y); };
    function charFrame() {
      const panic = !ended && remain() < 5000 && !has, nearExit = has && Math.abs(px - EX[0]) + Math.abs(py - EX[1]) <= 3;
      if (ended === 'win') return exitT < .45 ? frame(DIRN(exitDir[0], exitDir[1]), Math.floor(exitT / .45 * 8) % 8, 'walk', 0, 'smile') : frame('F', -1, 'happy', Math.floor(endT * 8) % 4, 'smile');
      if (ended === 'fail') return frame(endT < 1 ? ['L', 'R'][Math.floor(endT * 5) % 2] : 'F', -1, 'surprised', Math.floor(t * 4) % 2 && endT > 1 ? 1 : 0, 'surprised');
      if (moving) return frame(dir, Math.floor(walkPh * 4) % 8, 'walk', 0, panic ? 'surprised' : nearExit ? 'smile' : 'normal');
      if (has && pt - gotT < .45) return frame('F', -1, 'found', Math.min(11, Math.floor((pt - gotT) / .45 * 12)), 'normal');
      if (has && pt - gotT < 1.1) return frame('F', -1, 'doc', Math.floor(t * 4) % 2, 'smile');
      if (found && pt - foundT < .5 && !has || panic) return frame(dir, -1, 'surprised', panic ? Math.floor(t * 4) % 2 : 0, 'surprised');
      if (idleT > 2.2) { const k = Math.floor((idleT - 2.2) / .5) % 4; return frame(['L', 'F', 'R', 'F'][k], -1, 'look', k, 'normal'); }
      return frame(dir, -1, 'idle', Math.floor(t * 3) % 4, 'normal');
    }
    const charXY = () => { let [sx, sy] = visPos(); if (ended === 'win' && exitT >= 0) { const k = Math.min(1, exitT / .45); sx = px + exitDir[0] * k * .9; sy = py + exitDir[1] * k * .9; } const b = bumpT < .12 ? Math.round(3 * (1 - bumpT / .12)) : 0; return [Math.round((MX + sx * TS + 12 + bumpD[0] * b) * 2) / 2, Math.round((MY + sy * TS + 21 + bumpD[1] * b) * 2) / 2]; };
    function drawChar(alpha) {
      const [X, Y] = charXY(), a = alpha * (ended === 'win' && exitT > .28 ? cl01(1 - (exitT - .28) / .17) : 1); if (a <= 0) return;
      if (alpha === 1) { g.fillStyle = `rgba(14,14,26,${.38 * a})`; g.beginPath(); g.ellipse(X, Y + 1, 9, 3.4, 0, 0, 7); g.fill(); }
      g.globalAlpha = a; g.drawImage(charFrame(), X - 12, Y - 35, 24, 36); g.globalAlpha = 1;
    }
    function drawCard(alpha) {
      if (has) return; const bob = Math.round(Math.sin(t * 3) * 3) / 2, X = CDX - 8, Y = CDY - 8 + bob;
      if (alpha === 1) { g.fillStyle = 'rgba(14,14,26,.34)'; g.beginPath(); g.ellipse(CDX, CDY + 9, 8 - bob * .6, 2.4, 0, 0, 7); g.fill(); }
      g.globalAlpha = alpha; g.drawImage(A.card(), X, Y, 16, 12); g.globalAlpha = 1;
    }
    /* 바닥 효과(벽 · 가구 아래) */
    function floorFx() {
      const [X, Y] = charXY(), nk = cl01(1 - (nearOf(CARDP.x, CARDP.y) - 2) / 16); g.imageSmoothingEnabled = true;
      if (ended !== 'fail') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .3; g.drawImage(glowW, X - 66, Y - 62, 132, 112); g.restore(); }
      for (const p of prints) { g.globalAlpha = (1 - p.t / 1.5) * (p.g ? .55 : .26); g.fillStyle = p.g ? '#ffd36b' : '#1a1a2c'; g.beginPath(); g.ellipse(p.x, p.y, 2.4, 1.5, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
      for (const p of dust) { const k = p.t / .42, r = p.r + k * 6; g.globalAlpha = .75 * (1 - k); g.drawImage(glowD, p.x - r, p.y - r * .8, r * 2, r * 1.6); } g.globalAlpha = 1;
      if (pt < 2.6 && !ended) { const SX = MX + ST0[0] * TS + 12, SY = MY + ST0[1] * TS + 18, a = Math.min(1, (2.6 - pt) / .6), k = (pt * 1.3) % 1; for (const [r, b] of [[13, a], [13 + k * 14, a * (1 - k)]]) { g.strokeStyle = `rgba(255,202,69,${b})`; g.lineWidth = 2.4; g.beginPath(); g.ellipse(SX, SY, r, r * .5, 0, 0, 7); g.stroke(); } }
      if (!has) for (let i = 0; i < 2; i++) { const k = (t * (.6 + nk * .7) + i * .5) % 1; g.strokeStyle = `rgba(120,215,255,${(1 - k) * (.35 + .55 * nk)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(CDX, CDY + 8, 6 + k * 20, 3 + k * 9, 0, 0, 7); g.stroke(); }
      if (unlocked && ended !== 'fail') { /* 출구 앞 바닥 화살표 */ const ux = -exitDir[0], uy = -exitDir[1]; for (let i = 0; i < 4; i++) { const k = (i + 1 - (t * 1.6) % 1) / 4, x = EXX + ux * (12 + k * 70), y = EXY + uy * (12 + k * 70); if (!walk(Math.floor((x - MX) / TS), Math.floor((y - MY) / TS))) continue; g.globalAlpha = Math.sin(Math.min(1, k) * 3.1416) * .95; g.strokeStyle = '#0c5a30'; g.lineWidth = 6; g.lineCap = g.lineJoin = 'round'; for (let z = 0; z < 2; z++) { g.beginPath(); g.moveTo(x + ux * 4 + uy * 6, y + uy * 4 + ux * 6); g.lineTo(x - ux * 3, y - uy * 3); g.lineTo(x + ux * 4 - uy * 6, y + uy * 4 - ux * 6); g.stroke(); g.strokeStyle = '#7dffa8'; g.lineWidth = 2.8; } } g.globalAlpha = 1; }
      g.imageSmoothingEnabled = false;
    }
    function drawMap() {
      g.imageSmoothingEnabled = false; g.drawImage(ART.floor, MX, MY); floorFx();
      const pr = ended === 'win' ? EX[1] : moving ? Math.max(fy, py) : py, cr = CARDP.y, S0 = { has: unlocked };
      g.save(); g.translate(MX, MY);
      for (let y = 0; y < D.H; y++) {
        const s = ART.strips[y], sy = y * TS - s.top; for (const e of SEG[y]) g.drawImage(s.c, e.x0, e.a, e.x1 - e.x0, e.b - e.a + 1, e.x0, sy + e.a, e.x1 - e.x0, e.b - e.a + 1);
        for (const a of ART.anims) if (a.row === y) A.anim(g, a, t, S0);
        for (const d of ART.doors) if (d.y === y) A.drawDoor(g, d, t, unlocked);
        for (const L of LAB) if (L.txt && L.row === y) TX(g, L.txt.s, L.txt.x, L.txt.y, L.txt.sz, L.txt.col);
        if (y === cr || y === pr) { g.restore(); if (y === cr) drawCard(1); if (y === pr) drawChar(1); g.save(); g.translate(MX, MY); }
      }
      for (const a of ART.anims) if (a.row === -1) A.anim(g, a, t, S0);
      g.restore(); drawCard(.45); drawChar(.32); g.imageSmoothingEnabled = true;
    }
    /* 어둠 · 조명 */
    const fDark = () => { if (endT < .1) return .2; if (endT < .2) return .72; if (endT < .3) return .3; return .84; };
    let spot = [0, 0, 0];
    function lights() {
      const [X, Y] = charXY(), fail = ended === 'fail', dk = fail ? fDark() : ended === 'win' ? (relax ? 0 : .32) * cl01(1 - endT * 2) : relax ? 0 : .32 + (emT ? .05 * Math.sin(t * 7) * emT : 0);
      if (fail) { const k = ease(cl01((endT - .55) / .5)), a = [mon.x + NW / 2 < W / 2 ? 700 : 150, mon.y < 200 ? 420 : 150]; spot = [a[0] + (X - a[0]) * k + (k < 1 ? Math.sin(endT * 9) * 30 * (1 - k) : 0), a[1] + (Y - 14 - a[1]) * k, cl01((endT - .5) / .12)]; }
      if (dk > .01) {
        lq.globalCompositeOperation = 'copy'; lq.globalAlpha = 1; lq.fillStyle = `rgba(${fail ? '5,6,20' : '10,12,40'},${dk})`; lq.fillRect(0, 0, LW, LH); lq.globalCompositeOperation = 'destination-out';
        if (!fail) { lq.globalAlpha = .75 + .05 * Math.sin(t * 1.7); lq.drawImage(lampC, 0, 0); hole(X, Y - 12, 150, 1); hole(X, Y - 12, 86, .8); if (!has) hole(CDX, CDY, 58, .9); hole(EXX, EXY, unlocked ? 90 : 44, .9); for (const d of ART.doors) if (d.open > .05) hole(MX + d.x * TS + 12, MY + d.y * TS + 12, 50, d.open * .8); }
        else { hole(X, Y - 12, 30, .4); hole(spot[0], spot[1], 74, spot[2]); hole(spot[0], spot[1], 58, spot[2]); const v = cl01((endT - 1.4) / .2); if (v) { hole(has ? EXX : CDX, has ? EXY : CDY, 62, v); hole(has ? EXX : CDX, has ? EXY : CDY, 44, v); } }
        g.drawImage(lmC, MX, MY, MW, MH);
      }
      const add = (k, x, y, r, a) => { if (a > .01) { g.globalAlpha = cl01(a); g.drawImage(k, x - r, y - r, r * 2, r * 2); } };
      g.save(); g.beginPath(); g.rect(MX, MY, MW, MH); g.clip(); g.globalCompositeOperation = 'lighter';
      if (!fail) {
        /* 사원증 빛기둥: 가까울수록 밝고 넓게 */
        if (!has) { const nk = cl01(1 - (nearOf(CARDP.x, CARDP.y) - 2) / 16), w = 26 + nk * 16 + Math.sin(t * 5) * 2, hh = 62 + nk * 52; g.globalAlpha = .34 + nk * .5; g.drawImage(pilB, CDX - w / 2, CDY + 8 - hh, w, hh); add(glowB, CDX, CDY, 20 + nk * 14, .5 + nk * .3); }
        else if (gotT >= 0 && pt - gotT < 1.1 && !ended) { const k = (pt - gotT) / 1.1, w = 70 * (1 - k * .7); g.globalAlpha = (1 - k) * .6; g.drawImage(pilY, CDX - w / 2, CDY + 10 - 190, w, 190); add(glowY, CDX, CDY, 60 + k * 70, (1 - k) * .32); }
        /* 문이 열릴 때 */
        for (const d of ART.doors) { const f = doorFl.get(d) || 0, a = d.type === 'exit' ? 0 : d.open * (.16 + f * .42); if (a > .02) { const dx = MX + d.x * TS + 12, dy = MY + d.y * TS + 14; g.globalAlpha = 1; for (const s of [0, 3.1416]) beam(beamW, dx, dy, s + (d.hor ? 1.5708 : 0), 44 + f * 26, 46 + f * 16, a); add(glowW, dx, dy, 18 + f * 12, a * .5); } } }
      /* 출구 */
      const ea = Math.atan2(-exitDir[1], -exitDir[0]);
      if (ended === 'win') { const k = cl01(endT / .35), z = 1 - cl01((endT - .45) / .4) * .75; beam(beamW, EXX + exitDir[0] * 8, EXY + exitDir[1] * 8, ea, 120 + k * 300, 90 + k * 220, .46 * z); g.globalCompositeOperation = 'lighter'; add(glowY, EXX, EXY, 40 + k * 60, .4 * z); }
      else if (unlocked && !fail) { const p = .7 + .3 * Math.sin(t * 5), b = Math.max(0, 1 - unT / .8); beam(beamG, EXX + exitDir[0] * 6, EXY + exitDir[1] * 6, ea, 120 + b * 120, 92 + b * 80, .75 * p + b); g.globalCompositeOperation = 'lighter'; add(glowG, EXX, EXY, 34 + b * 40, .75 * p); if (exitDir[1] <= 0) { g.globalAlpha = .5 * p; g.drawImage(pilG, EXX - 18, EXY + 10 - 80, 36, 80); } }
      else if (!fail) add(glowR, EXX, EXY, noT < .6 ? 46 : 24, noT < .6 ? 1 - noT : .3 + .16 * Math.sin(t * 4));
      /* 비상등 */
      if (emT > 0 && !fail) for (const [i, x] of [214, 638].entries()) { const an = t * 4.2 * (i ? -1 : 1); for (const s of [0, 3.1416]) if (Math.sin(an + s) > -.3) beam(beamR, x, MY + 9, an + s, 250, 130, emT * .5); g.globalCompositeOperation = 'lighter'; add(glowR, x, MY + 9, 26, emT * .9); }
      g.restore(); g.globalAlpha = 1;
      /* 비상등 몸체 */
      for (const x of [214, 638]) { RR(g, x - 9, MY + 1, 18, 5, 2, '#2c3142', '#0a0d1a', 1.4); g.fillStyle = emT > 0 ? '#ff4a3a' : '#7a2c2c'; g.beginPath(); g.arc(x, MY + 6, 6.4, 0, 3.1416); g.fill(); g.strokeStyle = '#0a0d1a'; g.lineWidth = 1.6; g.stroke(); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x - 3, MY + 7, 2, 2.4); }
      /* 떠다니는 먼지 · 사원증 별 */
      if (!fail) { g.save(); g.translate(MX, MY); dustFx('rgba(255,246,214,.4)', 0, MW, MH); g.restore(); }
      if (!has && !ended) { const nk = cl01(1 - (nearOf(CARDP.x, CARDP.y) - 2) / 16); for (let i = 0; i < 5; i++) { const k = (t * (.5 + nk * .5) + i * .2) % 1, a = i * 2.4 + t * .6; star(CDX + Math.cos(a) * (9 + nk * 6), CDY + 6 - k * (26 + nk * 26), 4 + nk * 5, Math.sin(k * 3.1416) * (.5 + nk * .5)); } }
    }
    const toastW = () => { F(g, 13.5); return g.measureText(msg.s).width + 44; };
    function labels() {
      const tw = msg && !ended ? toastW() / 2 : -999;
      const [X, Y] = charXY(); for (const L of LAB) { if (L.txt) continue; const x = MX + L.x, y = MY + L.y, over = Math.abs(X - x) < L.a.w / 2 + 11 && y > Y - (pt < 1.7 ? 66 : 44) && y < Y + 8; if (!L.exit && y < 92 && Math.abs(x - W / 2) < tw + L.a.w / 2) continue;
        if (L.exit) { const im = unlocked ? L.b : L.a, bl = unlocked ? 1 : .82 + .18 * Math.sin(t * 5); g.globalAlpha = (ended === 'fail' && !has ? .5 : 1) * bl * (over ? .6 : 1); g.drawImage(im.k, Math.round(x - im.w / 2), Math.round(y - im.h / 2), im.w, im.h); }
        else { if (ended === 'fail' && endT > 1.4 && Math.abs(x - (has ? EXX : CDX)) < 90 && Math.abs(y - (has ? EXY : CDY)) < 56) continue; if (over && pt < 1.7 && !ended) continue; g.globalAlpha = ended === 'fail' ? .3 : over ? .3 : .94; g.drawImage(L.a.k, Math.round(x - L.a.w / 2), Math.round(y - L.a.h / 2), L.a.w, L.a.h); } } g.globalAlpha = 1;
    }
    /* 화살표 · 느낌표 · 땀 · 충격파 */
    const arrowAt = (x, y, ang, s, col) => { g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s); g.beginPath(); g.moveTo(11, 0); g.lineTo(-3, -9); g.lineTo(-3, -4); g.lineTo(-10, -4); g.lineTo(-10, 4); g.lineTo(-3, 4); g.lineTo(-3, 9); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 4.5; g.strokeStyle = '#07210f'; g.stroke(); g.fillStyle = col; g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-9, -3, 9, 2); g.restore(); };
    function overFx() {
      const [X, Y] = charXY();
      if (wave) { const k = wave.t / 1.05, r = Math.max(8, (wave.d + 20) * ease(cl01(k))); g.save(); g.beginPath(); g.rect(MX, MY, MW, MH); g.clip(); for (const [d, w, a] of [[0, 7, .55], [12, 3, .5], [26, 2, .3]]) { if (r - d < 2) continue; g.strokeStyle = `rgba(255,222,120,${a * (1 - k)})`; g.lineWidth = w; g.beginPath(); g.arc(wave.x, wave.y, r - d, 0, 7); g.stroke(); } g.restore(); }
      if (comet) { const k = cl01(comet.t / .85), e = k * k * (3 - 2 * k), x = CDX + (EXX - CDX) * e, y = CDY + (EXY - CDY) * e - Math.sin(k * 3.1416) * 26; g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowY, x - 22, y - 22, 44, 44); g.restore(); star(x, y, 22, 1); if (Math.random() < .8) burst2(x, y, 1, '#ffe08a', 30); }
      if (has && !ended && pt - gotT > .5) { const ang = Math.atan2(EXY - Y + 12, EXX - X), d = Math.hypot(EXX - X, EXY - Y), a = cl01((d - 20) / 20); if (a > 0) { const b = Math.sin(t * 7) * 2.5; g.globalAlpha = a; arrowAt(X + Math.cos(ang) * (30 + b), Y - 13 + Math.sin(ang) * (30 + b), ang, .95 + (unT < .5 ? .5 * (1 - unT * 2) : 0), unlocked ? '#5cf08c' : '#ffd36b'); g.globalAlpha = 1; } }
      if (found && pt - foundT < .9 && !ended && !has) { const k = Math.min(1, (pt - foundT) / .12); OT(g, '!', X + (Y < 136 ? 21 : 0), Math.max(90, Y - 46 - Math.sin(k * 3.1416) * 6), Math.round(22 + (1 - k) * 12), '#ffd34a', 6); }
      if (!ended && remain() < 5000 && !has) { const k = (t * 2) % 1; g.globalAlpha = 1 - k; g.fillStyle = '#9fe4ff'; g.beginPath(); g.ellipse(X + 13 + k * 3, Y - 30 + k * 7, 2, 3, 0, 0, 7); g.ellipse(X - 13 - k * 3, Y - 28 + k * 7, 1.6, 2.6, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
      if (ptr && !ended) { g.strokeStyle = 'rgba(170,225,255,.8)'; g.lineWidth = 2; g.beginPath(); g.arc(ptr.x, ptr.y, 9 + Math.sin(t * 9) * 1.5, 0, 7); g.stroke(); g.globalAlpha = .55; g.drawImage(glowB, ptr.x - 9, ptr.y - 9, 18, 18); g.globalAlpha = 1; }
      if (pt < 1.7 && !ended) { const a = Math.min(1, (1.7 - pt) / .4), y = Y - 47 - Math.abs(Math.sin(t * 5)) * 4; g.globalAlpha = a; RR(g, X - 24, y - 9, 48, 17, 5, '#ffcf5a', '#3a2408', 2); g.fillStyle = '#3a2408'; g.beginPath(); g.moveTo(X - 5, y + 8); g.lineTo(X + 5, y + 8); g.lineTo(X, y + 14); g.fill(); TX(g, '출발!', X, y + .5, 12, '#3a2408'); g.globalAlpha = 1; }
    }

    /* ---------- 그리기: HUD ---------- */
    function drawHud() {
      FL(-8, 60, 14, 450, '#0d1128'); FL(W - 6, 60, 14, 450, '#0d1128'); g.drawImage(topC, 0, 0, W, 72); g.drawImage(botC, 0, 504, W, 44); FL(4.5, 71, 1.5, 433, '#e4a529'); FL(W - 6, 71, 1.5, 433, '#e4a529');
      const s1 = !has, on1 = has ? 2 : 1, on2 = unlocked ? (ended === 'win' ? 2 : 1) : 0, p1 = s1 && !ended ? Math.sin(t * 5) * .5 : 0;
      g.drawImage(pillC[on1], 204, 9 + p1 * .5, 140, 26); g.drawImage(pillC[on2], 372, 9 + (on2 === 1 ? Math.sin(t * 5) * .4 : 0), 140, 26);
      TX(g, has ? '✓ 사원증 찾기' : '1  사원증 찾기', 274, 22, 12.5, has ? '#062a14' : '#3a2408'); TX(g, on2 === 2 ? '✓ 출구로 나가기' : '2  출구로 나가기', 442, 22, 12.5, on2 === 2 ? '#062a14' : on2 ? '#3a2408' : '#98a4cc');
      for (let i = 0; i < 3; i++) { g.fillStyle = has && Math.floor(t * 6) % 3 === i ? '#fff2b0' : has ? '#e4a529' : '#4a5480'; g.beginPath(); g.moveTo(348 + i * 8, 17); g.lineTo(354 + i * 8, 22); g.lineTo(348 + i * 8, 27); g.fill(); }
      TX(g, ended === 'win' ? '탈출 성공! 수고하셨습니다' : ended === 'fail' ? '시간이 다 됐습니다…' : status === 'exit' ? '화살표를 따라 초록 빛 출구로!' : has ? '사원증 확인 중…' : '파란 빛이 나는 곳에 사원증이 있습니다', 212, 43, 11.5, ended === 'fail' ? '#ff9a8a' : has ? '#a8ffc0' : '#dfe6fb', 'left');
      /* 사원증 칸 */
      if (has && !fly) { const k = dockT < .3 ? 1 + .35 * Math.sin(dockT / .3 * 3.1416) : 1, w = 32 * k, hh = 24 * k; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5 + .2 * Math.sin(t * 4); g.drawImage(glowY, 557, 0, 60, 60); g.restore(); g.imageSmoothingEnabled = false; g.drawImage(A.card(), 587 - w / 2, 29.5 - hh / 2, w, hh); g.imageSmoothingEnabled = true; const sh = (t * .6) % 1; if (sh < .3) star(575 + sh * 80, 22 + sh * 20, 12, Math.sin(sh / .3 * 3.1416)); }
      TX(g, has ? (fly ? '받는 중' : '획득!') : '찾는 중', 620, 39.5, 14, has ? '#ffe08a' : '#8e9ac4', 'left');
      /* 시간 */
      const rem = remain(), sec = ended === 'fail' ? 0 : Math.max(0, Math.ceil(rem / 1000)), low = rem < 6000, f = rem / c.limit, bk = low && !ended && Math.floor(t * 4) % 2;
      if (low && !ended) RR(g, 708, 9, 134, 41, 6, `rgba(255,50,40,${.2 + .16 * Math.sin(t * 9)})`); g.lineWidth = 5; g.strokeStyle = '#0a0d1e'; g.beginPath(); g.arc(729, 29.5, 13.5, 0, 7); g.stroke(); g.lineCap = 'round'; g.lineWidth = 3.4; g.strokeStyle = low ? '#ff5a48' : f < .5 ? '#ffcf5a' : '#6ae0a0'; if (f > .005) { g.beginPath(); g.arc(729, 29.5, 13.5, -1.5708, -1.5708 + 6.2832 * f); g.stroke(); } g.lineCap = 'butt'; g.save(); g.translate(729, 29.5); g.rotate(-6.2832 * f); g.fillStyle = '#f3f7ff'; g.fillRect(-1, -8, 2, 9); g.restore(); TX(g, `00:${String(sec).padStart(2, '0')}`, 752, 39, bk ? 21 : 19, low ? (bk ? '#ffe08a' : '#fff4f0') : '#f3f7ff', 'left');
      /* 아래 줄 */
      g.save(); g.translate(313, 516); g.scale(1.5, 1.5); A.icon(g, 'exit', 0, 0, unlocked ? '#27C96F' : '#8D93A3'); g.restore(); TX(g, EX[2], 346, 527.5, 13, unlocked ? '#8affa8' : '#ffb0a4', 'left'); { F(g, 13); const w = g.measureText(EX[2]).width; TX(g, unlocked ? '열렸습니다!' : '사원증이 있어야 열림', 356 + w, 527.5, 12, unlocked ? '#eafff0' : '#c8d0ea', 'left'); }
      g.save(); g.beginPath(); g.rect(581, 514, 28, 25); g.clip(); g.imageSmoothingEnabled = false; g.drawImage(frame('F', -1, ended === 'fail' ? 'surprised' : 'idle', 0, ended === 'fail' ? 'surprised' : 'normal'), 583, 511, 24, 36); g.restore(); g.imageSmoothingEnabled = true;
      TX(g, CHAR_NAME, 618, 527.5, 13, '#ffd36b', 'left'); F(g, 13); const nw = g.measureText(CHAR_NAME).width, sy = ended === 'win' ? '먼저 퇴근합니다!' : ended === 'fail' ? '앗, 불이 꺼졌어요!' : low ? '시간이 없어요!' : unlocked ? '이제 나가면 돼요!' : has ? '찾았다!' : found ? '저기 있다!' : '사원증이 어디 갔지…'; TX(g, sy, 628 + nw, 527.5, 12, low && !ended ? '#ffb0a4' : '#eef2ff', 'left');
    }
    /* 사원증이 HUD 로 날아감 */
    function drawFly() {
      if (!fly) return; const u = cl01((fly.t - .18) / .77), e = u * u * (3 - 2 * u), x = CDX + (587 - CDX) * e, y = CDY - 40 - Math.min(1, fly.t / .18) * 8 + (29.5 - CDY + 48) * e - Math.sin(u * 3.1416) * 40, s = 1.3 + Math.sin(u * 3.1416) * .5 - e * .3, sp = Math.cos(fly.t * 11 * (1 - u * .9)), w = 32 * s * Math.max(.16, Math.abs(u > .9 ? 1 : sp)), hh = 24 * s;
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .55; g.drawImage(glowY, x - 38, y - 38, 76, 76); g.restore(); g.imageSmoothingEnabled = false; g.drawImage(A.card(), x - w / 2, y - hh / 2, w, hh); g.imageSmoothingEnabled = true; if (Math.random() < .9) burst2(x, y, 1, Math.random() < .5 ? '#ffe08a' : '#9fe4ff', 40);
    }
    function drawToast() {
      if (!msg) return; const k = Math.min(1, msg.t / .14, (msg.dur - msg.t) / .2); if (k <= 0) return; const w = toastW(), y = 49 + 6 * k; g.globalAlpha = k; RR(g, W / 2 - w / 2, y, w, 23, 8, 'rgba(12,16,38,.97)', msg.col, 2.2); TX(g, msg.s, W / 2, y + 12.5, 13.5, msg.col); g.globalAlpha = 1;
    }

    /* ---------- 끝 장면 ---------- */
    function winScene() {
      const a = cl01((endT - .5) / .16); if (a <= 0) return; const dy = Math.round((1 - ease(a)) * 34), y0 = WY + dy; g.globalAlpha = a * .5; FL(0, 63, W, 441, '#080a1c'); g.globalAlpha = a; g.drawImage(winC, WX, y0, WW, WH);
      if (a >= 1) { g.save(); g.beginPath(); g.rect(WX + 9, WY + 9, WW - 18, WH - 18); g.clip(); rays(426, WY + 148, '255,226,150', .13); g.globalAlpha = .85; g.globalCompositeOperation = 'lighter'; g.drawImage(glowW, 426 - 120, WY + 30, 240, 240); g.restore(); }
      g.fillStyle = `rgba(0,0,0,${.35 * a})`; g.beginPath(); g.ellipse(426, WY + 262 + dy, 34, 6, 0, 0, 7); g.fill(); g.globalAlpha = a; const j = endT > .8 ? Math.abs(Math.sin((endT - .8) * 6)) * 9 * Math.max(0, 1 - (endT - .8) / 1.6) : 0; person(sid, 426, WY + 264 + dy, j, 330); g.globalAlpha = a;
      RR(g, WX + 40, WY + WH - 30 + dy, WW - 80, 23, 6, 'rgba(10,13,32,.92)', '#e4a529', 1.8); const s = `${CHAR_NAME} 님, 사원증 챙겨서 ${ro(EX[2])} 나왔습니다`; TX(g, s, 426, WY + WH - 18 + dy, fitPx(g, s, WW - 100, 13.5), '#ffe6a1'); g.globalAlpha = 1;
      if (endT > .85) bubble('먼저 퇴근합니다!', 392, WY + 76, 13, '#fffdf6', 200, 452);
    }
    function failScene() {
      const [X, Y] = charXY(), tx = has ? EXX : CDX, ty = has ? EXY : CDY, k = cl01((endT - .3) / .3), my = mon.y - (1 - ease(k)) * 330, on = endT > .62, dn = [mon.x + (spot[0] < mon.x + 180 ? 172 : 212), my + 130];
      g.save(); g.beginPath(); g.rect(0, 63, W, 441); g.clip();
      /* 손전등 빛줄기 */
      if (spot[2] > 0 && k >= 1) { const ang = Math.atan2(spot[1] - dn[1], spot[0] - dn[0]), d = Math.hypot(spot[0] - dn[0], spot[1] - dn[1]), wd = 52; g.save(); g.beginPath(); g.rect(MX, MY, MW, MH); g.clip(); g.globalCompositeOperation = 'lighter'; g.translate(dn[0], dn[1]); g.rotate(ang); g.fillStyle = GX(g, 0, d, ['rgba(255,244,190,.5)', 'rgba(255,240,170,.13)']); g.beginPath(); g.moveTo(0, -5); g.lineTo(d, -wd); g.arc(d, 0, wd, -1.5708, 1.5708); g.lineTo(0, 5); g.fill(); g.restore(); }
      /* 길 · 정답 자리 */
      if (endT > 1.4) { const n = Math.floor((endT - 1.4) * 46); for (let i = 0; i < route.length - 1 && i < n; i++) if (Math.abs(route[i][0] - X) > 12 || Math.abs(route[i][1] - Y + 16) > 30) { const p = route[i], z = .5 + .5 * Math.sin(t * 8 - i * .7); g.fillStyle = '#10142c'; g.beginPath(); g.arc(p[0], p[1], 4.4, 0, 7); g.fill(); g.fillStyle = z > .5 ? '#fff2b0' : '#ffc23d'; g.beginPath(); g.arc(p[0], p[1], 2.6 + z, 0, 7); g.fill(); }
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .9; g.drawImage(has ? pilG : pilB, tx - 20, ty + 8 - 96, 40, 96); g.restore(); if (!has) { g.imageSmoothingEnabled = false; g.drawImage(A.card(), tx - 16, ty - 13, 32, 24); g.imageSmoothingEnabled = true; } }
      if (endT > 1.05) OT(g, '!', X + (Y < 136 ? 21 : 0), Math.max(90, Y - 48), 24, '#ffd34a', 6);
      /* 방송 화면 */
      g.drawImage(monC, mon.x, my - 18, NW, NH + 20); g.save(); g.beginPath(); g.rect(mon.x + 12, my + 29, NW - 28, 132); g.clip();
      if (on) { boss(endT > 2.1 ? 'smug' : face, mon.x + 98, my + 20 + Math.round(Math.sin(t * 2.2) * 2)); g.drawImage(nameC, mon.x + 12, my + 139, NW - 28, 22); g.drawImage(lineC, mon.x + 12, my + 29, NW - 28, 132); }
      if (!on || endT < .8) for (let i = 0; i < 46; i++) { g.fillStyle = ['rgba(255,255,255,.7)', 'rgba(20,24,50,.8)', 'rgba(140,170,230,.6)'][i % 3]; g.fillRect(mon.x + 12 + Math.random() * 224, my + 29 + Math.random() * 132, 12 + Math.random() * 40, 2 + Math.random() * 5); }
      g.restore();
      if (on) { /* 손전등: 화면 앞 받침 위 */ const fl = spot[0] < dn[0]; g.save(); g.translate(dn[0], dn[1]); if (!fl) g.scale(-1, 1); g.drawImage(torchC, -10, -17, 76 * .8, 34 * .8 + 6); g.restore(); g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(glowW, dn[0] - 26, dn[1] - 26, 52, 52); g.restore(); }
      const bl = Math.floor(t * 3) % 2; RR(g, mon.x + 164, my + 10, 70, 16, 4, on && bl ? '#e8323a' : '#6a1a22', '#05060e', 1.6); TX(g, 'ON AIR', mon.x + 199, my + 18.5, 11, '#fff');
      if (on) TX(g, has ? '사원증 찾고도 아직 있나?' : '불 끈다~ 아직도 찾고 있나?', mon.x + NW / 2 - 2, my + 180, 12.5, '#ffe6a1');
      if (endT > 1.5) { const s = has ? '출구는 여기!' : '사원증은 여기!', py2 = ty > 150 ? ty - 34 : ty + 44; F(g, 13); const w = g.measureText(s).width + 20, bx = Math.max(MX + w / 2 + 2, Math.min(W - 8 - w / 2, tx)); RR(g, bx - w / 2, py2 - 12, w, 23, 7, has ? '#dcffe6' : '#e2f5ff', '#10142c', 2.2); TX(g, s, bx, py2 + .5, 13, '#10142c'); }
      g.restore();
    }
    function draw(dt) {
      FL(-10, -10, W + 20, H + 20, '#0d1128'); drawMap(); lights(); if (ended === 'win' && exitT < .46) { g.imageSmoothingEnabled = false; drawChar(.999); g.imageSmoothingEnabled = true; } labels(); overFx(); drawHud(); drawToast();
      if (ended === 'win') winScene(); if (ended === 'fail') failScene();
      sheetFx(dt); drawFx(dt); if (has && pt - gotT < .7 && !ended) { g.imageSmoothingEnabled = false; drawChar(cl01((.7 - pt + gotT) / .15) * .999); g.imageSmoothingEnabled = true; } drawFly();
      if (ended === 'win') stamp('탈출 성공!', true, 604, WY + 58, endT - .95); if (ended === 'fail') stamp('시간 초과!', false, stampP[0], stampP[1], endT - 1.9); g.textAlign = 'left';
    }
    SND.start();

    /* ---------- 시험용 연결 ---------- */
    const info = () => ({ map: mi, mapId: MAP.id, mapName: MAP.name, char: CI, charName: CHAR_NAME, px, py, moving, dir, has, unlocked, status, ended, card: { i: pl.card, x: CARDP.x, y: CARDP.y, label: CARDP.label }, start: ST0, exit: EX, d1: pl.d1, d2: pl.d2, tries: pl.tries, fallback: !!pl.fallback,
      pre: PRE.length, doors: ART.doors.map(d => ({ x: d.x, y: d.y, type: d.type, open: +d.open.toFixed(2), state: d.state })), paints, anims: ART.anims.length, noCardN, msg: msg && msg.s, remain: remain(), held: held.slice(), ptr: !!ptr });
    const toC = (x, y) => { const r = cv.getBoundingClientRect(); return [r.left + x / W * r.width, r.top + y / H * r.height]; };
    const api = { st: () => ({ st, t: +pt.toFixed(3), endT: +endT.toFixed(2), ready: !!need1(sid, 330) && !!FACES.angry.naturalWidth, map: MAP.id, px, py, has, unlocked, moving, near: nearOf(CARDP.x, CARDP.y), noCardN, hurry, why, limit: c.limit, staff: sid }), info, path: pathTo, step: d => tryStep(d), tile: (x, y) => toC(MX + x * TS + 12, MY + y * TS + 12), client: toC, cards: () => MAP.cards.length };
    if (window.__toegun) window.__toegun.maze = api;
    c.cleanup(() => { root.style.touchAction = ''; window.__mazeLast = { st, map: MAP.id, why, relax, t: +pt.toFixed(2), has, d: pl.d1 + pl.d2, staff: sid }; if (window.__toegun && window.__toegun.maze === api) delete window.__toegun.maze; });
  } });
