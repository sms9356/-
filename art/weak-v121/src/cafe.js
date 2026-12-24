/* ==== 구내식당 배식(cafe) v12.1 효과 보강 — 분위기 5곳 · Blender 음식 80종과 배경 그림은 그대로 · 코드로 그린 배식 도구 · 배식대 뒤 지부장(BOSS_FACE 상반신) · 식탁 옆 직원(사용자 전신 그림 그대로) ==== */
/* 규칙은 v4.4 그대로: 식권(4~5개)에 있는 반찬만 · 없는 반찬은 누르는 순간 실패 · 이미 담은 반찬은 무시 · 60초 · 벨트 속도와 출제 가중치 · 완화 0.8배.
   음식 · 식단 · 그림 · 기본 CSS(CAFE_*)와 출제 함수(cafe*)는 이 블록 앞에 따로 있음
   화면: 식권은 왼쪽 위, 지부장은 오른쪽 배식대 뒤, 직원은 왼쪽 아래 바닥. 이름표 · 식권 · 전표(z 10)는 언제나 효과 캔버스(z 8)보다 위
   효과: 김 · 보온등 아래 윤기는 모든 반찬에 같은 규칙(식권에 있는지는 전혀 보지 않음) / 누르면 접시가 눌리고 고리 빛 → 국자 · 집게 · 주걱 · 숟가락이 떠서 포물선 → 식판에 담기며 국물 · 밥알 · 나물 조각이 튐
        / 식권에 도장, 전표에 체크, 빠르게 이어 담으면 콤보 / 하나 남으면 조명이 어두워지고 심장 소리 / 남은 10초 붉은 테두리
        / 성공은 식판이 떠오르고 빛줄기 · 도장 · 꽃가루 / 틀리면 식판이 엎어지고 집은 반찬과 식권 반찬을 나란히 / 시간 초과는 못 담은 반찬 목록
   누르기: 반찬이나 이름표 어디를 눌러도 가장 가까운 반찬 하나로 판정(가운데에서 66px 안) */
add({ id: 'cafe', name: '구내식당 배식', cmd: '식권에 적힌 반찬만 골라 식판에 담아라', hint: '지나가는 반찬이나 이름표 클릭 · 식권에 없는 걸 집으면 실패', boss: '저녁 먹고 야근하지? …아니라고? 그럼 내 것만 받아 오게.', time: CAFE_CONFIG.TIME_LIMIT, lv: 2, icon: '🍱',
  setup(root, c) {
    if (!document.getElementById('cf-css')) document.head.append(h('style', { id: 'cf-css' }, CAFE_CSS));
    const MAPS = [
      { id: 'lunch', name: '햇살 드는 점심', mul: null, mat: [104, 146, 208], cream: [255, 252, 236], ac: '#2f74c4', ac2: '#1d4c88', floor: ['#d9c3a0', '#c4ab84'], frame: ['#fffdf6', '#d9cdb8'], cone: .5 },
      { id: 'dinner', name: '노을 지는 저녁', mul: '#ffdcb8', mat: [226, 122, 74], cream: [255, 244, 222], ac: '#cf5f2c', ac2: '#8c3714', floor: ['#c79a6c', '#a87a50'], frame: ['#fff1de', '#cfa67c'], cone: .7 },
      { id: 'rain', name: '비 오는 저녁', mul: '#b4c2d6', mat: [70, 156, 158], cream: [246, 250, 246], ac: '#2a8288', ac2: '#14525a', floor: ['#a9b0b4', '#868e96'], frame: ['#eef3f6', '#a8b4c0'], cone: .85 },
      { id: 'night', name: '불 켜진 야근 시간', mul: '#8a90ba', mat: [108, 96, 190], cream: [240, 238, 255], ac: '#5a4bb0', ac2: '#33286e', floor: ['#8d8a9e', '#6c6a82'], frame: ['#d8d8ec', '#8482a4'], cone: 1 },
      { id: 'feast', name: '특식의 날', mul: '#ffeacb', mat: [208, 62, 70], cream: [255, 246, 220], ac: '#c22f3c', ac2: '#7e1722', floor: ['#d3a878', '#b3845a'], frame: ['#fff4d8', '#d8b070'], cone: .8 }
    ], TAG = '', BUSTD = 84, BUSTH = 44;
        /* ---- 공통 그림 도구(art/p3-kit/kit.js 를 블록마다 끼워 넣음 · 이 업무 안에서만 쓰는 지역 이름) ---- */
    const W = 852, H = 548, PH = 430, PF = 538, TST = window.__cafeTest || null;
    let sd = TST && TST.seed ? TST.seed : 0; const R = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random; if (sd) for (let k = 0; k < 4; k++) R();
    const RI = (a, b) => a + Math.floor(R() * (b - a + 1)), mixA = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const SNAME = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' }, SIDS = Object.keys(SNAME);
    let mi = TST && TST.map ? Math.max(0, MAPS.findIndex(m => m.id === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map) && mi === G.cafe.lastMap) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; G.cafe.lastMap = mi; const M = MAPS[mi];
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
    if (!document.getElementById('cfk-css')) document.head.append(h('style', { id: 'cfk-css' }, `
.cfk{position:absolute;inset:0;overflow:hidden;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:manipulation;color:#fff}
.cfk-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.cfk-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 52%,rgba(0,0,0,0) 58%,rgba(8,8,16,.42) 100%)}
.cfk-vig.hurry{animation:cfkHurry .7s ease-in-out infinite alternate}
@keyframes cfkHurry{from{box-shadow:inset 0 0 0 0 rgba(255,40,40,0)}to{box-shadow:inset 0 0 70px 10px rgba(255,40,40,.55)}}
.cfk-flash{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .4s}
.cfk-flash.ok{background:radial-gradient(ellipse at 50% 55%,rgba(255,244,200,.95),rgba(255,230,150,.25) 60%,rgba(255,230,150,0))}
.cfk-flash.bad{background:rgba(255,50,40,.42)}
.cfk-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.cfk-tag b{display:block;font-size:15px;color:#ffd36b}
.cfk-st{position:absolute;right:12px;top:10px;padding:7px 12px;border-radius:10px;background:rgba(16,14,12,.78);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:14px;white-space:nowrap;pointer-events:none}
.cfk-st.hot{background:rgba(160,110,10,.92);color:#fff6c8;box-shadow:0 0 0 2px #ffd36b inset}
.cfk-st.ok{background:rgba(30,120,60,.92);color:#eaffe8;box-shadow:0 0 0 2px #8affa0 inset}
.cfk-st.bad{background:rgba(150,30,30,.92);color:#ffe8e8;box-shadow:0 0 0 2px #ff8a8a inset}
.cfk-b{position:absolute;margin:0;padding:0;border:0;border-radius:12px;background:transparent;color:transparent;cursor:pointer;font-size:1px;touch-action:manipulation}
.cfk-b:focus{outline:none}.cfk-b:focus-visible{outline:3px solid #ffd36b;outline-offset:1px}
`));
    root.classList.add('cfk');
    const cv = h('canvas', { class: 'cfk-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d'), flashEl = h('div', { class: 'cfk-flash' }), vigEl = h('div', { class: 'cfk-vig' }), stEl = h('div', { class: 'cfk-st' }, ''), tagEl = h('div', { class: 'cfk-tag' }, h('b', null, M.name), TAG);
    root.append(cv, vigEl, flashEl, tagEl, stEl);
    const hot = (x, y, w, hh, label, attr) => { const b = h('button', Object.assign({ class: 'cfk-b', type: 'button', 'aria-label': label, style: `left:${x}px;top:${y}px;width:${w}px;height:${hh}px` }, attr || {}), label); root.append(b); return b; };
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
    const setSt = (s, cl) => { const k = s + '|' + (cl || ''); if (k === lastSt) return; lastSt = k; stEl.textContent = s; stEl.className = 'cfk-st' + (cl ? ' ' + cl : ''); };
    const flash2 = cl => { flashEl.className = 'cfk-flash ' + cl; flashEl.style.opacity = '1'; c.after(200, () => { flashEl.style.opacity = '0'; }); };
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
    const beginFrame = (dt, end, hurryAt) => { t += dt; if (end) endT += dt; shk = Math.max(0, shk - dt * 10); OX = shk ? (Math.random() - .5) * shk * 2 : 0; OY = shk ? (Math.random() - .5) * shk * 1.4 : 0; const hu = !end && (c.limit - c.elapsed()) / 1000 < hurryAt; if (hu !== hurry) { hurry = hu; vigEl.className = 'cfk-vig' + (hu ? ' hurry' : ''); } g.setTransform(2, 0, 0, 2, OX * 2, OY * 2); };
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
    tagEl.remove(); stEl.remove(); vigEl.remove(); cv.style.cssText = 'pointer-events:none;z-index:8'; flashEl.style.zIndex = 13;
    const CFG = CAFE_CONFIG, SC = CAFE_SCENE, B = SC.belt, sid = TST && SNAME[TST.staff] ? TST.staff : SIDS[Math.floor(Math.random() * 9)], STAFFH = 380; need1(sid, STAFFH);
    const cl01 = v => Math.max(0, Math.min(1, v)), eOut = k => 1 - (1 - cl01(k)) * (1 - cl01(k)), eBack = k => { k = cl01(k); const s = 1.9, q = k - 1; return 1 + (s + 1) * q * q * q + s * q * q; }, L2 = (a, b, k) => a + (b - a) * k;
    const jo = (s, a, b) => { const k = s.charCodeAt(s.length - 1) - 0xac00; return s + (k >= 0 && k < 11172 && k % 28 ? a : b); };
    if (document.getElementById('cfk-x-css')) document.getElementById('cfk-x-css').remove();
    const cssEl = h('style', { id: 'cfk-x-css' }, `
.stage-wrap:has(.cfk-cv)>#atmo,.stage-wrap:has(.cfk-cv)>#lens,.stage-wrap:has(.cfk-cv)>#loom{display:none}
#game:has(.cfk-cv)::after{background:radial-gradient(ellipse at center,transparent 68%,rgba(21,28,40,.22))}
.cfk{font-family:'IBM Plex Sans KR',sans-serif}
.work.low:has(.cfk-cv){animation:none;box-shadow:0 0 0 5px rgba(255,90,60,.55)}
.work.low:has(.cfk-cv) #lowfx{display:none}
.work.low:has(.cfk-fin){box-shadow:none}
.cfk-sc{position:absolute;left:0;top:0;width:852px;height:548px;will-change:transform}
.cfk-lay{position:absolute;left:-12px;top:-12px;width:876px;height:572px;pointer-events:none}
.cfk-belt{position:absolute;left:-12px;top:${B.top}px;width:876px;height:${(B.bot - B.top).toFixed(1)}px;overflow:hidden;z-index:1;pointer-events:none}
.cfk-belt canvas{position:absolute;left:-100px;top:0;will-change:transform}
.cfk-ov{position:absolute;left:0;top:0;width:852px;height:548px;pointer-events:none;opacity:0;z-index:7}
.cfk-ov.last{transition:opacity .5s}
.cfk-ov.last.on{opacity:1}
.cfk-ov.hur.on{animation:cfkHur .42s ease-in-out infinite alternate}
@keyframes cfkHur{from{opacity:.3}to{opacity:1}}
.cfk-hit{position:absolute;left:0;top:190px;width:852px;height:144px;z-index:11;cursor:pointer;touch-action:manipulation}
.cfk .cf-pan{pointer-events:none}
.cfk .cf-pan>img{will-change:transform}
.cfk .cf-pan.press>img{animation:cfkPress .34s ease-out}
@keyframes cfkPress{0%{transform:none}28%{transform:translateY(7px) scale(1.05,.84)}60%{transform:translateY(-7px) scale(.98,1.05)}100%{transform:none}}
.cfk .cf-pan.bad{animation:none}
.cfk .cf-pan.bad>img{animation:cfkBad .5s ease-out}
@keyframes cfkBad{15%{transform:translate(-9px,2px)}35%{transform:translate(9px,-6px)}55%{transform:translate(-6px,1px)}75%{transform:translate(4px,0)}}
.cfk .cf-tag{z-index:10;font-size:15px;font-weight:700;line-height:1.1;padding:4px 10px 5px;border-width:2.4px;box-shadow:0 0 0 2px rgba(255,255,255,.75) inset,0 3px 0 rgba(40,24,8,.5);transition:background .12s,opacity .25s}
.cfk .cf-tag.hov{background:linear-gradient(#fff,#ffe693)}
.cfk .cf-tag.hit{background:linear-gradient(#f0ffe9,#b9ecac);border-color:#20692c}
.cfk .cf-tag.no{background:linear-gradient(#ffe9e4,#ffb1a4);border-color:#a0231a;color:#7c1009}
.cfk .cf-tk{left:10px;top:20px;transform:none;z-index:10;border-color:#17122a;background:linear-gradient(${M.ac},${M.ac2});box-shadow:0 0 0 1.5px rgba(255,255,255,.25) inset,0 4px 0 rgba(10,8,20,.5),0 9px 16px rgba(0,0,0,.3);transition:opacity .3s}
.cfk .cf-tk-tab{top:-3px;border-color:#17122a;font-size:14.5px;padding:2px 14px 3px;z-index:2}
.cfk .cf-tk-stub{position:relative;background:linear-gradient(#fffdf4,#f0e4c8);border-right:2px dashed ${M.ac2};color:#241a10}
.cfk .cf-tk-stub small{font-size:11px;color:${M.ac2}}
.cfk .cf-cell{overflow:visible;border-radius:8px;box-shadow:0 0 0 1px rgba(60,40,10,.25)}
.cfk .cf-cell b{font-size:13.5px;line-height:1.15;color:#22150c;height:16px}
.cfk .cf-cell.on{background:linear-gradient(#efffe6,#bfe9ae)}
.cfk .cf-cell.on::after{left:20px;top:7px;right:auto;width:46px;height:46px;border-radius:50%;content:'담음';display:grid;place-items:center;box-sizing:border-box;border:3px solid #d2291f;outline:1.5px solid #d2291f;outline-offset:-7px;background:rgba(255,250,244,.84);box-shadow:none;color:#d2291f;font:400 14px var(--display,inherit);letter-spacing:-.5px;transform:rotate(-13deg);animation:cfkStp .26s cubic-bezier(.3,1.5,.5,1)}
@keyframes cfkStp{0%{transform:rotate(12deg) scale(2.8);opacity:0}60%{transform:rotate(-15deg) scale(.88);opacity:1}100%{transform:rotate(-13deg)}}
.cfk .cf-cell::before{content:'';position:absolute;inset:-3px;border-radius:10px;box-shadow:0 0 0 3px #ffe27a,0 0 16px 4px rgba(255,214,90,.95);opacity:0;pointer-events:none}
.cfk .cf-cell.on::before{animation:cfkFl .6s ease-out}
.cfk .cf-cell.rest::before{animation:cfkRest .5s ease-in-out infinite alternate}
@keyframes cfkFl{0%{opacity:1}100%{opacity:0}}
@keyframes cfkRest{from{opacity:.15}to{opacity:1}}
.cfk-tm{position:absolute;left:712px;top:8px;width:130px;height:38px;box-sizing:border-box;z-index:10;display:flex;align-items:center;justify-content:center;gap:7px;border:3px solid #17122a;border-radius:11px;background:linear-gradient(#2c2a3a,#14121e);box-shadow:0 0 0 1.5px rgba(255,255,255,.18) inset,0 3px 0 rgba(10,8,20,.5);pointer-events:none;color:#ffe9b0;transition:opacity .3s}
.cfk-tm small{font-size:12px;font-weight:800;color:#cfc9e2;white-space:nowrap}
.cfk-tm b{font:400 23px/1 var(--display,inherit);min-width:46px;text-align:center;font-variant-numeric:tabular-nums;position:relative;top:-2px}
.cfk-tm.hur{background:linear-gradient(#a82a20,#5e0f0c);color:#fff}
.cfk-tm.hur small{color:#ffd9d0}
.cfk-tm.hur b{animation:cfkTm .5s ease-in-out infinite alternate}
@keyframes cfkTm{to{transform:scale(1.16)}}
.cfk .cf-card{z-index:10;right:12px;bottom:14px;width:196px;box-sizing:border-box;height:184px;padding:0;overflow:hidden;border-color:#2b1c0c;box-shadow:0 4px 0 rgba(40,24,8,.5),0 9px 14px rgba(0,0,0,.25);transition:opacity .3s}
.cfk .cf-card h4{display:flex;align-items:center;justify-content:space-between;height:32px;margin:0;padding:0 10px;font-size:16px;color:#fff;background:linear-gradient(${M.ac},${M.ac2})}
.cfk .cf-card h4 span{font-size:18px;color:#ffe9a8}
.cfk .cf-card h4 span.pp{animation:cfkPp .3s ease-out}
@keyframes cfkPp{40%{transform:scale(1.4)}}
.cfk .cf-card em{height:19px;margin:0;padding:0 10px;font-size:12px;line-height:20px;color:#8a4f1a;background:rgba(150,100,40,.13);white-space:nowrap}
.cfk .cf-card p{margin:0 10px;height:23.6px;font-size:14px;gap:7px;border-bottom:1px dashed rgba(90,60,20,.28);position:relative;white-space:nowrap}
.cfk .cf-card p:last-child{border:0}
.cfk .cf-card p u{margin-left:auto;text-decoration:none;font-size:11px;font-weight:800;color:#9a7a4e}
.cfk .cf-card p.on i{animation:cfPop .3s}
.cfk .cf-card p.rest{animation:cfkRow .5s ease-in-out infinite alternate}
@keyframes cfkRow{from{color:#2e1f10}to{color:#d2491a}}
.cfk .cf-note{z-index:12;font-size:13px;padding:4px 12px 5px}
.cfk .cf-por.liq{animation:cfkLiq 2.4s ease-in-out infinite}
@keyframes cfkLiq{50%{transform:scale(1.012,.985)}}
.cfk .cf-por.settle{animation:cfkSet .3s ease-out}
@keyframes cfkSet{0%{transform:translateY(-5px) scale(1.1,.84)}38%{transform:scale(.95,1.09)}70%{transform:scale(1.02,.98)}100%{transform:none}}
.cfk.cfk-fin .cf-tag,.cfk.cfk-fin .cf-note,.cfk.cfk-fin .cfk-tm{opacity:0}
.cfk:not(.cfk-rdy) .cf-pan,.cfk:not(.cfk-rdy) .cf-tag{visibility:hidden}
@media (prefers-reduced-motion:reduce){.cfk-ov.hur.on{animation:none;opacity:.7}.cfk-tm.hur b{animation:none}}
`); document.head.append(cssEl); c.cleanup(() => { cssEl.remove(); root.classList.remove('cfk-fin', 'cfk-rdy'); });
    root.classList.add('cf-root');

    /* ================= 식권 · 출제(규칙 그대로) ================= */
    const withSeed = fn => { if (!(TST && TST.seed)) return fn(); const r0 = Math.random; Math.random = R; try { return fn(); } finally { Math.random = r0; } };   // 시험에서만: 같은 seed 면 같은 식권
    const ticket = withSeed(() => cafeMakeTicket(TST && TST.menu != null ? TST.menu : TST && TST.seed ? RI(0, CAFE_MENUS.length - 1) : cafePickMenu())), sp = cafeSpawner(ticket, TST && TST.seed ? R : Math.random), N = ticket.ids.length;
    const served = new Set(), pans = [], serves = [], speed = CFG.BELT_SPEED * 4 * (c.relax ? .8 : 1);   // 화면 px/초
    let st = 'play', ready = false, finished = false, gt = 0, nextIn = 0, beltX = 0, why = '', combo = 0, comboT = -9, bestCombo = 0, bad = null, wantF = null, late = false, lastSec = -1, lastOn = 0, hurOn = false, beatT = 0, tickN = 99;

    /* ================= 화면 뼈대 ================= */
    const mkP = () => { const k = document.createElement('canvas'); k.width = (W + 24) * 2; k.height = (H + 24) * 2; k.className = 'cfk-lay'; const q = k.getContext('2d'); q.setTransform(2, 0, 0, 2, 24, 24); q.imageSmoothingQuality = 'high'; return [k, q]; };
    const [bgK, bq] = mkP(), [frK, fq] = mkP(); bgK.style.zIndex = 0; frK.style.zIndex = 4;
    const beltEl = h('div', { class: 'cfk-belt' }), sc = h('div', { class: 'cfk-sc' }, bgK, beltEl, frK);
    const ovOf = (cls, cols) => { const k = h('canvas', { class: 'cfk-ov ' + cls, width: 426, height: 274 }), q = k.getContext('2d'); q.scale(.5, .5); cols(q); return k; };
    const edge = (q, x0, y0, x1, y1, a, b, x, y, w, hh) => { const gr = q.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); q.fillStyle = gr; q.fillRect(x, y, w, hh); };
    const lastEl = ovOf('last', q => { edge(q, 0, 0, 0, 200, 'rgba(10,6,26,.74)', 'rgba(10,6,26,.0)', 0, 0, W, 200); edge(q, 0, H, 0, 288, 'rgba(10,6,26,.42)', 'rgba(10,6,26,0)', 0, 288, W, 260); });
    const hurEl = ovOf('hur', q => { edge(q, 0, 0, 0, 60, 'rgba(255,40,30,.5)', 'rgba(255,40,30,0)', 0, 0, W, 60); edge(q, 0, H, 0, H - 56, 'rgba(255,40,30,.5)', 'rgba(255,40,30,0)', 0, H - 56, W, 56); edge(q, 0, 0, 60, 0, 'rgba(255,40,30,.5)', 'rgba(255,40,30,0)', 0, 0, 60, H); edge(q, W, 0, W - 60, 0, 'rgba(255,40,30,.5)', 'rgba(255,40,30,0)', W - 60, 0, 60, H); });
    const imEl = (src, cls) => h('img', { class: cls || '', src, alt: '', draggable: 'false' });
    const waits = [], load = src => { const e = new Image(); e.src = src; waits.push(e); return e; };
    const bgI = load(SC.bg), frI = load(SC.front), PAN = {}, TRAY = {}; for (const f of CAFE_FOODS) { PAN[f.id] = load(CAFE_IMG[f.id].pan.u); PAN[f.id].draggable = false; } for (const id of ticket.ids) TRAY[id] = load(CAFE_IMG[id].tray.u);

    /* 식권 · 전표 · 남은 시간(DOM: 언제나 또렷함) */
    const cells = {}, rows = {}, fitB = (s, w, px) => fitPx(g, s, w, px);
    const tk = h('div', { class: 'cf-tk' }, h('span', { class: 'cf-tk-tab' }, `오늘의 식권 · ${ticket.menu}`), h('div', { class: 'cf-tk-stub' }, h('small', null, '지력상사'), h('b', null, '식권'), h('small', null, '사내식당'), h('i')),
      ticket.ids.map(id => { const e = imEl(CAFE_IMG[id].icon.u); waits.push(e); return (cells[id] = h('div', { class: 'cf-cell' }, e, h('b', { style: ticket.label(id).length > 6 ? 'font-size:11.2px;letter-spacing:-.06em' : '' }, ticket.label(id)))); }));
    const nEl = h('span', null, `0 / ${N}`), slotName = f => f.slot === 'rice' ? '밥' : f.slot === 'soup' ? '국' : '반찬';
    const card = h('div', { class: 'cf-card' }, h('h4', null, '배식 전표', nEl), h('em', null, M.name), ticket.ids.map(id => (rows[id] = h('p', null, h('i'), ticket.label(id), h('u', null, slotName(CAFE_BY_ID[id]))))));
    const tEl = h('b', null, '60'), tmEl = h('div', { class: 'cfk-tm' }, h('small', null, '남은 시간'), tEl);
    const hitEl = h('div', { class: 'cfk-hit' });
    root.prepend(sc); root.append(lastEl, hurEl, tk, card, tmEl, hitEl);

    /* ================= 소리(공통 음량 · 음소거 그대로) ================= */
    const nbuf = {}, noiseBuf = sec => { if (nbuf[sec]) return nbuf[sec]; const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return (nbuf[sec] = b); };
    const hiss = (sec, type, f, vol, q = 1, delay = 0) => { if (opt.muted || !actx) return; try { const s = actx.createBufferSource(); s.buffer = noiseBuf(sec); const fl = actx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const gn = actx.createGain(), t0 = actx.currentTime + delay; gn.gain.setValueAtTime(0, actx.currentTime); gn.gain.setValueAtTime(vol, t0); gn.gain.exponentialRampToValueAtTime(.0005, t0 + sec); s.connect(fl).connect(gn).connect(out()); s.start(t0); s.stop(t0 + sec + .02); } catch (e) {} };
    const SND = {
      paddle: () => { hiss(.07, 'lowpass', 700, .05); tone(620, .04, 'triangle', .025); }, ladle: () => { tone(1250, .05, 'triangle', .03); hiss(.16, 'bandpass', 900, .05, 2, .05); },
      tongs: () => { tone(1700, .03, 'square', .02); tone(2100, .03, 'square', .015, .05); }, spoon: () => tone(1500, .04, 'triangle', .03),
      whoosh: () => hiss(.28, 'bandpass', 1500, .03, .8), stamp: () => { hiss(.06, 'lowpass', 300, .12, 1, .13); tone(120, .07, 'sine', .07, .13); },
      land: f => { hiss(.09, 'lowpass', 420, .08); tone(180, .08, 'sine', .07); if (f.slot === 'soup') { hiss(.22, 'bandpass', 1300, .05, 1.4, .03); tone(520, .06, 'sine', .03, .05); tone(760, .05, 'sine', .022, .11); } else if (f.hot) hiss(.3, 'highpass', 4200, .018, 1, .04); },
      yum: n => { const b = 523 * Math.pow(2, Math.min(6, n) * 2 / 12); tone(b, .08, 'triangle', .045); tone(b * 1.5, .12, 'triangle', .035, .07); }, dup: () => tone(440, .06, 'triangle', .03), miss: () => hiss(.05, 'lowpass', 500, .02),
      bad: () => { tone(196, .5, 'sawtooth', .06); tone(185, .5, 'sawtooth', .05); }, crash: () => { hiss(.3, 'highpass', 2600, .07); for (let i = 0; i < 6; i++) tone(1500 + Math.random() * 1900, .05, 'triangle', .035, .04 + i * .06); },
      bell: () => { tone(1568, .3, 'sine', .04); tone(2093, .34, 'sine', .03, .09); }, beat: () => { tone(66, .09, 'sine', .12); tone(58, .1, 'sine', .09, .16); }, tick: () => tone(1180, .03, 'square', .018),
      done: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .16, 'triangle', .05, i * .085)); tone(1568, .4, 'sine', .03, .46); }, thunder: () => hiss(1.1, 'lowpass', 130, .06, .7, .25)
    };

    /* ================= 한 번만 굽는 그림 ================= */
    const EL = (q, x, y, rx, ry, f, s, lw) => { q.beginPath(); q.ellipse(x, y, Math.max(0, rx), Math.max(0, ry == null ? rx : ry), 0, 0, 7); if (f) { q.fillStyle = f; q.fill(); } if (s) { q.strokeStyle = s; q.lineWidth = lw || 2; q.stroke(); } };
    const LN = (q, pts, col, lw) => { q.strokeStyle = col; q.lineWidth = lw || 2; q.beginPath(); pts.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); q.stroke(); };
    const PG = (q, pts, f, s, lw) => { q.beginPath(); pts.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); q.closePath(); if (f) { q.fillStyle = f; q.fill(); } if (s) { q.strokeStyle = s; q.lineWidth = lw || 2; q.stroke(); } };
    const IMG = (k, x, y, rx, ry, a) => { g.globalAlpha = a; g.drawImage(k, x - rx, y - ry, rx * 2, ry * 2); g.globalAlpha = 1; };
    const INK = '#1d1410', gold = glowOf(255, 206, 96), white = glowOf(255, 255, 255), warm = glowOf(255, 176, 84), dark = glowOf(0, 0, 0);
    const WIN = [[289, 35, 150, 75], [479, 35, 150, 75], [668, 35, 150, 75]], LAMPX = [132, 328, 524, 720], BX = 648, LEDGE = 114;
    /* 김 세 가지: 굽이치는 흰 연기 */
    const STEAM = [0, 1, 2].map(k => { const [e, q] = mk(44, 70); for (let i = 0; i < 26; i++) { const u = i / 25, x = 22 + Math.sin(u * 5 + k * 2.1) * (4 + u * 6), y = 62 - u * 54, r = 4 + 7 * Math.sin(u * Math.PI); q.globalAlpha = .33 * Math.sin(u * Math.PI); q.drawImage(white, x - r, y - r, r * 2, r * 2); } return e; });
    const STAR = (() => { const [e, q] = mk(40, 40); q.translate(20, 20); q.globalAlpha = .55; q.drawImage(gold, -13, -13, 26, 26); q.globalAlpha = 1; q.fillStyle = '#fff'; for (const [a, l] of [[0, 18], [Math.PI / 2, 18]]) { q.save(); q.rotate(a); q.beginPath(); q.moveTo(-l, 0); q.quadraticCurveTo(0, -1.8, l, 0); q.quadraticCurveTo(0, 1.8, -l, 0); q.fill(); q.restore(); } return e; })();
    const RAYS = (() => { const e = document.createElement('canvas'); e.width = e.height = 700; const q = e.getContext('2d'); q.translate(350, 350); for (let i = 0; i < 14; i++) { q.save(); q.rotate(i * Math.PI / 7); q.fillStyle = i % 2 ? 'rgba(255,224,130,.5)' : 'rgba(255,246,206,.62)'; q.beginPath(); q.moveTo(0, 0); q.lineTo(350, -36); q.lineTo(350, 36); q.fill(); q.restore(); } q.globalCompositeOperation = 'destination-in'; const gr = q.createRadialGradient(0, 0, 40, 0, 0, 348); gr.addColorStop(0, 'rgba(0,0,0,.95)'); gr.addColorStop(.6, 'rgba(0,0,0,.42)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(-350, -350, 700, 700); return e; })();
    /* 보온등이 벨트로 내리는 빛(모든 자리 똑같음) */
    const CONE = (() => { const [e, q] = mk(170, 100); q.fillStyle = G2(q, 0, 96, ['rgba(255,214,130,.6)', 'rgba(255,196,100,.24)', 'rgba(255,186,90,0)']); for (let i = 0; i < 7; i++) { const w = 12 + i * 2.4, w2 = 40 + i * 7; q.globalAlpha = .26; q.beginPath(); q.moveTo(85 - w, 0); q.lineTo(85 + w, 0); q.lineTo(85 + w2, 96); q.lineTo(85 - w2, 96); q.fill(); } return e; })();
    /* 배식 도구: (0,0) = 음식을 드는 자리 */
    const steel = (q, y0, y1) => G2(q, y0, y1, ['#ffffff', '#cfd6df', '#8e98a6', '#dfe5ec']);
    const bar = (q, x0, y0, x1, y1, w, col) => { q.lineCap = 'round'; LN(q, [[x0, y0], [x1, y1]], INK, w + 4); LN(q, [[x0, y0], [x1, y1]], col, w); const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); LN(q, [[x0 - dy / L * w * -.22, y0 + dx / L * w * -.22], [x1 - dy / L * w * -.22, y1 + dx / L * w * -.22]], 'rgba(255,255,255,.8)', Math.max(1, w * .24)); q.lineCap = 'butt'; };
    const TOOL = (() => { const mkT = fn => { const [e, q] = mk(170, 170); q.translate(60, 122); q.lineJoin = 'round'; fn(q); return e; }; return {
      ladle: mkT(q => { bar(q, 27, -6, 68, -104, 6, '#b9c2cf'); bar(q, 62, -90, 71, -111, 9, '#33303c'); q.beginPath(); q.moveTo(-33, -4); q.bezierCurveTo(-32, 32, 32, 32, 33, -4); q.closePath(); q.fillStyle = GX(q, -33, 33, ['#7f8997', '#eef2f6', '#a8b1bd', '#5f6876']); q.fill(); q.strokeStyle = INK; q.lineWidth = 2.6; q.stroke(); EL(q, 0, -4, 33, 13, '#5c6470', INK, 2.6); EL(q, 0, -4, 30, 10.6, G2(q, -15, 7, ['#6a7280', '#c4ccd6'])); }),
      paddle: mkT(q => { bar(q, 26, -8, 78, -70, 11, '#e9c48c'); q.save(); q.rotate(-.22); EL(q, 0, 2, 43, 21, INK); EL(q, 0, 0, 41, 19, G2(q, -19, 19, ['#fff6e2', '#e2bd84'])); EL(q, -6, -5, 28, 8, 'rgba(255,255,255,.55)'); q.restore(); }),
      spoon: mkT(q => { bar(q, 24, -8, 74, -80, 7, '#c3ccd8'); bar(q, 62, -62, 76, -83, 9, '#7a4a28'); q.save(); q.rotate(-.24); EL(q, 0, 2, 36, 18, INK); EL(q, 0, 0, 34, 16, steel(q, -16, 16)); EL(q, 0, 2, 26, 10, 'rgba(90,100,116,.45)'); q.restore(); }),
      arm: mkT(q => { q.lineCap = 'round'; for (const [col, w] of [[INK, 11], ['#aeb8c6', 7]]) { q.strokeStyle = col; q.lineWidth = w; q.beginPath(); q.moveTo(0, -112); q.quadraticCurveTo(-13, -56, -2, -8); q.stroke(); } q.strokeStyle = 'rgba(255,255,255,.9)'; q.lineWidth = 2; q.beginPath(); q.moveTo(-2, -108); q.quadraticCurveTo(-14, -56, -4, -12); q.stroke(); for (const [col, w] of [[INK, 13], ['#c8402c', 9], ['rgba(255,255,255,.35)', 2.4]]) { q.strokeStyle = col; q.lineWidth = w; q.beginPath(); q.moveTo(-3.4, -92); q.quadraticCurveTo(-7, -76, -7.4, -60); q.stroke(); } EL(q, -2, -4, 9, 7, '#c9d1dc', INK, 2.4); q.lineCap = 'butt'; })
    }; })();
    const toolAt = (kind, x, y, z, rot, open, a) => { g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.scale(z, z); if (kind === 'tongs') { for (const s of [1, -1]) { g.save(); g.scale(s, 1); g.translate(0, -112); g.rotate(Math.atan(open / 104)); g.drawImage(TOOL.arm, -60, -10, 170, 170); g.restore(); } EL(g, 0, -112, 7, 7, '#e8edf3', INK, 2.4); EL(g, 0, -112, 2.6, 2.6, '#7a8492'); } else g.drawImage(TOOL[kind], -60, -122, 170, 170); g.restore(); g.globalAlpha = 1; };

    /* 창밖(하늘 · 건물 · 날씨) */
    const paintSky = (q, w, i) => { const [x, y, ww, hh] = w, id = M.id; q.save(); q.beginPath(); q.rect(x, y, ww, hh); q.clip();
      q.fillStyle = G2(q, y, y + hh, { lunch: ['#4aa6ea', '#a9dcfb', '#eefaff'], dinner: ['#5a3c86', '#e8705a', '#ffc46a'], rain: ['#39465c', '#63728a', '#8a98aa'], night: ['#070b22', '#141c46', '#33407e'], feast: ['#1a1240', '#4a2468', '#b0486a'] }[id]); q.fillRect(x, y, ww, hh);
      if (id === 'lunch') { q.globalAlpha = .9; q.drawImage(gold, x + 88 - 34, y - 26, 68, 68); q.globalAlpha = 1; for (const [cx, cy, s] of [[30, 20, 1], [112, 34, .8], [70, 48, .6]]) { q.fillStyle = 'rgba(255,255,255,.92)'; for (const [dx, dy, r] of [[-12, 2, 8], [0, -3, 11], [13, 2, 8]]) { q.beginPath(); q.ellipse(x + cx + dx * s, y + cy + dy * s, r * s * 1.2, r * s * .8, 0, 0, 7); q.fill(); } } }
      if (id === 'dinner') { q.drawImage(gold, x + 20, y + 4, 110, 110); EL(q, x + 75, y + 56, 15, 15, '#fff0b8'); q.fillStyle = 'rgba(255,190,130,.55)'; q.fillRect(x, y + 22, 70, 3); q.fillRect(x + 80, y + 32, 70, 2.4); }
      if (id === 'night') { if (i === 2) { q.globalAlpha = .8; q.drawImage(white, x + 90, y - 12, 56, 56); q.globalAlpha = 1; EL(q, x + 118, y + 16, 10, 10, '#fff6d2'); EL(q, x + 114, y + 13, 9, 9, '#141c46'); } q.fillStyle = '#fff'; for (let k = 0; k < 16; k++) { q.globalAlpha = .3 + rr() * .7; q.fillRect(x + rr() * ww, y + rr() * hh * .5, 1.4, 1.4); } q.globalAlpha = 1; }
      const bc = { lunch: ['#8fb4d2', '#7ba2c4'], dinner: ['#5c3460', '#472650'], rain: ['#475468', '#3a4658'], night: ['#10163a', '#0b102c'], feast: ['#2c1846', '#201036'] }[id], lit = { lunch: 'rgba(255,255,255,.6)', dinner: '#ffd98a', rain: '#f4d79a', night: '#ffe08a', feast: '#ffd48a' }[id], pr = { lunch: .5, dinner: .4, rain: .3, night: .55, feast: .45 }[id];
      for (let bx = x - 3, k = 0; bx < x + ww; k++) { const bw = 15 + rr() * 13, b = hh * (.25 + rr() * .42); q.fillStyle = bc[k % 2]; q.fillRect(bx, y + hh - b, bw, b); q.fillStyle = 'rgba(255,255,255,.12)'; q.fillRect(bx, y + hh - b, 1.6, b); q.fillStyle = lit; for (let yy = y + hh - b + 4; yy < y + hh - 3; yy += 6.5) for (let xx = bx + 3; xx < bx + bw - 3; xx += 5) if (rr() < pr) q.fillRect(xx, yy, 2.6, 3.4); bx += bw + (rr() < .3 ? 4 : 0); }
      if (id === 'lunch') for (let k = 0; k < 9; k++) EL(q, x + k * 19, y + hh + 2, 14, 10 + rr() * 5, k % 2 ? '#58ab5c' : '#46964e');
      if (id !== 'lunch') { q.fillStyle = 'rgba(255,214,150,.12)'; q.fillRect(x, y + hh - 12, ww, 12); }
      q.fillStyle = 'rgba(255,255,255,.13)'; PG(q, [[x + 12, y], [x + 40, y], [x + 8, y + hh], [x - 20, y + hh]], 'rgba(255,255,255,.13)'); PG(q, [[x + 100, y], [x + 112, y], [x + 80, y + hh], [x + 68, y + hh]], 'rgba(255,255,255,.1)'); q.restore();
      /* 창틀 */
      const fr = (a, b, w2, h2) => RR(q, a, b, w2, h2, 1.5, G2(q, b, b + h2, M.frame)); q.fillStyle = 'rgba(0,0,0,.22)'; q.fillRect(x - 6, y + hh + 7, ww + 14, 4); fr(x - 8, y - 8, ww + 16, 8); fr(x - 8, y + hh, ww + 16, 8); fr(x - 8, y, 8, hh); fr(x + ww, y, 8, hh); fr(x + ww / 2 - 3, y, 6, hh); fr(x, y + 40, ww, 4.6);
      q.strokeStyle = 'rgba(40,26,14,.5)'; q.lineWidth = 1.4; q.strokeRect(x, y, ww, hh); q.strokeRect(x - 8, y - 8, ww + 16, hh + 16); q.fillStyle = 'rgba(0,0,0,.2)'; q.fillRect(x, y, ww, 3); };

    /* 선반 소품 · 바닥 소품(분위기마다) */
    const shelfProp = (q, x, k) => { const y = 199, id = M.id; EL(q, x, y, 27, 3.4, 'rgba(0,0,0,.3)');
      if (id === 'lunch') { if (k) { PG(q, [[x - 24, y - 16], [x + 24, y - 16], [x + 14, y], [x - 14, y]], G2(q, y - 16, y, ['#e8b878', '#a8683a']), INK, 2); for (const [dx, cc] of [[-13, '#ff9a2e'], [0, '#ff7a3a'], [13, '#ffb42e']]) { EL(q, x + dx, y - 20, 8, 8, cc, INK, 1.8); EL(q, x + dx - 2.6, y - 23, 2.4, 2, 'rgba(255,255,255,.75)'); } } else { RR(q, x - 13, y - 30, 26, 30, 5, GX(q, x - 13, x + 13, ['#ffb93a', '#ffe08a', '#f08a1a']), INK, 2); q.fillStyle = 'rgba(255,255,255,.6)'; q.fillRect(x - 9, y - 27, 4, 22); RR(q, x + 13, y - 24, 8, 15, 4, null, INK, 2.4); } }
      if (id === 'dinner') { if (k) { for (let i = 0; i < 4; i++) RR(q, x - 19 + i * .6, y - 8 - i * 6, 38 - i * 1.2, 7, 3, G2(q, y - 8 - i * 6, y - 1 - i * 6, ['#fff', '#d0b8a0']), INK, 1.6); } else { RR(q, x - 9, y - 20, 18, 20, 3, GX(q, x - 9, x + 9, ['#ffdca8', '#fff6e0', '#e8a860']), INK, 2); q.drawImage(gold, x - 22, y - 50, 44, 44); EL(q, x, y - 26, 3, 6, '#fff0a0', '#e8781a', 1.6); } }
      if (id === 'rain') { if (k) { RR(q, x - 16, y - 28, 32, 28, 9, GX(q, x - 16, x + 16, ['#8a98a8', '#f4f8fa', '#6c7a8a']), INK, 2); RR(q, x + 15, y - 24, 9, 17, 4, null, INK, 3); PG(q, [[x - 15, y - 22], [x - 26, y - 27], [x - 15, y - 14]], '#c0ccd6', INK, 1.8); EL(q, x, y - 30, 4, 3, '#33303c'); } else for (const dx of [-13, 11]) { RR(q, x + dx - 9, y - 17, 18, 17, 4, GX(q, x + dx - 9, x + dx + 9, ['#3aa0a4', '#7ad8d8', '#1f6c74']), INK, 1.8); q.fillStyle = 'rgba(255,255,255,.55)'; q.fillRect(x + dx - 6, y - 14, 3, 10); } }
      if (id === 'night') { if (k) for (const [dx, dy] of [[-12, 0], [12, 0], [0, -17]]) { PG(q, [[x + dx - 11, y + dy - 17], [x + dx + 11, y + dy - 17], [x + dx + 8, y + dy], [x + dx - 8, y + dy]], GX(q, x + dx - 11, x + dx + 11, ['#ff6a4a', '#fff0d8', '#e0452e']), INK, 1.8); } else { RR(q, x - 18, y - 34, 36, 34, 4, G2(q, y - 34, y, ['#5a5870', '#2c2a3c']), INK, 2); RR(q, x - 11, y - 20, 22, 18, 5, 'rgba(120,64,24,.95)', '#cfd6ea', 1.6); EL(q, x + 12, y - 28, 2.4, 2.4, '#ff5a4a'); q.fillStyle = 'rgba(255,255,255,.4)'; q.fillRect(x - 8, y - 17, 3, 11); } }
      if (id === 'feast') { if (k) { RR(q, x - 21, y - 15, 42, 15, 4, G2(q, y - 15, y, ['#fff6e8', '#f0c8b0']), INK, 1.8); RR(q, x - 14, y - 27, 28, 13, 4, G2(q, y - 27, y - 14, ['#ff9ab0', '#e0506e']), INK, 1.8); for (const dx of [-8, 0, 8]) { q.fillStyle = '#ffe27a'; q.fillRect(x + dx - 1, y - 34, 2.4, 7); EL(q, x + dx, y - 36, 2, 2.6, '#ff9a2e'); } } else { RR(q, x - 16, y - 24, 32, 24, 3, G2(q, y - 24, y, ['#ffd86a', '#d8942a']), INK, 2); q.fillStyle = '#d23a4a'; q.fillRect(x - 3, y - 24, 6, 24); q.fillRect(x - 16, y - 15, 32, 5); EL(q, x - 6, y - 27, 6, 4, '#ff6a7a', INK, 1.6); EL(q, x + 6, y - 27, 6, 4, '#ff6a7a', INK, 1.6); } } };
    const floorProp = q => { const x = 166, y = 534, id = M.id; EL(q, x, y, 36, 7, 'rgba(0,0,0,.3)');
      if (id === 'lunch') { for (const [a, l] of [[-1.05, 62], [-.6, 80], [-.15, 94], [.35, 84], [.8, 66]]) { q.save(); q.translate(x, y - 38); q.rotate(a); q.beginPath(); q.moveTo(0, 0); q.bezierCurveTo(-17, -l * .4, -12, -l * .8, 0, -l); q.bezierCurveTo(12, -l * .8, 17, -l * .4, 0, 0); q.fillStyle = G2(q, -l, 0, ['#8ce07a', '#2c8a46']); q.fill(); q.strokeStyle = '#123c1c'; q.lineWidth = 2.2; q.stroke(); LN(q, [[0, -4], [0, -l + 10]], 'rgba(255,255,255,.4)', 1.6); q.restore(); } PG(q, [[x - 25, y - 42], [x + 25, y - 42], [x + 18, y], [x - 18, y]], GX(q, x - 25, x + 25, ['#fff', '#e8dcc8', '#b8a488']), INK, 2.6); RR(q, x - 28, y - 47, 56, 10, 3, GX(q, x - 28, x + 28, ['#fff', '#d8c8ac']), INK, 2.6); }
      if (id === 'dinner') { for (const s of [-1, 1]) { bar(q, x + s * 14, y - 62, x + s * 22, y - 2, 5, '#6c4426'); } bar(q, x - 18, y - 26, x + 18, y - 26, 4, '#8a5a34'); RR(q, x - 27, y - 74, 54, 13, 6, G2(q, y - 74, y - 61, ['#f08a4a', '#a8481e']), INK, 2.6); RR(q, x - 21, y - 105, 42, 32, 5, G2(q, y - 105, y - 73, ['#8c5c38', '#5a3418']), INK, 2.6); RR(q, x - 8, y - 112, 16, 9, 3, null, INK, 3); q.fillStyle = '#e8c060'; q.fillRect(x - 5, y - 92, 10, 6); }
      if (id === 'rain') { for (const [dx, r, cc] of [[-10, -.12, '#e0483a'], [9, .13, '#f0b43a']]) { q.save(); q.translate(x + dx, y - 34); q.rotate(r); PG(q, [[-9, -8], [0, -78], [9, -8]], GX(q, -9, 9, [cc, '#fff2d8', cc]), INK, 2.4); LN(q, [[0, -78], [0, -88]], INK, 3.4); q.strokeStyle = INK; q.lineWidth = 4; q.beginPath(); q.arc(5, -89, 5.4, Math.PI, Math.PI * 1.98); q.stroke(); q.restore(); } PG(q, [[x - 24, y - 50], [x + 24, y - 50], [x + 19, y], [x - 19, y]], GX(q, x - 24, x + 24, ['#8696a6', '#e6eef4', '#5c6c7e']), INK, 2.6); q.fillStyle = 'rgba(20,40,60,.28)'; for (let i = -2; i < 3; i++) q.fillRect(x + i * 8 - 1.4, y - 42, 2.8, 34); EL(q, x + 8, y + 4, 34, 6, 'rgba(190,220,240,.5)'); EL(q, x - 2, y + 3, 14, 2, 'rgba(255,255,255,.6)'); }
      if (id === 'night') { RR(q, x - 30, y - 42, 60, 42, 3, G2(q, y - 42, y, ['#d8a870', '#a06c3a']), INK, 2.6); RR(q, x - 26, y - 78, 52, 36, 3, G2(q, y - 78, y - 42, ['#e4bc88', '#b07c48']), INK, 2.6); q.fillStyle = 'rgba(255,244,214,.75)'; q.fillRect(x - 6, y - 42, 12, 12); q.fillRect(x - 5, y - 78, 10, 10); TX(q, '야근 서류', x, y - 16, 12, '#4a2a10'); for (let i = 0; i < 5; i++) { q.save(); q.translate(x + (i % 2) * 3 - 2, y - 81 - i * 3.6); RR(q, -21, -3, 42, 4, 1, '#fffdf4', 'rgba(40,30,20,.7)', 1.2); q.restore(); } }
      if (id === 'feast') { const bs = [[-22, -106, '#ff5a6a'], [18, -112, '#ffc43a'], [-3, -134, '#5ab8ff']]; for (const [dx, dy] of bs) { q.strokeStyle = 'rgba(60,40,20,.75)'; q.lineWidth = 1.4; q.beginPath(); q.moveTo(x, y - 22); q.quadraticCurveTo(x + dx * .2, y + dy * .6, x + dx, y + dy + 20); q.stroke(); } for (const [dx, dy, cc] of bs) { PG(q, [[x + dx - 4, y + dy + 25], [x + dx + 4, y + dy + 25], [x + dx, y + dy + 18]], cc, INK, 1.8); EL(q, x + dx, y + dy, 17, 20, cc, INK, 2.4); EL(q, x + dx - 6, y + dy - 8, 4, 6, 'rgba(255,255,255,.75)'); EL(q, x + dx + 5, y + dy + 9, 8, 5, 'rgba(255,255,255,.18)'); } RR(q, x - 18, y - 24, 36, 24, 3, G2(q, y - 24, y, ['#ff7a86', '#b02838']), INK, 2.4); q.fillStyle = '#ffe08a'; q.fillRect(x - 3.5, y - 24, 7, 24); } };

    let matK = null, trayK = null, backK = null;
    const TB = [256, 354, 340, 182];   // 식판을 떼어 낼 자리
    const trayPath = q => { q.beginPath(); q.roundRect(262.6, 358.6, 327.4, 172, [17, 17, 21, 21]); };
    const mulOf = () => M.mul ? [1, 3, 5].map(i => parseInt(M.mul.slice(i, i + 2), 16) / 255) : [1, 1, 1];
    const bakeAll = () => { const q = bq, S = bgI.naturalWidth / W; q.imageSmoothingQuality = 'high'; q.drawImage(bgI, 0, 0, W, H);
      q.fillStyle = G2(q, 0, 113, ['#fdf1cf', '#f8e4ba', '#ecd0a0']); q.fillRect(-12, 0, W + 24, 113); q.fillStyle = 'rgba(120,80,40,.1)'; for (let x = 6; x < W; x += 42) q.fillRect(x, 0, 1.4, 113); q.fillStyle = G2(q, 0, 16, ['rgba(80,50,20,.34)', 'rgba(80,50,20,0)']); q.fillRect(-12, 0, W + 24, 16);   // 벽(전등 · 칠판은 식권에 가려지거나 지부장이 서는 자리라 걷어 냄)
      for (const [x, w] of [[205, 67], [598, 88]]) q.drawImage(bgI, 330 * S, 142 * S, w * S, 21 * S, x, 142, w, 21);
      { /* 식탁보 색: 푸른 칸만 이 분위기 색으로(그림자 · 식판은 그대로) */
        const x0 = 218, y0 = 354, w = 418, hh = 194, e = document.createElement('canvas'); e.width = Math.round(w * S); e.height = Math.round(hh * S); const u = e.getContext('2d', { willReadFrequently: true }); u.drawImage(bgI, x0 * S, y0 * S, w * S, hh * S, 0, 0, e.width, e.height); const D = u.getImageData(0, 0, e.width, e.height), d = D.data, T = M.mat;
        for (let y = 0, i = 0; y < e.height; y++) for (let x = 0; x < e.width; x++, i += 4) { const lx = x0 + x / S, ly = y0 + y / S; if (lx > 266 && lx < 587 && ly > 362 && ly < 517) continue; const k = cl01((d[i + 2] - d[i] - 8) / 46); if (!k) continue; const l = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 146; for (let j = 0; j < 3; j++) d[i + j] = d[i + j] * (1 - k) + Math.min(255, T[j] * l) * k; }
        u.putImageData(D, 0, 0); q.drawImage(e, x0, y0, w, hh); }
      /* 왼쪽 아래: 배식대 앞판이 바닥까지 내려오고, 식탁 옆에 직원이 섬 */
      q.drawImage(bgI, 0, 326 * S, 212 * S, 26 * S, 0, 326, 212, 130); q.fillStyle = GX(q, 0, 212, ['rgba(60,30,10,.04)', 'rgba(60,30,10,.2)']); q.fillRect(0, 326, 212, 130); q.fillStyle = 'rgba(60,28,8,.55)'; for (const x of [35, 145]) q.fillRect(x, 326, 2.4, 128); q.fillStyle = 'rgba(255,230,190,.35)'; for (const x of [38, 148]) q.fillRect(x, 326, 1.4, 128);
      q.fillStyle = G2(q, 448, 462, ['#6a5e56', '#2c2622']); q.fillRect(0, 448, 212, 14); q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(0, 448, 212, 1.6);
      q.save(); q.beginPath(); q.rect(-12, 462, 224, H); q.clip(); q.fillStyle = G2(q, 462, H, M.floor); q.fillRect(0, 462, 212, H - 462); for (const [k, y] of [462, 478, 500, 530].entries()) { q.fillStyle = 'rgba(60,40,20,.28)'; q.fillRect(0, y, 212, 1.4 + k * .3); } for (let i = -3; i < 7; i++) LN(q, [[70 + i * 34, 462], [40 + i * 62, H]], 'rgba(60,40,20,.24)', 1.5); q.fillStyle = 'rgba(255,255,255,.2)'; PG(q, [[20, 462], [66, 462], [40, H], [-30, H]], 'rgba(255,255,255,.14)'); q.restore();
      q.fillStyle = GX(q, 172, 210, ['rgba(20,10,4,0)', 'rgba(20,10,4,.42)']); q.fillRect(172, 462, 38, H - 462); q.fillStyle = GX(q, 206, 218, ['#6e3f1c', '#e8a868', '#b8743c']); q.fillRect(206, 358, 12, H - 358); LN(q, [[206, 358], [206, H]], '#2a1408', 2.4);
      floorProp(q);
      if (M.mul) { q.globalCompositeOperation = 'multiply'; q.fillStyle = M.mul; q.fillRect(-12, -12, W + 24, H + 24); q.globalCompositeOperation = 'source-over'; }
      WIN.forEach((w, i) => paintSky(q, w, i));
      if (M.id === 'lunch') { q.globalCompositeOperation = 'lighter'; for (const x of [496, 566, 684, 754]) for (let i = 0; i < 6; i++) { const m = i * 3.4, gr = q.createLinearGradient(x, 110, x - 130, 400); gr.addColorStop(0, 'rgba(255,238,184,.034)'); gr.addColorStop(1, 'rgba(255,238,184,0)'); PG(q, [[x + m, 112], [x + 50 - m, 112], [x - 80 - m, 400], [x - 176 + m, 400]], gr); } q.globalCompositeOperation = 'source-over'; }
      if (M.id === 'rain') { q.fillStyle = 'rgba(200,226,255,.1)'; q.fillRect(220, 356, 632, 60); }
      /* 배식대 턱: 지부장 명패 */
      RR(q, BX - 57, 118, 114, 23, 4, 'rgba(0,0,0,.35)'); RR(q, BX - 58, 116, 116, 23, 4, G2(q, 116, 139, ['#fff0b8', '#dca646']), INK, 2.2); q.fillStyle = 'rgba(255,255,255,.6)'; q.fillRect(BX - 54, 118.6, 108, 2); TX(q, '지부장 지피티', BX, 129, 14, '#3a2208');
      shelfProp(q, 426, 0); shelfProp(q, 622, 1);
      if (M.id === 'feast') { for (const [y, a, b] of [[4, 560, 864], [329, -12, 864]]) { q.strokeStyle = '#7a3a1a'; q.lineWidth = 2; q.beginPath(); for (let x = a; x <= b; x += 4) q.lineTo(x, y + Math.abs(Math.sin((x + 12) / 71 * Math.PI)) * 5); q.stroke(); let k = 0; for (let x = a + 9; x < b; x += 18, k++) { const yy = y + Math.abs(Math.sin((x + 12) / 71 * Math.PI)) * 5; PG(q, [[x - 7, yy], [x + 7, yy], [x, yy + 14]], ['#ff5a5a', '#ffd23a', '#3ab0e8', '#5ac86a'][k % 4], 'rgba(60,20,10,.7)', 1.3); } } }
      /* 보온등 갓 */
      for (const x of LAMPX) { bar(q, x, 152, x, 166, 2.4, '#8a8f9a'); q.beginPath(); q.moveTo(x - 9, 164); q.lineTo(x + 9, 164); q.quadraticCurveTo(x + 24, 172, x + 26, 184); q.lineTo(x - 26, 184); q.quadraticCurveTo(x - 24, 172, x - 9, 164); q.closePath(); q.fillStyle = GX(q, x - 26, x + 26, ['#8a3a1a', '#ffb27a', '#e0703a', '#6a2810']); q.fill(); q.strokeStyle = INK; q.lineWidth = 2.2; q.stroke(); EL(q, x, 184, 25, 4.4, '#ffe9a8', INK, 1.8); }
      q.globalCompositeOperation = 'lighter'; for (const x of LAMPX) { q.globalAlpha = M.cone * .55; q.drawImage(warm, x - 90, 150, 180, 190); } q.globalAlpha = M.cone * .2; q.drawImage(warm, 200, 320, 460, 260); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over';
      fq.drawImage(frI, 0, 0, W, H); if (M.mul) { fq.globalCompositeOperation = 'source-atop'; fq.globalAlpha = .62; const mm = M.mul; fq.globalCompositeOperation = 'multiply'; fq.fillStyle = mm; fq.fillRect(-12, 255, W + 24, 40); fq.globalAlpha = 1; fq.globalCompositeOperation = 'destination-in'; fq.drawImage(frI, 0, 0, W, H); fq.globalCompositeOperation = 'source-over'; }
      /* 흔들릴 때 가장자리에 빈틈이 없게 12px 이어 그림 */
      for (const [k, u] of [[bgK, bq], [frK, fq]]) { u.save(); u.setTransform(1, 0, 0, 1, 0, 0); const kw = k.width, kh = k.height; u.drawImage(k, 24, 0, 2, kh, 0, 0, 24, kh); u.drawImage(k, kw - 26, 0, 2, kh, kw - 24, 0, 24, kh); u.drawImage(k, 0, 24, kw, 2, 0, 0, kw, 24); u.drawImage(k, 0, kh - 26, kw, 2, 0, kh - 24, kw, 24); u.restore(); }
      /* 식판만 오려 낸 그림 · 식판이 떠난 자리의 식탁보 */
      { const [e, u] = mk(TB[2], TB[3]); u.translate(-TB[0], -TB[1]); u.save(); trayPath(u); u.clip(); u.drawImage(bgK, 24, 24, W * 2, H * 2, 0, 0, W, H); u.restore(); trayPath(u); u.strokeStyle = 'rgba(60,44,30,.55)'; u.lineWidth = 1.6; u.stroke(); trayK = e;
        const [b, z] = mk(TB[2], TB[3]); z.translate(-TB[0], -TB[1]); trayPath(z); z.fillStyle = G2(z, 358, 531, ['#eef1f5', '#b4bcc8', '#8a94a4', '#c8cfd9']); z.fill(); z.strokeStyle = INK; z.lineWidth = 2.6; z.stroke(); z.lineJoin = 'round'; for (const r of [[274, 372, 90, 50, 9], [381, 372, 90, 50, 9], [488, 372, 90, 50, 9], [276, 434, 160, 82, 12], [452, 434, 124, 82, 40]]) { RR(z, r[0], r[1] + 3, r[2], r[3], r[4], 'rgba(40,46,60,.4)'); RR(z, r[0], r[1], r[2], r[3], r[4], G2(z, r[1], r[1] + r[3], ['#ffffff', '#c2cad5', '#9ba5b4']), 'rgba(50,58,74,.7)', 1.6); } z.fillStyle = 'rgba(255,255,255,.4)'; PG(z, [[330, 360], [372, 360], [320, 529], [278, 529]], 'rgba(255,255,255,.28)'); backK = b;
        const [m, v] = mk(TB[2], TB[3]), mm = mulOf(), col = (a, k) => `rgb(${a.map((n, j) => Math.round(Math.min(255, n * mm[j] * k))).join(',')})`; v.translate(-TB[0], -TB[1]); v.save(); v.beginPath(); v.roundRect(258, 357.5, 337, 177, 12); v.clip(); for (let r = -1; r < 13; r++) for (let i = 1; i < 13; i++) { v.fillStyle = (r + i) % 2 ? col(M.cream, r < 1 ? .82 : .98) : col(M.mat, r < 1 ? .82 : .98); v.fillRect(221.3 + i * 29.22, 367.3 + r * 13.95, 29.6, 14.3); } v.restore(); matK = m; }
      /* 벨트: 마디 · 화살 무늬 · 훑는 빛 / 위아래 달리는 불빛 */
      const bw = 876 + 200, bh = B.bot - B.top, [b1, u1] = mk(bw, bh); for (let x = 0; x < bw; x += 22) { u1.fillStyle = 'rgba(0,0,0,.3)'; u1.fillRect(x, 0, 2, bh); u1.fillStyle = 'rgba(255,255,255,.13)'; u1.fillRect(x + 2, 0, 1.6, bh); } for (let x = 0; x < bw; x += 88) { u1.strokeStyle = 'rgba(255,220,140,.32)'; u1.lineWidth = 3; u1.lineJoin = 'round'; for (const d of [0, 9]) { u1.beginPath(); u1.moveTo(x + 38 + d, bh / 2 - 8); u1.lineTo(x + 46 + d, bh / 2); u1.lineTo(x + 38 + d, bh / 2 + 8); u1.stroke(); } u1.fillStyle = GX(u1, x + 48, x + 88, ['rgba(255,255,255,0)', 'rgba(255,248,226,.2)', 'rgba(255,255,255,0)']); u1.fillRect(x + 48, 0, 40, bh); }
      u1.fillStyle = G2(u1, 0, bh, ['rgba(0,0,0,.34)', 'rgba(255,255,255,.1)', 'rgba(255,255,255,0)', 'rgba(0,0,0,.3)']); u1.fillRect(0, 0, bw, bh); b1.style.cssText = `width:${bw}px;height:${Math.ceil(bh * 2) / 2}px`;
      const [b2, u2] = mk(bw, bh); for (let x = 0; x < bw; x += 88) for (const y of [3.5, bh - 4]) { u2.fillStyle = GX(u2, x, x + 62, ['rgba(255,190,80,0)', 'rgba(255,206,110,.85)']); u2.fillRect(x, y - 1.4, 60, 2.8); u2.drawImage(gold, x + 50, y - 10, 20, 20); EL(u2, x + 60, y, 2.4, 2.4, '#fffbe8'); } b2.style.cssText = b1.style.cssText; beltEl.replaceChildren(b1, b2); beltEl.b1 = b1; beltEl.b2 = b2; };

    /* ================= 벨트 위 반찬 ================= */
    const spawn = x => { if (pans.length >= CFG.VISIBLE_FOOD_SLOTS) return false;
      const gap = L2(CFG.SPAWN_INTERVAL_MIN, CFG.SPAWN_INTERVAL_MAX, (TST && TST.seed ? R : Math.random)()), id = sp.next(gt, gap), f = CAFE_BY_ID[id], A = CAFE_IMG[id].pan;
      const im = PAN[id].parentNode ? imEl(A.u) : PAN[id], el = h('div', { class: 'cf-pan', style: `width:${A.w}px;height:${A.h}px` }, im), tag = h('span', { class: 'cf-tag', style: `left:0;top:${Math.round(SC.labelY)}px` }, f.name);
      const P = { f, el, tag, A, im, x: x == null ? -A.w + A.ax : x, ph: Math.random() * 9 }; sc.append(el); root.append(tag); P.tw = tag.offsetWidth || f.name.length * 14 + 26; pans.push(P); place(P); nextIn = gap; return true; };
    const place = P => { P.el.style.transform = `translate(${(P.x - P.A.ax).toFixed(1)}px,${(B.cy - P.A.ay).toFixed(1)}px)`; P.tag.style.transform = `translate(${Math.round(P.x - P.tw / 2)}px,0)`; };
    const drop = P => { P.im.remove(); P.el.remove(); P.tag.remove(); };
    const note = (x, y, txt) => { const e = h('span', { class: 'cf-note', style: `left:${clamp(x, 80, W - 80).toFixed(0)}px;top:${y.toFixed(0)}px` }, txt); root.append(e); c.after(900, () => e.remove()); };
    const nearest = x => { let b = null, bd = 66; for (const P of pans) { const d = Math.abs(P.x - x); if (d < bd) { bd = d; b = P; } } return b; };

    /* ================= 말풍선(바뀔 때만 구움) ================= */
    const staffA = mkActor(sid, 64, 537), said = { staff: null, boss: null }, bs = { face: 'idle', until: 0, j: 0, jv: 0 };
    const balloon = (s, mw, tail) => { F(g, 13.5); const ls = []; for (const row of s.split('\n')) { let a = ''; for (const w of row.split(' ')) { const u = a ? a + ' ' + w : w; if (a && g.measureText(u).width > mw) { ls.push(a); a = w; } else a = u; } ls.push(a); } const tw = Math.max(...ls.map(l => g.measureText(l).width)), w = Math.ceil(tw + 22), hh = 16 + ls.length * 17, [k, q] = mk(w + 16, hh + 8); q.translate(12, 2); q.lineJoin = 'round'; const p = () => { q.beginPath(); q.roundRect(0, 0, w, hh, 10); }; const ty = tail === 'low' ? hh - 14 : hh / 2 + 4; q.fillStyle = 'rgba(0,0,0,.26)'; q.beginPath(); q.roundRect(1, 4, w, hh, 10); q.fill(); p(); q.strokeStyle = INK; q.lineWidth = 4.4; q.stroke(); PG(q, [[3, ty - 7], [-9, ty + 3], [3, ty + 6]], '#fffdf4', INK, 4.4); p(); q.fillStyle = '#fffdf4'; q.fill(); PG(q, [[4, ty - 6], [-8, ty + 2.6], [4, ty + 5]], '#fffdf4'); ls.forEach((l, i) => TX(q, l, w / 2, 16.5 + i * 17, 13.5, '#241812')); return { k, w: w + 16, h: hh + 8 }; };
    const say = (s, d) => { said.staff = Object.assign(balloon(s, 112, 'low'), { t: 0, d: d || 2.2, s }); }, bossSay = (s, face, d) => { said.boss = Object.assign(balloon(s, 108), { t: 0, d: d || 2.2, s }); if (face) { bs.face = face; bs.until = t + (d || 2.2); } };
    const drawSay = (o, x, y, dt) => { if (!o) return; o.t += dt; if (o.t > o.d) return; const z = o.t < .16 ? .7 + .3 * eBack(o.t / .16) : 1; g.save(); g.globalAlpha = Math.min(1, (o.d - o.t) * 5); g.translate(x, y); g.scale(z, z); g.drawImage(o.k, 0, -o.h / 2, o.w, o.h); g.restore(); g.globalAlpha = 1; };

    /* ================= 입자 ================= */
    const ps = [], add2 = o => { if (ps.length < 260) ps.push(Object.assign({ t: 0, vx: 0, vy: 0, gy: 0, r: 0, vr: 0, life: .7, s: 3, a: 1, gr: 0 }, o)); };
    const rnd = (a, b) => a + Math.random() * (b - a);
    const puff = (x, y, n, w, up, s, life, a) => { for (let i = 0; i < n; i++) add2({ k: 'img', im: STEAM[i % 3], x: x + rnd(-w, w), y: y + rnd(-4, 4), vx: rnd(-14, 14), vy: -up * rnd(.6, 1.3), s: s * rnd(.7, 1.2), life: life * rnd(.7, 1.2), a: a || .8, gr: .8 }); };
    const stars = (x, y, n, sp0, s) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = sp0 * rnd(.4, 1); add2({ k: 'img', im: STAR, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7, s: s * rnd(.6, 1.2), life: rnd(.35, .65), gr: -.7, sq: 1 }); } };
    const PAL = {}, palOf = id => { if (PAL[id]) return PAL[id]; const im = TRAY[id] || PAN[id], out2 = []; try { const e = document.createElement('canvas'); e.width = 18; e.height = 12; const q = e.getContext('2d', { willReadFrequently: true }); q.drawImage(im, 0, 0, 18, 12); const d = q.getImageData(0, 0, 18, 12).data; for (let y = 3; y < 9; y += 1) for (let x = 4; x < 14; x += 2) { const i = (y * 18 + x) * 4; if (d[i + 3] > 220) out2.push(`rgb(${Math.min(255, d[i] * 1.12 + 8 | 0)},${Math.min(255, d[i + 1] * 1.12 + 8 | 0)},${Math.min(255, d[i + 2] * 1.12 + 8 | 0)})`); } } catch (e) {} return (PAL[id] = out2.length ? out2 : ['#ffe0a0', '#fff']); };
    const KIND = { rice: 'grain', soup: 'drop', main: 'chunk', namul: 'leaf', jorim: 'chunk', side: 'chunk', extra: 'chunk' }, LEAF = new Set(['F005', 'F008', 'E003', 'E006', 'E007', 'B007', 'E001']);
    const crumbs = (f, x, y, n, v) => { const pal = palOf(f.id), kd = LEAF.has(f.id) ? 'leaf' : KIND[f.cat]; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + rnd(-1.15, 1.15), sp1 = v * rnd(.45, 1.15); add2({ k: kd, c: pal[Math.floor(Math.random() * pal.length)], x: x + rnd(-22, 22), y: y + rnd(-6, 6), vx: Math.cos(a) * sp1, vy: Math.sin(a) * sp1, gy: 640, r: rnd(0, 6), vr: rnd(-9, 9), s: kd === 'grain' ? rnd(2.6, 3.8) : kd === 'drop' ? rnd(2.2, 4.8) : kd === 'leaf' ? rnd(4, 7) : rnd(3, 5.6), life: rnd(.5, .85) }); } };
    const drawPs = dt => { for (let i = ps.length - 1; i >= 0; i--) { const p = ps[i]; p.t += dt; if (p.t > p.life) { ps.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.gy * dt; p.r += p.vr * dt; const k = p.t / p.life, al = p.a * (k > .6 ? (1 - k) / .4 : 1);
      if (p.k === 'img') { const s = p.s * (1 + p.gr * k), hh = p.sq ? s : s * 1.6; g.globalAlpha = p.sq ? al : p.a * Math.sin(Math.PI * Math.min(1, k * 1.2 + .1)) * (1 - k * .3); if (g.globalAlpha > 0) g.drawImage(p.im, p.x - s, p.y - hh, s * 2, hh * 2); continue; }
      g.globalAlpha = al; g.save(); g.translate(p.x, p.y); if (p.k === 'drop') { g.rotate(Math.atan2(p.vy, p.vx)); g.fillStyle = p.c; g.beginPath(); g.ellipse(0, 0, p.s * 1.4, p.s * .85, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(-p.s * .3, -p.s * .5, p.s * .7, p.s * .35); }
      else if (p.k === 'grain') { g.rotate(p.r); g.fillStyle = 'rgba(60,40,20,.55)'; g.beginPath(); g.ellipse(0, 0, p.s + 1, p.s * .55 + 1, 0, 0, 7); g.fill(); g.fillStyle = p.c; g.beginPath(); g.ellipse(0, 0, p.s, p.s * .55, 0, 0, 7); g.fill(); }
      else if (p.k === 'leaf') { g.rotate(p.r); g.lineCap = 'round'; for (const [cc, lw] of [['rgba(30,20,10,.6)', 4.4], [p.c, 2.8]]) { g.strokeStyle = cc; g.lineWidth = lw; g.beginPath(); g.moveTo(-p.s, 0); g.quadraticCurveTo(0, -p.s * .8, p.s, p.s * .2); g.stroke(); } g.lineCap = 'butt'; }
      else { g.rotate(p.r); g.fillStyle = 'rgba(40,20,10,.7)'; g.fillRect(-p.s - 1, -p.s * .75 - 1, p.s * 2 + 2, p.s * 1.5 + 2); g.fillStyle = p.c; g.fillRect(-p.s, -p.s * .75, p.s * 2, p.s * 1.5); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(-p.s * .7, -p.s * .55, p.s, p.s * .35); }
      g.restore(); } g.globalAlpha = 1; };
    /* 납작한 고리(접시 · 식판 위) */
    const waves = [], wave = (x, y, r, col, flat, life, lw) => waves.push({ x, y, r, col, f: flat == null ? .5 : flat, life: life || .45, lw: lw || 5, t: 0 });
    const drawWaves = dt => { for (let i = waves.length - 1; i >= 0; i--) { const w = waves[i]; w.t += dt; if (w.t < 0) continue; if (w.t > w.life) { waves.splice(i, 1); continue; } const k = w.t / w.life; g.strokeStyle = `rgba(${w.col},${(1 - k).toFixed(3)})`; g.lineWidth = w.lw * (1 - k) + 1; g.beginPath(); g.ellipse(w.x, w.y, w.r * (.35 + .65 * eOut(k)), w.r * w.f * (.35 + .65 * eOut(k)), 0, 0, 7); g.stroke(); } };
    /* 음식 글자(한 번 굽고 그림만 띄움) */
    const words = [], WK = {}, wordK = (s, col, px) => WK[s + col + px] || (WK[s + col + px] = (() => { F(g, px); const w = Math.ceil(g.measureText(s).width) + 18, [k, q] = mk(w, px + 18); OT(q, s, w / 2, px / 2 + 9, px, col, 6); return { k, w, h: px + 18 }; })());
    const word = (s, x, y, col, px, life, fix) => { const o = wordK(s, col, px); if (fix) for (let i = words.length - 1; i >= 0; i--) if (words[i].fix) words.splice(i, 1); words.push({ o, x: fix ? x : clamp(x, 226 + o.w / 2, 640 - o.w / 2), y, t: 0, life: life || 1, fix }); };
    const drawWords = dt => { for (let i = words.length - 1; i >= 0; i--) { const w = words[i]; w.t += dt; if (w.t < 0) continue; if (w.t > w.life) { words.splice(i, 1); continue; } const z = w.t < .2 ? .4 + .6 * eBack(w.t / .2) : 1, ww = w.o.w * z, hh = w.o.h * z; g.globalAlpha = Math.min(1, (w.life - w.t) * 4); g.drawImage(w.o.k, w.x - ww / 2, w.y - (w.fix ? 0 : w.t * 22) - hh / 2, ww, hh); } g.globalAlpha = 1; };
    const YUM = { rice: ['고슬고슬!', '밥이 좋네!'], soup: ['뜨끈뜨끈!', '국물 좋다!'], main: ['맛있겠다!', '군침 돈다!'], namul: ['향긋하다!', '나물 좋지!'], jorim: ['윤기 좔좔!', '밥도둑이네!'], side: ['맛있겠다!', '이거지!'], extra: ['맛있겠다!', '냠냠!'] };

    /* ================= 누르기 → 판정(누르는 순간) ================= */
    const press = x => { if (c.over || !ready || finished || st !== 'play') return 'idle'; const P = nearest(x); if (!P) { SND.miss(); return 'none'; } return tap(P); };
    const tap = P => { const f = P.f;
      if (!ticket.ids.includes(f.id)) { if (!CFG.FAIL_ON_WRONG_FOOD) { SND.dup(); note(P.x, B.top - 4, '식권에 없는 반찬이에요'); return 'no'; } wrong(P); return 'wrong'; }
      if (served.has(f.id)) { SND.dup(); note(P.x, B.top - 4, '이미 담은 반찬이에요'); wave(P.x, B.cy - 6, 50, '210,210,230', .6, .35, 3); return 'dup'; }
      served.add(f.id); sp.serve(f.id); P.el.classList.add('press'); P.tag.classList.add('hit');
      cells[f.id].classList.remove('rest'); rows[f.id].classList.remove('rest'); cells[f.id].classList.add('on'); rows[f.id].classList.add('on'); nEl.textContent = `${served.size} / ${N}`; nEl.classList.remove('pp'); void nEl.offsetWidth; nEl.classList.add('pp');
      const left = N - served.size; combo = gt - comboT < 4.5 ? combo + 1 : 1; comboT = gt; bestCombo = Math.max(bestCombo, combo);
      if (!left) { finished = true; c.pause(true); hitEl.style.cursor = 'default'; }   // 마지막 반찬에서 성공 확정: 남은 연출 중 시간이 다 돼도 뒤집히지 않음
      wave(P.x, B.cy - 6, 74, '255,226,130', .62, .42, 7); wave(P.x, B.cy - 6, 52, '255,255,255', .62, .3, 4); stars(P.x, B.cy - 12, 7, 170, 9); IMPACT.push({ x: P.x, y: B.cy - 10, t: 0 }); shk = Math.max(shk, 1.2);
      (SND[f.tool] || SND.tongs)(); SND.stamp(); buzzS(12);
      if (left > 1) say(['좋아요!', '이거죠!', '착착 담아요!'][served.size % 3] + `\n${left}개 남았어요`); else if (left === 1) { lastOn = .001; lastEl.classList.add('on'); beatT = 0; const id = ticket.ids.find(i => !served.has(i)); cells[id].classList.add('rest'); rows[id].classList.add('rest'); say('이제\n하나 남았어요!', 2.6); bossSay('거의 다 됐군!', 'smug', 2.4); }
      if (left > 1 && Math.random() < .6) bossSay(pick(['음, 그거지!', '냄새 좋구먼.', '잘 고르는군.']), 'smug', 1.8);
      hop(staffA, 120); const s = SC.slots[ticket.slots[f.id]], soup = f.slot === 'soup'; serves.push({ P, f, t: 0, x0: P.x, y0: B.cy - 14, sx: s[0], sy: s[1] - (soup ? SC.soupLift : 0), pk: .13, mv: soup ? .46 : .38, last: !left, combo, z: 0, tr: 0 }); return 'ok'; };
    const IMPACT = [], buzzS = ms => { try { if (typeof buzz === 'function') buzz(ms, .3); } catch (e) {} };
    c.on(hitEl, 'pointerdown', e => { if ((e.pointerType === 'mouse' && !CFG.ENABLE_MOUSE) || ((e.pointerType === 'touch' || e.pointerType === 'pen') && !CFG.ENABLE_TOUCH)) return; e.preventDefault(); const r = root.getBoundingClientRect(); press((e.clientX - r.left) / r.width * W); });
    let hovX = -1; c.on(hitEl, 'pointermove', e => { if (e.pointerType !== 'mouse') return; const r = root.getBoundingClientRect(); hovX = (e.clientX - r.left) / r.width * W; }); c.on(hitEl, 'pointerleave', () => { hovX = -1; });

    /* 식판에 담김 */
    const pors = [];
    const land = S => { const f = S.f, T = CAFE_IMG[f.id].tray, por = h('div', { class: 'cf-por settle', style: `left:${(S.sx - T.ax).toFixed(1)}px;top:${(S.sy - T.ay).toFixed(1)}px;width:${T.w}px;height:${T.h}px` }, imEl(T.u)); por.firstChild.style.cssText = 'width:100%;height:100%'; sc.append(por); pors.push({ f, x: S.sx, y: S.sy, T, el: por, t: 0 }); if (f.slot === 'soup') c.after(320, () => { por.classList.remove('settle'); por.classList.add('liq'); });
      SND.land(f); SND.yum(S.combo); shk = Math.max(shk, S.last ? 4 : 2.6); IMPACT.push({ x: S.sx, y: S.sy, t: 0, big: 1 });
      const soup = f.slot === 'soup'; wave(S.sx, S.sy, soup ? 66 : 72, '255,232,150', .56, .5, 6); if (soup) for (const d of [.05, .2, .38]) { wave(S.sx, S.sy + 2, 46, '255,255,255', .72, .55, 2.6); waves[waves.length - 1].t = -d; }
      crumbs(f, S.sx, S.sy - 8, soup ? 24 : f.slot === 'rice' ? 26 : 18, soup ? 250 : 220); stars(S.sx, S.sy - 6, 6, 150, 8); if (f.hot) puff(S.sx, S.sy - 26, 5, 26, 46, 17, 1.1, .85);
      word(pick(YUM[f.cat]), S.sx, S.sy - 34, '#ffe27a', 22, .95); if (S.combo > 1) { word(`${S.combo}콤보!`, 742, 338, S.combo > 3 ? '#ff9ad0' : S.combo > 2 ? '#ffb45a' : '#8ff0ff', 20 + Math.min(4, S.combo), 1.6, 1); stars(742, 338, 4 + S.combo * 2, 190, 9); stars(S.sx, S.sy, 3 + S.combo * 2, 230, 9); }
      if (S.last) { serves.splice(serves.indexOf(S), 1); win(); } };

    /* ================= 끝 ================= */
    const ended = s => { st = s; endT = 0; cv.style.zIndex = 12; root.classList.add('cfk-fin'); hurEl.classList.remove('on'); lastEl.classList.remove('on'); hitEl.style.display = 'none'; for (const P of pans) P.tag.classList.remove('hov'); };
    const once = {}, at = (k, tt, fn) => { if (!once[k] && endT >= tt) { once[k] = 1; fn(); } };
    const settleAll = () => { for (const S of serves) pors.push({ f: S.f, x: S.sx, y: S.sy, T: CAFE_IMG[S.f.id].tray, el: null, t: 0 }); serves.length = 0; for (const p of pors) if (p.el) p.el.style.visibility = 'hidden'; };
    const compose = () => { const [k, q] = mk(TB[2], TB[3]); q.drawImage(trayK, 0, 0, TB[2], TB[3]); for (const p of pors) q.drawImage(TRAY[p.f.id], p.x - p.T.ax - TB[0], p.y - p.T.ay - TB[1], p.T.w, p.T.h); return k; };
    let fullK = null, cardK = null;
    const win = () => { ended('won'); settleAll(); fullK = compose(); for (let i = waves.length - 1; i >= 0; i--) if (waves[i].lw < 3) waves.splice(i, 1);   /* 국그릇 물결은 식판이 떠오르면 빈자리에 남으므로 지움 */
      say('맛있게 드세요!', 9); bossSay('완벽한 한 끼군!', 'smug', 9); SND.done(); flash2('ok'); };
    const hdr = (q, w, hh, title, col) => { q.fillStyle = 'rgba(8,2,8,.4)'; q.beginPath(); q.roundRect(4, 8, w, hh, 16); q.fill(); RR(q, 0, 0, w, hh, 16, G2(q, 0, hh, ['#fffbf0', '#f3e3c6']), INK, 3.6); q.save(); q.beginPath(); q.roundRect(1.8, 1.8, w - 3.6, hh - 3.6, 14); q.clip(); q.fillStyle = G2(q, 0, 40, col); q.fillRect(0, 0, w, 40); q.fillStyle = 'rgba(255,255,255,.28)'; q.fillRect(0, 2, w, 3); q.fillStyle = INK; q.fillRect(0, 40, w, 2.4); q.restore(); TX(q, title, w / 2, 21.5, 20, '#fff'); };
    const pill = (q, s, x, y, col) => { F(q, 13.5); const w = q.measureText(s).width + 24; RR(q, x - w / 2, y - 12, w, 24, 12, col, INK, 2.2); TX(q, s, x, y + .8, 13.5, '#fff'); };
    const dish = (q, id, x, y, w, ok) => { const A = CAFE_IMG[id].pan, s = w / A.w; RR(q, x - w / 2 - 8, y - 48, w + 16, 96, 10, G2(q, y - 48, y + 48, ok ? ['#eefbe8', '#c4e6b8'] : ['#ffeae4', '#f6bdb0']), ok ? '#2c7a38' : '#b02a20', 3); q.drawImage(PAN[id], x - A.ax * s, y - A.ay * s + (id[0] === 'S' ? 4 : 0), A.w * s, A.h * s); };
    /* 집은 반찬과 견줄 식권 반찬: 헷갈리는 짝 → 같은 종류 → 같은 칸 → 아직 못 담은 것 */
    const rival = f => { const ids = ticket.ids, un = ids.filter(i => !served.has(i)), pr = CAFE_SIMILAR.find(p => p.includes(f.id) && ids.includes(p[0] === f.id ? p[1] : p[0])); if (pr) return [pr[0] === f.id ? pr[1] : pr[0], true]; const by = (l, fn) => l.find(i => fn(CAFE_BY_ID[i])); return [by(un, o => o.cat === f.cat) || by(ids, o => o.cat === f.cat) || by(un, o => o.slot === f.slot) || by(ids, o => o.slot === f.slot) || un[0], false]; };
    const wrong = P => { bad = P.f; const [wid, sim] = rival(bad); wantF = CAFE_BY_ID[wid]; const wn = ticket.label(wid), same = ticket.ids.filter(i => CAFE_BY_ID[i].slot === bad.slot).map(ticket.label).join(' · '); c.pause(true); finished = true; why = `식권에 없는 ${jo(bad.name, '을', '를')} 집었습니다.\n식권에 적힌 ${slotName(bad)}: ${same}`;
      P.el.classList.add('bad'); P.tag.classList.add('no'); P.bad = 1; ended('fail'); SND.bad(); flash2('bad'); shk = 7; settleAll(); fullK = compose(); burst2(P.x, B.cy - 10, 18, '#ff6a4a', 190); say('앗, 식권에\n없었네…', 9); bossSay(`${bad.name}?\n안 시켰네!`, 'angry', 9); markOf(staffA, '!', 3); buzzS(60);
      const w = 432, hh = 214, [k, q] = mk(w + 10, hh + 14); q.imageSmoothingQuality = 'high'; q.translate(3, 3); hdr(q, w, hh, '식권에 없는 반찬이에요', ['#e2503e', '#a8221a']); dish(q, bad.id, 108, 116, 124, false); dish(q, wid, w - 108, 116, 124, true); pill(q, '집은 반찬', 108, 61, '#c22a20'); pill(q, '식권에 적힌 반찬', w - 108, 61, '#2c8a3c');
      TX(q, bad.name, 108, 178, 18, '#a01c12'); TX(q, wn, w - 108, 178, fitPx(q, wn, 190, 18), '#1f6a2c'); OT(q, '≠', w / 2, 115, 36, '#ff6a4a', 7); { const tip = sim ? '비슷하게 생겼지만 이름이 달라요' : `식권에 적힌 ${slotName(bad)}: ${same}`; TX(q, tip, w / 2, 200, fitPx(q, tip, w - 40, 14), '#5c4430'); } cardK = { k, w: w + 10, h: hh + 14, y: 253 }; };   // 명패(116~139) 아래에서 시작
    const timeUp2 = () => { late = true; finished = true; c.pause(true); const miss = ticket.ids.filter(i => !served.has(i)), n = miss.length; why = `시간 초과! 못 담은 반찬 ${n}가지\n${miss.map(ticket.label).join(' · ')}`; tEl.textContent = '0.0'; ended('fail'); settleAll(); fullK = compose(); SND.bad(); flash2('bad'); shk = 5; say('아직 덜\n담았는데…', 9); bossSay('밥 다 식겠네!', 'angry', 9);
      const cw = n > 4 ? 98 : 116, w = Math.max(372, n * cw + 28), hh = 190, [k, q] = mk(w + 10, hh + 14); q.imageSmoothingQuality = 'high'; q.translate(3, 3); hdr(q, w, hh, `배식 시간 끝! 못 담은 반찬 ${n}가지`, ['#e2503e', '#a8221a']); miss.forEach((id, i) => { const x = w / 2 + (i - (n - 1) / 2) * cw; dish(q, id, x, 100, cw - 26, false); const s = ticket.label(id); TX(q, s, x, 166, fitPx(q, s, cw - 4, 15), '#7c1c12'); }); cardK = { k, w: w + 10, h: hh + 14, y: 242 }; };
    const finish = () => { if (once.fin) return; once.fin = 1; window.__cafeLast = { st, map: M.id, staff: sid, why, relax: !!c.relax, t: +gt.toFixed(2), n: served.size, need: N, combo: bestCombo, menu: ticket.menu, bad: bad && bad.name, want: wantF && wantF.name, late }; if (c.over) return; if (st === 'won') c.win(); else c.fail(why); };

    /* ================= 그리기 ================= */
    let boltT = 5, bolt = 0; const works = [];
    const inWin = (i, fn) => { const [x, y, w, hh] = WIN[i]; g.save(); g.beginPath(); g.rect(x, y, w, hh); g.clip(); fn(x, y, w, hh); g.restore(); };
    const VIS = N > 4 ? [2] : [1, 2];   // 식권에 가려지지 않는 창
    const weather = dt => { const id = M.id; if (id === 'rain') { boltT -= dt; if (boltT < 0) { boltT = rnd(6, 10); bolt = .5; if (st === 'play') SND.thunder(); } bolt = Math.max(0, bolt - dt); }
      if (id === 'feast' && (works.length < 3) && Math.random() < dt * 1.5) { const i = VIS[Math.floor(Math.random() * VIS.length)], w = WIN[i]; works.push({ i, x: w[0] + rnd(20, w[2] - 20), y: w[1] + rnd(12, 34), t: 0, c: pick(['#ffd86a', '#ff8ab0', '#8ae0ff', '#b8ff9a']) }); }
      for (const i of VIS) inWin(i, (x, y, w, hh) => {
        if (id === 'rain') { if (bolt > 0) { g.fillStyle = `rgba(226,238,255,${(bolt > .38 || (bolt < .28 && bolt > .16) ? .75 : .15).toFixed(2)})`; g.fillRect(x, y, w, hh); } g.strokeStyle = 'rgba(206,226,250,.62)'; g.lineWidth = 1.3; g.beginPath(); for (const p of amb) { const yy = y + ((p.y * 90 + t * 300 + p.x * 40) % 95) - 10, xx = x + p.x * w; g.moveTo(xx, yy); g.lineTo(xx - 3.5, yy + 13); } g.stroke(); g.fillStyle = 'rgba(230,244,255,.8)'; for (let k = 0; k < 9; k++) { const p = amb[k], yy = y + (p.y * 80 + t * (5 + p.v * .5)) % 82; g.beginPath(); g.ellipse(x + ((p.x * 7.3) % 1) * w, yy, 1.7, 2.7, 0, 0, 7); g.fill(); } }
        else if (id === 'lunch') { g.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 2; k++) { const xx = x + ((k * 90 + t * 5) % (w + 60)) - 30, yy = y + 14 + k * 20; for (const [dx, r] of [[-9, 5], [0, 8], [10, 5]]) { g.beginPath(); g.ellipse(xx + dx, yy, r * 1.3, r * .75, 0, 0, 7); g.fill(); } } }
        else if (id === 'dinner') { g.strokeStyle = 'rgba(60,24,50,.8)'; g.lineWidth = 1.5; for (let k = 0; k < 4; k++) { const xx = x + ((k * 31 + t * 9) % (w + 30)) - 15, yy = y + 12 + (k % 3) * 6, f2 = Math.sin(t * 7 + k) * 2.4; g.beginPath(); g.moveTo(xx - 5, yy - f2); g.quadraticCurveTo(xx - 2, yy - 2, xx, yy); g.quadraticCurveTo(xx + 2, yy - 2, xx + 5, yy - f2); g.stroke(); } }
        else if (id === 'night') { g.fillStyle = '#fff'; for (let k = 0; k < 9; k++) { const p = amb[k + 8]; g.globalAlpha = Math.max(0, .45 + .55 * Math.sin(t * 2.2 + p.ph)); g.fillRect(x + p.x * w, y + p.y * 30, 1.8, 1.8); } const k = (t % 7) / .8; if (k < 1) { g.globalAlpha = 1 - k; g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + 20 + k * 90, y + 4 + k * 24); g.lineTo(x + 4 + k * 90, y + k * 24); g.stroke(); } g.globalAlpha = 1; } });
      for (let i = works.length - 1; i >= 0; i--) { const p = works[i]; p.t += dt; if (p.t > 1.1) { works.splice(i, 1); continue; } inWin(p.i, () => { const k = p.t / 1.1, r = 26 * eOut(k * 1.4); g.globalAlpha = 1 - k; g.fillStyle = p.c; for (let j = 0; j < 14; j++) { const a = j * .4488; for (const s of [1, .6]) g.fillRect(p.x + Math.cos(a) * r * s - 1, p.y + Math.sin(a) * r * s + k * k * 9 - 1, 2.2, 2.2); } g.globalAlpha = 1; }); } };
    const drawBoss = dt => { bs.jv -= 600 * dt; bs.j += bs.jv * dt; if (bs.j < 0) { bs.j = 0; bs.jv = 0; } const left = (c.limit - c.elapsed()) / 1000, f = st === 'won' ? (endT < .5 ? 'shock' : 'smug') : st === 'fail' ? 'angry' : t < bs.until ? bs.face : left < 10 ? 'angry' : left < 25 ? 'sus' : 'idle'; if (st === 'won') IMG(gold, BX, 66, 92, 80, .55); if (st === 'fail') IMG(glowR, BX, 66, 96, 80, .35 + .15 * Math.sin(t * 14)); g.save(); g.beginPath(); g.rect(BX - 80, -14, 160, LEDGE + 14); g.clip(); boss(f, BX, LEDGE + 2 - BUSTD * 1.262 + Math.sin(t * 1.5) * 1.4 - Math.min(6, bs.j) + (st === 'fail' ? Math.sin(t * 40) * Math.max(0, 1 - endT) * 1.6 : 0)); g.restore(); };
    const drawStaff = dt => { actorStep(staffA, dt); if (st === 'won') IMG(gold, staffA.x, 450, 78, 110, .4); shadow(staffA); person(sid, staffA.x, staffA.foot, Math.round(staffA.j), STAFFH); if (staffA.markT > 0) OT(g, staffA.mark, staffA.x + 42, 356 - staffA.j, 28, '#ff8a78', 5); };
    const steamAt = (x, y, n, w, hh, ph, a) => { for (let i = 0; i < n; i++) { const u = (t * .55 + i / n + ph) % 1, s = 11 + u * 13; g.globalAlpha = a * Math.sin(u * Math.PI); g.drawImage(STEAM[(i + Math.floor(ph * 3)) % 3], x + (i - (n - 1) / 2) * w + Math.sin(u * 5 + ph * 7 + i) * 4 - s, y - u * hh - s * 1.6, s * 2, s * 3.2); } g.globalAlpha = 1; };
    const glint = (x, y, s, a) => { if (a < .03) return; g.globalAlpha = a; g.drawImage(STAR, x - s, y - s, s * 2, s * 2); g.globalAlpha = 1; };
    /* 모든 반찬에 같은 규칙: 뜨거운 음식은 김, 보온등 아래를 지날 때 윤기가 반짝 */
    const drawPans = () => { const hv = hovX >= 0 && st === 'play' && !finished ? nearest(hovX) : null; for (const P of pans) { const on = P === hv; if (on !== P.hv) { P.hv = on; P.tag.classList.toggle('hov', on); } const soup = P.f.slot === 'soup', x = P.x, top = B.cy - (soup ? 22 : 20);
      if (on) { g.strokeStyle = 'rgba(255,232,140,.95)'; g.lineWidth = 3; g.beginPath(); if (soup) g.ellipse(x, B.cy - 6, 46, 44, 0, 0, 7); else g.roundRect(x - 59, B.cy - 41, 118, 70, 12); g.stroke(); }
      if (P.f.hot && (P.x > -40)) steamAt(x, top, 3, 25, 38, P.ph, .74);
      let k = 0; for (const lx of LAMPX) k = Math.max(k, 1 - Math.abs(x - lx) / 46); if (k > 0) { glint(x - 26, B.cy - 16, 13, k); glint(x + 20, B.cy - 4, 10, k * .85); }
      if (P.bad) { const a = .6 + .4 * Math.sin(t * 24); g.strokeStyle = `rgba(255,50,36,${a})`; g.lineWidth = 5; g.beginPath(); g.roundRect(x - 62, B.cy - 46, 124, 80, 14); g.stroke(); } } };
    const drawServe = (S, dt) => { S.t += dt; const f = S.f, T = CAFE_IMG[f.id].tray, im = TRAY[f.id], kd = f.tool, soup = f.slot === 'soup';
      if (S.t < S.pk) { S.x0 = S.P.x; const k = S.t / S.pk; toolAt(kd === 'ladle' && !soup ? 'spoon' : kd, S.x0, S.y0 - 34 * (1 - eOut(k)), .9, L2(-.4, 0, k), 30 * (1 - k) + 8, Math.min(1, k * 3)); return true; }
      const u = cl01((S.t - S.pk) / S.mv), pour = soup ? .7 : 1, k = cl01(u / pour), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, ty = soup ? S.sy - 46 : S.sy, x = L2(S.x0, S.sx + (soup ? 8 : 0), e), pkY = Math.min(S.y0, S.sy) - 74, y = (1 - e) * (1 - e) * S.y0 + 2 * (1 - e) * e * pkY + e * e * ty, s = L2(.55, 1, e);
      if (!S.wh) { S.wh = 1; SND.whoosh(); }
      S.tr += dt; if (S.tr > .022) { S.tr = 0; add2({ k: 'img', im: STAR, x: x + rnd(-14, 14), y: y + rnd(-10, 10), vy: 20, s: rnd(5, 9), life: .42, gr: -.8, sq: 1 }); if (f.hot && Math.random() < .5) puff(x, y - 10, 1, 8, 18, 9, .6, .6); if (soup && Math.random() < .5) add2({ k: 'drop', c: pick(palOf(f.id)), x: x + rnd(-14, 14), y: y + 16, vy: 40, gy: 500, s: rnd(1.6, 2.8), life: .4 }); }
      IMG(gold, x, y - 4, 70 * s, 52 * s, .6);
      if (soup) { if (u > pour) { const p = (u - pour) / (1 - pour), pal = palOf(f.id), z = .3 + .7 * eOut(p); g.save(); trayClip(S); g.globalAlpha = Math.min(1, p * 2); g.drawImage(im, S.sx - T.ax * z, S.sy - T.ay * z, T.w * z, T.h * z); g.restore(); g.globalAlpha = 1; const lx = x - 34, ly = y + 6; g.lineCap = 'round'; g.strokeStyle = pal[0]; g.lineWidth = 11 * (1 - p * .7); g.beginPath(); g.moveTo(lx, ly); g.quadraticCurveTo(lx - 5, ly + 16, S.sx - 8, S.sy + 2); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(lx - 2, ly); g.quadraticCurveTo(lx - 7, ly + 16, S.sx - 10, S.sy); g.stroke(); g.lineCap = 'butt'; toolAt('ladle', x, y, 1, -.85 * eOut(p * 1.6), 0, 1); }
        else { toolAt('ladle', x, y, 1, 0, 0, 1); const z = .5; g.save(); g.beginPath(); g.ellipse(x, y - 4, 29, 10, 0, 0, 7); g.clip(); g.drawImage(im, x - T.ax * z * 1.1, y - 4 - T.ay * z * .7, T.w * z * 1.1, T.h * z * .7); g.restore(); } }
      else { const tz = kd === 'tongs' ? 'tongs' : kd === 'paddle' ? 'paddle' : 'spoon', fd = () => g.drawImage(im, x - T.ax * s, y - T.ay * s, T.w * s, T.h * s); if (tz === 'tongs') { fd(); toolAt('tongs', x, y - 4, .95, Math.sin(e * Math.PI) * -.12, 30 * s + (u > .9 ? (u - .9) * 200 : 0), 1); } else { toolAt(tz, x + 6, y + 10 * s, .8 + .3 * s, u > .8 ? -(u - .8) * 1.6 : 0, 0, 1); fd(); } }
      if (u >= 1) { land(S); return false; } return true; };
    const trayClip = S => { g.beginPath(); g.ellipse(S.sx, S.sy + 1, 54, 41, 0, 0, 7); g.clip(); };

    const trayAt = (k, x, y, z, rot, a) => { g.save(); g.globalAlpha = a == null ? 1 : a; g.translate(x, y); if (rot) g.rotate(rot); g.scale(z, z); g.drawImage(k, -TB[2] / 2, -TB[3] / 2, TB[2], TB[3]); g.restore(); g.globalAlpha = 1; };
    const TCX = TB[0] + TB[2] / 2, TCY = TB[1] + TB[3] / 2, dim = a => { g.fillStyle = `rgba(14,8,28,${a.toFixed(3)})`; g.fillRect(-14, -14, W + 28, H + 28); };
    const title = (s, x, y, px, col, k) => { if (k <= 0) return; const o = wordK(s, col, px), z = 1.7 - .7 * eBack(k); g.globalAlpha = cl01(k * 2.4); g.drawImage(o.k, x - o.w * z / 2, y - o.h * z / 2, o.w * z, o.h * z); g.globalAlpha = 1; };
    const cf = [], shower = (x, y, n) => { for (let i = 0; i < n; i++) cf.push({ x: x + rnd(-210, 210), y: y + rnd(-90, 60), vx: rnd(-260, 260), vy: rnd(-330, -120), r: rnd(0, 6), vr: rnd(-7, 7), t: 0, w: rnd(3, 5.4), c: ['#ffd36b', '#8affa0', '#9ad0ff', '#ff9ab0', '#fff'][i % 5] }); };
    const drawCf = dt => { for (let i = cf.length - 1; i >= 0; i--) { const p = cf[i]; p.t += dt; if (p.t > 2.6 || p.y > H + 20) { cf.splice(i, 1); continue; } p.vx *= 1 - 1.1 * dt; p.vy = Math.min(150, p.vy + 420 * dt); p.x += (p.vx + Math.sin(p.t * 5 + p.r) * 24) * dt; p.y += p.vy * dt; const a = p.r + p.vr * p.t, sy = Math.cos(p.t * 7 + p.r); g.save(); g.translate(p.x, p.y); g.rotate(a); g.fillStyle = p.c; g.fillRect(-p.w, -p.w * .6 * sy, p.w * 2, p.w * 1.2 * sy); g.restore(); } };
    const drawWin = dt => { const e = endT, k = eBack(e / .55), y = L2(TCY, 346, k), z = L2(1, 1.34, k); g.drawImage(matK, TB[0], TB[1], TB[2], TB[3]); dim(.74 * cl01(e / .3));
      g.save(); g.globalAlpha = .95 * cl01(e / .4); g.translate(TCX, 340); g.rotate(t * .25); const rs = 330 * (1 + .04 * Math.sin(t * 4)); g.drawImage(RAYS, -rs, -rs, rs * 2, rs * 2); g.restore(); IMG(gold, TCX, 348, 300, 180, .5 * cl01(e / .4)); drawCf(dt); IMG(dark, TCX, y + 112, 210, 26, .5);
      drawBoss(dt); drawStaff(dt); trayAt(fullK, TCX, y + Math.sin(e * 2.4) * 3, z, 0);
      const px = (p) => TCX + (p.x - TCX) * z, py = p => y + (p.y - TCY) * z; for (const p of pors) if (p.f.hot) steamAt(px(p), py(p) - 14, 3, 26, 58, p.x * .01, .8 * cl01((e - .3) * 3)); for (const [i, p] of pors.entries()) glint(px(p) - 26 + i * 7 % 40, py(p) - 14, 20, Math.max(0, Math.sin(t * 3.4 + i * 1.7) - .3));
      { const sw = (e - .55) / .5; if (sw > 0 && sw < 1) { g.save(); g.beginPath(); g.roundRect(TCX - 164 * z, y - 86 * z, 328 * z, 172 * z, 24); g.clip(); g.globalAlpha = .5 * Math.sin(sw * Math.PI); const x = TCX - 280 + sw * 560; PG(g, [[x, y - 130], [x + 60, y - 130], [x + 10, y + 130], [x - 50, y + 130]], '#fff'); g.restore(); g.globalAlpha = 1; } }
      title('배식 완료!', 392, 172, 46, '#ffe27a', cl01((e - .3) / .25)); stamp('지부장 식사 합격', true, 560, 486, e - 1); drawSay(said.staff, 112, 372, dt); drawSay(said.boss, 704, 78, dt);
      at('p1', .3, () => { shower(250, 90, 50); shower(610, 90, 50); }); at('p2', 1, () => { SND.stamp(); shk = 4; stars(560, 480, 10, 240, 10); }); at('p3', 1.25, () => shower(426, 50, 60)); at('h1', .45, () => { hop(staffA, 190); bs.jv = 90; }); at('h2', 1.1, () => { hop(staffA, 170); bs.jv = 90; }); at('h3', 1.8, () => hop(staffA, 150)); at('b', .1, () => SND.bell()); at('end', 2.7, finish); };
    const drawFail = dt => { const e = endT; if (late) trayAt(fullK, TCX, TCY, 1, 0); else g.drawImage(matK, TB[0], TB[1], TB[2], TB[3]);
      dim(.46 * cl01(e / .3)); drawBoss(dt); drawStaff(dt);
      if (!late) { /* 식판이 들썩이다 뒤집혀 '쨍그랑' 엎어짐 */ const f = cl01((e - .22) / .5), j = e < .22 ? Math.sin(e * 70) * 5 : 0, sy = Math.cos(f * Math.PI), ly = L2(TCY, 453, f) - Math.sin(f * Math.PI) * 74, rk = f >= 1 ? Math.sin((e - .72) * 26) * Math.max(0, .06 - (e - .72) * .1) : 0;
        if (f >= 1) { IMG(dark, TCX, 520, 176, 30, .5); for (const [i, p] of pors.entries()) { const im = TRAY[p.f.id], dx = [-152, 160, -60, 70, 156][i], dy = [40, 52, 78, 80, -40][i], q = cl01((e - .72) / .14), z = .8 * (1.3 - .3 * eOut(q)); g.save(); g.translate(TCX + dx, 456 + dy * .8); g.rotate([-.5, .4, .15, -.2, .3][i]); g.scale(z, z); g.drawImage(im, -p.T.ax, -p.T.ay, p.T.w, p.T.h); g.restore(); } }
        g.save(); g.translate(TCX + j, ly); g.rotate(-.1 * f + rk); g.scale(1 - .06 * f, Math.max(.04, Math.abs(sy)) * (1 - .14 * f)); g.drawImage(sy > 0 ? fullK : backK, -TB[2] / 2, -TB[3] / 2, TB[2], TB[3]); g.restore();
        at('up', .24, () => { SND.whoosh(); for (const p of pors) crumbs(p.f, p.x, p.y, 7, 330); }); at('cr', .72, () => { SND.crash(); shk = 7; wave(TCX, 470, 210, '255,240,210', .4, .5, 7); for (const p of pors) crumbs(p.f, TCX + (p.x - TCX) * .9, 486, 9, 330); stars(TCX, 460, 12, 320, 10); puff(TCX, 500, 6, 150, 26, 18, .8, .5); }); }
      else { for (const id of ticket.ids) if (!served.has(id)) { const s = SC.slots[ticket.slots[id]], a = .55 + .45 * Math.sin(t * 9); g.strokeStyle = `rgba(255,80,60,${a.toFixed(2)})`; g.lineWidth = 3.4; g.setLineDash([9, 6]); g.beginPath(); if (ticket.slots[id] === 'soup') g.ellipse(s[0], s[1], 53, 40, 0, 0, 7); else if (ticket.slots[id] === 'rice') g.roundRect(s[0] - 84, s[1] - 44, 168, 84, 12); else g.roundRect(s[0] - 46, s[1] - 33, 92, 58, 10); g.stroke(); g.setLineDash([]); } }
      const k = cl01((e - (late ? .15 : .42)) / .24); if (k > 0 && cardK) { const z = 1.3 - .3 * eBack(k); g.save(); g.globalAlpha = cl01(k * 2); g.translate(426, cardK.y); g.scale(z, z); g.drawImage(cardK.k, -cardK.w / 2, -cardK.h / 2, cardK.w, cardK.h); g.restore(); g.globalAlpha = 1; }
      drawSay(said.staff, 112, 384, dt); drawSay(said.boss, 704, 78, dt); at('end', 3, finish); };

    /* ================= 한 프레임 ================= */
    const draw = dt => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W * 2, H * 2); beginFrame(dt, st !== 'play', -1); g.imageSmoothingQuality = 'low'; const tr = OX || OY ? `translate(${OX.toFixed(1)}px,${OY.toFixed(1)}px)` : ''; if (tr !== sc.tr) { sc.tr = tr; sc.style.transform = tr; }
      weather(dt); if (st === 'play') drawBoss(dt);
      g.globalCompositeOperation = 'lighter'; for (const [i, x] of LAMPX.entries()) { g.globalAlpha = Math.min(1, M.cone * (.7 + .08 * Math.sin(t * 2.3 + i * 1.9)) + .3 * lastOn) * (st === 'fail' ? .35 : 1); g.drawImage(CONE, x - 85, 185, 170, 88); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      drawPans(); if (st === 'play') { drawStaff(dt); if (lastOn > 0 && !finished) { const id = ticket.ids.find(i => !served.has(i)); if (id) { const s = SC.slots[ticket.slots[id]]; IMG(gold, s[0], s[1], ticket.slots[id] === 'rice' ? 104 : 66, 48, .4 + .3 * Math.sin(t * 5)); } } }
      for (const p of pors) { p.t += dt; if (st === 'play' && p.f.hot) steamAt(p.x, p.y - 16, p.f.slot === 'side' ? 2 : 3, 24, 36, p.x * .01, .6); }
      for (let i = IMPACT.length - 1; i >= 0; i--) { const p = IMPACT[i]; p.t += dt; if (p.t > .3) { IMPACT.splice(i, 1); continue; } const k = 1 - p.t / .3; IMG(p.big ? gold : white, p.x, p.y, p.big ? 92 : 66, p.big ? 62 : 48, k * (p.big ? .8 : .7)); }
      for (const S of serves.slice()) if (!drawServe(S, dt)) { const i = serves.indexOf(S); if (i >= 0) serves.splice(i, 1); }
      if (st === 'won') drawWin(dt); else if (st === 'fail') drawFail(dt);
      drawWaves(dt); drawPs(dt); if (st === 'play') drawWords(dt); drawFx(dt); if (st === 'play') { drawSay(said.staff, 112, 376, dt); drawSay(said.boss, 704, 78, dt); } };

    let lastNw = performance.now();
    c.frame(dtS => { const nw = performance.now(), rd = Math.min(.15, Math.max(0, (nw - lastNw) / 1000)); lastNw = nw; if (!ready) return; const dt = dtS / (c.speed || 1) * CFG.GAME_SPEED, run = st === 'fail' ? 0 : st === 'won' ? Math.max(0, 1 - endT) : 1;
      if (st === 'play') gt += dt; if (run) { const mv = speed * dt * run; beltX += mv; if (beltEl.b1) { beltEl.b1.style.transform = `translateX(${(beltX % 88).toFixed(1)}px)`; beltEl.b2.style.transform = `translateX(${(beltX * 1.9 % 88).toFixed(1)}px)`; }
        if (!finished) { nextIn -= dt; if (nextIn <= 0 && !spawn()) nextIn = .1; }
        for (let i = pans.length - 1; i >= 0; i--) { const P = pans[i]; P.x += mv; if (P.x - P.A.ax > W + 10) { drop(P); pans.splice(i, 1); continue; } place(P); } }
      const lf = Math.max(0, (c.limit - c.elapsed()) / 1000), hu = st === 'play' && !finished && lf < 10;
      if (st === 'play' && !finished) { const sec = lf < 10 ? lf.toFixed(1) : String(Math.ceil(lf)); if (sec !== lastSec) { lastSec = sec; tEl.textContent = sec; } }
      if (hu !== hurOn) { hurOn = hu; hurEl.classList.toggle('on', hu); tmEl.classList.toggle('hur', hu); if (hu) { bossSay('배고프네,\n서두르게!', 'angry', 2.4); say('서둘러야 해요!', 2); } }
      if (hu) { const n = Math.ceil(lf); if (n !== tickN) { tickN = n; SND.tick(); } }
      if (lastOn > 0) { lastOn = finished ? 0 : Math.min(1, lastOn + rd * 2); if (!finished && (beatT -= rd) <= 0) { beatT = 1; SND.beat(); } }
      if (st === 'play' && !finished && c.limit - c.elapsed() <= 50) timeUp2();
      draw(rd); });

    /* 그림이 모두 준비되기 전에는 시계를 멈춰 둠 */
    c.pause(true);
    const go = () => { if (ready || c.over) return; bakeAll();
      let x = 852 - L2(40, 110, R()); const pre = []; while (x > 40) { pre.push(x); x -= speed * L2(CFG.SPAWN_INTERVAL_MIN, CFG.SPAWN_INTERVAL_MAX, R()); } gt = -pre.length; for (const px of pre) { spawn(px); gt += 1; } gt = 0; nextIn = L2(.15, .4, R());   // 시작할 때 벨트에 이미 몇 개(오른쪽부터)
      ready = true; c.pause(false); root.classList.add('cfk-rdy', 'cf-ready'); tEl.textContent = String(Math.ceil(c.limit / 1000)); lastNw = performance.now(); say('식권에 있는 것만\n담아요!', 3); bossSay('내 것만\n받아 오게.', 'idle', 2.6); SND.bell(); draw(0); };
    Promise.all(waits.map(e => (e.decode ? e.decode() : Promise.resolve()).catch(() => {}))).then(() => { try { go(); } catch (e) { setTimeout(() => { throw e; }); } }); c.after(5000, () => { if (bgI.naturalWidth) go(); });

    /* ================= 시험용 연결 ================= */
    const API = { st: () => ({ st, t: +gt.toFixed(2), endT: +endT.toFixed(2), ready, map: M.id, staff: sid, n: served.size, need: N, combo, finished, left: c.limit - c.elapsed() }),
      info: () => ({ ready, finished, menu: ticket.menu, ids: ticket.ids.slice(), labels: ticket.ids.map(ticket.label), slots: { ...ticket.slots }, served: [...served], valid: cafeValidate(), limit: c.limit, speed: c.speed, beltSpeed: speed, t: gt }),
      pans: () => pans.map(P => ({ id: P.f.id, name: P.f.name, want: ticket.ids.includes(P.f.id), x: +P.x.toFixed(1), cx: P.x, cy: B.cy, tagY: SC.labelY + 14 })), press,
      sim: (n, menuIndex) => { const tk2 = cafeMakeTicket(menuIndex == null ? cafePickMenu() : menuIndex), s2 = cafeSpawner(tk2); let tt = 0; const o = []; for (let i = 0; i < n; i++) { const gp = rand(CFG.SPAWN_INTERVAL_MIN, CFG.SPAWN_INTERVAL_MAX); o.push([+tt.toFixed(2), s2.next(tt, gp)]); tt += gp; } return { ticket: tk2.ids, menu: tk2.menu, seq: o }; }, pickMenu: () => cafePickMenu(), maps: MAPS.map(m => m.id) };
    if (window.__toegun) window.__toegun.cafe = API;
    c.cleanup(() => { if (window.__toegun && window.__toegun.cafe === API) delete window.__toegun.cafe; });
  } });
