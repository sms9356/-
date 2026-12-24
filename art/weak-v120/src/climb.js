/* ==== 초고속 승진(climb) v12.0 효과 보강 — 맵 생성 · 물리 · 장애물 · 검증(climb* 함수) · 50층(완화 40층) · 90초 · 자동 점프 · 체크포인트 · 구제 횟수 · Blender 그림(CLIMB_IMG)은 그대로 · 주인공은 직원 9명 중 한 명(전신 그림) · 하늘 5가지(노을 · 비 · 첫눈 · 불꽃 · 보름달, 높이 오를수록 별밤) · 발판 눌림 · 직급색 충격파와 꼬리빛 · 승진 명패 · 구역 전환 · 낙하산 구제 · 마지막 5층 북소리 · 사장실 결재 · 실패 건물 그림 ==== */
/* 규칙은 v5.4 그대로. 구제 낙하산(1초)과 장애물에 맞은 순간의 짧은 멈춤(0.07초) 동안은 물리와 제한 시간이 함께 멈춤.
   새로 보이는 것: 다음 발판 윗면 빛 · 움직이는 발판의 화살 빛과 레일 · 미끄럼/무너짐 이름표 · 장애물이 지나갈 길의 붉은 빛 · 헛뛰지 않고 오른 연속 층수 · 실패한 까닭과 요령 */
add({ id: 'climb', name: '초고속 승진', cmd: '직급을 밟고 사장실까지 뛰어올라라', hint: '← → 이동 (화면 좌우 버튼 · 좌우 누르기도 가능) · 자동으로 뜁니다 · 떨어지면 체크포인트에서 한 번 더', boss: '퇴근 결재? 사장님께 직접 받아 오든가.', time: CLIMB_CONFIG.TIME_LIMIT, need: 40, lv: 3, icon: '🪜',
  setup(root, c) {
    if (!document.getElementById('cb-css')) document.head.append(h('style', { id: 'cb-css' }, CLIMB_CSS));
    /* 공통 그림 도구는 안쪽 함수에 가둠. 캔버스는 이것 하나만 쓰고 장면도 여기에 그림 */
    const FX = (() => {
      const MAPS = [{ id: 'sunset', name: '노을 지는 저녁' }, { id: 'rain', name: '비 오는 저녁' }, { id: 'snow', name: '첫눈 오는 저녁' }, { id: 'fire', name: '불꽃 축제의 밤' }, { id: 'moon', name: '보름달 뜬 밤' }], TAG = '', BUSTD = 62, BUSTH = 34;
    /* ---- 공통 그림 도구(art/p3-kit/kit.js 를 블록마다 끼워 넣음 · 이 업무 안에서만 쓰는 지역 이름) ---- */
    const W = 852, H = 548, PH = 430, PF = 538, TST = window.__climbTest || null;
    let sd = TST && TST.seed ? TST.seed : 0; const R = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random; if (sd) for (let k = 0; k < 4; k++) R();
    const RI = (a, b) => a + Math.floor(R() * (b - a + 1)), mixA = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const SNAME = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' }, SIDS = Object.keys(SNAME);
    let mi = TST && TST.map ? Math.max(0, MAPS.findIndex(m => m.id === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map) && mi === G.climb.lastMap) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; G.climb.lastMap = mi; const M = MAPS[mi];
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
    if (!document.getElementById('cbk-css')) document.head.append(h('style', { id: 'cbk-css' }, `
.cbk{position:absolute;inset:0;overflow:hidden;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:manipulation;color:#fff}
.cbk-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.cbk-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 52%,rgba(0,0,0,0) 58%,rgba(8,8,16,.42) 100%)}
.cbk-vig.hurry{animation:cbkHurry .7s ease-in-out infinite alternate}
@keyframes cbkHurry{from{box-shadow:inset 0 0 0 0 rgba(255,40,40,0)}to{box-shadow:inset 0 0 70px 10px rgba(255,40,40,.55)}}
.cbk-flash{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .4s}
.cbk-flash.ok{background:radial-gradient(ellipse at 50% 55%,rgba(255,244,200,.95),rgba(255,230,150,.25) 60%,rgba(255,230,150,0))}
.cbk-flash.bad{background:rgba(255,50,40,.42)}
.cbk-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.cbk-tag b{display:block;font-size:15px;color:#ffd36b}
.cbk-st{position:absolute;right:12px;top:10px;padding:7px 12px;border-radius:10px;background:rgba(16,14,12,.78);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:14px;white-space:nowrap;pointer-events:none}
.cbk-st.hot{background:rgba(160,110,10,.92);color:#fff6c8;box-shadow:0 0 0 2px #ffd36b inset}
.cbk-st.ok{background:rgba(30,120,60,.92);color:#eaffe8;box-shadow:0 0 0 2px #8affa0 inset}
.cbk-st.bad{background:rgba(150,30,30,.92);color:#ffe8e8;box-shadow:0 0 0 2px #ff8a8a inset}
.cbk-b{position:absolute;margin:0;padding:0;border:0;border-radius:12px;background:transparent;color:transparent;cursor:pointer;font-size:1px;touch-action:manipulation}
.cbk-b:focus{outline:none}.cbk-b:focus-visible{outline:3px solid #ffd36b;outline-offset:1px}
`));
    root.classList.add('cbk');
    const cv = h('canvas', { class: 'cbk-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d'), flashEl = h('div', { class: 'cbk-flash' }), vigEl = h('div', { class: 'cbk-vig' }), stEl = h('div', { class: 'cbk-st' }, ''), tagEl = h('div', { class: 'cbk-tag' }, h('b', null, M.name), TAG);
    root.append(cv, vigEl, flashEl, tagEl, stEl);
    const hot = (x, y, w, hh, label, attr) => { const b = h('button', Object.assign({ class: 'cbk-b', type: 'button', 'aria-label': label, style: `left:${x}px;top:${y}px;width:${w}px;height:${hh}px` }, attr || {}), label); root.append(b); return b; };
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
    const setSt = (s, cl) => { const k = s + '|' + (cl || ''); if (k === lastSt) return; lastSt = k; stEl.textContent = s; stEl.className = 'cbk-st' + (cl ? ' ' + cl : ''); };
    const flash2 = cl => { flashEl.className = 'cbk-flash ' + cl; flashEl.style.opacity = '1'; c.after(200, () => { flashEl.style.opacity = '0'; }); };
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
    const beginFrame = (dt, end, hurryAt) => { t += dt; if (end) endT += dt; shk = Math.max(0, shk - dt * 10); OX = shk ? (Math.random() - .5) * shk * 2 : 0; OY = shk ? (Math.random() - .5) * shk * 1.4 : 0; const hu = !end && (c.limit - c.elapsed()) / 1000 < hurryAt; if (hu !== hurry) { hurry = hu; vigEl.className = 'cbk-vig' + (hu ? ' hurry' : ''); } g.setTransform(2, 0, 0, 2, OX * 2, OY * 2); };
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
      tagEl.remove(); stEl.remove(); vigEl.remove();
      if (!document.getElementById('cbk-x-css')) document.head.append(h('style', { id: 'cbk-x-css' }, `
.cb-root .cbk-flash.ok{background:radial-gradient(ellipse at 50% 55%,rgba(255,236,170,.42),rgba(255,226,140,.14) 60%,rgba(255,226,140,0))}
.cb-root .cbk-flash.bad{background:rgba(255,50,40,.26)}
.work.low:has(.cbk-cv){animation:none;box-shadow:0 0 0 5px rgba(255,90,60,.55)}
.work.low:has(.cbk-cv) #lowfx{animation:none;opacity:.6}
.work.low:has(.cbk-fin){box-shadow:none}
.work.low:has(.cbk-fin) #lowfx{display:none}`));
      const LS = G.climb.lastStaff, SID = TST && SNAME[TST.staff] ? TST.staff : pick(SIDS.filter(k => k !== LS)); G.climb.lastStaff = SID;
      return { cv, g, R, M, TST, SID, SNAME, FIN: 'cbk-fin', off: () => [OX, OY], beginFrame, drawFx, flash2, party, boss, mk, G2, GX, RR, TX, OT, F, fitPx, glowOf, rnd: rr, shake: v => { shk = Math.max(shk, v); } };
    })();
    const { cv, g, M, TST, SID, mk, G2, GX, RR, TX, OT, F, glowOf, rnd } = FX, SKY = M.id, NAME = FX.SNAME[SID];
    const CF = CLIMB_CONFIG, IMG = CLIMB_IMG, MT = CLIMB_META, AS = (CF.ANIMATION_SPEED || 1) * (CF.GAME_SPEED || 1), W = 852, H = 548, SC = 4, KV = SC / MT.spx, PAD = 12, INK = '#1a1420';
    const map = climbMakeMap(FX.R, !!c.relax), N = map.N, WD = climbSessionInit(climbWorld(map));
    root.classList.add('cb-root'); cv.classList.add('cb-cv');
    const lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = q => 1 - Math.pow(1 - cl(q), 3), back = q => { q = cl(q) - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; }, hf = v => Math.round(v * 2) / 2;
    /* 시간 임박 붉은 테두리: 멈춘 그림의 투명도만 바꿈 */
    const hurEl = h('div', { style: 'position:absolute;inset:0;pointer-events:none;opacity:0;display:none;will-change:opacity;background:radial-gradient(ellipse at 50% 50%,rgba(255,40,40,0) 64%,rgba(255,40,40,.42) 100%)' }); cv.after(hurEl); let hurV = 0;

    /* ---------- 그림: 이번 판에 쓰는 것만 불러오고, 다 될 때까지 시계 정지(4초 넘으면 그냥 시작) ---------- */
    const load = src => new Promise(res => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => res(i)); i.onerror = () => res(null); i.src = src; });
    const near = w => [32, 37, 42].reduce((a, b) => Math.abs(b - w) < Math.abs(a - w) ? b : a), pkey = q => q.type === 'P08' ? 'P08_64' : q.type + '_' + near(q.w);
    const IM = { plat: {}, obs: {} }; c.pause(true);
    const needs = [load(IMG.bg).then(i => IM.bg = i), load(IMG.obs.door_closed).then(i => IM.doorC = i), load(IMG.obs.door_open).then(i => IM.doorO = i)];
    [...new Set(map.plats.slice(1).map(pkey))].forEach(k => needs.push(load(IMG.plat[k]).then(i => IM.plat[k] = i)));
    [...new Set(map.obstacles.map(o => o.id))].forEach(k => needs.push(load(IMG.obs[k]).then(i => IM.obs[k] = i)));

    /* ---------- 직원(사용자 전신 그림 그대로 · 정수 칸 · 다리만 위아래로 옮김 · 좌우는 뒤집기만) ---------- */
    const HP = 120, POSE = [[0, 0], [7, 0], [0, 7], [6, 6]], KIM = []; let SIL = null;   // POSE = [왼다리, 오른다리]를 든 높이(기기 px)
    needs.push(new Promise(res => staffParts(SID, HP, p => {
      const cw = 176, ch = 156, ax = 88, ay = 146, mkc = () => { const k = document.createElement('canvas'); k.width = cw; k.height = ch; return k; };
      for (const f of [1, -1]) KIM[f] = POSE.map(([a, b]) => { const body = mkc(), q = body.getContext('2d'); if (f < 0) { q.translate(cw, 0); q.scale(-1, 1); } q.drawImage(p.l.c, ax + p.l.x, ay + p.l.y - a); q.drawImage(p.r.c, ax + p.r.x, ay + p.r.y - b); q.drawImage(p.u.c, ax + p.u.x, ay + p.u.y);
        const k = mkc(), o = k.getContext('2d'); o.shadowColor = 'rgba(255,255,255,.95)'; o.shadowBlur = 5; o.drawImage(body, 0, 0); o.drawImage(body, 0, 0); o.shadowColor = 'transparent'; o.shadowBlur = 0; o.drawImage(body, 0, 0); return k; });
      const s = mkc(), q = s.getContext('2d'); q.drawImage(KIM[1][3], 0, 0); SIL = s; res(); })));
    const GHOST = {}, ghostOf = (ri, f) => GHOST[ri + '/' + f] || (GHOST[ri + '/' + f] = (() => { const k = document.createElement('canvas'); k.width = SIL.width; k.height = SIL.height; const q = k.getContext('2d'); q.drawImage(KIM[f][3], 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = `rgb(${RC[ri]})`; q.fillRect(0, 0, k.width, k.height); return k; })());
    const drawMe = (k, x, y) => { const [ox, oy] = FX.off(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(k, Math.round((x + ox) * 2) - 88, Math.round((y + oy) * 2) - 146); g.restore(); };

    /* 직급 11단계 색: 사원 회색 → 임원 금색 */
    const RC = ['196,204,218', '134,222,164', '92,206,255', '84,150,255', '142,120,255', '206,104,255', '255,98,168', '255,128,72', '255,166,44', '255,202,44', '255,228,110'];
    const ZC = ['255,186,96', '110,160,255', '96,214,140', '196,214,240', '255,208,90'], ZH = ['#c98a4a', '#2f4a8a', '#2f6a4a', '#7a8498', '#c89a2e'];
    const rankAt = i => CLIMB_RANKS.indexOf(map.ranks[cl(i, 0, N)]);

    /* ---------- 소리(전용 합성 · 공통 음소거 따름 · 같은 소리 연타 제한) ---------- */
    const last = {}, gate = (k, ms) => { const n = performance.now(); if (last[k] && n - last[k] < ms) return false; last[k] = n; return true; };
    const noise = (sec, type, f, vol, qq = 1, when = 0) => { if (opt.muted || !actx) return; try {
      const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0);
      for (let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.6);
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = qq; gn.gain.value = vol;
      s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(actx.currentTime + when); } catch (e) {} };
    const loops = new Set();
    const SND = {
      jump: n => { if (gate('jump', 120)) { const k = Math.pow(2, Math.min(24, n || 0) / 24); tone(420 * k, .05, 'triangle', .022); tone(640 * k, .05, 'triangle', .016, .03); noise(.12, 'bandpass', 1500, .012, .8); } },
      wood: () => { noise(.06, 'lowpass', 700, .07, .9); tone(150, .05, 'sine', .04); },
      metal: () => { noise(.04, 'bandpass', 2600, .04, 3); tone(1180, .06, 'triangle', .02); tone(1770, .05, 'triangle', .012, .01); },
      cart: () => { if (gate('cart', 200)) { [0, .05, .1].forEach(w => noise(.03, 'bandpass', 1300, .04, 4, w)); tone(220, .08, 'square', .015); } },
      creak: () => { if (gate('creak', 300)) { tone(180, .22, 'sawtooth', .02); tone(150, .2, 'sawtooth', .015, .08); noise(.12, 'bandpass', 500, .05, 2, .1); } },
      crash: () => { noise(.3, 'lowpass', 900, .09, .8); [320, 250, 190].forEach((f, i) => tone(f, .07, 'square', .018, i * .05)); },
      paper: () => { if (gate('paper', 250)) noise(.35, 'bandpass', 3200, .045, 1.5); },
      binder: () => { if (gate('binder', 250)) { noise(.08, 'lowpass', 500, .09, .9); tone(110, .1, 'sine', .05); } },
      slide: () => { if (gate('slide', 300)) { tone(900, .18, 'sine', .02); tone(700, .16, 'sine', .015, .06); noise(.16, 'highpass', 3000, .015); } },
      oops: () => { tone(660, .06, 'square', .03); tone(440, .12, 'square', .03, .06); noise(.08, 'bandpass', 1800, .05, 2); tone(90, .14, 'sine', .07); [1320, 1480, 1320].forEach((f, i) => tone(f, .05, 'triangle', .012, .2 + i * .09)); },
      promote: ri => { const base = 523 * Math.pow(2, Math.min(10, ri) / 24), notes = ri >= 8 ? [0, 4, 7, 12, 16] : ri >= 5 ? [0, 4, 7, 12] : [0, 4, 7];
        notes.forEach((s2, i) => { tone(base * Math.pow(2, s2 / 12), .14, 'triangle', .045, i * .06); if (ri >= 6) tone(base * 2 * Math.pow(2, s2 / 12), .1, 'sine', .014, i * .06 + .02); }); tone(base / 2, .3, 'sine', .035); noise(.4, 'highpass', 5200, .014, .5, .08); },
      plate: () => { tone(1568, .05, 'triangle', .025); tone(2093, .12, 'sine', .02, .04); },
      checkpoint: () => { [784, 988, 1319].forEach((f, i) => tone(f, .1, 'square', .025, i * .07)); noise(.2, 'highpass', 4000, .03, 1, .2); },
      ding: () => { tone(1319, .22, 'sine', .035); tone(1047, .34, 'sine', .035, .16); noise(.5, 'bandpass', 900, .02, .6); },
      combo: n => { for (let i = 0; i < 4; i++) tone(784 * Math.pow(2, (Math.min(20, n) / 5 * 2 + i * 4) / 12), .06, 'square', .016, i * .045); },
      drum: k => { tone(78, .22, 'sine', .11 + k * .01); tone(52, .3, 'sine', .08, .02); noise(.09, 'lowpass', 260, .08, .7); if (k > 2) { tone(78, .14, 'sine', .07, .14); noise(.06, 'lowpass', 300, .05, .7, .14); } },
      chute: () => { noise(.7, 'bandpass', 700, .06, .7); [392, 523, 659, 784].forEach((f, i) => tone(f, .13, 'triangle', .036, .2 + i * .1)); },
      door: () => { noise(.35, 'bandpass', 360, .08, 1.2); tone(140, .25, 'sine', .04); tone(1600, .06, 'triangle', .02, .05); },
      win: () => { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, .18, 'triangle', .05, i * .08)); [262, 330, 392].forEach((f, i) => tone(f, .6, 'sine', .03, .1 + i * .08)); noise(.8, 'highpass', 6000, .018, .5, .25); },
      stamp: () => { tone(110, .16, 'square', .075); tone(70, .2, 'sine', .09); noise(.1, 'lowpass', 700, .07); },
      fail: () => { [392, 330, 262, 196].forEach((f, i) => tone(f, .18, 'sawtooth', .03, i * .1)); noise(.5, 'bandpass', 900, .03, .7); },
      thud: () => { tone(64, .3, 'sine', .12); noise(.25, 'lowpass', 420, .1, .8); noise(.4, 'bandpass', 2600, .03, 1, .05); },
      time: () => { [988, 740, 988, 740].forEach((f, i) => tone(f, .09, 'square', .03, i * .1)); tone(196, .4, 'sawtooth', .03, .45); },
      warn: () => { if (gate('warn', 500)) { tone(880, .05, 'square', .02); tone(880, .05, 'square', .02, .1); } }
    };
    let amb = null;   // 환경음(사무실 공조기) — 업무가 끝나면 멈춤
    if (!opt.muted && actx) try {
      const o = actx.createOscillator(), gn = actx.createGain(), fl = actx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 55; fl.type = 'lowpass'; fl.frequency.value = 140; gn.gain.value = 0;
      o.connect(fl); fl.connect(gn); gn.connect(out()); o.start(); amb = { o, gn }; loops.add(amb); gn.gain.setTargetAtTime(.007, actx.currentTime, .6);
    } catch (e) {}
    const stopAmb = () => { if (!amb) return; try { amb.gn.gain.setTargetAtTime(0, actx.currentTime, .08); const a = amb; setTimeout(() => { try { a.o.stop(); } catch (e) {} loops.delete(a); }, 400); } catch (e) { loops.delete(amb); } amb = null; };
    c.cleanup(() => { for (const a of loops) try { a.o.stop(); } catch (e) {} loops.clear(); });

    /* ---------- 상태 ---------- */
    const BTN = { L: [14, 436, 150, 100], R: [688, 436, 150, 100] }, goal = WD.plats[N], CAM0 = WD.cam, CAMT = goal.y - 76;
    let started = false, done = null, t = 0, endT = 0, hs = 0, resc = null, cam = WD.cam, prevCam = WD.cam, hitT = -9, landT = -9, promoT = -9, zoneI = 0, lastFace = 1, curInp = 0, testHold = false, bot = false, botInp = null;
    let hudRank = 0, plateT = -9, comb = 0, combMax = 0, newT = -9, seenBest = 0, last5 = false, drumT = 0, plaque = null, band = null, combK = null, combT = -9, combX = 735, sweepT = -9, sweepC = 0, lastHit = null, stepAlt = 0, why = '', kind = '', reason = '', tip = '', card = null, winCam = 0, doorMix = 0, doorSaid = 0, relT = -9;
    const PS = WD.plats.map(() => ({ t: 9, amp: 0, pop: 9, dir: 0 })), hist = [], parts = [], rings = [], beams = [];
    const stats = { promos: 0, cps: 0, hits: 0, recs: 0, lands: 0, crumbles: 0, warns: 0, ranks: [] };
    const key = { L: false, R: false }, ptrs = new Map(), resetInput = () => { key.L = key.R = false; ptrs.clear(); };
    const inputNow = () => { let l = key.L, r = key.R; for (const v of ptrs.values()) { if (v.s === 'L') l = true; else r = true; } return (r ? 1 : 0) - (l ? 1 : 0); };   // 동시 = 중립

    /* ---------- 입력: ←→ · A D · 화면 좌우 대형 버튼(길게) · 화면 왼쪽/오른쪽 절반 누르기 ---------- */
    const lxy = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    const inR = (b, x, y) => x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3], sideAt = (x, y) => inR(BTN.L, x, y) ? 'L' : inR(BTN.R, x, y) ? 'R' : x < W / 2 ? 'L' : 'R';
    if (CF.ENABLE_KEYBOARD) {
      c.on(window, 'keydown', e => { const k = e.code; if (k === 'ArrowLeft' || k === 'KeyA') { e.preventDefault(); key.L = true; } else if (k === 'ArrowRight' || k === 'KeyD') { e.preventDefault(); key.R = true; } });
      c.on(window, 'keyup', e => { const k = e.code; if (k === 'ArrowLeft' || k === 'KeyA') key.L = false; else if (k === 'ArrowRight' || k === 'KeyD') key.R = false; });
    }
    c.on(window, 'blur', resetInput); c.on(document, 'visibilitychange', () => { if (document.hidden) resetInput(); });
    c.on(cv, 'pointerdown', e => { e.preventDefault(); if (!started || done || c.over) return; if (e.pointerType === 'mouse' ? !CF.ENABLE_MOUSE : !CF.ENABLE_TOUCH) return;
      const p = lxy(e), s = sideAt(p[0], p[1]); ptrs.set(e.pointerId, { s, btn: inR(BTN[s], p[0], p[1]) }); try { cv.setPointerCapture(e.pointerId); } catch (er) {} });
    c.on(cv, 'pointermove', e => { const q = ptrs.get(e.pointerId); if (!q || !q.btn) return; const p = lxy(e); if (!inR(BTN[q.s], p[0], p[1])) ptrs.delete(e.pointerId); });   // 버튼 밖으로 나가면 해제
    const up = e => ptrs.delete(e.pointerId);
    c.on(window, 'pointerup', up); c.on(window, 'pointercancel', up); c.on(cv, 'lostpointercapture', up); c.on(cv, 'contextmenu', e => e.preventDefault());
    c.cleanup(resetInput);

    /* ---------- 미리 굽는 조각 ---------- */
    const cv2 = (w, hh) => { const [k, q] = mk(w, hh); k._w = w; k._h = hh; return [k, q]; };
    const put = (k, x, y, a, w, hh) => { if (a <= .01) return; g.globalAlpha = Math.min(1, a); g.drawImage(k, x, y, w || k._w, hh || k._h); g.globalAlpha = 1; };
    const LAB = new Map(), lab = (s, px, col, sw = 5) => { const id = s + '|' + px + col; let k = LAB.get(id); if (!k) { F(g, px); const w = Math.ceil(g.measureText(s).width) + 16, [kk, q] = cv2(w, px + 16); OT(q, s, w / 2, (px + 16) / 2, px, col, sw); k = kk; if (LAB.size > 90) LAB.clear(); LAB.set(id, k); } return k; };
    const say = (s, x, y, px, col, a = 1, sc = 1) => { const k = lab(s, px, col); put(k, x - k._w * sc / 2, y - k._h * sc / 2, a, k._w * sc, k._h * sc); };
    const GL = RC.map(s => glowOf(...s.split(',').map(Number))), ZG = ZC.map(s => glowOf(...s.split(',').map(Number))), glowR = glowOf(255, 60, 44), glowG = glowOf(255, 208, 96), glowT = glowOf(90, 240, 226), glowO = glowOf(255, 146, 50), glowB = glowOf(130, 200, 255), glowWh = glowOf(255, 246, 222);
    const gl = (k, x, y, r, a, ry) => { if (a <= .01) return; g.globalAlpha = Math.min(1, a); g.drawImage(k, x - r, y - (ry || r), r * 2, (ry || r) * 2); g.globalAlpha = 1; }, add2 = on => { g.globalCompositeOperation = on ? 'lighter' : 'source-over'; };
    const starOf = col => { const [k, q] = mk(20, 20); q.translate(10, 10); for (const [cc, a1, a2] of [[col, 9.4, 2.1], ['#fff', 5.6, 1.2]]) { q.fillStyle = cc; q.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? a2 : a1; q.lineTo(Math.cos(a) * r, Math.sin(a) * r); } q.closePath(); q.fill(); } return k; };
    const STAR = RC.map(s => starOf(`rgb(${s})`)), STARR = starOf('#ffd34a');
    const ringOf = rgb => { const [k, q] = mk(120, 120), gr = q.createRadialGradient(60, 60, 20, 60, 60, 59); gr.addColorStop(0, `rgba(${rgb},0)`); gr.addColorStop(.6, `rgba(${rgb},.14)`); gr.addColorStop(.85, `rgba(${rgb},.9)`); gr.addColorStop(.92, 'rgba(255,255,255,.95)'); gr.addColorStop(1, `rgba(${rgb},0)`); q.fillStyle = gr; q.fillRect(0, 0, 120, 120); return k; };
    const RING = RC.map(ringOf), RINGD = ringOf('214,206,190'), RINGR = ringOf('255,80,60'), RINGT = ringOf('90,240,226');
    const beamOf = rgb => { const [k, q] = mk(64, 200); q.fillStyle = GX(q, 0, 64, [`rgba(${rgb},0)`, `rgba(${rgb},.3)`, `rgba(${rgb},.75)`, 'rgba(255,255,255,.9)', `rgba(${rgb},.75)`, `rgba(${rgb},.3)`, `rgba(${rgb},0)`]); q.fillRect(0, 0, 64, 200); q.globalCompositeOperation = 'destination-in'; q.fillStyle = G2(q, 0, 200, ['rgba(0,0,0,0)', 'rgba(0,0,0,.55)', 'rgba(0,0,0,.85)', 'rgba(0,0,0,1)']); q.fillRect(0, 0, 64, 200); return k; };
    const BEAM = { gold: beamOf('255,206,80'), teal: beamOf('80,232,218'), red: beamOf('255,66,48'), blue: beamOf('130,196,255') }; const RB = {}; const rbeam = ri => RB[ri] || (RB[ri] = beamOf(RC[ri]));
    const dustK = (() => { const [k, q] = mk(40, 40), gr = q.createRadialGradient(20, 20, 1, 20, 20, 20); gr.addColorStop(0, 'rgba(240,234,220,.85)'); gr.addColorStop(.6, 'rgba(226,218,200,.35)'); gr.addColorStop(1, 'rgba(220,210,190,0)'); q.fillStyle = gr; q.fillRect(0, 0, 40, 40); return k; })();
    const windK = (() => { const [k, q] = mk(60, 80); for (const [x, w, y] of [[7, 2, 34], [16, 3, 12], [26, 2, 0], [36, 2.4, 6], [45, 3, 16], [54, 2, 36]]) { q.fillStyle = G2(q, y, 80, ['rgba(255,255,255,.95)', 'rgba(220,240,255,.5)', 'rgba(220,240,255,0)']); q.fillRect(x - w / 2, y, w, 80 - y); } return k; })();
    const rowK = (() => { const [k, q] = mk(8, 48); q.fillStyle = G2(q, 0, 48, ['rgba(255,60,44,0)', 'rgba(255,60,44,.8)', 'rgba(255,110,80,1)', 'rgba(255,60,44,.8)', 'rgba(255,60,44,0)']); q.fillRect(0, 0, 8, 48); return k; })();
    const rowS = (() => { const [k, q] = mk(120, 48); q.drawImage(rowK, 0, 0, 120, 48); q.globalCompositeOperation = 'destination-in'; q.fillStyle = GX(q, 0, 120, ['rgba(0,0,0,1)', 'rgba(0,0,0,.6)', 'rgba(0,0,0,0)']); q.fillRect(0, 0, 120, 48); return k; })();
    const sweepK = (() => { const [k, q] = mk(120, 8); q.fillStyle = GX(q, 0, 120, ['rgba(255,255,255,0)', 'rgba(255,255,255,.5)', 'rgba(255,255,255,.95)', 'rgba(255,255,255,.5)', 'rgba(255,255,255,0)']); q.fillRect(0, 0, 120, 8); return k; })();
    const chevOf = (col, ln) => { const [k, q] = cv2(14, 14); q.lineCap = q.lineJoin = 'round'; for (const [w, cc] of [[6, ln], [3, col]]) { q.strokeStyle = cc; q.lineWidth = w; q.beginPath(); q.moveTo(4.5, 3); q.lineTo(9.5, 7); q.lineTo(4.5, 11); q.stroke(); } return k; };
    const CHEV = chevOf('#7ff4ff', '#0c3a4c'), CHEVR = chevOf('#fff2ec', '#c8261c');
    const CHS = [CHEV, CHEVR].map(k => [1, -1].map(d => { const [kk, q] = cv2(960, 16); for (let x = 20; x < 960; x += 40) { q.save(); q.translate(x, 8); q.scale(d, 1); q.drawImage(k, -7, -7, 14, 14); q.restore(); } return kk; }));   // 화살이 이어진 띠(40 간격) — 잘라 붙이는 자리만 옮김
    const chevRow = (r, d, x, y, w, sp, a) => { const o = (t * sp) % 40; g.globalAlpha = a; g.drawImage(CHS[r][d > 0 ? 0 : 1], (d > 0 ? 40 - o : o) * 2, 0, w * 2, 32, x, y - 8, w, 16); g.globalAlpha = 1; };
    const chev = (k, x, y, d, a, s = 1) => { g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(d * s, s); g.drawImage(k, -7, -7, 14, 14); g.restore(); };
    const BANG = (() => { const [k, q] = cv2(34, 34); q.beginPath(); q.moveTo(17, 3); q.lineTo(32, 29); q.lineTo(2, 29); q.closePath(); q.lineJoin = 'round'; q.strokeStyle = '#3a0a08'; q.lineWidth = 5; q.stroke(); q.fillStyle = G2(q, 3, 29, ['#ff8a5a', '#e02a1e']); q.fill(); q.strokeStyle = '#fff'; q.lineWidth = 1.6; q.stroke(); TX(q, '!', 17, 21, 17, '#fff'); return k; })();
    const rayK = (() => { const [k, q] = mk(300, 300); q.translate(150, 150); for (let i = 0; i < 14; i++) { q.rotate(Math.PI / 7); const gr = q.createLinearGradient(0, 0, 148, 0); gr.addColorStop(0, 'rgba(255,232,150,.55)'); gr.addColorStop(.5, 'rgba(255,214,110,.25)'); gr.addColorStop(1, 'rgba(255,206,90,0)'); q.fillStyle = gr; q.beginPath(); q.moveTo(6, 0); q.lineTo(148, i % 2 ? -11 : -19); q.lineTo(148, i % 2 ? 11 : 19); q.closePath(); q.fill(); } return k; })();
    const vigOf = rgb => { const k = document.createElement('canvas'); k.width = 214; k.height = 138; const q = k.getContext('2d'); q.scale(214 / W, 138 / H); const gr = q.createRadialGradient(426, 274, 250, 426, 274, 520); gr.addColorStop(0, `rgba(${rgb},0)`); gr.addColorStop(1, `rgba(${rgb},.75)`); q.fillStyle = gr; q.fillRect(0, 0, W, H); return k; };
    const VIGG = vigOf('255,196,60'), VIGR = vigOf('230,40,30'), VIGD = vigOf('8,4,20');
    const PAPER = ['#8a94a6', '#c8302a', '#3b5bbd'].map(cc => { const [k, q] = mk(14, 18); RR(q, 1, 1, 12, 16, 1.5, '#fffdf6', '#1d1b22', 1.4); q.fillStyle = cc; q.fillRect(3, 3.6, 6, 2); q.fillStyle = '#b4bac6'; for (let i = 0; i < 3; i++) q.fillRect(3, 7.4 + i * 2.6, i === 2 ? 4 : 8, 1.1); return k; });
    const edge = (im, w, hh, cols) => { const [sk, s] = mk(w, hh); s.drawImage(im, 0, 0, w, hh); const [k, q] = mk(w + 12, hh + 12); for (const [r, col, dy] of cols) { s.globalCompositeOperation = 'source-in'; s.fillStyle = col; s.fillRect(0, 0, w, hh); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; q.drawImage(sk, 6 + Math.cos(a) * r, 6 + Math.sin(a) * r + (dy || 0), w, hh); } } q.drawImage(im, 6, 6, w, hh); return [k, q]; };   // 외곽선을 두른 그림(여백 6)

    /* ---------- 회사 벽 한 장(1704×4200 로 구워 둠): Blender 벽 + 하늘별 색 · 창으로 드는 빛 · 층마다 거는 장식 · 또렷한 층 간판. 창 유리는 비워 둠 ---------- */
    const TH = 2100, SLAB = [632, 924, 1226, 1526], BULB = [], LAMP = [[306, 1700, 0], [546, 1700, 0], [40, 1308, 1], [810, 1308, 1], [282, 246, 4], [570, 246, 4], [424, 112, 4]];
    const WIN = [[100, 186, 170, 436, 4], [666, 752, 170, 436, 4], [80, 234, 664, 836, 3], [620, 774, 664, 836, 3], [92, 232, 956, 1070, 2], [614, 744, 956, 1070, 2], [90, 234, 1276, 1410, 1], [622, 766, 1276, 1410, 1], [100, 264, 1726, 1916, 0], [588, 758, 1726, 1916, 0]];
    const LOOK = { sunset: { tint: 'rgba(255,140,70,.1)', ray: '255,190,110', ra: .3 }, rain: { tint: 'rgba(58,80,120,.24)', ray: '170,200,240', ra: .14 }, snow: { tint: 'rgba(120,150,205,.16)', ray: '224,236,255', ra: .2 }, fire: { tint: 'rgba(92,54,140,.2)', ray: '255,150,210', ra: .16 }, moon: { tint: 'rgba(44,74,140,.24)', ray: '170,206,255', ra: .26 } }[SKY];
    let TWINK = null, TWK = null, SKYK = null, CITY = null, OBJ = {};
    const sign = (q, s, cx, y, w, hh, px, top, bot, col) => { q.fillStyle = 'rgba(0,0,0,.3)'; q.beginPath(); q.roundRect(cx - w / 2 + 2, y + 4, w, hh, 6); q.fill(); RR(q, cx - w / 2, y, w, hh, 6, G2(q, y, y + hh, [top, bot]), '#241a10', 3); q.strokeStyle = 'rgba(255,240,190,.6)'; q.lineWidth = 1.5; q.beginPath(); q.roundRect(cx - w / 2 + 4, y + 4, w - 8, hh - 8, 3); q.stroke(); for (const s2 of [-1, 1]) { q.fillStyle = '#f2d890'; q.beginPath(); q.arc(cx + s2 * (w / 2 - 9), y + hh / 2, 2.2, 0, 7); q.fill(); } TX(q, s, cx, y + hh / 2 + 1, px, col); };
    const decor = (q, y0) => { for (const [a, b] of [[-8, 116], [116, 240], [240, 348], [504, 612], [612, 736], [736, 860]]) { const sag = 15, at = u => [lerp(a, b, u), y0 + sag * 4 * u * (1 - u)];
      q.strokeStyle = 'rgba(40,30,40,.75)'; q.lineWidth = 1.6; q.beginPath(); q.moveTo(a, y0); q.quadraticCurveTo((a + b) / 2, y0 + sag * 2, b, y0); q.stroke();
      const n = SKY === 'moon' ? 2 : SKY === 'rain' ? 3 : 6; for (let i = 0; i < n; i++) { const [x, y] = at((i + .5) / n); q.save(); q.translate(x, y); const cc = ['#ff7a5a', '#ffd04a', '#6ad48a', '#6ab4ff', '#d08aff'][(i + Math.round(a / 60) + 5) % 5];
        if (SKY === 'sunset') { q.rotate(rnd() * 2 - 1); q.fillStyle = ['#e8642c', '#f2a23a', '#c8402c'][i % 3]; q.strokeStyle = 'rgba(70,24,10,.8)'; q.lineWidth = 1; q.beginPath(); for (let k = 0; k < 10; k++) { const an = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 3.4 : 7.4; q.lineTo(Math.cos(an) * r, 5 + Math.sin(an) * r); } q.closePath(); q.fill(); q.stroke(); }
        else if (SKY === 'rain') { q.translate(0, 3); q.fillStyle = cc; q.strokeStyle = '#2a2030'; q.lineWidth = 1.2; q.beginPath(); q.arc(0, 10, 10, Math.PI, 0); for (let k = 0; k < 4; k++) q.quadraticCurveTo(7.5 - k * 5, 6.5, 5 - k * 5, 10); q.closePath(); q.fill(); q.stroke(); q.beginPath(); q.moveTo(0, 8); q.lineTo(0, 19); q.arc(-2, 19, 2, 0, Math.PI); q.stroke(); }
        else if (SKY === 'snow') { q.fillStyle = '#2a4a3a'; q.fillRect(-1.6, -1, 3.2, 3.6); q.fillStyle = cc; q.strokeStyle = 'rgba(20,20,40,.7)'; q.lineWidth = 1; q.beginPath(); q.ellipse(0, 6, 3.3, 4.6, 0, 0, 7); q.fill(); q.stroke(); q.fillStyle = 'rgba(255,255,255,.75)'; q.fillRect(-1.6, 3.6, 1.3, 2.4); BULB.push([x, y + 6, (i + Math.round(a / 60) + 5) % 5]); }
        else if (SKY === 'fire') { q.fillStyle = cc; q.strokeStyle = 'rgba(30,16,44,.75)'; q.lineWidth = 1.1; q.beginPath(); q.moveTo(-6.4, 0); q.lineTo(6.4, 0); q.lineTo(0, 13); q.closePath(); q.fill(); q.stroke(); q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(-4.6, 1.4, 9, 1.8); }
        else { const red = (i + a) % 2; q.fillStyle = '#2a1a10'; q.fillRect(-3.4, 0, 6.8, 2.6); q.fillStyle = GX(q, -8, 8, red ? ['#a82a20', '#ff7a4a', '#a82a20'] : ['#b87a1c', '#ffe08a', '#b87a1c']); q.strokeStyle = '#3a1410'; q.lineWidth = 1.2; q.beginPath(); q.ellipse(0, 10.6, 8.6, 8, 0, 0, 7); q.fill(); q.stroke(); q.fillStyle = '#2a1a10'; q.fillRect(-3.4, 18, 6.8, 2.4); q.fillStyle = '#e8b84a'; q.fillRect(-.8, 20.4, 1.6, 5); BULB.push([x, y + 10, red ? 0 : 1]); }
        q.restore(); } } };
    const bakeTower = () => { if (!IM.bg) return; TWK = TWK || document.createElement('canvas'); TWK.width = (W + PAD * 2) * 2; TWK.height = (TH + PAD * 2) * 2; BULB.length = 0; const q = TWK.getContext('2d'); q.scale(2, 2); q.translate(PAD, PAD); q.imageSmoothingQuality = 'high'; const b = IM.bg, kx = b.width / W, ky = b.height / TH;
      q.drawImage(b, 0, 0, 4 * kx, b.height, -PAD, 0, PAD + 1, TH); q.drawImage(b, b.width - 4 * kx, 0, 4 * kx, b.height, W - 1, 0, PAD + 1, TH); q.drawImage(b, 0, 0, b.width, 4 * ky, 0, -PAD, W, PAD + 1); q.drawImage(b, 0, 0, W, TH);
      q.globalCompositeOperation = 'source-atop'; q.fillStyle = LOOK.tint; q.fillRect(-PAD, -PAD, W + PAD * 2, TH + PAD * 2);
      q.fillStyle = G2(q, 1526, 2100, ['rgba(110,74,34,.26)', 'rgba(130,90,44,.14)', 'rgba(110,60,20,.1)']); q.fillRect(-PAD, 1524, W + PAD * 2, 590); q.fillStyle = 'rgba(40,52,84,.2)'; q.fillRect(-PAD, 630, W + PAD * 2, 230);   // 너무 밝은 사무실 · 임원 층은 조금 눌러 발판이 또렷하게
      q.fillStyle = GX(q, -PAD, W + PAD, ['rgba(10,6,24,.42)', 'rgba(10,6,24,.06)', 'rgba(10,6,24,0)', 'rgba(10,6,24,0)', 'rgba(10,6,24,.06)', 'rgba(10,6,24,.42)']); q.fillRect(-PAD, -PAD, W + PAD * 2, TH + PAD * 2);
      for (const y of SLAB) { q.fillStyle = G2(q, y, y + 44, ['rgba(8,4,20,.42)', 'rgba(8,4,20,0)']); q.fillRect(-PAD, y, W + PAD * 2, 44); }
      const RA = LOOK.ra * .55; q.filter = 'blur(7px)'; for (const [x0, x1, y0, y1] of WIN) { const d = x0 < 400 ? 1 : -1, w = x1 - x0, hh = y1 - y0; q.fillStyle = G2(q, y0, y1 + hh * .5, [`rgba(${LOOK.ray},0)`, `rgba(${LOOK.ray},${RA})`, `rgba(${LOOK.ray},${RA * .6})`, `rgba(${LOOK.ray},0)`]); for (const [a, b2] of [[0, .48], [.52, 1]]) { q.beginPath(); q.moveTo((d > 0 ? x1 : x0) + d * 14 + d * w * a * .7, y0 + hh * .12); q.lineTo((d > 0 ? x1 : x0) + d * 14 + d * w * b2 * .7, y0 + hh * .12); q.lineTo((d > 0 ? x1 : x0) + d * (60 + w * b2 * .9), y1 + hh * .5); q.lineTo((d > 0 ? x1 : x0) + d * (60 + w * a * .9), y1 + hh * .5); q.closePath(); q.fill(); } }
      q.filter = 'none'; q.globalCompositeOperation = 'source-over'; for (const y of SLAB) decor(q, y + 4);
      sign(q, '사장실', 426, 14, 136, 44, 24, '#4a3a22', '#1e160c', '#ffe08a'); sign(q, '임원실', 426, 634, 116, 34, 18, '#f0f2f6', '#aeb6c4', '#2a3040'); sign(q, '부서장실', 426, 926, 120, 34, 18, '#8a5230', '#5a3018', '#ffe8c0'); sign(q, '관리지원팀', 426, 1228, 132, 34, 18, '#ffe48a', '#c8962e', '#3a2408'); sign(q, '지력상사', 426, 1562, 136, 36, 20, '#5a4c40', '#2e251e', '#ffe08a'); };
    /* 줄 전구 · 등불의 빛: 두 장을 번갈아 밝힘 */
    const bakeTwink = () => { TWINK = null; if (!BULB.length) return; const n = BULB.length / SLAB.length, y0 = SLAB[0] - 14; TWINK = (SKY === 'moon' ? [2] : [0, 1]).map(k => { const [kk, q] = cv2(W + PAD * 2, 60); for (let i = 0; i < n; i++) if (k === 2 || (i * 7 + (i >> 1)) % 2 === k) { const b = BULB[i], r = SKY === 'moon' ? 26 : 12; q.globalAlpha = SKY === 'moon' ? .55 : .95; q.drawImage(SKY === 'moon' ? b[2] ? glowG : glowO : ZG[[0, 4, 2, 1, 1][b[2]]], b[0] + PAD - r, b[1] - y0 - r, r * 2, r * 2); } return kk; }); };
    /* 하늘: 세로로 긴 그림을 높이에 따라 밀어 올림(아래 = 저녁, 위 = 별밤) */
    const SKYC = { sunset: ['#050818', '#0e1638', '#23245e', '#5e3678', '#b8506a', '#ff8a52', '#ffcf7a'], rain: ['#060a1a', '#0e1838', '#1c2a4a', '#2e3c58', '#445470', '#5e6e88', '#74849c'], snow: ['#080e2c', '#18265a', '#38488a', '#6874b0', '#9a9ac8', '#ccb8d0', '#f0d6d2'], fire: ['#040516', '#0a0e30', '#181a50', '#2e1f60', '#4c2a6c', '#7c3a68', '#c4605a'], moon: ['#030718', '#071230', '#0d224e', '#163668', '#20507e', '#357290', '#62a0a6'] }[SKY];
    const bakeSky = () => { SKYK = document.createElement('canvas'); SKYK.width = 8; SKYK.height = 1500; let q = SKYK.getContext('2d'); q.fillStyle = G2(q, 0, 1500, SKYC); q.fillRect(0, 0, 8, 1500);
      let [k, x] = cv2(852, 300); CITY = k; const far = { sunset: '#6a3a5e', rain: '#33405a', snow: '#5a648c', fire: '#2c1c48', moon: '#173250' }[SKY], nr = { sunset: '#2c1a36', rain: '#1a2234', snow: '#2e3558', fire: '#150e2c', moon: '#0a1a30' }[SKY];
      for (const [col, base, bw] of [[far, 230, 26], [nr, 170, 36]]) for (let bx = -10; bx < 860;) { const w = bw + rnd() * 40, hh = base * (.45 + rnd() * .6); x.fillStyle = col; x.fillRect(bx, 300 - hh, w, hh); if (rnd() < .4) x.fillRect(bx + w * .4, 300 - hh - 12, 3, 12); if (SKY === 'snow') { x.fillStyle = 'rgba(255,255,255,.8)'; x.fillRect(bx, 300 - hh, w, 3); } x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(bx, 300 - hh, 3, hh);
        for (let wy = 300 - hh + 9; wy < 296; wy += 11) for (let wx = bx + 6; wx < bx + w - 7; wx += 9) if (rnd() < .4) { x.fillStyle = rnd() < .6 ? '#ffcf70' : '#fff0c0'; x.globalAlpha = col === far ? .55 : .95; x.fillRect(wx, wy, 4, 5); x.globalAlpha = 1; } bx += w + 2 + rnd() * 6; }
      const cloud = (cc, w) => { const [k2, q2] = cv2(w, w * .42); q2.fillStyle = cc; for (let i = 0; i < 7; i++) { const u = i / 6; q2.beginPath(); q2.arc(w * (.14 + u * .72), w * (.27 - Math.sin(u * 3.14) * .1), w * (.07 + Math.sin(u * 3.14) * .08), 0, 7); q2.fill(); } q2.fillRect(w * .1, w * .26, w * .8, w * .08); return k2; };
      OBJ.cloud = cloud({ sunset: 'rgba(255,190,150,.7)', rain: 'rgba(120,134,158,.75)', snow: 'rgba(244,238,250,.6)', fire: 'rgba(120,80,140,.5)', moon: 'rgba(130,176,200,.4)' }[SKY], 130);
      const disc = (r, c1, c2, sp) => { const [k3, q3] = cv2(r * 5, r * 5), m = r * 2.5, gr = q3.createRadialGradient(m, m, r * .8, m, m, m); gr.addColorStop(0, c2 + ',.6)'); gr.addColorStop(1, c2 + ',0)'); q3.fillStyle = gr; q3.fillRect(0, 0, r * 5, r * 5); q3.fillStyle = c1; q3.beginPath(); q3.arc(m, m, r, 0, 7); q3.fill(); if (sp) { q3.fillStyle = 'rgba(170,160,130,.4)'; for (const [a, b, rr] of [[-.3, -.2, .22], [.35, .1, .16], [-.05, .45, .2], [.2, -.5, .12]]) { q3.beginPath(); q3.arc(m + a * r, m + b * r, rr * r, 0, 7); q3.fill(); } } return k3; };
      OBJ.sun = disc(30, '#fff0b8', 'rgba(255,170,90'); OBJ.moon = disc(38, '#fff6d8', 'rgba(220,234,255', 1);
      OBJ.fw = ['255,120,150', '255,214,90', '120,220,255', '170,255,150', '220,150,255'].map(rgb => { const [k4, q4] = cv2(120, 120); q4.translate(60, 60); for (let i = 0; i < 18; i++) { q4.rotate(Math.PI / 9); q4.strokeStyle = GX(q4, 8, 56, [`rgba(${rgb},0)`, `rgba(${rgb},.9)`, 'rgba(255,255,255,.95)']); q4.lineWidth = i % 2 ? 2.4 : 1.6; q4.beginPath(); q4.moveTo(8, 0); q4.lineTo(i % 2 ? 54 : 40, 0); q4.stroke(); q4.fillStyle = '#fff'; q4.beginPath(); q4.arc(i % 2 ? 54 : 40, 0, 2.2, 0, 7); q4.fill(); } return k4; }); };
    const STRIP = [[72, 200], [582, 200]], sx = u => u < .5 ? 76 + u * 2 * 192 : 586 + (u * 2 - 1) * 192, SP = Array.from({ length: 46 }, () => ({ u: rnd(), v: rnd(), p: rnd() * 6, s: rnd() })), FWK = []; let fwAt = .6, shAt = 3, shoot = null, boltAt = 4, bolt = 0;

    /* ---------- 발판: 종류 · 너비마다 외곽선과 이름표까지 구워 둠 ---------- */
    const PK = {}, platK = q => { const id = q.type + q.w + (q.stain || 0); if (PK[id]) return PK[id]; const k = pkey(q), im = IM.plat[k], pm = MT.plat[k], ww = q.w * SC, kx = ww / (pm.right[0] - pm.left[0]), w = pm.res[0] * kx, hh = pm.res[1] * KV, lx = pm.left[0] * kx, ex = q.type === 'P07' ? 20 : 0, ty = pm.top[1] * KV + ex; let K, x;
      if (im) { [K, x] = mk(w + 12, hh + 30 + ex); const [E] = edge(im, w, hh, [[4, 'rgba(10,4,20,.12)', 4], [3, 'rgba(10,4,20,.18)', 3], [1.8, INK]]); x.drawImage(E, 0, ex, w + 12, hh + 12); } else { [K, x] = mk(w + 12, hh + 30 + ex); RR(x, lx + 6, ty + 6, ww, 18, 3, q.type === 'P07' ? '#1f8a8a' : '#c08a5a', INK, 2); }
      x.translate(lx + 6, ty + 6); const o = { k: K, w: w + 12, h: hh + 30 + ex, x: lx + 6, y: ty + 6 };
      if (q.stain && IM.obs.O3) { const om = MT.obs.O3, sx2 = ww * (q.stain < 0 ? .3 : .7); x.drawImage(IM.obs.O3, sx2 - om.anchor[0] * KV, -om.anchor[1] * KV + 1, om.res[0] * KV, om.res[1] * KV); x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(sx2 - 12, -1, 9, 1.6); }
      if (q.type === 'P07') { const fx = ww - 12, ph = Math.min(52, ty + 2); x.fillStyle = INK; x.fillRect(fx - 2.4, -ph - 1, 5, ph + 1); x.fillStyle = '#e8edf6'; x.fillRect(fx - 1, -ph, 2, ph); x.fillStyle = '#ffd84a'; x.beginPath(); x.arc(fx, -ph, 3.2, 0, 7); x.fill(); o.pole = ph; }
      const tag = (s, bg, col) => { F(x, 11); const tw = x.measureText(s).width + 14; x.strokeStyle = INK; x.lineWidth = 1.4; for (const d of [-1, 1]) { x.beginPath(); x.moveTo(ww / 2 + d * tw * .3, 17); x.lineTo(ww / 2 + d * tw * .3, 25); x.stroke(); } RR(x, ww / 2 - tw / 2, 23, tw, 17, 4, bg, INK, 1.8); TX(x, s, ww / 2, 32, 11, col); };
      if (q.type === 'P05') { x.lineJoin = 'round'; const crack = (cc, lw) => { x.strokeStyle = cc; x.lineWidth = lw; for (const u of [.2, .46, .74]) { x.beginPath(); x.moveTo(ww * u, 1); x.lineTo(ww * u + 5, 6); x.lineTo(ww * u - 2, 10); x.lineTo(ww * u + 6, 15); x.lineTo(ww * u + 1, 20); x.stroke(); } }; crack('#3a1c0a', 3.2); crack('#1a0a04', 1.4); tag('무너짐', '#ff9a3a', '#3a1404');
        const [G1, y] = mk(ww + 20, 34); y.translate(10, 8); y.lineJoin = 'round'; for (const [cc, lw] of [['rgba(255,120,30,.35)', 7], ['rgba(255,170,50,.9)', 3], ['#fff2c0', 1.2]]) { y.strokeStyle = cc; y.lineWidth = lw; for (const u of [.2, .46, .74]) { y.beginPath(); y.moveTo(ww * u, 1); y.lineTo(ww * u + 5, 6); y.lineTo(ww * u - 2, 10); y.lineTo(ww * u + 6, 15); y.lineTo(ww * u + 1, 20); y.stroke(); } } o.crk = G1; }
      if (q.type === 'P06' || q.stain) tag('미끄럼', '#8adcff', '#0c2c44');
      return PK[id] = o; };
    const OK = {}, obsK = id => OK[id] || (OK[id] = (() => { const im = IM.obs[id], om = MT.obs[id]; if (!im) return null; const [k] = edge(im, om.res[0] * KV, om.res[1] * KV, [[3.6, 'rgba(255,70,40,.5)'], [2.8, 'rgba(255,96,60,.9)'], [1.5, INK]]); return { k, w: om.res[0] * KV + 12, h: om.res[1] * KV + 12, ax: om.anchor[0] * KV + 6, ay: om.anchor[1] * KV + 6 }; })());
    /* 낙하산 · 깃발 · 문패 · 화면 단추 */
    const CHUTE = (() => { const [k, q] = cv2(140, 128); q.strokeStyle = 'rgba(50,40,60,.9)'; q.lineWidth = 1.5; for (const [a, b] of [[12, 62], [44, 66], [96, 74], [128, 78]]) { q.beginPath(); q.moveTo(a, 58); q.lineTo(b, 126); q.stroke(); }
      const seg = [[8, 40], [40, 70], [70, 100], [100, 132]]; seg.forEach(([a, b], i) => { q.beginPath(); q.moveTo(70, 5); q.quadraticCurveTo(a < 70 ? a - (i ? 0 : 6) : lerp(70, a, .9), 14, a, 60); q.quadraticCurveTo((a + b) / 2, 48, b, 60); q.quadraticCurveTo(b > 70 ? b + (i === 3 ? 6 : 0) : lerp(70, b, .9), 14, 70, 5); q.closePath(); q.fillStyle = G2(q, 5, 60, i % 2 ? ['#fff', '#d4dcf0'] : ['#7ec4ff', '#2f6ae0']); q.fill(); q.strokeStyle = INK; q.lineWidth = 2.2; q.lineJoin = 'round'; q.stroke(); });
      RR(q, 42, 25, 56, 20, 5, '#fff7e0', INK, 2); TX(q, '인사팀', 70, 36, 13, '#1f3a8a'); return k; })();
    const btnOf = (s, on) => { const [k, q] = cv2(166, 118); q.translate(8, 6); q.fillStyle = 'rgba(0,0,0,.35)'; q.beginPath(); q.roundRect(0, 6, 150, 100, 16); q.fill(); const dy = on ? 4 : 0; RR(q, 0, dy, 150, 98, 16, G2(q, dy, dy + 98, on ? ['#fff0a0', '#f6c33a', '#d8901a'] : ['#ffffff', '#ece6da', '#c8c0b4']), '#241C1A', 3); q.strokeStyle = 'rgba(255,255,255,.8)'; q.lineWidth = 2; q.beginPath(); q.roundRect(4, dy + 4, 142, 90, 12); q.stroke();
      q.save(); q.translate(75, 36 + dy); if (s === 'L') q.scale(-1, 1); q.beginPath(); q.moveTo(-14, -21); q.lineTo(20, 0); q.lineTo(-14, 21); q.closePath(); q.fillStyle = on ? '#b8401a' : '#3a3040'; q.fill(); q.lineJoin = 'round'; q.strokeStyle = '#16101a'; q.lineWidth = 3; q.stroke(); q.restore(); TX(q, s === 'L' ? '왼쪽' : '오른쪽', 75, 70 + dy, 15, '#241C1A'); TX(q, s === 'L' ? 'A / ←' : 'D / →', 75, 87 + dy, 11, 'rgba(36,28,26,.7)'); return k; };
    let BT = {}, HUD = null, hudKey = '', DOORS = null, MON = null, FLOORK = null; const SCR = {};
    const bakeUi = () => { BT = { L0: btnOf('L', 0), L1: btnOf('L', 1), R0: btnOf('R', 0), R1: btnOf('R', 1) }; hudKey = ''; LAB.clear(); let q; [DOORS, q] = cv2(100, 40); sign(q, '사장실', 50, 5, 88, 26, 15, '#4a3a22', '#1e160c', '#ffe08a');
      [MON, q] = cv2(130, 118); q.translate(8, 6); q.fillStyle = 'rgba(8,4,16,.35)'; q.beginPath(); q.roundRect(3, 6, 114, 104, 9); q.fill(); RR(q, 0, 0, 114, 104, 9, G2(q, 0, 104, ['#7a6a4a', '#3a2e1e']), '#1a120a', 3); q.strokeStyle = 'rgba(255,230,160,.6)'; q.lineWidth = 1.4; q.beginPath(); q.roundRect(3, 3, 108, 98, 7); q.stroke(); q.fillStyle = '#0a0d14'; q.fillRect(6, 6, 102, 92);
      for (const [n, cs] of [['blue', ['#5a8ac8', '#223f70']], ['gold', ['#e8b04a', '#8a4a16']], ['red', ['#c4504a', '#5a1820']]]) { const [k, y] = cv2(98, 88); y.fillStyle = G2(y, 0, 88, cs); y.fillRect(0, 0, 98, 88); y.fillStyle = 'rgba(255,255,255,.08)'; for (let x = 4; x < 98; x += 20) y.fillRect(x, 0, 10, 88); SCR[n] = k; }
      [FLOORK, q] = cv2(W + PAD * 2, 90); q.fillStyle = G2(q, 0, 90, ['#b07c4c', '#8a5834', '#6a4024']); q.fillRect(0, 0, 900, 90); q.fillStyle = '#e0b47c'; q.fillRect(0, 0, 900, 4); q.fillStyle = 'rgba(40,20,8,.6)'; q.fillRect(0, 4, 900, 2.4); q.fillStyle = 'rgba(40,20,8,.28)'; for (let y = 22; y < 90; y += 18) q.fillRect(0, y, 900, 1.6); for (let x = 0; x < 900; x += 74) for (let r = 0; r < 4; r++) q.fillRect(x + (r % 2) * 37, 6 + r * 18, 1.6, 18); };
    /* 계기판: 값이 바뀔 때만 다시 그림 */
    const chuteIc = (q, x, y, on) => { q.globalAlpha = on ? 1 : .3; q.strokeStyle = '#dff0ff'; q.lineWidth = 1.2; q.beginPath(); q.moveTo(x - 8, y); q.lineTo(x, y + 10); q.lineTo(x + 8, y); q.stroke(); q.beginPath(); q.arc(x, y, 8.6, Math.PI, 0); q.closePath(); q.fillStyle = on ? '#5ab0ff' : '#8a90a0'; q.fill(); q.strokeStyle = '#0e1a30'; q.lineWidth = 1.5; q.stroke(); q.fillStyle = '#fff'; q.beginPath(); q.arc(x, y, 3.4, Math.PI, 0); q.fill(); q.globalAlpha = 1; };
    const metal = (q, y0, y1, ri) => { const p = RC[ri].split(',').map(Number), m = k => `rgb(${p.map(v => Math.round(cl(k > 0 ? v + (255 - v) * k : v * (1 + k), 0, 255))).join(',')})`; return G2(q, y0, y1, [m(.55), m(.05), m(-.18), m(.2)]); };
    const RMAX = c.relax ? CF.RELAXED_RECOVERY_COUNT : CF.NORMAL_RECOVERY_COUNT;
    const bakeHud = () => { if (!HUD) HUD = cv2(W, 90); const [k, q] = HUD, im = staffImg(SID), bs = STAFF_FULL[SID].bust; q.clearRect(0, 0, W, 90); const glass = (x, y, w, hh) => { q.fillStyle = 'rgba(0,0,0,.3)'; q.beginPath(); q.roundRect(x + 1, y + 4, w, hh, 13); q.fill(); RR(q, x, y, w, hh, 13, G2(q, y, y + hh, ['rgba(54,46,76,.95)', 'rgba(22,17,34,.95)']), '#0e0a18', 2.4); q.strokeStyle = 'rgba(255,255,255,.2)'; q.lineWidth = 1.3; q.beginPath(); q.roundRect(x + 2.6, y + 2.6, w - 5.2, hh - 5.2, 11); q.stroke(); };
      glass(10, 6, 214, 76); RR(q, 17, 12, 64, 64, 8, metal(q, 12, 76, hudRank), '#0e0a18', 2); q.save(); q.beginPath(); q.roundRect(20, 15, 58, 58, 5); q.clip(); q.fillStyle = G2(q, 15, 73, ['#dfeaf8', '#9db4d2']); q.fillRect(20, 15, 58, 58); q.imageSmoothingQuality = 'high'; if (im.complete && im.naturalWidth) q.drawImage(im, bs[0], bs[1], bs[2], bs[2], 20, 16, 58, 58); q.restore();
      RR(q, 90, 13, 126, 32, 8, metal(q, 13, 45, hudRank), '#0e0a18', 2.4); q.strokeStyle = 'rgba(255,255,255,.55)'; q.lineWidth = 1.2; q.beginPath(); q.roundRect(93, 16, 120, 26, 5); q.stroke(); for (const x of [97.5, 208.5]) { q.fillStyle = 'rgba(30,16,20,.5)'; q.beginPath(); q.arc(x, 29, 1.7, 0, 7); q.fill(); } TX(q, CLIMB_RANKS[hudRank], 153, 30, 19, '#1d1420');
      for (let i = 0; i < RMAX; i++) chuteIc(q, 102 + i * 22, 60, i < WD.recov); TX(q, WD.recov ? `구제 ${WD.recov}번 남음` : '구제 없음', 110 + RMAX * 22 - 10, 63, 12, WD.recov ? '#bfe2ff' : '#ff9a8a', 'left');
      glass(236, 6, 380, 62); const left = N - WD.best, hot = last5 && left > 0; TX(q, hot ? `사장실까지 ${left}층!` : `승진 진행 ${WD.best} / ${N}층`, 426, 24, hot ? 18 : 16, hot ? '#ffd84a' : '#fff'); const cell = 352 / N; q.fillStyle = 'rgba(0,0,0,.45)'; q.beginPath(); q.roundRect(248, 38, 356, 18, 5); q.fill();
      for (let i = 1; i <= N; i++) { const x = 250 + (i - 1) * cell, on = i <= WD.best, cp = map.checkpoints.includes(i); q.fillStyle = on ? cp ? '#4fe0d2' : `rgb(${RC[rankAt(i)]})` : i === N ? 'rgba(255,208,90,.5)' : cp ? 'rgba(79,224,210,.5)' : 'rgba(255,255,255,.13)'; q.fillRect(x + .5, 40, cell - 1.2, 14); if (on) { q.fillStyle = 'rgba(255,255,255,.4)'; q.fillRect(x + .5, 41, cell - 1.2, 4); } }
      glass(628, 6, 214, 62); TX(q, '남은 시간', 672, 37, 12, 'rgba(255,253,248,.75)'); return k; };
    const plaqueOf = (s, sub, ri, st) => { const PW = sub ? 310 : 236, [k, q] = cv2(PW + 20, 84); q.translate(10, 4); q.strokeStyle = '#2a2230'; q.lineWidth = 3; for (const x of [60, PW - 60]) { q.beginPath(); q.moveTo(x, 0); q.lineTo(x, 14); q.stroke(); q.strokeStyle = '#c8ccd8'; q.lineWidth = 1.2; q.stroke(); q.strokeStyle = '#2a2230'; q.lineWidth = 3; } q.fillStyle = 'rgba(10,4,20,.35)'; q.beginPath(); q.roundRect(3, 17, PW - 6, 58, 12); q.fill();
      const face = st === 'teal' ? G2(q, 12, 70, ['#a8fff2', '#3cc8bc', '#1f8f8a', '#48d0c4']) : st === 'blue' ? G2(q, 12, 70, ['#d4ecff', '#6ab0f4', '#3a78cc', '#80bcf6']) : metal(q, 12, 70, ri); RR(q, 0, 12, PW, 58, 12, face, '#1a1020', 3.4); q.strokeStyle = 'rgba(255,255,255,.7)'; q.lineWidth = 1.6; q.beginPath(); q.roundRect(5, 17, PW - 10, 48, 8); q.stroke(); for (const x of [14, PW - 14]) for (const y of [26, 56]) { q.fillStyle = '#5a4a3a'; q.beginPath(); q.arc(x, y, 2.6, 0, 7); q.fill(); q.fillStyle = 'rgba(255,255,255,.7)'; q.fillRect(x - 1.4, y - 1.6, 1.6, 1.4); }
      OT(q, s, PW / 2, sub ? 35 : 42, FX.fitPx(q, s, PW - 46, sub ? 24 : 28), '#fff', 6); if (sub) TX(q, sub, PW / 2, 57, 12.5, '#1d1420'); return k; };
    const bandOf = (s, sub, zi) => { const [k, q] = cv2(420, 32); q.fillStyle = GX(q, 0, 420, ['rgba(10,6,20,0)', 'rgba(10,6,20,.86)', 'rgba(10,6,20,.86)', 'rgba(10,6,20,0)']); q.fillRect(0, 2, 420, 26); q.fillStyle = GX(q, 0, 420, [`rgba(${ZC[zi]},0)`, `rgba(${ZC[zi]},1)`, `rgba(${ZC[zi]},0)`]); q.fillRect(0, 1, 420, 2); q.fillRect(0, 27, 420, 2); F(q, 16); const w1 = q.measureText(s).width; F(q, 12); const w2 = q.measureText(sub).width, x0 = 210 - (w1 + 10 + w2) / 2; TX(q, s, x0, 16, 16, `rgb(${ZC[zi]})`, 'left'); TX(q, sub, x0 + w1 + 10, 16.5, 12, '#fff', 'left'); return k; };

    /* ---------- 좌표 · 입자(세로는 건물 기준이라 화면이 올라가면 함께 내려감) ---------- */
    const SX = x => Math.round(x * 8) / 2, SY = y => Math.round((y - cam) * 8) / 2, wy = y => y * SC, camPx = () => cam * SC;
    const camR = () => cl((CAM0 - cam) / (CAM0 - CAMT)) * 18, piece = (r, R, V) => { for (let i = 1; i < R.length; i++) if (r <= R[i]) return lerp(V[i - 1], V[i], (r - R[i - 1]) / (R[i] - R[i - 1])); return V[V.length - 1]; };
    const BG_R = [0, 6.5, 10.5, 14.5, 18], BG_O = [-52, 476, 776, 1076, 1552];   // 구역 가운데에 있을 때 그 구역 벽이 화면 가운데
    const addP = p => { if (parts.length < 170) { p.t = 0; parts.push(p); } };
    const dust = (x, y, n, sp, s = 7) => { for (let i = 0; i < n; i++) { const d = i % 2 ? 1 : -1; addP({ k: 'g', x: x + d * 6, y: y - 2, vx: d * sp * (.5 + Math.random()), vy: -rand(4, 26), s: s * (.7 + Math.random() * .7), life: .34 + Math.random() * .24 }); } };
    const stars = (x, y, im, n, sp, s, life, up2 = 40) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = sp * (.3 + Math.random() * .7); addP({ k: 's', im, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up2, s: s * (.6 + Math.random() * .8), life: life * (.7 + Math.random() * .6), ph: Math.random() * 6 }); } };
    const papers = (x, y, n, sp, spread = 20) => { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + rand(-1.1, 1.1), v = sp * (.45 + Math.random() * .7); addP({ k: 'p', im: PAPER[i % 3], x: x + rand(-spread, spread), y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, vr: rand(-6, 6), life: rand(.9, 1.5), ph: Math.random() * 6 }); } };
    const drops = (x, y, n) => { for (let i = 0; i < n; i++) addP({ k: 'w', x: x + rand(-14, 14), y, vx: rand(-110, 110), vy: -rand(50, 150), s: rand(1.6, 3), life: rand(.35, .55) }); };
    const ring = (x, y, k, r, dur, flat = .3) => { if (rings.length < 14) rings.push({ x, y, k, r, dur, flat, t: 0 }); }, beam = (x, y, k, w, hh, dur, a = .9) => { if (beams.length < 6) beams.push({ x, y, k, w, h: hh, dur, a, t: 0 }); };
    const stepFx = dt => { for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; if ((p.t += dt) > p.life) { parts.splice(i, 1); continue; } if (p.k === 'g') p.vx *= 1 - 4 * dt; else if (p.k === 'p') { p.vx *= 1 - 1.4 * dt; p.vy += (p.vy < 110 ? 420 : -160) * dt; p.r += p.vr * dt; p.x += Math.sin(p.t * 7 + p.ph) * 30 * dt; } else { p.vy += (p.k === 's' ? 150 : 520) * dt; p.vx *= .985; if (p.vr) p.r += p.vr * dt; } p.x += p.vx * dt; p.y += p.vy * dt; }
      for (let i = rings.length - 1; i >= 0; i--) if ((rings[i].t += dt) > rings[i].dur) rings.splice(i, 1); for (let i = beams.length - 1; i >= 0; i--) if ((beams[i].t += dt) > beams[i].dur) beams.splice(i, 1); for (const P of PS) { P.t += dt; P.pop += dt; } };
    const drawParts = () => { const cy = camPx(); let drop = false;
      for (const p of parts) { const u = p.t / p.life, y = p.y - cy; if (y < -40 || y > H + 60) continue; if (p.k === 'w') { drop = true; continue; } g.globalAlpha = p.k === 'g' ? (1 - u) * .85 : Math.min(1, (1 - u) * 2.2);
        if (p.k === 'g') { const s = p.s * (1 + u * 1.3); g.drawImage(dustK, p.x - s, y - s, s * 2, s * 2); } else if (p.k === 's') { const s = p.s * (.75 + .25 * Math.sin(p.t * 22 + p.ph)) * (1 - u * .4); g.drawImage(p.im, p.x - s, y - s, s * 2, s * 2); }
        else { g.save(); g.translate(p.x, y); g.rotate(p.r); if (p.k === 'p') { g.scale(1, .4 + .6 * Math.abs(Math.cos(p.t * 5 + p.ph))); g.drawImage(p.im, -7, -9, 14, 18); } else g.drawImage(p.im, p.sx * 2, 0, p.sw * 2, p.ih * 2, -p.sw / 2, -p.ih / 2, p.sw, p.ih); g.restore(); } }
      g.globalAlpha = 1; if (!drop) return; g.fillStyle = '#6a3c1c'; g.strokeStyle = 'rgba(255,240,220,.85)'; g.lineWidth = .8; g.beginPath(); for (const p of parts) if (p.k === 'w') { const y = p.y - cy, s = p.s * (1 - p.t / p.life * .5); g.moveTo(p.x + s, y); g.arc(p.x, y, s, 0, 7); } g.fill(); g.stroke(); };
    const drawRings = () => { const cy = camPx(); for (const r of rings) { const u = r.t / r.dur, s = r.r * (.3 + .7 * ease(u)); g.globalAlpha = 1 - u; g.drawImage(r.k, r.x - s, r.y - cy - s * r.flat, s * 2, s * 2 * r.flat); } g.globalAlpha = 1; };
    const drawBeams = () => { if (!beams.length) return; const cy = camPx(); add2(true); for (const b of beams) { const u = b.t / b.dur, w = b.w * (.5 + .5 * back(u * 4)); g.globalAlpha = b.a * Math.min(1, u * 8) * (1 - u); g.drawImage(b.k, b.x - w / 2, b.y - cy - b.h, w, b.h); } g.globalAlpha = 1; add2(false); };

    /* ---------- 떨어진 까닭과 요령 ---------- */
    const TIPS = { O1: ['떨어지는 서류에 맞아', '붉은 빛이 내려온 자리는 서류가 떨어지니 비켜서 밟으세요.'], O5: ['떨어지는 파일철에 맞아', '붉은 빛이 내려온 자리는 파일철이 떨어지니 비켜서 밟으세요.'], O2: ['날아온 결재 봉투에 밀려', '붉은 줄이 보이면 봉투가 지나간 뒤에 올라가세요.'], O4: ['복사용지 상자에 밀려', '상자가 없는 쪽 끝을 밟으세요.'], O8: ['회의자료 더미에 밀려', '더미가 없는 쪽 끝을 밟으세요.'], O6: ['흔들리는 사원증에 맞아', '사원증이 반대쪽으로 흔들릴 때 올라가세요.'], O7: ['튀어나온 서랍에 밀려', '서랍이 덜컹거리는 벽에서 떨어져 뛰세요.'],
      P05: ['오래된 선반이 무너져', '금 간 선반은 밟은 뒤 곧바로 다음 층으로 가세요.'], P06: ['커피 얼룩에 미끄러져', '미끄럼 발판에서는 미끄러지는 반대쪽을 살짝 누르세요.'], mv: ['움직이는 발판을 놓쳐', '화살 빛이 흐르는 쪽으로 조금 앞서 뛰세요.'], no: ['발판을 벗어나', '다음 발판 가운데로 간 뒤 손을 떼면 안전합니다.'] };
    const whyFall = () => { const on = WD.plats[WD.p.on], nx = WD.plats[Math.min(N, WD.p.on + 1)]; return TIPS[lastHit && t - lastHit.t < 1.7 ? lastHit.id : on.type === 'P05' && on.gone > 0 ? 'P05' : (on.type === 'P06' || on.stain) && t - landT < 1.7 ? 'P06' : nx.v ? 'mv' : 'no']; };

    /* ---------- 끝: 도착(최종 발판 착지 순간 확정) · 추락(구제 없을 때 그 순간 확정) · 시간 초과 ---------- */
    const fin = () => { c.pause(true); resetInput(); stopAmb(); cv.classList.add(FX.FIN); hudRank = WD.rankI; hudKey = ''; plaque = band = combK = null; hs = 0; };
    const win = () => { if (done) return; done = 'win'; endT = t; fin(); CLIMB_FAILS = 0; WD.p.y = goal.y; winCam = cam; hudRank = CLIMB_RANKS.length - 1; plateT = t; hudKey = '';
      const x = SX(WD.p.x), y = wy(goal.y); FX.shake(3); ring(x, y, RING[10], 150, .6); ring(x, y, RING[9], 90, .45); beam(x, y, BEAM.gold, 150, 460, 1.1); stars(x, y - 20, STAR[10], 22, 260, 9, 1);
      c.after(150, () => SND.door()); c.after(420, () => { SND.win(); FX.flash2('ok'); FX.party(SX(goal.x + goal.w / 2), 210, 60); }); c.after(1000, () => FX.party(180, 120, 40)); c.after(1250, () => { SND.stamp(); FX.shake(4); }); c.after(1450, () => FX.party(672, 120, 40));
      c.after(3100, () => { if (!c.over) c.win(); }); };
    const lose = kd => { if (done) return; done = 'fail'; kind = kd; endT = t; [reason, tip] = kd === 'time' ? ['제한 시간이 다 되어', '제자리에서 헛뛰지 말고, 한 번 뛸 때마다 한 층씩 올라가세요.'] : whyFall(); fin(); CLIMB_FAILS++;
      const rk = CLIMB_RANKS[WD.rankI]; why = kd === 'time' ? `시간이 다 됐습니다. ${WD.best}층 ${rk}까지, 사장실은 ${N - WD.best}층 더 위입니다.\n${tip}` : `${WD.best}층 ${rk}까지 오르고 ${reason} 떨어졌습니다.\n${tip}`; card = cardOf();
      if (kd === 'time') { SND.time(); FX.shake(3); } else { SND.fail(); FX.flash2('bad'); c.after(420, () => { SND.thud(); FX.shake(8); const x = cl(SX(WD.p.x), 60, W - 60); papers(x, wy(cam) + H, 26, 620, 60); dust(x, wy(cam) + H - 6, 10, 200, 16); }); }
      c.after(1500, () => SND.paper()); c.after(3300, () => { if (!c.over) c.fail(why); }); };
    const wrap = (q, s, x, y, w, px, col, lh) => { F(q, px); let ln = '', n = 0; for (const wd of s.split(' ')) { if (ln && q.measureText(ln + ' ' + wd).width > w) { TX(q, ln, x, y + n * lh, px, col, 'left'); n++; ln = wd; } else ln = ln ? ln + ' ' + wd : wd; } TX(q, ln, x, y + n * lh, px, col, 'left'); return n + 1; };
    const CB = { x: 36, y: 66, w: 150, h: 286 };   // 실패 그림 속 건물 자리
    const cardOf = () => { const [k, q] = cv2(584, 396), tm = kind === 'time'; q.translate(8, 6); q.fillStyle = 'rgba(8,2,12,.45)'; q.beginPath(); q.roundRect(4, 9, 568, 378, 16); q.fill(); RR(q, 0, 0, 568, 378, 16, G2(q, 0, 378, ['#fffaf0', '#f1e2c8']), '#2a1420', 4);
      q.save(); q.beginPath(); q.roundRect(2, 2, 564, 374, 14); q.clip(); q.fillStyle = G2(q, 0, 40, tm ? ['#6a7cc0', '#38467e'] : ['#ea5a50', '#a82626']); q.fillRect(0, 0, 568, 40); q.fillStyle = 'rgba(255,255,255,.2)'; q.fillRect(0, 2, 568, 10); q.fillStyle = G2(q, 40, 360, SKYC.slice(1, 6)); q.fillRect(0, 40, 236, 338); q.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 24; i++) q.fillRect(rnd() * 232, 46 + rnd() * 120, 1.6, 1.6); q.fillStyle = '#3a3448'; q.fillRect(0, 352, 236, 30); q.fillStyle = '#5a5268'; q.fillRect(0, 352, 236, 3); q.restore();
      TX(q, tm ? '시간 끝! 0.0초' : '아래로 떨어졌습니다', 284, 22, 19, '#fff'); const b = CB, fh = b.h / N; q.fillStyle = 'rgba(0,0,0,.3)'; q.fillRect(b.x + 5, b.y + 5, b.w, b.h);
      for (let i = 1; i <= N; i++) { const y = b.y + b.h - i * fh, on = i <= WD.best, zi = climbZoneOf(i, N); q.fillStyle = on ? ZH[zi] : '#3a3a4e'; q.fillRect(b.x, y, b.w, fh + .5); q.fillStyle = on ? '#fff0b0' : 'rgba(160,170,200,.28)'; for (let j = 0; j < 9; j++) q.fillRect(b.x + 9 + j * 15.4, y + fh * .24, 9, fh * .5); if (i > 1 && climbZoneOf(i - 1, N) !== zi) { q.fillStyle = '#f2d890'; q.fillRect(b.x - 3, y + fh - 1.4, b.w + 6, 2.8); } }
      for (const cp of map.checkpoints) { const y = b.y + b.h - cp * fh; q.fillStyle = cp <= WD.best ? '#3cc8bc' : '#6a7080'; q.strokeStyle = INK; q.lineWidth = 1.2; q.beginPath(); q.moveTo(b.x, y); q.lineTo(b.x - 13, y + 4); q.lineTo(b.x, y + 8); q.closePath(); q.fill(); q.stroke(); }
      q.strokeStyle = INK; q.lineWidth = 3; q.strokeRect(b.x, b.y, b.w, b.h); RR(q, b.x - 7, b.y - 7, b.w + 14, 9, 2, '#c89a2e', INK, 2); sign(q, '사장실', b.x + b.w / 2, b.y - 17, 66, 18, 11.5, '#4a3a22', '#1e160c', '#ffe08a');
      const X = 256; TX(q, `${WD.best}층`, X, 74, 34, '#b8402f', 'left'); F(q, 34); const w1 = q.measureText(`${WD.best}층`).width; TX(q, `/ ${N}층`, X + w1 + 8, 80, 17, '#6a5648', 'left');
      RR(q, 452, 56, 98, 32, 8, metal(q, 56, 88, WD.rankI), INK, 2.4); TX(q, CLIMB_RANKS[WD.rankI], 501, 73, 18, '#1d1420'); TX(q, `사장실까지 ${N - WD.best}층 남음`, X, 106, 13.5, '#5a4638', 'left');
      const box = (y, hh, lb, bg, col, s) => { RR(q, X, y, 294, hh, 9, '#fffef8', '#d8c4a4', 2); RR(q, X + 8, y + 9, 54, 20, 6, bg, INK, 1.6); TX(q, lb, X + 35, y + 19.6, 12, '#fff'); wrap(q, s, X + 72, y + 19.5, 212, 13.5, col, 19); };
      box(122, 52, tm ? '결과' : '이유', '#c8403a', '#3a2620', tm ? reason + ' 멈췄습니다.' : reason + ' 떨어졌습니다.'); box(181, 58, '요령', '#2f8a5a', '#24402e', tip);
      const st2 = (y, a, b2) => { RR(q, 356, y, 72, 40, 8, 'rgba(255,255,255,.75)', '#d8c4a4', 2); TX(q, a, 392, y + 12, 11.5, '#8a7460'); TX(q, b2, 392, y + 28, 15, '#3a2620'); }; st2(262, '승진', stats.promos + '번'); st2(310, '최고 연속', combMax + '층'); return k; };

    /* ---------- 사건 처리(물리 · 장애물 · 진행이 남긴 것) ---------- */
    /* 벽에 거는 표지의 가로 자리: 곧 지나갈 발판(움직이는 폭 · 이름표 · 장애물 포함)과 가장 덜 겹치는 곳. 앞의 것이 기본 자리 */
    const clearX = (w, y0, y1, xs, busy) => { const on = WD.plats[WD.p.on]; let bx = xs[0], bc = 1e9; for (const x of xs) { let cost = Math.abs(x - xs[0]) * .06; const l = x - w / 2, r = x + w / 2, hit = (a, b) => Math.max(0, Math.min(r, b) - Math.max(l, a));
      for (let i = WD.p.on + 1; i <= Math.min(N, WD.p.on + 7); i++) { const q = WD.plats[i], Y = 304 + (q.y - on.y) * SC; if (Y - (i === N ? 200 : 34) > y1 || Y + 126 < y0) continue; const a = (q.v ? q.xa : q.x) * SC, b = ((q.v ? q.xb : q.x) + q.w) * SC, m = i === N ? 0 : 8; cost += hit(a - m, b + m); }
      if (busy) cost += hit(busy[0], busy[1]) * 3; if (cost < bc) { bc = cost; bx = x; } } return bx; };
    const showPlaque = (s, sub, ri, st) => { if (plaque && plaque.rank != null) hudRank = plaque.rank; const pw = sub ? 310 : 236, y0 = st === 'blue' ? 68 : 104; plaque = { x: clearX(pw, y0 + 12, y0 + 78, [426, 330, 520, 236, 616, 166, 686]), s, sub, ri, st, k: plaqueOf(s, sub, ri, st), t: 0, at: t, dur: st ? 1.25 : 1.15, rank: st ? null : ri }; };
    const showBand = (s, sub, zi) => { const b = combK && t - combT < 1.15 && comb >= 3; band = { x: started && WD.best ? clearX(250, 72, 104, [426, 380, 500, 580, 660], b ? [combX - 78, combX + 78] : null) : 426, k: bandOf(s, sub, zi), t: 0 }; };
    const onLand = e => { const p = WD.p, q = WD.plats[e.i], P = PS[e.i], x = SX(p.x), y = wy(q.y), fresh = e.i > seenBest, ri = WD.rankI, slip = e.type === 'P06' || q.stain; landT = t; stats.lands++; stepAlt ^= 1; P.t = 0; P.amp = fresh ? 8 : 5;
      dust(x, y, fresh ? 8 : 5, fresh ? 120 : 80, fresh ? 8 : 6); ring(x, y, fresh ? RING[ri] : RINGD, fresh ? 54 + ri * 5 : 40, fresh ? .42 : .3);
      if (fresh) { if (ri >= 5) ring(x, y, RING[ri], 34 + ri * 3, .3); stars(x, y - 4, STAR[ri], 3 + Math.floor(ri * .8), 90 + ri * 14, 4 + ri * .4, .5); comb = WD.t - newT <= 1 ? comb + 1 : 1; newT = WD.t; combMax = Math.max(combMax, comb); seenBest = e.i;
        if (comb >= 3) { combT = t; combK = lab(`연속 ${comb}층!`, comb >= 20 ? 24 : comb >= 10 ? 22 : 19, comb >= 20 ? '#ffd84a' : comb >= 10 ? '#ffa066' : '#9fe8ff'); combX = clearX(150, 74, 112, [735, 590, 330, 126], band ? [band.x - 125, band.x + 125] : null); if (comb % 5 === 0) { SND.combo(comb); for (const s of [-1, 1]) stars(x + s * 16, y - 30, STAR[ri], 5, 200, 7, .7); FX.shake(1.6); } } }
      else if (WD.t - newT > 1) comb = 0;
      if (slip) { SND.slide(); drops(x, y - 2, 9); } if (e.type === 'P04') SND.cart(); else if (['P02', 'P03', 'P07', 'P08'].includes(e.type)) { SND.metal(); if (e.type === 'P03') stars(x, y, STARR, 4, 130, 4, .35); } else SND.wood();
      if (e.type === 'P05') { SND.creak(); for (let i = 0; i < 5; i++) addP({ k: 'g', x: SX(q.x) + Math.random() * q.w * SC, y: y + 18, vx: 0, vy: 40, s: 4, life: .5 }); } SND.jump(fresh ? comb : 0);
      if (fresh && e.i < N && N - e.i <= 5) { if (!last5) { last5 = true; showBand('마지막 5층!', '사장실이 눈앞입니다', 4); sweepT = t; sweepC = 4; } SND.drum(5 - (N - e.i)); FX.shake(1.2); } };
    const onEvent = e => {
      const p = WD.p;
      if (e.k === 'land') onLand(e);
      else if (e.k === 'crumble') { stats.crumbles++; const q = WD.plats[e.i], K = platK(q), n = 6, sw = (K.w - 12) / n; SND.crash(); for (let i = 0; i < n; i++) addP({ k: 'b', im: K.k, ih: K.y + 24, sx: 6 + i * sw, sw, x: SX(q.x) - K.x + 6 + (i + .5) * sw, y: wy(q.y) + 10, vx: (i - 2.5) * 34 + rand(-20, 20), vy: -rand(40, 150), r: 0, vr: rand(-6, 6), life: .95 }); dust(SX(q.x + q.w / 2), wy(q.y) + 10, 12, 150, 11); FX.shake(1.4); }
      else if (e.k === 'restore') { PS[e.i].pop = 0; const q = WD.plats[e.i]; stars(SX(q.x + q.w / 2), wy(q.y), STARR, 6, 120, 5, .5); }
      else if (e.k === 'warn') { stats.warns++; SND.warn(); }
      else if (e.k === 'drop') (e.id === 'O5' ? SND.binder : SND.paper)();
      else if (e.k === 'fly') SND.paper();
      else if (e.k === 'drawer') SND.binder();
      else if (e.k === 'hit') { stats.hits++; hitT = t; lastHit = { id: e.id, t }; SND.oops(); FX.shake(4.5); hs = .07; const x = SX(p.x), y = wy(p.y) - 30; ring(x, y, RINGR, 56, .36, 1); stars(x, y, STARR, 9, 220, 7, .6); if (['O1', 'O2', 'O5', 'O8', 'O6'].includes(e.id)) papers(x, y, 5, 260, 6); else dust(x, y, 6, 120, 9); }
      else if (e.k === 'promote') { const ri = CLIMB_RANKS.indexOf(e.rank), x = SX(p.x), y = wy(p.y); stats.promos++; stats.ranks.push(e.rank); promoT = t; if (e.i === N) return; SND.promote(ri); showPlaque(`${e.rank} 승진!`, '', ri); beam(x, y, ri >= 6 ? BEAM.gold : rbeam(ri), 96 + ri * 5, 420, .95); ring(x, y, RING[ri], 120 + ri * 6, .6); ring(x, y - 28, RING[ri], 70, .45, 1); stars(x, y - 26, STAR[ri], 12 + ri, 230, 8, .9); if (ri >= 5) papers(x, y - 20, 5, 330, 10); }
      else if (e.k === 'checkpoint') { stats.cps++; const q = WD.plats[e.i], x = SX(q.x + q.w) - 12, y = wy(q.y); PS[e.i].pop = 0; SND.checkpoint(); beam(SX(q.x + q.w / 2), y, BEAM.teal, q.w * SC + 30, 440, 1.2, .8); ring(SX(p.x), y, RINGT, 130, .6); stars(x, y - 40, STARR, 10, 170, 7, .8);
        if (plaque && plaque.at === t) { plaque.k = plaqueOf(plaque.s, `${e.i}층 체크포인트 저장`, plaque.ri); plaque.dur = 1.35; } else showPlaque(`${e.i}층 체크포인트!`, WD.recov > 0 ? '떨어지면 여기서 다시' : '중간 승진 확인 완료', 0, 'teal'); }
      else if (e.k === 'recover') { stats.recs++; comb = 0; WD.p.on = e.at; lastHit = null; resc = { t: 0, from: prevCam, at: e.at, land: 0 }; band = null; c.pause(true); hs = 0; SND.chute(); FX.shake(2); hist.length = 0; papers(426, wy(prevCam) + H, 26, 640, 380); showPlaque('인사팀이 구조했습니다!', `${e.at ? e.at + '층 체크포인트' : '처음 자리'}부터 · ${e.left ? `남은 구제 ${e.left}번` : '이제 구제 없음'}`, 0, 'blue'); plaque.dur = 1.9; }
      else if (e.k === 'win') win();
      else if (e.k === 'fall') lose('fall');
    };

    /* ---------- 장면: 하늘(창 두 줄만) · 벽 · 등 ---------- */
    const drawSky = (r, off, dt) => { const s0 = (1500 - H) * (1 - r / 18); for (const [x, w] of STRIP) g.drawImage(SKYK, 0, s0, 8, H, x, -8, w, H + 16);
      const night = cl((r - 5) / 7); if (night > 0) { g.fillStyle = '#fffbe8'; g.globalAlpha = night; for (let i = 0; i < 32; i++) { const p = SP[i]; if (Math.sin(t * (1 + p.s * 2) + p.p) > -.55) { const s = 1.3 + p.s * 1.8; g.fillRect(sx(p.u), p.v * 420, s, s); } } g.globalAlpha = 1; }
      if (SKY === 'sunset' && r < 9) for (const x of [150, 690]) g.drawImage(OBJ.sun, x - 75, 210 + r * 34 - 75, 150, 150); if (SKY === 'moon') for (const x of [164, 690]) g.drawImage(OBJ.moon, x - 95, 350 - r * 13 - 95, 190, 190);
      if (r < 11) for (let i = 0; i < 3; i++) g.drawImage(OBJ.cloud, ((i * 310 + 60 + t * (7 + i * 2)) % 1000) - 90, 50 + i * 120 + r * 40, 130, 55);
      g.drawImage(CITY, 0, H - 300 + off * .14 + 40, 852, 300);
      if (SKY === 'fire') { fwAt -= dt; if (fwAt < 0) { fwAt = .45 + Math.random() * .7; if (FWK.length < 5) FWK.push({ x: sx(Math.random()), y: 80 + Math.random() * 250, k: Math.floor(Math.random() * 5), t: 0, s: 34 + Math.random() * 40 }); } add2(true); for (let i = FWK.length - 1; i >= 0; i--) { const f = FWK[i]; if ((f.t += dt) > 1.3) { FWK.splice(i, 1); continue; } const s = f.s * ease(f.t / .5), u = f.t / 1.3; put(OBJ.fw[f.k], f.x - s, f.y - s + u * u * 26, (1 - u) * 1.3, s * 2, s * 2); } add2(false); }
      if (SKY === 'rain') { const a = cl(1 - (r - 7) / 4); if (a > 0) { g.fillStyle = `rgba(200,220,255,${(.6 * a).toFixed(2)})`; for (const p of SP) g.fillRect(sx(p.u), (p.v * 600 + t * (420 + p.s * 160)) % 590 - 20, 1.4, 12 + p.s * 8); boltAt -= dt; if (boltAt < 0) { boltAt = 4 + Math.random() * 4; bolt = .3; } } if (bolt > 0) { bolt -= dt; g.fillStyle = `rgba(230,240,255,${(Math.max(0, bolt) * 2.2 * (Math.sin(bolt * 60) > 0 ? 1 : .3)).toFixed(2)})`; g.fillRect(0, -8, W, H + 16); } }
      if (SKY === 'snow') { g.fillStyle = 'rgba(255,255,255,.92)'; for (let i = 0; i < 36; i++) { const p = SP[i], s = 1.8 + p.s * 2.4; g.fillRect(sx(p.u) + Math.sin(t * 1.2 + p.p) * 9, (p.v * 580 + t * (26 + p.s * 30)) % 570 - 12, s, s); } }
      if (r > 8) { shAt -= dt; if (shAt < 0) { shAt = 2.5 + Math.random() * 3; shoot = { x: sx(Math.random() * .6), y: 30 + Math.random() * 120, t: 0 }; } if (shoot) { shoot.t += dt; const u = shoot.t / .6; if (u > 1) shoot = null; else { const x = shoot.x + u * 130, y = shoot.y + u * 60; g.strokeStyle = `rgba(255,250,220,${(1 - u).toFixed(2)})`; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 44, y - 20); g.stroke(); } } } };
    const drawBack = dt => {
      const r = camR(), off = hf(piece(r, BG_R, BG_O)), [ox, oy] = FX.off(), sh = ox || oy ? 8 : 0, y0 = TH - H - off; if (SKYK) drawSky(r, off, dt);
      if (TWK) g.drawImage(TWK, (PAD - sh) * 2, (PAD + y0 - sh) * 2, (W + sh * 2) * 2, (H + sh * 2) * 2, -sh, -sh, W + sh * 2, H + sh * 2); else { g.fillStyle = '#e9dcc3'; g.fillRect(-8, -8, W + 16, H + 16); }
      const yb = TH - y0; if (yb < H + 8) { g.fillStyle = '#4c2b1c'; g.fillRect(-8, yb - 2, W + 16, H + 12 - yb); g.fillStyle = 'rgba(20,8,4,.5)'; g.fillRect(-8, yb - 2, W + 16, 4); g.fillRect(-8, yb + 30, W + 16, 2); g.fillStyle = 'rgba(255,220,170,.12)'; g.fillRect(-8, yb + 2, W + 16, 1.6); }
      for (const [lx, ly, z] of LAMP) { const y = ly - y0; if (y < -70 || y > H + 70) continue; gl(z === 0 ? glowO : glowG, lx, y, ly === 112 ? 120 : 62, (z <= zoneI ? 1 : .25) * (.22 + .04 * Math.sin(t * 3 + lx))); }
      if (TWINK) for (const sy of SLAB) { const y = sy - 14 - y0; if (y < -50 || y > H + 10) continue; const p = .5 + .5 * Math.sin(t * (SKY === 'moon' ? 2 : 5)); put(TWINK[0], -PAD, y, .3 + .7 * p); if (TWINK[1]) put(TWINK[1], -PAD, y, .3 + .7 * (1 - p)); }
      if (SKY === 'fire') { add2(true); for (const f of FWK) if (f.t < .6) gl(GL[[6, 9, 2, 1, 5][f.k]], f.x, f.y, 150, .3 * (1 - f.t / .6)); add2(false); }
      g.fillStyle = `rgba(${zoneI === 0 ? '255,240,200' : ZC[zoneI]},.5)`; for (let i = 0; i < 16; i++) { const p = SP[i]; g.fillRect(p.s * W + Math.sin(t * .7 + p.p) * 14, ((p.v * 700 - camPx() * .7 + t * 12) % 570 + 570) % 570 - 10, 2, 2); }
    };
    const drawFloor = () => { const Y = SY(124); if (Y > H + 8 || !FLOORK) return; g.drawImage(FLOORK, -PAD, Y, W + PAD * 2, 90); };

    /* ---------- 발판 ---------- */
    const FLAG = (i, on, f) => { const id = 'fl' + i + (on ? 'a' : 'b') + f; let k = LAB.get(id); if (!k) { const [kk, q] = cv2(46, 32), wv = f ? 2 : -2; q.translate(42, 5); q.beginPath(); q.moveTo(-1, 0); q.quadraticCurveTo(-18, -wv - 2, -38, 3 + wv); q.lineTo(-38, 21 + wv); q.quadraticCurveTo(-18, 17 - wv, -1, 19); q.closePath(); q.fillStyle = on ? '#22b8a8' : '#8a92a4'; q.fill(); q.strokeStyle = INK; q.lineWidth = 2; q.lineJoin = 'round'; q.stroke(); TX(q, i + '층', -19, 11 + wv * .4, 12.5, '#fff'); LAB.set(id, k = kk); } return k; };
    const drawPlat = i => { const q = WD.plats[i], Y0 = SY(q.y); if (Y0 < -70 || Y0 > H + 40) return; const P = PS[i], K = platK(q), ww = q.w * SC; let x = SX(q.x), Y = Y0;
      if (q.v && !done) { const a = SX(q.xa), b = SX(q.xb) + ww; g.fillStyle = 'rgba(10,20,34,.5)'; g.fillRect(a, Y + 11, b - a, 6); g.fillStyle = 'rgba(127,244,255,.55)'; g.fillRect(a, Y + 13, b - a, 1.8); g.fillStyle = '#12404e'; g.fillRect(a - 4, Y + 5, 6, 18); g.fillRect(b - 2, Y + 5, 6, 18); g.fillStyle = '#7ff4ff'; g.fillRect(a - 2, Y + 8, 2, 12); g.fillRect(b, Y + 8, 2, 12); }
      if (P.t < .8) Y += hf(P.amp * Math.sin(P.t * 16) * Math.exp(-P.t * 6.5)); if (q.shake > 0) x += Math.sin(t * 90) * 2;
      if (q.gone > 0) { const u = 1 - q.gone / CF.CRUMBLE_GONE; g.setLineDash([6, 5]); g.strokeStyle = `rgba(255,190,110,${(.35 + .3 * Math.sin(t * 8)).toFixed(2)})`; g.lineWidth = 2; g.strokeRect(x, Y, ww, 15); g.setLineDash([]); g.fillStyle = 'rgba(255,190,110,.45)'; g.fillRect(x + 2, Y + 11, (ww - 4) * u, 3); return; }
      if (i === N) { add2(true); gl(glowG, x + ww / 2, Y + 8, 170, .5 + .14 * Math.sin(t * 3), 34); add2(false); }
      if (P.pop < .3 && q.type === 'P05') g.globalAlpha = P.pop / .3; g.drawImage(K.k, x - K.x, Y - K.y, K.w, K.h); g.globalAlpha = 1;
      if (done === 'win') return;
      if (K.crk) { put(K.crk, x - 10, Y - 8, q.shake > 0 ? 1 : .3 + .3 * Math.sin(t * 5 + i), ww + 20, 34); if (!q.shake && Math.random() < .03) addP({ k: 'g', x: x + ww * pick([.2, .46, .74]), y: wy(q.y) + 20, vx: 0, vy: 26, s: 3.4, life: .6 }); }
      if (q.v) { const d = Math.sign(q.v); if (P.dir && P.dir !== d) stars(d > 0 ? x : x + ww, wy(q.y) + 12, STARR, 5, 110, 4, .35); P.dir = d; chevRow(0, d, x + 2, Y + 14, ww - 4, 76, .95); gl(glowB, d > 0 ? x + ww : x, Y + 12, 22, .7); }
      if (q.type === 'P06' || q.stain) { const u = (t * .55 + i * .37) % 1.6; if (u < 1) put(sweepK, x + u * (ww - 40), Y - 3, .85 * Math.sin(u * Math.PI), 40, 8); for (let k = 0; k < 2; k++) { const s = 5.4 * Math.max(0, Math.sin(t * 3.4 + i + k * 2.4)); if (s > .6) g.drawImage(STAR[2], x + ww * (k ? .72 : .3) - s, Y - 2 - s, s * 2, s * 2); } if (Math.random() < .02) addP({ k: 'w', x: x + rand(14, ww - 14), y: wy(q.y) + 20, vx: 0, vy: 20, s: 2, life: .5 }); }
      if (q.type === 'P07') { const on = WD.cp >= i, u = on ? Math.min(1, P.pop / .35) : 0, fx = x + ww - 12, top = Y - (K.pole || 52); if (WD.cp === i) put(BEAM.teal, x - 6, Y - 190, .2 + .06 * Math.sin(t * 4), ww + 12, 192);
        const fy = on ? lerp(top + 26, top, back(u)) : top + 26; g.drawImage(FLAG(i, on, Math.sin(t * 7 + i) > 0 ? 1 : 0), fx - 42, fy - 5, 46, 32); }
      if (!done && i === WD.p.on + 1) { const a = .55 + .35 * Math.sin(t * 7); g.fillStyle = `rgba(255,250,200,${a.toFixed(2)})`; g.fillRect(x, Y - 3, ww, 2.6); gl(glowG, x + ww / 2, Y - 2, ww * .62, .5 * a, 11); }
    };

    /* ---------- 사장실 문과 화상 화면 속 지부장 ---------- */
    const CAP = s => { const id = 'cap' + s; let k = LAB.get(id); if (!k) { const [kk, q] = cv2(98, 19); TX(q, s, 49, 10.5, FX.fitPx(q, s, 92, 12.5), '#ffe08a'); LAB.set(id, k = kk); } return k; };
    const monitor = (mx, my, face, cap, scr, jy) => { if (!MON) return; g.drawImage(MON, mx - 8, my - 6 + jy, 130, 118); g.drawImage(SCR[scr], mx + 8, my + 8 + jy, 98, 88); g.save(); g.beginPath(); g.rect(mx + 8, my + 8 + jy, 98, 88); g.clip(); FX.boss(face, mx + 57, my + 12 + jy + Math.round(Math.sin(t * 1.6)), 98); g.fillStyle = 'rgba(200,225,255,.07)'; for (let y = my + 8 + (t * 14) % 6; y < my + 96; y += 6) g.fillRect(mx + 8, y, 98, 2); g.fillStyle = 'rgba(10,8,20,.86)'; g.fillRect(mx + 8, my + 78 + jy, 98, 18); g.restore(); g.drawImage(CAP(cap), mx + 8, my + 78 + jy, 98, 19); };
    const drawGoal = () => { const q = goal, Y = SY(q.y); if (Y < -20 || Y > H + 140) return; const cx = SX(q.x + q.w / 2), dm = MT.obs.door_closed, e = t - endT, w = dm.res[0] * KV, hh = dm.res[1] * KV, dx = cx - dm.anchor[0] * KV, dy = Y + 2 - dm.anchor[1] * KV, wn = done === 'win';
      add2(true); const rs = wn ? 200 + 150 * ease((e - .15) / .5) : last5 ? 150 : 110; g.save(); g.translate(cx, Y - 62); g.rotate(t * .35); g.globalAlpha = wn ? .75 * cl((e - .1) / .3) : last5 ? .5 : .28; g.drawImage(rayK, -rs, -rs, rs * 2, rs * 2); g.restore(); g.globalAlpha = 1; gl(glowG, cx, Y - 60, 130, .5); add2(false);
      if (IM.doorC && doorMix < 1) g.drawImage(IM.doorC, dx, dy, w, hh); if (IM.doorO && doorMix > 0) { g.globalAlpha = doorMix; g.drawImage(IM.doorO, dx, dy, w, hh); g.globalAlpha = 1; } if (DOORS) g.drawImage(DOORS, cx - 50, Y - 143, 100, 40);
      if (wn && doorMix > 0) { add2(true); gl(glowWh, cx, Y - 52, 84, .4 * doorMix); g.globalAlpha = .5 * doorMix; g.drawImage(BEAM.gold, cx - 75, Y - 110, 150, 112); g.globalAlpha = 1; add2(false); }
      const mx = cx > 250 ? cx - 180 : cx + 66, my = Y - 194, jy = wn && e < .7 ? Math.round(Math.sin(e * 40) * 3 * (1 - e / .7)) : 0; monitor(mx, my, wn ? e < 1.75 ? 'shock' : 'smug' : last5 ? 'sus' : 'idle', wn ? e < 1.75 ? '벌써 왔나?!' : '결재해 주지.' : last5 ? '저 속도는 뭔가?' : '지부장 지피티', wn ? 'gold' : 'blue', jy); if (wn && e < 1.75) say('!', mx + 98, my + 20 + jy, 22, '#ffd84a');
      for (let i = 0; i < 6; i++) { const a = t * 1.3 + i * 1.05, s = 3 + 4 * Math.abs(Math.sin(t * 4 + i)); g.drawImage(STARR, cx + Math.cos(a) * q.w * SC * .5 - s, Y - 44 + Math.sin(a * 1.7) * 40 - s, s * 2, s * 2); } };

    /* ---------- 장애물: 지나갈 길을 먼저 붉은 빛으로 ---------- */
    const obsImg = (id, x, y, rot = 0, flip = false, alpha = 1) => { const K = obsK(id); if (!K) { g.fillStyle = '#ff6a4a'; g.fillRect(x - 12, y - 12, 24, 24); return; } g.save(); g.globalAlpha = alpha; g.translate(x, y); if (rot) g.rotate(rot); if (flip) g.scale(-1, 1); g.drawImage(K.k, -K.ax, -K.ay, K.w, K.h); g.restore(); };
    const bang = (x, y) => { const s = 17 * (1 + .12 * Math.sin(t * 20)); g.drawImage(BANG, x - s, y - s, s * 2, s * 2); }, hot = (x, y, r, a, ry) => gl(glowR, x, y, r, a, ry);
    const OBS = {
      fall(o, q, Y, front) { const x = SX(o.x), yt = Math.max(100, SY(q.y - 62)), p = .5 + .5 * Math.sin(t * 16);
        if (o.st === 'warn' && Y > 118) { if (front) return bang(x, yt); const k = o.tt / CF.OBSTACLE_WARNING_TIME; put(BEAM.red, x - 19, yt, .5 + .3 * p, 38, Y - yt); g.globalAlpha = .9; g.drawImage(RINGR, x - 24 + 8 * k, Y - 7 + 2 * k, 48 - 16 * k, 14 - 4 * k); g.globalAlpha = 1; }
        else if (o.st === 'fall') { if (!front) { g.globalAlpha = .7; g.drawImage(RINGR, x - 18, Y - 5, 36, 10); g.globalAlpha = 1; return; } const y = SY(o.y); put(windK, x - 12, y - 46, .7, 24, 40); hot(x, y, 26, .55); obsImg(o.id, x, y, o.r); } },
      O2(o, q, Y, front) { const y = SY(q.y - 14), d = o.side < 0 ? 1 : -1; if (o.st !== 'warn' && o.st !== 'fly') return;
        if (!front) { put(rowK, -8, y - 22, o.st === 'warn' ? .34 + .16 * Math.sin(t * 16) : .2, W + 16, 44); chevRow(1, d, 0, y, W, 260, .6); return; }
        if (o.st === 'warn') return bang(d > 0 ? 24 : W - 24, y); const x = SX(o.x); for (let i = 1; i < 4; i++) obsImg('O2', x - d * i * 16, y, 0, o.vx < 0, .3 - i * .07); hot(x, y, 32, .55); obsImg('O2', x, y, o.r, o.vx < 0); },
      box(o, q, Y, front) { if (front) return; const r = climbObsRect(o, WD), x = SX(r.x + r.w / 2); hot(x, Y - 12, 32, .35 + .15 * Math.sin(t * 6 + o.phase), 26); if (o.id === 'O4' && !done && Math.random() < .06) addP({ k: 'g', x: x - Math.sign(o.vx) * 16, y: wy(q.y) - 3, vx: -Math.sign(o.vx) * 30, vy: -8, s: 4, life: .4 }); obsImg(o.id, o.id === 'O4' ? SX(o.x + 4.5) : x, Y + 1); },
      O6(o, q, Y, front) { const r = climbObsRect(o, WD), ex = SX(r.x + r.w / 2), ey = SY(r.y + 1), px = SX(o.px), py = SY(o.py);
        if (!front) { g.strokeStyle = 'rgba(255,90,60,.42)'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.arc(px, py, 16 * SC + 8, Math.PI / 2 - .9, Math.PI / 2 + .9); g.stroke(); g.lineCap = 'butt'; g.strokeStyle = 'rgba(255,226,200,.7)'; g.lineWidth = 1.4; g.setLineDash([5, 5]); g.stroke(); g.setLineDash([]); return; }
        g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(px, py); g.lineTo(ex, ey); g.stroke(); g.strokeStyle = '#5a8aff'; g.lineWidth = 2.4; g.stroke(); RR(g, px - 7, py - 5, 14, 9, 3, '#8a94a8', INK, 1.8); hot(ex, ey + 12, 26, .4); obsImg('O6', ex, ey + 10, -o.r); },
      O7(o, q, Y, front) { const im = IM.obs.O7, om = MT.obs.O7, len = Math.max(3, o.len) + (o.st === 'warn' ? 1.5 + Math.sin(t * 40) : 0), Yd = SY(q.y - 15 + 7), d = o.side < 0 ? 1 : -1, ex = d > 0 ? 0 : W; if (front) return;
        if (o.st !== 'closed') { g.save(); g.translate(d > 0 ? -8 : W + 8, 0); g.scale(d, 1); put(rowS, 0, Yd - 34, o.st === 'warn' ? .6 + .2 * Math.sin(t * 16) : .4, 150, 42); g.restore(); }
        if (!im) { g.fillStyle = '#8a94a6'; g.fillRect(d > 0 ? 0 : W - len * SC, SY(q.y - 15), len * SC, 28); } else { const fx = om.anchor[0] + 14 * MT.spx + 8, sw = Math.min(fx, len * MT.spx + 8), dw = sw * KV, dh = om.res[1] * KV, yy = Yd - om.anchor[1] * KV; g.save(); if (d < 0) { g.translate(W, 0); g.scale(-1, 1); } g.drawImage(im, fx - sw, 0, sw, om.res[1], 0, yy, dw, dh); g.restore(); }
        if (o.st === 'warn') bang(ex + d * 34, SY(q.y - 27)); else if (o.st === 'open') hot(ex + d * o.len * SC, Yd - 14, 26, .5); } };
    const OF = { O1: 'fall', O5: 'fall', O2: 'O2', O4: 'box', O8: 'box', O6: 'O6', O7: 'O7' };
    const drawObs = front => { for (const o of WD.obs) { const q = WD.plats[o.at], Y = SY(q.y), f = OF[o.id]; if (f && Y > -120 && Y < H + 80) OBS[f](o, q, Y, front); } };

    /* ---------- 직원: 지금 자세 · 꼬리빛 · 그림자 ---------- */
    const rk = () => ease((resc.t - .22) / .72);
    const mePos = () => { const p = WD.p; if (!resc) return [SX(p.x), SY(p.y)]; const u = rk(); return [SX(p.x) + Math.round(Math.sin(resc.t * 6) * 16 * (1 - u)), hf(lerp(-30, (p.y - cam) * SC, u))]; };
    const poseNow = () => { const p = WD.p; if (done === 'win' || resc) return 0; if (WD.t - p.lastLand < .05) return 0; if (p.vy < -95) return 3; if (curInp && p.vy < 120) return 1 + (Math.floor(t * 9) & 1); return p.vy < 30 ? 1 + stepAlt : 0; };
    const drawTrail = () => { const ri = WD.rankI, n = hist.length; if (!n || !SIL || done) return; add2(true); for (let i = 0; i < n; i += 3) { const q = hist[i], u = 1 - (t - q.t) / .42; if (u > 0) gl(GL[ri], q.x, q.y - camPx() - 24, (10 + ri * 1.5) * (.4 + u * .6), u * (.3 + ri * .035)); } add2(false);
      if (ri >= 3) for (const [d, a] of [[12, .2], [6, .34]]) { const q = hist[n - 1 - d]; if (q) { g.globalAlpha = a; drawMe(ghostOf(ri, q.f), q.x, q.y - camPx()); g.globalAlpha = 1; } } };
    const drawShadow = () => { if (!CF.ENABLE_SHADOWS || done === 'fail') return; const p = WD.p; let best = null; for (const q of WD.plats) { if (q.gone > 0 || q.y < p.y - .5) continue; if (p.x > q.x - 2 && p.x < q.x + q.w + 2 && (!best || q.y < best.y)) best = q; } if (!best) return; const k = cl(1 - (best.y - p.y) / 70, .25, 1); g.fillStyle = `rgba(20,10,20,${(.4 * k).toFixed(3)})`; g.beginPath(); g.ellipse(SX(p.x), SY(best.y) + 1, 16 * k + 5, 3.8 * k + 1.2, 0, 0, 7); g.fill(); };
    const drawKim = () => { if (!SIL || (done === 'fail' && kind === 'fall')) return; const p = WD.p, ri = WD.rankI, e = t - endT, [x, y0] = mePos(), K = KIM[lastFace < 0 ? -1 : 1][poseNow()]; let y = y0; if (done === 'win' && e > .9 && e < 1.9) y -= Math.round(Math.abs(Math.sin((e - .9) * 6.28)) * 13);
      if (ri >= 7 && !done && !resc) { add2(true); g.save(); g.translate(x, y - 32); g.rotate(t * .8); g.globalAlpha = .22 + (ri - 7) * .05; g.drawImage(rayK, -52, -52, 104, 104); g.restore(); g.globalAlpha = 1; add2(false); }
      if (p.vy < -55 && !resc && !done) put(windK, x - 24, y - 6, cl((-p.vy - 55) / 80) * .75, 48, 46);
      if (resc) { const sw = Math.round(Math.sin(resc.t * 6) * 5 * (1 - rk())), fly = cl((resc.t - .98) / .2); put(CHUTE, x - 70 + sw + fly * 60, y - 172 - fly * 90, 1 - fly, 140, 128); }
      if (t - hitT < .45 && Math.floor(t * 22) % 2) g.globalAlpha = .6; if (WD.protect > 0 && !resc && Math.floor(t * 12) % 2) g.globalAlpha = .55;
      drawMe(K, x, y); if (p.x < 8) drawMe(K, x + 213 * SC, y); if (p.x > 205) drawMe(K, x - 213 * SC, y); g.globalAlpha = 1;
      if (t - hitT < .95 && !done) { const k = (t - hitT) / .95; for (let i = 0; i < 4; i++) { const a = t * 7 + i * 1.571, s = 6.4 * (1 - k * .5), sy = Math.sin(a); g.globalAlpha = (sy > 0 ? 1 : .55) * Math.min(1, (1 - k) * 3); g.drawImage(STARR, x + Math.cos(a) * 24 - s, y - 64 + sy * 6 - s, s * 2, s * 2); } g.globalAlpha = 1; if (k < .6) say('앗!', x + 36, y - 62 - k * 12, 17, '#ff9a8a', Math.min(1, (.6 - k) * 6)); }
      if (WD.protect > 0 && !done && !resc) { const a = .5 + .25 * Math.sin(t * 10); add2(true); gl(glowB, x, y - 30, 46, .35 * a); add2(false); g.strokeStyle = `rgba(170,224,255,${a.toFixed(2)})`; g.lineWidth = 2.2; g.beginPath(); g.ellipse(x, y - 30, 29, 38, 0, 0, 7); g.stroke(); } };

    /* ---------- 계기판 · 안내 · 단추 ---------- */
    /* 연속 글자 · 구역 띠 · 승진 명패는 벽에 걸린 것처럼 발판 뒤에 그려 다음 발판과 장애물을 가리지 않음. 명패가 계기판으로 날아갈 때만 앞에 그림 */
    const flyPlaque = () => { const q = plaque, y0 = q.st === 'blue' ? 68 : 104, f = cl((q.t - q.dur + .3) / .3); const s = 1 - .66 * f * f, e2 = f * f * (3 - 2 * f), cx = lerp(q.x, 153, e2), cy = lerp(y0 + 45, 29, e2); put(q.k, cx - q.k._w * s / 2, cy - 42 * s, 1 - f * .4, q.k._w * s, 84 * s); };
    const drawSigns = dt => {
      if (combK && t - combT < 1.15 && comb >= 3) { const u = t - combT, s = u < .16 ? .7 + .5 * ease(u / .16) : 1 + .2 * Math.max(0, 1 - (u - .16) * 6); const cy = combX < 230 ? 108 : 92; add2(true); gl(comb >= 20 ? glowG : comb >= 10 ? glowO : glowB, combX, cy, 84, .5 * (1 - u / 1.15), 24); add2(false); put(combK, combX - combK._w * s / 2, cy - combK._h * s / 2, Math.min(1, (1.15 - u) * 5), combK._w * s, combK._h * s); }
      if (band) { band.t += dt; const u = band.t; if (u > 1.9) band = null; else put(band.k, band.x - 210 - (1 - ease(u / .25)) * 240 + cl((u - 1.6) / .3) * 240, 72, Math.min(1, u * 6, (1.9 - u) * 4)); }
      if (plaque) { const q = plaque; q.t += dt; const u = q.t, D = q.dur; if (u > D) { if (q.rank != null) { hudRank = q.rank; plateT = t; SND.plate(); } plaque = null; }
        else { const y0 = q.st === 'blue' ? 68 : 104, f = cl((u - D + .3) / .3), dn = u < .24 ? lerp(-90, 0, back(u / .24)) : 0; if (!f || q.rank == null) { put(q.k, q.x - q.k._w / 2, y0 + dn - f * 26, 1 - f); const sh = (u - .3) / .4; if (sh > 0 && sh < 1) { g.save(); g.beginPath(); g.roundRect(q.x + 11 - q.k._w / 2, y0 + 17, q.k._w - 22, 56, 11); g.clip(); g.globalAlpha = .7; g.transform(1, 0, -.35, 1, 0, 0); g.drawImage(sweepK, q.x + 4 - q.k._w / 2 + sh * (q.k._w + 40), y0 + 10, 60, 70); g.restore(); g.globalAlpha = 1; } } } }
    };
    const drawHud = dt => {
      const kk = [hudRank, WD.best, WD.recov, last5].join('|'); if (kk !== hudKey) { hudKey = kk; bakeHud(); } if (HUD) g.drawImage(HUD[0], 0, 0, W, 90);
      const pu = t - plateT; if (pu < .5) { add2(true); gl(GL[hudRank], 153, 29, 80 + pu * 40, 1 - pu * 2, 30); add2(false); }
      if (last5 && !done) { g.strokeStyle = `rgba(255,216,74,${(.5 + .5 * Math.sin(t * 8)).toFixed(2)})`; g.lineWidth = 2.6; g.beginPath(); g.roundRect(236, 6, 380, 62, 13); g.stroke(); }
      if (!done) { const x = 250 + (Math.max(1, cl(WD.p.on, 0, N)) - .5) * 352 / N; g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - 5, 65); g.lineTo(x + 5, 65); g.lineTo(x, 57); g.closePath(); g.fill(); g.stroke(); }
      const sec = done === 'fail' && kind === 'time' ? 0 : Math.max(0, (c.limit - c.elapsed()) / 1000); TX(g, sec.toFixed(1) + '초', 768, 38, 23, sec < 10 && Math.sin(t * 10) > -.3 ? '#ff8a7a' : '#fff');
      if (plaque && plaque.t > plaque.dur - .3 && plaque.rank != null) flyPlaque();
    };
    let NOTE = null, noteA = 1; const drawNote = () => {   // 시작 안내 쪽지(두 층 오르거나 3.4초 뒤 사라짐)
      if (WD.best >= 2 || t > 3.4) noteA -= .07; const a = cl(noteA); if (a <= 0 || done) return; if (!NOTE) { let q; [NOTE, q] = cv2(206, 128); q.translate(6, 6); q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(4, 6, 188, 112); q.fillStyle = G2(q, 0, 112, ['#fff0a8', '#f8d86a']); q.fillRect(0, 0, 188, 112); q.fillStyle = 'rgba(210,160,40,.55)'; q.fillRect(0, 0, 188, 11); TX(q, '업무 규칙', 94, 26, 16, '#5a3418');
        ['발판을 밟고 위로 위로', `떨어지면 구제 ${RMAX}번`, '사장실에 닿으면 성공'].forEach((s, i) => { q.fillStyle = '#c8502a'; q.beginPath(); q.arc(14, 51 + i * 21, 3, 0, 7); q.fill(); TX(q, s, 24, 51.5 + i * 21, 13, '#3a2a1c', 'left'); }); }
      put(NOTE, 6 - (1 - a) * 60, 88, a); };
    let btA = 1; const drawButtons = () => { const e = t - endT, out2 = done ? cl(1 - e * 4) : 1; if (out2 <= 0 || !BT.L0) return; let under = 0;
      for (let i = WD.p.on; i <= Math.min(N, WD.p.on + 1); i++) { const q = WD.plats[i], Y = SY(q.y), a = SX(q.x), b = a + q.w * SC; if (i && Y > 420 && Y < 540 && (a < 168 || b > 684)) under = 1; } btA += ((under ? .5 : .88) - btA) * .15;   // 지금 · 다음 발판이 단추 밑에 있으면 단추를 옅게
      for (const s of ['L', 'R']) { const b = BTN[s], on = !done && ((s === 'L' && curInp < 0) || (s === 'R' && curInp > 0)); put(BT[s + (on ? 1 : 0)], b[0] - 8, b[1] - 6, btA * out2);  } };
    /* 화면 전체 연출: 구역 전환 빛 · 마지막 5층 금빛 · 연속 오르기 속도선 · 떨어지기 직전 붉은 빛 */
    const drawOver = () => {
      const u = (t - sweepT) / .65; if (u >= 0 && u < 1) { g.save(); add2(true); g.transform(1, 0, -.5, 1, 0, 0); const x = lerp(-300, W + 380, u); g.globalAlpha = .26 * Math.sin(u * Math.PI); g.drawImage(sweepK, x - 130, 0, 260, H); g.restore(); add2(true); g.globalAlpha = .09 * (1 - u); g.drawImage(ZG[sweepC], -200, -160, W + 400, H + 320); g.globalAlpha = 1; add2(false); }
      if (last5 && !done) { g.globalAlpha = .34 + .16 * Math.sin(t * 7); g.drawImage(VIGG, 0, 0, W, H); g.globalAlpha = 1; }
      if (comb >= 5 && t - combT < .9 && !done && !resc) { const a = (1 - (t - combT) / .9) * Math.min(.55, .2 + comb * .02); for (let i = 0; i < 6; i++) { const x = (i % 2 ? W - 74 : 0) + (i * 37 + Math.floor(t * 12) * 23) % 74, y = (i * 131 + t * 1500) % (H + 160) - 160; put(windK, x, y, a, 26, 130); } }
      if (!done && !resc && WD.p.y - WD.cam > CF.VIEWPORT_HEIGHT - 18 && WD.p.vy > 0) { g.globalAlpha = .8 * cl((WD.p.y - WD.cam - (CF.VIEWPORT_HEIGHT - 18)) / 30); g.drawImage(VIGR, 0, 0, W, H); g.globalAlpha = 1; } };

    /* ---------- 결재서(성공) · 건물 그림(실패) ---------- */
    let SEAL = null, PAPERK = null;
    const drawWin = e => { if (!PAPERK) { let q; [PAPERK, q] = cv2(452, 188); q.translate(8, 6); q.fillStyle = 'rgba(8,2,12,.4)'; q.fillRect(4, 8, 436, 172); RR(q, 0, 0, 436, 172, 6, G2(q, 0, 172, ['#fffef8', '#f2ead8']), INK, 3); q.strokeStyle = 'rgba(150,120,60,.55)'; q.lineWidth = 1.5; q.strokeRect(8, 8, 420, 156); TX(q, '퇴근 결재서', 150, 32, 24, '#2a1c14'); q.fillStyle = '#c89a2e'; q.fillRect(28, 50, 246, 2.4);
        const row = (y, a, b) => { TX(q, a, 28, y, 13, '#8a7460', 'left'); TX(q, b, 84, y, 15, '#2a1c14', 'left'); }; row(72, '이름', NAME); row(97, '직급', '사원에서 사장까지'); row(122, '기록', `${N}층 · ${(c.elapsed() / 1000).toFixed(1)}초`); row(147, '연속', `쉬지 않고 ${combMax}층`); RR(q, 300, 22, 116, 130, 4, 'rgba(255,255,255,.7)', '#8a7460', 2); q.fillStyle = 'rgba(138,116,96,.25)'; q.fillRect(300, 22, 116, 26); TX(q, '사장 결재', 358, 36, 13, '#5a4638');
        [SEAL, q] = cv2(110, 110); q.translate(55, 55); q.rotate(-.12); q.strokeStyle = '#d0281e'; q.lineWidth = 6; q.beginPath(); q.arc(0, 0, 46, 0, 7); q.stroke(); q.lineWidth = 2; q.beginPath(); q.arc(0, 0, 39, 0, 7); q.stroke(); TX(q, '승인', 0, 1, 34, '#d0281e'); }
      const u = back((e - .75) / .4); if (e > .75) put(PAPERK, 192, lerp(H + 20, 346, u), 1); const s = (e - 1.2) / .1; if (s > 0) { const k = 1 + 1.2 * (1 - cl(s)); put(SEAL, 558 - 55 * k, 455 - 55 * k, cl(s), 110 * k, 110 * k); if (e < 1.7) { add2(true); g.globalAlpha = cl((1.7 - e) * 2); g.drawImage(RINGR, 558 - 60 - e * 14, 455 - 60 - e * 14, 120 + e * 28, 120 + e * 28); g.globalAlpha = 1; add2(false); } } };
    const drawFail = e => { g.globalAlpha = .75 * cl((e - .1) / .5); g.drawImage(VIGD, 0, 0, W, H); g.globalAlpha = 1; if (kind === 'fall' && e > .42 && e < 1.1) say('쿵!', cl(SX(WD.p.x), 70, W - 70), H - 60 - (e - .42) * 40, 34, '#ff9a8a', cl((1.1 - e) * 4), 1.3 - .3 * cl((e - .42) / .15));
      const u = back((e - .75) / .45); if (e < .75 || !card) return; const cx = 134, cy = lerp(H + 30, 90, u); g.drawImage(card, cx, cy, 584, 396); const ox = cx + 8, oy = cy + 6, k = ease((e - 1.15) / .8), b = CB, fy = oy + b.y + b.h - WD.best * k * b.h / N, bx = ox + b.x + b.w;
      if (e > 1.15) { g.fillStyle = 'rgba(255,80,50,.9)'; g.fillRect(ox + b.x, fy - 1.2, b.w, 2.6); g.beginPath(); g.moveTo(bx + 2, fy); g.lineTo(bx + 11, fy - 7); g.lineTo(bx + 11, fy + 7); g.closePath(); g.fillStyle = '#e8402e'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke(); const ly = Math.min(fy, oy + b.y + b.h - 8); RR(g, bx + 9, ly - 11, 38, 22, 6, '#e8402e', INK, 2); TX(g, Math.round(WD.best * k) + '층', bx + 28, ly + 1, 12, '#fff'); if (k > .98) { add2(true); gl(glowR, bx, fy, 40, .3 + .2 * Math.sin(t * 8), 14); add2(false); } }
      if (SIL) { const sx2 = ox + 300, sy2 = oy + 346, hp = e > 1.3 && e < 1.7 ? Math.round(Math.abs(Math.sin((e - 1.3) * 7.85)) * 8) : 0; g.fillStyle = 'rgba(60,30,20,.25)'; g.beginPath(); g.ellipse(sx2, sy2, 20, 4, 0, 0, 7); g.fill(); drawMe(KIM[1][0], sx2, sy2 - hp); if (e > 1.4) { const d = (t * .9) % 1; g.globalAlpha = 1 - d; g.fillStyle = '#7ec8ff'; g.strokeStyle = '#1a4a7a'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(sx2 + 22, sy2 - 54 + d * 14, 3.4, 5, 0, 0, 7); g.fill(); g.stroke(); g.globalAlpha = 1; } TX(g, NAME, sx2, sy2 + 13, 12, '#5a4638'); }
      monitor(ox + 434, oy + 252, 'smug', kind === 'time' ? '시간 다 됐네.' : '사원부터 다시!', 'red', 0); };

    /* ---------- 시작 ---------- */
    const bakeAll = () => { bakeTower(); bakeTwink(); bakeUi(); for (const q of WD.plats) if (q.i) platK(q); NOTE = null; };
    /* 첫 장면이 끊기지 않게: 구워 둔 그림을 시작 전에 화면에 한 번씩 찍어 두고 첫 장면을 미리 그림 */
    const warm = () => { const all = [TWK, FLOORK, VIGG, VIGR, windK, dustK, CHUTE, STARR, sweepK, ...CHS.flat(), rayK, MON, DOORS, ...(TWINK || []), ...Object.values(BT), ...Object.values(GL), ...Object.values(STAR), ...Object.values(RING), ...Object.values(BEAM), ...Object.values(KIM[1]), ...Object.values(KIM[-1])]; for (const q of WD.plats) if (q.i) all.push(platK(q).k); for (const o of WD.obs) { const K = obsK(o.id); if (K) all.push(K.k || K); } g.globalAlpha = .02; for (const k of all) try { if (k) g.drawImage(k, 0, 0, 24, 24); } catch (er) {} g.globalAlpha = 1; paint(0); };
    let calm = 0, wait = 0, rolling = false;   // 그림이 다 올라가 화면이 매끄러워진 뒤(늦어도 0.9초)에 시계와 물리를 함께 시작
    const go = () => { if (started || c.over) return; bakeSky(); bakeAll(); if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => { if (!c.over) { for (const k in PK) delete PK[k]; bakeAll(); } }); const im = staffImg(SID); if (!im.complete) im.addEventListener('load', () => { hudKey = ''; }, { once: true });
      warm(); started = true; root.classList.add('cb-ready'); showBand(M.name, '1구역 · ' + CLIMB_ZONES[0].name, 0); };
    Promise.all(needs).then(go); const fb = setTimeout(go, 4000); c.cleanup(() => clearTimeout(fb));

    /* ---------- 매 프레임 ---------- */
    const step = (inp, dt) => {
      if (resc) { resc.t += dt; if (resc.t > .94 && !resc.land) { resc.land = 1; const x = SX(WD.p.x), y = wy(WD.p.y); SND.wood(); dust(x, y, 8, 120, 8); ring(x, y, RINGT, 80, .45); if (WD.cp) { PS[WD.cp].t = 0; PS[WD.cp].amp = 7; } } if (resc.t > 1.02) { const r = resc; resc = null; c.pause(false); relT = t; if (r.at) hist.length = 0; } return; }
      if (hs > 0) { hs -= dt; if (hs > 0) { c.pause(true); return; } c.pause(false); }
      prevCam = WD.cam; climbTick(WD, inp, dt); const ev = WD.events.splice(0); for (const e of ev) onEvent(e); if (done || resc) return;
      const zi = climbZoneOf(WD.best, N); if (zi !== zoneI) { zoneI = zi; if (zi < 4 || !last5) { showBand(`${zi + 1}구역 ${CLIMB_ZONES[zi].name}`, CLIMB_ZONES[zi].ranks, zi); sweepT = t; sweepC = zi; } else if (band) band.t = Math.min(band.t, .4); SND.ding(); }
      if (last5) { drumT -= dt; if (drumT <= 0) { const l = N - WD.best; drumT = .3 + l * .09; SND.drum(l < 3 ? 1 : 0); } }
    };
    const paint = dt => { const e = t - endT;
      FX.beginFrame(dt, true, -1); g.imageSmoothingQuality = 'low';   // 'high' 는 내장 그래픽에서 프레임이 두 배로 느려짐(그림은 모두 2배 크기로 구워 둠)
      drawBack(dt); drawFloor(); if (done === 'win') FX.drawFx(dt); drawGoal(); drawBeams(); drawSigns(dt); for (let i = 1; i <= N; i++) drawPlat(i);
      drawObs(false); drawRings(); drawTrail(); drawShadow(); drawKim(); drawObs(true); drawParts(); drawOver();
      if (done === 'fail') { drawFail(e); drawHud(dt); } else { drawHud(dt); drawNote(); drawButtons(); if (done === 'win') drawWin(e); }
      if (done !== 'win') FX.drawFx(dt); g.textAlign = 'left';
    };
    c.frame(dt0 => {
      const dt = Math.min(.1, dt0 / (c.speed || 1)) * AS;   // 공통 가속을 되돌려 1.0배 고정
      if (!started) return; if (!rolling) { wait += dt; calm = dt0 < .045 ? calm + 1 : 0; paint(0); if (calm < 3 && wait < .9) return; rolling = true; c.pause(false); }
      t += dt;
      let inp = done || c.over ? 0 : inputNow(); if (!done && bot) inp = climbBotInput(WD, Math.min(N, WD.p.on + 1)); else if (!done && botInp != null) inp = botInp;
      curInp = inp; if (inp) lastFace = inp; const e = t - endT;
      if (!done && !testHold && !c.over) step(inp, dt);
      if (!done && !resc && (c.limit - c.elapsed()) / 1000 <= .055) lose('time');
      if (done === 'win') { const tx = goal.x + goal.w / 2; WD.p.x += cl(tx - WD.p.x, -40 * dt, 40 * dt); doorMix = cl((e - .15) / .3); cam = lerp(winCam, goal.y - 75, ease(e / .6)); } else if (resc) cam = lerp(resc.from, WD.cam, ease(resc.t / .5)); else if (done !== 'fail') cam = WD.cam;
      if (!done && !resc) { const x = SX(WD.p.x), y = wy(WD.p.y), l = hist[hist.length - 1]; if (l && Math.abs(l.x - x) > 80) hist.length = 0; hist.push({ x, y, t, f: lastFace < 0 ? -1 : 1 }); if (hist.length > 26) hist.shift(); if (WD.rankI >= 6 && Math.random() < .16 + (WD.rankI - 6) * .05) addP({ k: 's', im: STAR[WD.rankI], x: x + rand(-12, 12), y: y - rand(4, 46), vx: rand(-14, 14), vy: rand(-4, 20), s: rand(3, 6), life: .6, ph: Math.random() * 6 }); }
      const left = (c.limit - c.elapsed()) / 1000, hv = !done && left <= 10 ? +(.55 + .4 * Math.sin(t * 6)).toFixed(2) : 0; if (hv !== hurV) { if (!hurV !== !hv) hurEl.style.display = hv ? '' : 'none'; hurV = hv; hurEl.style.opacity = hv; }
      stepFx(dt);

      paint(dt);
    });

    /* ---------- 시험용 연결 ---------- */
    window.__toegun.climb = {
      st: () => ({ st: done === 'win' ? 'won' : done === 'fail' ? 'fail' : 'play', t: +t.toFixed(2), endT: done ? +(t - endT).toFixed(2) : 0, ready: rolling, map: M.id, staff: SID, best: WD.best, N, left: +((c.limit - c.elapsed()) / 1000).toFixed(2), resc: !!resc, why }),
      info: () => ({ started, done, best: WD.best, rank: CLIMB_RANKS[WD.rankI], rankI: WD.rankI, cp: WD.cp, recov: WD.recov, falls: WD.falls, x: +WD.p.x.toFixed(2), y: +WD.p.y.toFixed(2), vy: +WD.p.vy.toFixed(1), on: WD.p.on, cam: +WD.cam.toFixed(2), N, relax: c.relax, t: +t.toFixed(2), input: inputNow(), keys: Object.assign({}, key), ptrs: ptrs.size, loops: loops.size, parts: parts.length, limit: c.limit, elapsed: c.elapsed(), cover: c.over,
        protect: +WD.protect.toFixed(2), hitCd: +WD.hitCd.toFixed(2), zone: climbZoneOf(WD.best, N), camR: +camR().toFixed(2), doorMix, fails: CLIMB_FAILS, comb, combMax, last5, plaque: plaque ? plaque.s : null, stats: JSON.parse(JSON.stringify(stats)), imgs: { bg: !!IM.bg, plat: Object.keys(IM.plat).length, obs: Object.keys(IM.obs).length, me: !!SIL } }),
      map: () => ({ N, fallback: !!map.fallback, tries: map.tries, botTime: map.botTime, checkpoints: map.checkpoints.slice(), types: map.plats.map(q => q.type), xs: map.plats.map(q => q.x), ys: map.plats.map(q => q.y), ws: map.plats.map(q => q.w), stains: map.plats.map(q => q.stain || 0), moving: map.plats.filter(q => q.v).length, obstacles: map.obstacles.map(o => ({ id: o.id, at: o.at })) }),
      xy: (x, y) => { const r = cv.getBoundingClientRect(); return [r.left + x / W * r.width, r.top + y / H * r.height]; }, btn: s => BTN[s].slice(), bot: b => { bot = !!b; }, input: v => { botInp = v; }, _w: WD, want: (i, look) => climbBotInput(WD, i == null ? Math.min(N, WD.p.on + 1) : i, look), hold: b => { testHold = !!b; },
      tp: i => { const q = WD.plats[i]; WD.p.x = q.x + q.w / 2; WD.p.y = q.y - .5; WD.p.vy = 1; WD.cam = Math.min(WD.cam, q.y - 76); }, drop: () => { WD.p.y = WD.cam + CF.VIEWPORT_HEIGHT + CF.FALL_MARGIN + 2; WD.p.vy = 200; }, place: (x, y, vy) => { WD.p.x = x; WD.p.y = y; WD.p.vy = vy; },
      obsAt: id => { const o = WD.obs.find(q => q.id === id); if (!o) return null; const r = climbObsRect(o, WD); return r ? { at: o.at, st: o.st, x: r.x + r.w / 2, y: r.y + r.h } : { at: o.at, st: o.st }; }, fail: k => lose(k || 'fall'), win: () => win()
    };
    c.cleanup(() => { window.__climbLast = { st: done === 'win' ? 'won' : done === 'fail' ? 'fail' : 'quit', map: M.id, staff: SID, why, relax: !!c.relax, t: +t.toFixed(2), left: kind === 'time' ? 0 : +((c.limit - c.elapsed()) / 1000).toFixed(2), best: WD.best, N, recs: stats.recs, hits: stats.hits, combMax }; delete window.__toegun.climb; });
  } });
