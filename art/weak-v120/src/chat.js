/* ==== 지부장님의 메시지(chat) v12.0 효과 보강 — 살아 있는 사무실 책상 5곳(창밖 날씨 · 스탠드 · 커피 김 · 떨리는 휴대폰) · 화상 창 속 지부장(BOSS_FACE 상반신) · 답장은 종이비행기 · 막아 내면 방패 · 결말은 유형마다 다른 장면 ==== */
/* 규칙 · 대화 112편 · 출제 · 판정 · 제한 시간은 v7.2 그대로. 바뀐 것은 그림과 효과, 그리고 글자 크기(모니터 화면을 업무 창 가득 써서 답장 12.5px → 17px)
   효과: 메신저가 켜짐 / 메시지마다 말풍선이 튀고 책상 위 휴대폰이 떨림 / 입력 중에는 지부장이 다가오고 압박 빛 / 답장에 올리면 빛 테두리(세 보기가 모두 똑같음) / 고르면 종이비행기가 화상 창으로 날아감
        / 막아 내면 방패가 서류를 튕겨 냄 · 퇴근 방어 게이지 · 연속 질문은 '연속 방어' / 남은 5초 시계와 심장 / 성공은 로그아웃 → 문이 열리고 노을빛 · 도장 · 꽃가루 · 직원(사용자 전신 그림 그대로)
        / 실패는 떠맡음 = 서류 산, 무례 = 번개, 떠넘김 = 되돌아온 서류, 오해 = 돋보기로 놓친 내용, 담당 업무 거절 = 담당표, 답장 없음 = 멈춘 시계 + 왜 틀렸는지와 좋은 답
   정답 여부는 고르기 전까지 DOM · CSS 어디에도 적지 않음 */
const JM_BAG = { recent: [], staff: '' };
G.chat = { id: 'chat', name: '지부장님의 메시지', cmd: '일을 받지 않는 답장을 골라라', hint: '일을 떠맡거나 무례하면 실패', boss: '김사원, 메신저 좀 확인하게.', time: 16,
  setup(root, c) {
    /* v7.2: 대화 112편(카테고리 10 · 연속 질문 10) · 판정은 answerId(데이터)로만, 정답 여부는 DOM · CSS 어디에도 적지 않음 */
    if (!document.getElementById('jm-css')) document.head.append(h('style', { id: 'jm-css' }, JM_CSS));
    const T = window.__chatTest || null, D = CH_DATA, A = JM_ART, fast = !!(T && T.fast);
    const dk = T && T.diff || D.diffOf(c.tier, c.relax, Math.random());
    const seed = T && T.seed != null ? T.seed : (Math.random() * 4294967296) >>> 0;
    const g = D.generate(seed, dk, { id: T && T.id, bg: T && T.bg, recent: JM_BAG.recent });
    const SC = g.S; JM_BAG.recent.push(SC.scenarioId); if (JM_BAG.recent.length > 24) JM_BAG.recent.shift();
    const spk = SC.speakerId, bgId = T && T.map && D.BGS[T.map] ? T.map : g.bg;
    const st = { state: 'INIT', k: 0, picked: [], seenAtt: new Set(), pane: null, result: null, failType: null, why: '', combo: 0 };
    const cov = { snd: {}, faces: {}, menus: {}, keys: 0, hover: 0, att: 0 };

    /* ================= 그림과 효과(공통 도구는 이 함수 안에만) ================= */
    const FX = (() => {
      const MAPS = [
        { id: 'sunset', name: '노을 사무실', sky: ['#f0653e', '#ff9d5a', '#ffd98c'], far: '#b86a6c', near: '#5f3450', lit: '#ffe08a', p: .42, wall: ['#f3dcbc', '#cfa67a'], wood: ['#b0744a', '#6e4228'], glow: '255,190,110', on: 0 },
        { id: 'night', name: '야근 중인 밤', sky: ['#080d28', '#1b2860', '#4d4386'], far: '#27305f', near: '#0f1534', lit: '#ffdf86', p: .6, wall: ['#525882', '#2a2f52'], wood: ['#74503f', '#3c2620'], glow: '130,160,255', on: 1 },
        { id: 'rain', name: '비 오는 저녁', sky: ['#3c475e', '#66758f', '#97a6bb'], far: '#5a687e', near: '#303b50', lit: '#ffe39a', p: .46, wall: ['#c2cad4', '#8792a2'], wood: ['#8e664b', '#52362a'], glow: '150,185,225', on: 1 },
        { id: 'weekend', name: '주말의 조용한 회사', sky: ['#3fa4ec', '#8fd2fb', '#ecf9ff'], far: '#9dbfd8', near: '#5f88aa', lit: '#eefaff', p: .3, wall: ['#fbf5e8', '#dccfb4'], wood: ['#c9935c', '#8a5a34'], glow: '190,230,255', on: 0 },
        { id: 'morning', name: '이른 아침', sky: ['#86cbee', '#ffe9d0', '#ffc79c'], far: '#b6c4da', near: '#7f92b4', lit: '#fff7d6', p: .16, wall: ['#eef7f8', '#bcd3d8'], wood: ['#bd8a60', '#7c5236'], glow: '255,232,196', on: 0 }
      ], TAG = '', BUSTD = 112, BUSTH = 46;
    /* ---- 공통 그림 도구(art/p3-kit/kit.js 를 블록마다 끼워 넣음 · 이 업무 안에서만 쓰는 지역 이름) ---- */
    const W = 852, H = 548, PH = 430, PF = 538, TST = window.__chatTest || null;
    let sd = TST && TST.seed ? TST.seed : 0; const R = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random; if (sd) for (let k = 0; k < 4; k++) R();
    const RI = (a, b) => a + Math.floor(R() * (b - a + 1)), mixA = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const SNAME = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' }, SIDS = Object.keys(SNAME);
    let mi = TST && TST.map ? Math.max(0, MAPS.findIndex(m => m.id === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map) && mi === G.chat.lastMap) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; G.chat.lastMap = mi; const M = MAPS[mi];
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
    if (!document.getElementById('jmk-css')) document.head.append(h('style', { id: 'jmk-css' }, `
.jmk{position:absolute;inset:0;overflow:hidden;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:manipulation;color:#fff}
.jmk-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.jmk-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 52%,rgba(0,0,0,0) 58%,rgba(8,8,16,.42) 100%)}
.jmk-vig.hurry{animation:jmkHurry .7s ease-in-out infinite alternate}
@keyframes jmkHurry{from{box-shadow:inset 0 0 0 0 rgba(255,40,40,0)}to{box-shadow:inset 0 0 70px 10px rgba(255,40,40,.55)}}
.jmk-flash{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .4s}
.jmk-flash.ok{background:radial-gradient(ellipse at 50% 55%,rgba(255,244,200,.95),rgba(255,230,150,.25) 60%,rgba(255,230,150,0))}
.jmk-flash.bad{background:rgba(255,50,40,.42)}
.jmk-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.jmk-tag b{display:block;font-size:15px;color:#ffd36b}
.jmk-st{position:absolute;right:12px;top:10px;padding:7px 12px;border-radius:10px;background:rgba(16,14,12,.78);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:14px;white-space:nowrap;pointer-events:none}
.jmk-st.hot{background:rgba(160,110,10,.92);color:#fff6c8;box-shadow:0 0 0 2px #ffd36b inset}
.jmk-st.ok{background:rgba(30,120,60,.92);color:#eaffe8;box-shadow:0 0 0 2px #8affa0 inset}
.jmk-st.bad{background:rgba(150,30,30,.92);color:#ffe8e8;box-shadow:0 0 0 2px #ff8a8a inset}
.jmk-b{position:absolute;margin:0;padding:0;border:0;border-radius:12px;background:transparent;color:transparent;cursor:pointer;font-size:1px;touch-action:manipulation}
.jmk-b:focus{outline:none}.jmk-b:focus-visible{outline:3px solid #ffd36b;outline-offset:1px}
`));
    root.classList.add('jmk');
    const cv = h('canvas', { class: 'jmk-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d'), flashEl = h('div', { class: 'jmk-flash' }), vigEl = h('div', { class: 'jmk-vig' }), stEl = h('div', { class: 'jmk-st' }, ''), tagEl = h('div', { class: 'jmk-tag' }, h('b', null, M.name), TAG);
    root.append(cv, vigEl, flashEl, tagEl, stEl);
    const hot = (x, y, w, hh, label, attr) => { const b = h('button', Object.assign({ class: 'jmk-b', type: 'button', 'aria-label': label, style: `left:${x}px;top:${y}px;width:${w}px;height:${hh}px` }, attr || {}), label); root.append(b); return b; };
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
    const setSt = (s, cl) => { const k = s + '|' + (cl || ''); if (k === lastSt) return; lastSt = k; stEl.textContent = s; stEl.className = 'jmk-st' + (cl ? ' ' + cl : ''); };
    const flash2 = cl => { flashEl.className = 'jmk-flash ' + cl; flashEl.style.opacity = '1'; c.after(200, () => { flashEl.style.opacity = '0'; }); };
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
    const beginFrame = (dt, end, hurryAt) => { t += dt; if (end) endT += dt; shk = Math.max(0, shk - dt * 10); OX = shk ? (Math.random() - .5) * shk * 2 : 0; OY = shk ? (Math.random() - .5) * shk * 1.4 : 0; const hu = !end && (c.limit - c.elapsed()) / 1000 < hurryAt; if (hu !== hurry) { hurry = hu; vigEl.className = 'jmk-vig' + (hu ? ' hurry' : ''); } g.setTransform(2, 0, 0, 2, OX * 2, OY * 2); };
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
      const P = MAPS.find(m => m.id === bgId) || MAPS[0], ink = '#1d1b22', ink2 = '#1d2233', isBoss = spk === '지피티', calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
      tagEl.remove(); stEl.remove(); vigEl.remove(); cv.style.cssText = 'pointer-events:none;z-index:7'; flashEl.style.zIndex = 8;
      { const im = new Image(); im.src = BOSS_FACE.down || BOSS_FACE.idle; FACES.down = im; const go = () => bustOf(im, 'down', BUSTD, BUSTH); if (im.complete && im.naturalWidth) go(); else im.addEventListener('load', go, { once: true }); }
      /* 뒤에 있는 3D 책상은 이 업무에서 보이지 않으니 그리는 크기만 줄여 둠(다음 업무가 올릴 때 원래 크기로 돌아감) */
      { const sg = root.closest('.stage'), c3 = sg && [...sg.children].find(e => e.tagName === 'CANVAS' && e.classList.contains('dio')); if (c3) { c3.width = 16; c3.height = 16; } }
      const spkSid = SIDS.find(k => SNAME[k] === spk) || '', PHS = 300;
      let sid = TST && TST.staff != null && SNAME[String(TST.staff)] ? String(TST.staff) : SIDS[Math.floor(Math.random() * 9)];
      if (!(TST && TST.staff != null)) while (sid === JM_BAG.staff || sid === spkSid) sid = SIDS[Math.floor(Math.random() * 9)]; JM_BAG.staff = sid; need1(sid, 430); if (spkSid) { need1(spkSid, PHS); need1(spkSid, 430); }

      if (document.getElementById('jmk-x-css')) document.getElementById('jmk-x-css').remove(); document.head.append(h('style', { id: 'jmk-x-css' }, `
.mon:has(>.d3-in.g-chat){left:0;top:0;width:852px;height:548px!important;border:0;box-shadow:none;transform:none!important}
.mon:has(>.d3-in.g-chat)>.appbar,.mon:has(>.d3-in.g-chat)>.mon-led{display:none}
.mon>.d3-in.g-chat{transform:none}
.stage:has(.jmk-cv)>canvas.dio{display:none}
.stage-wrap:has(.jmk-cv)>#atmo,.stage-wrap:has(.jmk-cv)>#lens,.stage-wrap:has(.jmk-cv)>#loom{display:none}
.work.low:has(.jmk-cv){animation:none;box-shadow:0 0 0 5px rgba(255,90,60,.55)}
.work.low:has(.jmk-cv) #lowfx{display:none}
.work.low:has(.jmk-fin){box-shadow:none}
#game:has(.jmk-cv)::after{background:radial-gradient(ellipse at center,transparent 66%,rgba(21,28,40,.26))}
.jmk .jm{line-height:1.36;touch-action:manipulation}
.jmk .jm canvas{image-rendering:auto;position:absolute}
.jmk-flash.ok{background:radial-gradient(ellipse at 50% 55%,rgba(255,240,190,.55),rgba(255,226,150,.16) 60%,rgba(255,226,150,0))}
.jmk-flash.bad{background:rgba(255,40,40,.34)}
.jmk-hur{position:absolute;inset:0;pointer-events:none;z-index:6;opacity:0;will-change:opacity;background:radial-gradient(ellipse at 50% 50%,rgba(255,30,30,0) 74%,rgba(255,40,30,.4) 100%)}
.jmk .hurry .jmk-hur{animation:jmkHur .5s ease-in-out infinite alternate}
@keyframes jmkHur{from{opacity:.2}to{opacity:1}}
/* 위 띠 */
.jmk .jm-top{height:42px;padding:0 10px;gap:9px;border-bottom:2px solid #0a0e1c;background:linear-gradient(#36426c,#1b2340 60%,#141a30);box-shadow:0 3px 10px rgba(0,0,0,.4)}
.jmk .jm-top .ic{width:32px;height:26px}
.jmk .jm-mis b{font-size:16.5px;letter-spacing:0;color:#ffe27a;line-height:1.2}
.jmk .jm-mis span{font-size:12px;color:#c4d0f0;line-height:1.25}
.jmk-gz{display:flex;align-items:center;gap:7px;height:28px;padding:0 9px;border-radius:9px;background:rgba(8,12,26,.72);box-shadow:inset 0 0 0 1.5px rgba(150,176,255,.35);font-size:13px;color:#d8e4ff;white-space:nowrap}
.jmk-gz i{position:relative;width:118px;height:11px;border-radius:6px;background:#0b1020;overflow:hidden;box-shadow:inset 0 0 0 1.5px #46527c}
.jmk-gz i u{position:absolute;inset:1.5px;border-radius:5px;background:linear-gradient(#fff3b4,#ffc23c 45%,#f08a1c);transform-origin:left;transform:scaleX(0);transition:transform .55s cubic-bezier(.2,1.2,.4,1)}
.jmk-gz em{font-style:normal;font-size:14px;color:#ffe27a;min-width:28px;text-align:right}
.jmk-gz.up{animation:jmkUp .5s cubic-bezier(.2,1.8,.4,1)}
@keyframes jmkUp{35%{transform:scale(1.045)}}
.jmk .jm-tm{width:140px;height:30px;border:0;border-radius:9px;background:rgba(8,12,26,.8);box-shadow:inset 0 0 0 1.5px #56648f;padding:0 9px 0 7px}
.jmk .jm-tm b{font-size:18px;width:42px}
.jmk .jm-tm i{height:10px;border-radius:5px;background:#0b1020;box-shadow:inset 0 0 0 1.5px #46527c}
.jmk .jm-tm i u{inset:1.5px;border-radius:4px;background:linear-gradient(#a6ffc8,#35c878)}
.jmk .jm-tm.hold i u{background:linear-gradient(#c4e2ff,#5a9cf0)}
.jmk .jm-tm.warn{animation:none;box-shadow:inset 0 0 0 2px #ff6a5a;background:#48101a}
.jmk .jm-tm.warn i u{background:linear-gradient(#ffb0a0,#ff4a3a)}
.jmk .jm-tm.warn img{animation:jmkTick .25s ease-in-out infinite alternate}
@keyframes jmkTick{from{transform:rotate(-16deg)}to{transform:rotate(16deg)}}
.jmk .jm-tm.beat b{animation:jmkBeat .42s cubic-bezier(.2,1.6,.4,1)}
@keyframes jmkBeat{0%{transform:scale(1.42)}}
.jmk .jm-tm.warn b{color:#ffd0c4}
.jmk-hrt{position:absolute;right:9px;top:1px;font-size:20px;line-height:28px;color:#ff5a5a;text-shadow:0 0 0 #000,1px 1px 0 #2a0610,-1px -1px 0 #2a0610,1px -1px 0 #2a0610,-1px 1px 0 #2a0610;opacity:0;pointer-events:none}
.jmk .jm-tm.warn .jmk-hrt{opacity:1;animation:jmkHrt .62s ease-out infinite}
@keyframes jmkHrt{0%{transform:scale(1)}14%{transform:scale(1.42)}30%{transform:scale(1)}44%{transform:scale(1.26)}62%{transform:scale(1)}}
/* 왼쪽: 포스트잇 · 내 상황 */
.jmk .jm-note{left:10px;top:178px;width:226px;height:122px;border:0;border-radius:3px 3px 14px 3px;background:linear-gradient(168deg,#fff8b8,#ffec84 60%,#f4d350);box-shadow:0 0 0 1.5px rgba(80,58,10,.55),3px 6px 10px rgba(20,14,30,.34);padding:9px 11px 6px}
.jmk .jm-note::before{left:84px;top:-8px;width:58px;height:16px;border:0;background:linear-gradient(rgba(255,255,255,.78),rgba(255,255,255,.44));box-shadow:0 1px 3px rgba(0,0,0,.22)}
.jmk .jm-note h4{font-size:14.5px;margin-bottom:3px}
.jmk .jm-note h4 em{font-size:14px;color:#8a5a00}
.jmk .jm-note li{font-size:13.5px;height:20px;gap:6px}
.jmk .jm-prog{left:11px;right:11px;bottom:6px;font-size:12px}
.jmk .jm-prog i{height:9px;border-radius:5px;border:0;box-shadow:inset 0 0 0 1.5px #6a5210;overflow:hidden}
.jmk .jm-prog i u{background:linear-gradient(#8af0ac,#2a9c5c)}
.jmk .jm-ctx{left:10px;top:309px;width:226px;min-height:58px;max-height:112px;border:0;border-radius:9px;overflow:hidden;background:linear-gradient(#ffffff,#e9f0ff);box-shadow:0 0 0 1.5px #1d2a50,3px 6px 10px rgba(20,14,30,.34)}
.jmk .jm-ctx h4{font-size:13.5px;padding:3px 9px;background:linear-gradient(#6b9dfa,#2f68cc)}
.jmk .jm-ctx h4 em{font-size:12px;color:#e6efff}
.jmk .jm-ctx ul{padding:5px 8px 3px}
.jmk .jm-ctx li{font-size:13px;line-height:1.3;margin-bottom:3px}
.jmk .jm-ctx li img{margin-top:0}
.jmk .jm-ctx li span{word-break:keep-all;overflow-wrap:anywhere}
/* 모니터 */
.jmk-mon{position:absolute;left:244px;top:46px;width:606px;height:500px;border-radius:13px;background:linear-gradient(#4a5064,#22252f 5%,#181a22 93%,#30343f);box-shadow:0 0 0 1.5px #0a0b10,inset 0 1.5px 0 rgba(255,255,255,.34),-4px 8px 18px rgba(0,0,0,.45);z-index:2}
.jmk-mon:before{content:'';position:absolute;inset:-7px;border-radius:18px;box-shadow:0 0 20px 7px rgba(${P.glow},.75);opacity:0;transition:opacity .5s}
.jmk-mon.lit:before{opacity:1;transition:opacity .08s}
.jmk-mon b{position:absolute;left:0;right:0;bottom:1px;text-align:center;font-size:9px;line-height:11px;letter-spacing:2px;color:#8b93a8;font-weight:400}
.jmk-mon b:after{content:'';position:absolute;right:16px;top:3px;width:5px;height:5px;border-radius:50%;background:#64ffa4;box-shadow:0 0 6px #64ffa4}
.jmk .jm-win{left:252px;top:53px;width:590px;height:480px;border:0;border-radius:5px;overflow:hidden;background:#f4f7fe;box-shadow:0 0 0 1.5px #0b0d14;opacity:0;transform:scale(1,.006);transition:transform .26s cubic-bezier(.2,.9,.3,1),opacity .1s}
.jmk .jm-win.open{opacity:1;transform:none}
.jmk .jm-win.off{transform:scale(1,.006);opacity:1}
.jmk .jm-win.off2{transform:scale(0,.006);opacity:0;transition:transform .16s,opacity .16s}
.jmk-boot{position:absolute;inset:0;z-index:12;background:radial-gradient(ellipse at 50% 45%,#2f62c4,#152a62 75%);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;font-size:20px;transition:opacity .22s;pointer-events:none}
.jmk-boot small{font-size:13.5px;color:#cfe0ff}
.jmk-boot i{width:210px;height:9px;border-radius:5px;background:rgba(0,0,0,.4);overflow:hidden;box-shadow:inset 0 0 0 1px rgba(255,255,255,.35)}
.jmk-boot i u{display:block;height:100%;background:linear-gradient(#e4f6ff,#74bcff);transform-origin:left;animation:jmkLoad .46s cubic-bezier(.3,.1,.3,1) both}
@keyframes jmkLoad{from{transform:scaleX(0)}}
.jmk-boot.out{opacity:0}
.jmk .jm-tb{height:24px;border-bottom:1px solid #1c3b80;background:linear-gradient(#7fb0ff,#3d74e0 55%,#2c5cc0);padding:0 5px 0 8px}
.jmk .jm-tb b{font-size:13.5px}
.jmk .jm-tb .on{font-size:12px}
.jmk .jm-tb .on::before{border:0;border-radius:50%;box-shadow:0 0 5px #4fe08f}
.jmk .jm-tb button{width:22px;height:17px;border:0;border-radius:4px;line-height:15px;box-shadow:0 0 0 1px #1c3468}
.jmk-up{height:262px;flex:none;display:flex;position:relative}
.jmk .jm-rail{width:58px;padding-top:6px;gap:3px;background:linear-gradient(90deg,#1b2542,#2c3a64)}
.jmk .jm-rail button{width:52px;height:54px;border:0;border-radius:8px;font-size:11.5px;gap:3px;padding:5px 0;color:#cbd6f4;transition:transform .12s}
.jmk .jm-rail button.on{background:linear-gradient(#5278d6,#3454a4);box-shadow:inset 0 0 0 1.5px #8db0ff}
.jmk .jm-rail button:active{transform:scale(.93)}
.jmk .jm-rail button .bd{right:2px;top:1px;min-width:17px;height:17px;border:0;border-radius:9px;font-size:11.5px;line-height:17px;text-align:center;background:linear-gradient(#ff8a70,#dc2c22);box-shadow:0 0 0 1.5px #fff}
.jmk .jm-rail button .bd.go{animation:jmkPop .36s cubic-bezier(.2,2.2,.4,1)}
@keyframes jmkPop{from{transform:scale(0)}}
.jmk .jm-main{overflow:hidden;background:#e7eefb}
.jmk .jm-hd{height:38px;border-bottom:1px solid #c6d1ea;background:linear-gradient(#ffffff,#e9effb);padding:0 9px}
.jmk .jm-av{border:0;border-radius:7px;box-shadow:0 0 0 1.5px #2a3556,0 2px 4px rgba(20,30,60,.3);background:linear-gradient(#dfe8fb,#aebfe0)}
.jmk .jm-hd .jm-av{width:30px;height:30px}
.jmk .jm-av.sm{width:32px;height:32px}
.jmk .jm-hd .nm b{font-size:14.5px}.jmk .jm-hd .nm b small{font-size:12px}
.jmk .jm-hd .nm span{font-size:11.5px;line-height:1.1;color:#1f8a50}
.jmk .jm-hd .mem img{width:24px;height:24px;border:0;border-radius:5px;box-shadow:0 0 0 1.5px #2a3556;margin-left:-4px}
.jmk .jm-list{background-color:#e7eefb;padding:6px 10px 6px;gap:6px}
.jmk .jm-day{font-size:11.5px;border-radius:9px;background:#d3ddf1;color:#475069;padding:1px 12px;margin:0}
.jmk .jm-row{animation:none}
.jmk .jm-row.prev{opacity:.86}
.jmk .jm-row .sp{width:32px}
.jmk .jm-col{max-width:85%}
.jmk .jm-row.me .jm-col{max-width:92%}
.jmk .jm-who{font-size:12.5px;margin-bottom:1px}
.jmk .jm-bub{border:0;border-radius:4px 12px 12px 12px;padding:5px 11px 6px;font-size:15.5px;line-height:1.36;box-shadow:0 0 0 1.5px #2a3556,0 3px 6px rgba(30,40,80,.2);background:linear-gradient(#ffffff,#f1f6ff);color:#141a2c}
.jmk .jm-row.staff .jm-bub{background:linear-gradient(#f2fff6,#dff5ea)}
.jmk .jm-row.me .jm-bub{border-radius:12px 4px 12px 12px;background:linear-gradient(#fff0a8,#ffd650)}
.jmk .jm-row.pop .jm-bub,.jmk .jm-row.pop .jm-att{animation:jmkBub .4s cubic-bezier(.2,1.9,.4,1);transform-origin:0 0}
.jmk .jm-row.me.pop .jm-bub{transform-origin:100% 100%}
@keyframes jmkBub{0%{transform:translateY(12px) scale(.55);opacity:0}45%{opacity:1}}
.jmk .jm-row.pop .jm-av{animation:jmkPop .3s cubic-bezier(.2,1.8,.4,1)}
.jmk .jm-bub.edited{animation:jmkEdit .5s}
@keyframes jmkEdit{0%{transform:scaleY(.2)}60%{transform:scaleY(1.08)}}
.jmk .jm-bub .ed{font-size:12px}
.jmk .jm-bub .q{font-size:13px;border-radius:4px}.jmk .jm-bub .q b{font-size:12.5px}
.jmk .jm-tm2{font-size:11px;color:#5d677f}
.jmk .jm-att{border:0;border-radius:10px;min-width:226px;box-shadow:0 0 0 1.5px #2a3556,0 3px 6px rgba(30,40,80,.2);background:linear-gradient(#fff,#f1f6ff)}
.jmk .jm-att b{font-size:14px}.jmk .jm-att span{font-size:12px}
.jmk .jm-att em{font-size:12.5px;border:0;border-radius:6px;background:linear-gradient(#6b9dfa,#2f68cc);padding:4px 8px}
.jmk .jm-att.seen em{background:linear-gradient(#4fcf8a,#218a52)}
.jmk .jm-typing{height:22px;font-size:12.5px;color:#34405e;background:linear-gradient(#e7eefb,#dbe5f8);padding:0 10px;gap:5px}
.jmk .jm-typing .tw{margin-right:1px}
.jmk .jm-typing i{width:7px;height:7px;border-radius:50%;background:#4a7ce0;animation:jmkDot .7s infinite}
@keyframes jmkDot{0%,60%,100%{transform:none;opacity:.45}30%{transform:translateY(-5px);opacity:1}}
/* 화상 창 속 지부장 */
.jmk-side{width:146px;flex:none;position:relative;background:linear-gradient(#222d50,#10162a);border-left:1.5px solid #0b1020;overflow:hidden;color:#fff}
.jmk-side canvas{left:0;top:0;width:146px;height:184px}
.jmk-side .nm2{position:absolute;left:0;right:0;top:184px;height:78px;padding:6px 9px;background:linear-gradient(#2d3a66,#161d36);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.22)}
.jmk-side .nm2 b{display:block;font-size:14px;white-space:nowrap}
.jmk-side .nm2 span{display:block;font-size:12.5px;color:#ffe49a;height:18px;white-space:nowrap}
.jmk-side .nm2 em{display:flex;align-items:center;gap:6px;font-style:normal;font-size:12px;color:#ffc4b8;margin-top:3px}
.jmk-side .nm2 i{flex:1;height:9px;border-radius:5px;background:#0b1020;overflow:hidden;box-shadow:inset 0 0 0 1.5px #5a4a70}
.jmk-side .nm2 i u{display:block;height:100%;border-radius:5px;background:linear-gradient(90deg,#ffb347,#ff3d3d);transform-origin:left;transform:scaleX(.1);transition:transform .3s}
.jmk-side .rec{position:absolute;left:6px;top:5px;font-size:11px;line-height:15px;padding:0 6px;border-radius:8px;background:rgba(8,10,22,.72);color:#fff}
.jmk-side .rec:before{content:'';display:inline-block;width:6px;height:6px;border-radius:50%;background:#ff5050;margin-right:4px;vertical-align:1px}
/* 답장 */
.jmk .jm-rep{flex:1;border-top:1.5px solid #9fb2dc;background:linear-gradient(#eef3ff,#d6e1f8);padding:4px 9px 5px}
.jmk .jm-rep .lb{font-size:13px;margin:0 2px 4px;color:#33405f}
.jmk .jm-rep .lb em{color:#1f55b8;font-size:13px}
.jmk .jm-opt,.jmk .jm-rep.lock .jm-opt{position:relative;height:51px;min-height:0;margin-bottom:5px;border:0;border-radius:11px;padding:0 10px 0 8px;gap:10px;font-size:17px;line-height:1.24;color:#10162a;background:linear-gradient(#ffffff,#eaf1ff);box-shadow:0 0 0 1.5px #2a3556,0 3px 0 #7e93c4;opacity:1;touch-action:manipulation;transition:transform .12s cubic-bezier(.2,1.6,.4,1)}
.jmk .jm-opt .n{width:29px;height:29px;border-radius:8px;background:linear-gradient(#46568a,#1d2747);font-size:17px;box-shadow:inset 0 1.5px 0 rgba(255,255,255,.35)}
.jmk .jm-opt img{width:20px;height:20px;order:3}
.jmk .jm-opt:not(.wait){animation:jmkOpt .3s cubic-bezier(.2,1.4,.4,1) backwards}
.jmk .jm-opt:nth-child(2):not(.wait){animation-delay:.05s}.jmk .jm-opt:nth-child(3):not(.wait){animation-delay:.1s}
@keyframes jmkOpt{from{transform:translateY(16px);opacity:0}}
.jmk .jm-opt:after{content:'';position:absolute;inset:-2px;border-radius:13px;box-shadow:inset 0 0 0 3px #3f8cff,0 0 11px 3px rgba(80,160,255,.8);opacity:0;pointer-events:none;transition:opacity .12s}
.jmk .jm-opt:hover:not(:disabled),.jmk .jm-opt:focus-visible{background:linear-gradient(#ffffff,#eaf1ff);transform:translateX(4px)}
.jmk .jm-opt:hover:not(:disabled):after,.jmk .jm-opt:focus-visible:after{opacity:1}
.jmk .jm-opt:hover:not(:disabled) .n{background:linear-gradient(#6fb0ff,#2360c8);color:#fff}
.jmk .jm-opt:active:not(:disabled){transform:translateX(4px) scale(.985)}
.jmk .jm-opt.wait{background:linear-gradient(#e4eaf6,#d4dcee);box-shadow:0 0 0 1.5px #93a0c0}
.jmk .jm-opt.wait span{color:#5c6786;font-size:15px}
.jmk .jm-opt.wait .n{background:#8a96b6;color:#fff;font-size:16px}
.jmk .jm-opt:disabled:not(.wait){animation:none;box-shadow:0 0 0 1.5px #93a0c0;background:#dbe2f0;color:#5c6786}
.jmk .jm-opt.pick:disabled:not(.wait){background:linear-gradient(#fff2b4,#ffd650);color:#10162a;box-shadow:0 0 0 2px #1d2233,0 3px 0 #b8902a;transform:translateX(3px)}
/* 덧창 */
.jmk .jm-pane{left:58px;animation:jmkPane .2s cubic-bezier(.2,1.1,.4,1);background:#f2f6ff}
@keyframes jmkPane{from{transform:translateY(20px);opacity:0}}
.jmk .jm-pane h5{font-size:15px;background:linear-gradient(#3d4f86,#232f56)}
.jmk .jm-pane h5 button{font-size:13.5px;border:0;border-radius:6px;padding:4px 11px;box-shadow:0 0 0 1.5px #0f1630}
.jmk .jm-pane .pb{font-size:14px;padding:9px 12px}
.jmk .jm-pane .pb button{font-size:13px!important;border-radius:6px;padding:3px 10px}
.jmk .jm-org .pp{font-size:12px;white-space:nowrap}.jmk .jm-org .pp img{width:24px;height:24px}.jmk .jm-org .tm b{font-size:13px}.jmk .jm-org .tm,.jmk .jm-boss{border-width:1.5px;border-radius:7px;overflow:hidden}.jmk .jm-boss{font-size:14px}
.jmk .jm-modal{left:470px;top:206px;width:452px;border:0;border-radius:11px;overflow:hidden;box-shadow:0 0 0 2px #1d2233,0 12px 30px rgba(0,0,0,.5);animation:jmkMod .24s cubic-bezier(.2,1.5,.4,1)}
@keyframes jmkMod{from{transform:translate(-50%,-50%) scale(.7);opacity:0}}
.jmk .jm-modal h5{height:36px;font-size:14.5px;background:linear-gradient(#4fcf8a,#1f8a50)}
.jmk .jm-modal h5 button{width:46px;height:28px;border:0;border-radius:6px;font-size:18px;line-height:26px}
.jmk .jm-modal .pb{font-size:14.5px;max-height:220px}.jmk .jm-modal table{font-size:14.5px}.jmk .jm-modal .ft{font-size:12px}
.jmk .jm-toast{top:5px;bottom:auto;border-radius:8px;font-size:13.5px;box-shadow:0 0 0 1.5px #7fa8ff,0 4px 12px rgba(0,0,0,.4)}
.jmk .jm-shake{animation:jmkShk .34s}
@keyframes jmkShk{15%{transform:translate(-7px,3px)}35%{transform:translate(7px,-3px)}55%{transform:translate(-5px,2px)}75%{transform:translate(4px,-1px)}}
/* 결말 */
.jmk .fin>.jm-top,.jmk .fin>.jm-note,.jmk .fin>.jm-ctx,.jmk .fin>.jm-win,.jmk .fin>.jmk-mon,.jmk .fin>canvas,.jmk .fin>.jmk-hur{visibility:hidden}
.jmk-card{position:absolute;left:18px;top:16px;width:600px;z-index:9;border-radius:15px;background:linear-gradient(#ffffff,#eef2fb);color:#141a2c;box-shadow:0 0 0 3px #1d1b22,0 0 0 6px #ff6a58,0 14px 28px rgba(0,0,0,.5);padding:11px 16px 13px;animation:jmkCard .36s cubic-bezier(.2,1.5,.4,1)}
@keyframes jmkCard{from{transform:translateY(-60px) scale(.9);opacity:0}}
.jmk-card h3{margin:0;font-size:21px;line-height:1.3;color:#c9261e;font-weight:400;padding-right:112px;word-break:keep-all}
.jmk-card p{display:flex;gap:10px;margin:7px 0 0;font-size:15.5px;line-height:1.33;word-break:keep-all;align-items:flex-start;animation:jmkRow .3s ease-out backwards}
.jmk-card p:nth-of-type(1){animation-delay:.15s}.jmk-card p:nth-of-type(2){animation-delay:.3s}.jmk-card p:nth-of-type(3){animation-delay:.45s}
@keyframes jmkRow{from{transform:translateX(-26px);opacity:0}}
.jmk-card p i{flex:none;font-style:normal;width:64px;text-align:center;font-size:13.5px;line-height:20px;border-radius:6px;color:#fff;background:#6a7590}
.jmk-card p.me i{background:linear-gradient(#ff8a78,#c8302a)}.jmk-card p.me span{color:#9a201a}
.jmk-card p.ok i{background:linear-gradient(#4fd08c,#1c8a4c)}
.jmk-card p.ok span{color:#0c5e32;font-size:16.5px}
.jmk-card p.me,.jmk-card p.why{padding-right:104px}
.jmk-card .jm-stamp{right:12px;top:12px;margin-top:0;width:92px;height:62px;border-radius:10px;font-size:19px;line-height:1.12;border-width:3.5px;text-align:center;background:rgba(255,255,255,.92);animation:jmkStp .3s .45s cubic-bezier(.2,1.8,.4,1) backwards}
@keyframes jmkStp{from{transform:rotate(-14deg) scale(2.4);opacity:0}}
@media (prefers-reduced-motion:reduce){.jmk .hurry .jmk-hur,.jmk .jm-tm.warn img,.jmk .jm-tm.warn .jmk-hrt{animation:none}}
`));
      /* ---------- 그림 도구 ---------- */
      const e01 = v => Math.max(0, Math.min(1, v)), ease = k => k * k * (3 - 2 * k), back = k => 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2), rn = (a, b) => a + Math.random() * (b - a);
      const EL = (q, x, y, rx, ry, f, s, lw) => { q.beginPath(); q.ellipse(x, y, rx, ry, 0, 0, 7); if (f) { q.fillStyle = f; q.fill(); } if (s) { q.strokeStyle = s; q.lineWidth = lw || 2; q.stroke(); } };
      const poly = (q, pts, f, s, lw) => { q.beginPath(); pts.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); q.closePath(); if (f) { q.fillStyle = f; q.fill(); } if (s) { q.strokeStyle = s; q.lineWidth = lw || 2; q.lineJoin = 'round'; q.stroke(); } };
      const spr = (w, hh, fn) => { const [k, q] = mk(w, hh); fn(q); return { k, w, h: hh }; }, put = (q, s, x, y, a) => { if (a != null) q.globalAlpha = a; q.drawImage(s.k, x, y, s.w, s.h); if (a != null) q.globalAlpha = 1; };
      const blur = (q, px, fn) => { q.save(); q.filter = `blur(${px}px)`; fn(); q.restore(); };
      const wrapT = (q, s, w, px) => { F(q, px); const out = []; let ln = ''; for (const wd of String(s).split(' ')) { const nx = ln ? ln + ' ' + wd : wd; if (q.measureText(nx).width > w && ln) { out.push(ln); ln = wd; } else ln = nx; } if (ln) out.push(ln); return out; };
      const glowP = glowOf(190, 80, 255), glowB = glowOf(110, 180, 255), glowT = glowOf(...P.glow.split(',').map(Number));
      const glow = (q, s, x, y, r, a) => { q.globalCompositeOperation = 'lighter'; q.globalAlpha = a; q.drawImage(s, x - r, y - r, r * 2, r * 2); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; };
      const label = (s, px, col, lw) => { const [, m] = mk(2, 2); F(m, px); const w = m.measureText(s).width + 24; return spr(w, px * 1.7, q => OT(q, s, w / 2, px * .85, px, col, lw || Math.max(5, px * .24))); };

      /* ---------- 창밖 도시 ---------- */
      const city = (q, x, y, w, hh, sc, lits) => { q.save(); q.beginPath(); q.rect(x, y, w, hh); q.clip(); q.fillStyle = G2(q, y, y + hh * .92, P.sky); q.fillRect(x, y, w, hh); const sx = x + w * .7, sy = y + hh * .34, r = 12 * sc;
        if (P.id === 'night') { q.globalCompositeOperation = 'lighter'; q.globalAlpha = .5; q.drawImage(glowB, sx - r * 4, sy - r * 4, r * 8, r * 8); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; EL(q, sx, sy, r, r, '#fff8dc'); EL(q, sx - r * .3, sy - r * .2, r * .22, r * .18, 'rgba(180,170,140,.5)'); EL(q, sx + r * .3, sy + r * .32, r * .3, r * .2, 'rgba(180,170,140,.4)'); q.fillStyle = '#fff'; for (let i = 0; i < 34; i++) { q.globalAlpha = .3 + rr() * .6; q.fillRect(x + rr() * w, y + rr() * hh * .55, 1.3, 1.3); } q.globalAlpha = 1; }
        else if (P.id === 'rain') { blur(q, 5, () => { for (let i = 0; i < 9; i++) EL(q, x + rr() * w, y + rr() * hh * .3, w * .16, hh * .09, i % 2 ? 'rgba(40,50,70,.6)' : 'rgba(120,134,156,.6)'); }); }
        else { q.globalCompositeOperation = 'lighter'; q.globalAlpha = .85; q.drawImage(glowW, sx - r * 6, sy - r * 6, r * 12, r * 12); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; const sg = q.createRadialGradient(sx - r * .3, sy - r * .3, 0, sx, sy, r); sg.addColorStop(0, '#ffffff'); sg.addColorStop(1, P.id === 'sunset' ? '#ffe28a' : '#fff4c4'); EL(q, sx, sy, r, r, sg);
          for (const [dx, dy, k] of [[.14, .2, 1], [.42, .32, .8], [.88, .16, .7]]) for (const [ax, ay, cr] of [[-14, 3, 9], [0, -2, 13], [14, 3, 10], [4, 5, 15]]) EL(q, x + w * dx + ax * sc * k, y + hh * dy + ay * sc * k, cr * sc * k, cr * .55 * sc * k, P.id === 'sunset' ? 'rgba(255,196,160,.5)' : 'rgba(255,255,255,.72)'); }
        for (const [col, hb, w0] of [[P.far, .56, 17], [P.near, .36, 23]]) for (let px = x - 5; px < x + w;) { const bw = (w0 + rr() * 13) * sc, bh = hh * hb * (.6 + rr() * .75), py = y + hh - bh; q.fillStyle = GX(q, px, px + bw, [col, col, 'rgba(0,0,0,.18)']); q.fillStyle = col; q.fillRect(px, py, bw, bh); q.fillStyle = 'rgba(255,255,255,.16)'; q.fillRect(px, py, 1.6 * sc, bh); q.fillStyle = 'rgba(0,0,0,.16)'; q.fillRect(px + bw * .7, py, bw * .3, bh); if (rr() < .3) { q.fillStyle = col; q.fillRect(px + bw * .45, py - 9 * sc, 1.6 * sc, 9 * sc); }
          for (let yy = py + 5 * sc; yy < y + hh - 3; yy += 7.5 * sc) for (let xx = px + 3.5 * sc; xx < px + bw - 4 * sc; xx += 5.6 * sc) if (rr() < P.p) { q.fillStyle = P.lit; q.globalAlpha = .55 + rr() * .45; q.fillRect(xx, yy, 2.8 * sc, 3.8 * sc); q.globalAlpha = 1; if (lits && rr() < .12) lits.push([xx, yy]); } px += bw + 1; }
        q.fillStyle = G2(q, y + hh * .55, y + hh, ['rgba(255,255,255,0)', P.id === 'night' ? 'rgba(120,130,220,.24)' : 'rgba(255,255,255,.3)']); q.fillRect(x, y + hh * .55, w, hh * .45); q.restore(); };
      const windowAt = (q, x, y, w, hh, sc, lits) => { const fr = P.id === 'night' ? ['#a9afcc', '#5f6688'] : ['#fffaf0', '#bcab92']; q.fillStyle = 'rgba(0,0,0,.26)'; q.fillRect(x - 5, y, w + 16, hh + 15); RR(q, x - 7, y - 7, w + 14, hh + 14, 4, GX(q, x - 7, x + w + 7, fr), ink, 2.2); city(q, x, y, w, hh, sc, lits);
        q.save(); q.beginPath(); q.rect(x, y, w, hh); q.clip(); for (const a of [.06, .58]) poly(q, [[x + w * a + 30, y], [x + w * a + 52, y], [x + w * a + 8, y + hh], [x + w * a - 14, y + hh]], 'rgba(255,255,255,.13)'); q.restore();
        q.strokeStyle = ink; q.lineWidth = 2; q.strokeRect(x, y, w, hh); q.fillStyle = GX(q, x + w / 2 - 3, x + w / 2 + 3, fr); q.fillRect(x + w / 2 - 3, y, 6, hh); q.fillStyle = 'rgba(0,0,0,.35)'; q.fillRect(x + w / 2 + 3, y, 1.5, hh);
        for (let i = 0; i < 3; i++) { q.fillStyle = G2(q, y + i * 5.4, y + i * 5.4 + 4.6, fr); q.fillRect(x, y + i * 5.4, w, 4.4); q.fillStyle = 'rgba(0,0,0,.28)'; q.fillRect(x, y + i * 5.4 + 4.4, w, 1); }
        RR(q, x - 13, y + hh + 6, w + 26, 8, 3, G2(q, y + hh + 6, y + hh + 14, fr), ink, 2); };
      const leaf = (q, x, y, a, l, w, f) => { q.save(); q.translate(x, y); q.rotate(a); q.beginPath(); q.moveTo(0, 0); q.quadraticCurveTo(l * .5, -w, l, 0); q.quadraticCurveTo(l * .5, w, 0, 0); q.fillStyle = f; q.fill(); q.strokeStyle = 'rgba(10,40,24,.8)'; q.lineWidth = 1.3; q.stroke(); q.strokeStyle = 'rgba(255,255,255,.32)'; q.lineWidth = 1; q.beginPath(); q.moveTo(2, 0); q.lineTo(l * .85, 0); q.stroke(); q.restore(); };
      const plant = (q, x, y, s) => { EL(q, x + 4, y, 21 * s, 5 * s, 'rgba(10,6,16,.35)'); for (let i = 0; i < 11; i++) leaf(q, x, y - 20 * s, -1.57 + (i - 5) * .27, (50 - Math.abs(i - 5) * 3.2) * s, 7 * s, i % 2 ? '#62bd6c' : '#2f8450'); poly(q, [[x - 15 * s, y - 24 * s], [x + 15 * s, y - 24 * s], [x + 11 * s, y], [x - 11 * s, y]], GX(q, x - 15 * s, x + 15 * s, ['#f0a27a', '#d06a40', '#93401f']), ink, 2); RR(q, x - 18 * s, y - 29 * s, 36 * s, 8 * s, 3, GX(q, x - 18 * s, x + 18 * s, ['#f8b48c', '#b9562f']), ink, 2); };

      /* ---------- 책상 배경(움직이지 않는 부분은 한 장으로) ---------- */
      const lits = [], WX = 15, WY = 55, WW = 214, WH = 108, DY = 432;
      const [bgC, bq] = mk(W, H); { const q = bq; q.fillStyle = G2(q, 0, DY, P.wall); q.fillRect(0, 0, W, DY); q.fillStyle = 'rgba(255,255,255,.12)'; for (let x = 0; x < W; x += 34) q.fillRect(x, 0, 17, DY);
        q.fillStyle = G2(q, 168, 240, ['rgba(0,0,0,.18)', 'rgba(0,0,0,0)']); q.fillRect(0, 168, 250, 72); windowAt(q, WX, WY, WW, WH, 1, lits);
        if (P.on) { q.save(); q.globalCompositeOperation = 'lighter'; q.globalAlpha = .55; q.drawImage(glowW, -70, 300, 230, 230); q.restore(); }
        /* 책상 */ q.fillStyle = G2(q, DY, H, P.wood); q.fillRect(0, DY, W, H - DY); q.fillStyle = 'rgba(255,255,255,.34)'; q.fillRect(0, DY, W, 2.4); q.fillStyle = 'rgba(0,0,0,.22)'; q.fillRect(0, DY + 2.4, W, 1.4); q.strokeStyle = 'rgba(40,18,10,.2)'; q.lineWidth = 1.4; for (let i = 0; i < 11; i++) { const y = DY + 12 + i * 10; q.beginPath(); q.moveTo(0, y); q.bezierCurveTo(70, y + rr() * 8 - 4, 150, y + rr() * 8 - 4, 250, y); q.stroke(); }
        blur(q, 7, () => { q.fillStyle = 'rgba(0,0,0,.42)'; q.fillRect(226, DY + 8, 60, 130); }); q.save(); q.globalCompositeOperation = 'lighter'; q.globalAlpha = .32; q.drawImage(glowB, 150, 410, 170, 150); q.restore();
        /* 스탠드 */ { const x = 30, y = 478; EL(q, x + 3, y + 2, 24, 7, 'rgba(0,0,0,.32)'); EL(q, x, y - 2, 21, 7, G2(q, y - 9, y + 4, ['#5f7f74', '#243a34']), ink, 2); q.strokeStyle = ink; q.lineWidth = 7; q.lineJoin = q.lineCap = 'round'; const arm = () => { q.beginPath(); q.moveTo(x, y - 6); q.lineTo(x - 9, y - 46); q.lineTo(x + 14, y - 70); q.stroke(); }; arm(); q.strokeStyle = '#7fa596'; q.lineWidth = 3.4; arm(); q.save(); q.translate(x + 16, y - 72); q.rotate(.5); poly(q, [[-8, -8], [8, -8], [19, 13], [-19, 13]], GX(q, -19, 19, ['#8ed2b6', '#3f8a70', '#1f5344']), ink, 2.2); EL(q, 0, 13, 18, 4.6, P.on ? '#fff6c0' : '#d8dccf', ink, 1.6); q.restore(); }
        plant(q, 84, 486, .9);
        /* 고양이 장식 */ { const x = 128, y = 476; EL(q, x + 3, y, 17, 4.6, 'rgba(0,0,0,.3)'); q.beginPath(); q.moveTo(x + 12, y - 4); q.quadraticCurveTo(x + 27, y - 6, x + 20, y - 20); q.strokeStyle = ink; q.lineWidth = 7; q.stroke(); q.strokeStyle = '#f0a050'; q.lineWidth = 3.8; q.stroke(); EL(q, x, y - 11, 14, 13, GX(q, x - 14, x + 14, ['#ffcf8e', '#e88f3c']), ink, 2); poly(q, [[x - 13, y - 27], [x - 12, y - 42], [x - 2, y - 34]], '#f4a856', ink, 2); poly(q, [[x + 13, y - 27], [x + 12, y - 42], [x + 2, y - 34]], '#e08a38', ink, 2); EL(q, x, y - 26, 14, 11.5, GX(q, x - 14, x + 14, ['#ffd89c', '#eb9644']), ink, 2); EL(q, x - 5, y - 27, 1.8, 2.6, ink); EL(q, x + 5, y - 27, 1.8, 2.6, ink); q.strokeStyle = '#a04a24'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(x - 3, y - 22); q.quadraticCurveTo(x - 1.5, y - 20, x, y - 22); q.quadraticCurveTo(x + 1.5, y - 20, x + 3, y - 22); q.stroke(); }
        /* 지력상사 머그 */ { const x = 58, y = 532; EL(q, x + 5, y, 25, 6, 'rgba(0,0,0,.34)'); q.strokeStyle = ink; q.lineWidth = 9; q.beginPath(); q.arc(x + 20, y - 18, 10, -1.3, 1.3); q.stroke(); q.strokeStyle = '#4f86e8'; q.lineWidth = 4.6; q.stroke(); q.beginPath(); q.moveTo(x - 20, y - 36); q.lineTo(x - 17, y - 4); q.quadraticCurveTo(x, y + 5, x + 17, y - 4); q.lineTo(x + 20, y - 36); q.closePath(); q.fillStyle = GX(q, x - 20, x + 20, ['#9ac4ff', '#4a80e6', '#234fa8']); q.fill(); q.strokeStyle = ink; q.lineWidth = 2; q.stroke(); q.fillStyle = 'rgba(255,255,255,.94)'; q.fillRect(x - 18, y - 24, 36, 10); EL(q, x, y - 19, 3.6, 3.6, '#ffd34d', '#1d3a80', 1.4); EL(q, x, y - 36, 20, 6, '#dfeaff', ink, 2); EL(q, x, y - 35.4, 16, 4.2, G2(q, y - 40, y - 31, ['#8a5a34', '#4a2a16'])); }
        /* 메모와 펜 */ { q.save(); q.translate(128, 520); q.rotate(-.07); RR(q, -32, -17, 66, 38, 2, 'rgba(0,0,0,.24)'); RR(q, -35, -20, 66, 38, 2, G2(q, -20, 18, ['#ffffff', '#e4e8f2']), ink, 1.6); q.fillStyle = '#e06a5a'; q.fillRect(-35, -20, 66, 6); TX(q, '정각 퇴근!', -2, -1, 11, '#33405f'); q.fillStyle = '#9fb2dc'; q.fillRect(-28, 9, 44, 1.6); q.restore(); q.save(); q.translate(146, 536); q.rotate(-.42); RR(q, -24, -3, 44, 6, 3, G2(q, -3, 3, ['#ffe27a', '#d68a1c']), ink, 1.6); poly(q, [[20, -3], [28, 0], [20, 3]], '#f0c8a0', ink, 1.4); q.restore(); }
        /* 휴대폰 받침 */ EL(q, 203, 520, 30, 7, 'rgba(0,0,0,.36)'); RR(q, 182, 509, 42, 11, 4, G2(q, 509, 520, ['#8a93a8', '#3a4154']), ink, 2);
      }
      const bgCv = h('canvas', { width: W * 2, height: H * 2, style: 'left:0;top:0;width:852px;height:548px' }); bgCv.getContext('2d').drawImage(bgC, 0, 0);
      const wCv = h('canvas', { width: 246 * 2, height: 130 * 2, style: 'left:0;top:42px;width:246px;height:130px' }), wq = wCv.getContext('2d'), dCv = h('canvas', { width: 246 * 2, height: 188 * 2, style: 'left:0;top:360px;width:246px;height:188px;z-index:1' }), dq = dCv.getContext('2d');
      const drops = Array.from({ length: 34 }, () => [Math.random(), Math.random(), .7 + Math.random() * .7]), beads = Array.from({ length: 9 }, () => [Math.random(), Math.random(), .02 + Math.random() * .07]);
      const drawWindow = () => { const q = wq; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 492, 260); q.setTransform(2, 0, 0, 2, 0, -84); q.save(); q.beginPath(); q.rect(WX + 1, WY + 16, WW / 2 - 4, WH - 17); q.rect(WX + WW / 2 + 5, WY + 16, WW / 2 - 6, WH - 17); q.clip();
        if (P.id === 'rain') { q.strokeStyle = 'rgba(214,232,255,.62)'; q.lineWidth = 1.3; q.beginPath(); for (const p of drops) { const y = WY + ((p[1] * 130 + t * 230 * p[2]) % 130) - 10, x = WX + p[0] * (WW + 20); q.moveTo(x, y); q.lineTo(x - 3.4, y + 13); } q.stroke(); for (const p of beads) { const y = WY + ((p[1] + t * p[2]) % 1) * WH, x = WX + p[0] * WW + Math.sin(y * .2) * 2; EL(q, x, y, 2.2, 3.2, 'rgba(230,242,255,.8)'); q.fillStyle = 'rgba(230,242,255,.25)'; q.fillRect(x - .8, y - 17, 1.6, 15); } const L = t % 9; if (L < .12 || (L > .2 && L < .28)) { q.fillStyle = 'rgba(235,240,255,.5)'; q.fillRect(WX, WY, WW, WH); } }
        else if (P.id === 'night') { q.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { const p = drops[i]; q.globalAlpha = Math.max(0, .5 + .5 * Math.sin(t * 2.2 + i * 2)); q.fillRect(WX + p[0] * WW, WY + 18 + p[1] * 30, 1.9, 1.9); } q.globalAlpha = 1; const sx = (t * 9) % 260; q.fillStyle = Math.floor(t * 2) % 2 ? '#ff6a5a' : '#fff'; q.fillRect(WX + sx - 20, WY + 26, 2.4, 2.4); const S2 = t % 7; if (S2 < .5) { const x = WX + 40 + S2 * 200, y = WY + 18 + S2 * 56; q.strokeStyle = 'rgba(255,255,255,.9)'; q.lineWidth = 1.8; q.beginPath(); q.moveTo(x, y); q.lineTo(x - 22, y - 6); q.stroke(); } q.fillStyle = P.near; lits.forEach((p, i) => { if (Math.sin(t * .7 + i * 1.9) > .75) q.fillRect(p[0], p[1], 3, 4); }); }
        else { const n = P.id === 'weekend' ? 2 : 1; for (let i = 0; i < n; i++) { const x = WX - 40 + ((t * (7 + i * 4) + i * 130) % (WW + 90)), y = WY + 30 + i * 17; for (const [ax, ay, r] of [[-12, 2, 8], [0, -3, 11], [12, 2, 9]]) EL(q, x + ax, y + ay, r, r * .6, P.id === 'sunset' ? 'rgba(255,214,180,.75)' : 'rgba(255,255,255,.9)'); }
          q.strokeStyle = P.id === 'sunset' ? '#5a2a44' : '#46607c'; q.lineWidth = 1.7; for (let i = 0; i < 3; i++) { const x = WX + WW + 20 - ((t * 17 + i * 19) % (WW + 60)), y = WY + 40 + i * 6 + Math.sin(t + i) * 4, f = Math.sin(t * 8 + i) * 2.6; q.beginPath(); q.moveTo(x - 5, y - f); q.quadraticCurveTo(x - 2, y - 2, x, y); q.quadraticCurveTo(x + 2, y - 2, x + 5, y - f); q.stroke(); }
          q.globalCompositeOperation = 'lighter'; q.globalAlpha = .12 + .06 * Math.sin(t * .9); q.fillStyle = `rgb(${P.glow})`; for (const a of [.62, .8]) { q.beginPath(); q.moveTo(WX + WW * a, WY); q.lineTo(WX + WW * a + 18, WY); q.lineTo(WX + WW * a - 46, WY + WH); q.lineTo(WX + WW * a - 92, WY + WH); q.fill(); } q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; }
        q.restore(); };
      /* 휴대폰: 메시지가 올 때마다 떨림 */
      const phoneS = [0, 1].map(on => spr(52, 88, q => { RR(q, 4, 4, 42, 78, 8, GX(q, 4, 46, ['#596076', '#1c2030']), ink, 2.2); RR(q, 8.5, 10, 33, 65, 4, on ? G2(q, 10, 75, ['#9fd2ff', '#3f7be0', '#243f8c']) : G2(q, 10, 75, ['#2c3550', '#141a2c'])); if (on) { RR(q, 11, 28, 28, 21, 5, '#fff', ink, 1.5); poly(q, [[15, 48], [22, 48], [15, 54]], '#fff'); for (let i = 0; i < 3; i++) EL(q, 18 + i * 7, 38.5, 2.2, 2.2, '#2f68cc'); } else { q.fillStyle = 'rgba(190,210,255,.35)'; q.fillRect(17, 26, 16, 3); q.fillRect(20, 32, 10, 2); } poly(q, [[10, 12], [22, 12], [12, 40], [10, 40]], 'rgba(255,255,255,.18)'); RR(q, 19, 6.6, 12, 2, 1, '#0c0f18'); }));
      let buzz = 0, phOn = 0, nMsg = 0, badgeS = null, lampF = 1, monLit = 0;
      const drawDesk = dt => { const q = dq; buzz = Math.max(0, buzz - dt); phOn = Math.max(0, phOn - dt); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 492, 376); q.setTransform(2, 0, 0, 2, 0, -720);
        if (P.on) { lampF += (((Math.random() < .02 ? .8 : 1)) - lampF) * .3; q.globalCompositeOperation = 'lighter'; q.globalAlpha = .4 * lampF; q.drawImage(glowW, -14, 392, 150, 120); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; }
        /* 커피 김 */ for (let i = 0; i < 5; i++) { const k = (t * .34 + i / 5) % 1, x = 58 + Math.sin(k * 5 + i * 2 + t) * 6 * k + (i - 2) * 3; q.globalAlpha = Math.sin(k * 3.14) * .5; const r = 5 + k * 10; q.drawImage(steamS, x - r, 494 - k * 52 - r, r * 2, r * 2); } q.globalAlpha = 1;
        const vx = buzz ? Math.sin(t * 95) * 2.6 * Math.min(1, buzz * 4) : 0, vy = buzz ? -Math.abs(Math.sin(t * 46)) * 2.4 : 0;
        if (phOn > 0) { const a = Math.min(1, phOn) * .5; q.globalCompositeOperation = 'lighter'; q.globalAlpha = a; q.drawImage(glowB, 150, 420, 106, 112); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; }
        q.save(); q.translate(203 + vx, 516 + vy); q.rotate(.04 + (buzz ? Math.sin(t * 60) * .05 : 0)); q.drawImage(phoneS[phOn > 0 ? 1 : 0].k, -26, -84, 52, 88); if (badgeS) q.drawImage(badgeS.k, 8, -88, 22, 22); q.restore();
        if (buzz) { q.strokeStyle = `rgba(255,240,170,${Math.min(1, buzz * 3)})`; q.lineWidth = 2.4; q.lineCap = 'round'; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const r = 28 + i * 8 + Math.sin(t * 40) * 1.5; q.beginPath(); q.arc(203, 474, r, s < 0 ? 2.7 : -.44, s < 0 ? 3.58 : .44); q.stroke(); } } };
      const steamS = glowOf(255, 255, 255);

      /* ---------- 화상 창 속 지부장 ---------- */
      const SW = 146, SH = 184, sCv = h('canvas', { width: SW * 2, height: SH * 2 }), sq = sCv.getContext('2d');
      const roomS = spr(SW, SH, q => { q.fillStyle = G2(q, 0, SH, ['#6a4a34', '#38241a']); q.fillRect(0, 0, SW, SH); for (let x = 0; x < SW; x += 24) { q.fillStyle = 'rgba(0,0,0,.22)'; q.fillRect(x, 0, 2, SH); q.fillStyle = 'rgba(255,255,255,.07)'; q.fillRect(x + 2, 0, 1.4, SH); } city(q, 12, 24, 62, 74, .62); q.strokeStyle = '#d8b27a'; q.lineWidth = 4; q.strokeRect(12, 24, 62, 74); q.strokeStyle = ink; q.lineWidth = 1.4; q.strokeRect(9.6, 21.6, 66.8, 78.8); q.fillStyle = '#d8b27a'; q.fillRect(41, 24, 3.4, 74);
        for (const sy of [56, 104, 152]) { q.fillStyle = '#2a1810'; q.fillRect(86, sy - 36, 56, 36); for (let x = 89; x < 138;) { const w = 5 + rr() * 5, hh = 20 + rr() * 12; q.fillStyle = ['#b0483a', '#3f6fae', '#d9a53c', '#4a8a5a', '#7a5aa8'][Math.floor(rr() * 5)]; q.fillRect(x, sy - hh, w - 1, hh); q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(x + 1, sy - hh + 4, w - 3, 2); x += w; } q.fillStyle = '#a87244'; q.fillRect(84, sy, 60, 5); }
        q.fillStyle = 'rgba(16,10,24,.4)'; q.fillRect(0, 0, SW, SH); });
      const vigS = spr(SW, SH, q => { const gr = q.createRadialGradient(SW / 2, SH * .5, 46, SW / 2, SH * .5, 128); gr.addColorStop(0, 'rgba(6,6,18,0)'); gr.addColorStop(1, 'rgba(6,6,18,.72)'); q.fillStyle = gr; q.fillRect(0, 0, SW, SH); q.fillStyle = 'rgba(255,255,255,.035)'; for (let y = 0; y < SH; y += 4) q.fillRect(0, y, SW, 1.4); });
      const flameS = spr(60, 90, q => { blur(q, 6, () => poly(q, [[30, 6], [46, 46], [40, 80], [20, 80], [14, 46]], 'rgba(255,255,255,.95)')); q.globalCompositeOperation = 'source-in'; q.fillStyle = G2(q, 0, 90, ['#ff5a3c', '#c02060', '#5a1a90']); q.fillRect(0, 0, 60, 90); });
      const EMO = {
        anger: (q, x, y) => { q.strokeStyle = ink; q.lineWidth = 7; q.lineCap = 'round'; const f = () => { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { q.beginPath(); q.moveTo(x + a * 4, y + b * 13); q.quadraticCurveTo(x + a * 4, y + b * 4, x + a * 13, y + b * 4); q.stroke(); } }; f(); q.strokeStyle = '#ff4a3c'; q.lineWidth = 3.8; f(); },
        question: (q, x, y) => OT(q, '?', x, y, 34, '#ffe27a', 7), sparkle: (q, x, y) => { for (const [a, b, r] of [[0, 0, 13], [14, -11, 7], [-10, 13, 6]]) { q.beginPath(); for (let i = 0; i < 8; i++) { const an = i * .785, R2 = i % 2 ? r * .3 : r; q.lineTo(x + a + Math.cos(an) * R2, y + b + Math.sin(an) * R2); } q.closePath(); q.fillStyle = '#ffe98a'; q.strokeStyle = ink; q.lineWidth = 2.4; q.stroke(); q.fill(); } },
        sweat: (q, x, y) => { q.beginPath(); q.moveTo(x, y - 15); q.quadraticCurveTo(x + 11, y + 2, x, y + 10); q.quadraticCurveTo(x - 11, y + 2, x, y - 15); q.fillStyle = G2(q, y - 15, y + 10, ['#e8f8ff', '#4ab0f4']); q.fill(); q.strokeStyle = ink; q.lineWidth = 2.2; q.stroke(); },
        dots: (q, x, y) => { for (let i = 0; i < 3; i++) EL(q, x - 11 + i * 11, y, 4, 4, '#fff', ink, 2); }, note: (q, x, y) => OT(q, '♪', x, y, 28, '#ff9ad0', 6), gloom: (q, x, y) => { q.strokeStyle = '#8fa6e0'; q.lineWidth = 3; for (let i = 0; i < 4; i++) { q.beginPath(); q.moveTo(x - 15 + i * 9, y - 14); q.lineTo(x - 15 + i * 9, y + 10 - (i % 2) * 8); q.stroke(); } } };
      EMO.wave = EMO.note; const emoS = {}; for (const k in EMO) emoS[k] = spr(52, 52, q => EMO[k](q, 26, 26));
      const FMAP = { basic: ['idle'], smile: ['smug'], meaningful: ['sus'], bright: ['smug', 'sparkle'], serious: ['idle', 'dots'], flustered: ['shock', 'sweat'], angry: ['angry'], doubt: ['sus'], worried: ['down', 'sweat'], giveup: ['down', 'gloom'], satisfied: ['smug', 'note'], bye: ['smug', 'note'], grin: ['smug', 'sparkle'], stare: ['sus'], shock: ['shock', 'sweat'] };
      const B = { key: 'idle', emo: '', emoT: 0, hopT: 9, back: 0, backTo: 0, press: 0, pressTo: .1, typing: false, tyT: 0 };
      const face = (n, q) => { const f = FMAP[n] || FMAP.basic; if (B.key !== f[0] && !q) B.hopT = 0; B.key = f[0]; B.emo = f[1] || ''; B.emoT = 0; };
      const staffIn = (q, k, xDev, yDev, hp) => { const P2 = need1(k, hp); if (!P2) return; q.save(); q.setTransform(1, 0, 0, 1, 0, 0); for (const o of [P2.l, P2.r, P2.u]) q.drawImage(o.c, xDev + o.x, yDev + o.y); q.restore(); };
      const drawSide = dt => { const q = sq; B.press += (B.pressTo - B.press) * Math.min(1, dt * 4); B.back += (B.backTo - B.back) * Math.min(1, dt * 7); B.hopT += dt; B.emoT += dt; if (B.typing) { B.tyT += dt; const f = ['sus', 'idle', 'smug', 'idle'][Math.floor(B.tyT / .42) % 4]; if (f !== B.key) { B.key = f; B.emo = ''; } }
        q.setTransform(2, 0, 0, 2, 0, 0); q.drawImage(roomS.k, 0, 0, SW, SH); const pr = B.press, cx = SW / 2;
        if (isBoss) { if (pr > .12) { q.globalCompositeOperation = 'lighter'; q.globalAlpha = Math.min(.95, pr * .8); const R0 = 88 + Math.sin(t * 5) * 6; q.drawImage(pr > .75 ? glowR : glowP, cx - R0, 96 - R0, R0 * 2, R0 * 2); for (let i = 0; i < 6; i++) { const k = (t * .8 + i / 6) % 1, x = cx - 62 + i * 25 + Math.sin(t * 3 + i) * 4; q.globalAlpha = pr * .85 * Math.sin(k * 3.14); q.drawImage(flameS.k, x - 26, 124 - k * 62 - 40, 52, 78); } q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; }
          const hk = e01(B.hopT / .3), hy = -Math.sin(hk * 3.14) * 9, ty = B.typing ? Math.abs(Math.sin(B.tyT * 9)) * 2.4 : 0, bu = bustOf(FACES[B.key] || FACES.idle, FACES[B.key] ? B.key : 'idle', BUSTD, BUSTH), grow = 1 + pr * .05 - B.back * .14;
          if (bu) { const w = bu.w * grow, hh = bu.h * grow; q.drawImage(bu.c, cx - w / 2 + (pr > .8 ? Math.sin(t * 34) * 1 : 0), SH - hh + 10 + hy + ty + Math.sin(t * 1.6) * 1.6 + B.back * 26, w, hh); }
          if (B.emo && B.emoT < 2.6) { const k = Math.min(1, B.emoT / .16), s = 44 * (1.5 - .5 * k); put(q, { k: emoS[B.emo].k, w: s, h: s }, SW - 27 - s / 2, 48 - s / 2 + Math.sin(t * 4) * 2, k); } }
        else { EL(q, cx, 176, 34, 6, 'rgba(0,0,0,.4)'); staffIn(q, spkSid, SW, 356 - Math.round(Math.sin(e01(B.hopT / .3) * 3.14) * 12), PHS); if (B.emo && B.emoT < 2.6) put(q, emoS[B.emo], SW - 60, 18); }
        q.drawImage(vigS.k, 0, 0, SW, SH);
        if (pr > .4) { q.strokeStyle = `rgba(255,70,60,${(pr - .4) * (1 + Math.sin(t * 9) * .4)})`; q.lineWidth = 5; q.strokeRect(1, 1, SW - 2, SH - 2); } };

      /* ---------- 화면 위 효과(필요할 때만 그림) ---------- */
      const jobs = [], run = (d, draw, done) => { const j = { t: 0, d, draw, done }; jobs.push(j); return j; };
      let dirty = false, fin = null, ending = false;
      const planeS = spr(56, 40, q => { q.translate(2, 0); poly(q, [[52, 16], [2, 4], [14, 20]], G2(q, 4, 22, ['#ffffff', '#cfe0ff']), ink, 2.2); poly(q, [[52, 16], [14, 20], [12, 36], [22, 24]], G2(q, 16, 36, ['#8fb2f0', '#5a80cc']), ink, 2.2); poly(q, [[52, 16], [22, 24], [34, 32]], G2(q, 16, 32, ['#ffffff', '#dfeaff']), ink, 2.2); });
      const bez = (a, b, d, k) => { const u = 1 - k; return [u * u * a[0] + 2 * u * k * b[0] + k * k * d[0], u * u * a[1] + 2 * u * k * b[1] + k * k * d[1]]; };
      /* 답장 → 종이비행기(답장 칸 오른쪽 끝에서 화상 창으로. 대화 글 위로는 지나가지 않음) */
      const plane = (x, y) => { const a = [x, y], b = [Math.min(846, x + 40), y - 90], d = [770, 176], tr = []; burst2(x, y, 14, '#fff6c0', 120); ring(x, y, 34, '255,240,170');
        run(.52, (k, q) => { const e = ease(k), p = bez(a, b, d, e), n = bez(a, b, d, Math.min(1, e + .03)); tr.push([p[0], p[1]]); if (tr.length > 14) tr.shift(); q.globalCompositeOperation = 'lighter'; tr.forEach((o, i) => { const r = 3 + i * .9; q.globalAlpha = i / tr.length * .75; q.drawImage(glowB, o[0] - r, o[1] - r, r * 2, r * 2); }); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; const s = 1.15 - e * .55; q.save(); q.translate(p[0], p[1]); q.rotate(Math.atan2(n[1] - p[1], n[0] - p[0]) + Math.sin(k * 9) * .1); q.drawImage(planeS.k, -30 * s, -20 * s, 56 * s, 40 * s); q.restore(); },
          () => { ring(770, 176, 40, '150,210,255'); burst2(770, 170, 16, '#bfe2ff', 130); }); };
      /* 막아 내기: 지부장이 던진 서류를 방패가 튕겨 냄(서류는 창 위쪽으로 돌아서 날아옴) */
      const shieldS = spr(150, 168, q => { const path = s => { q.beginPath(); q.moveTo(75, 84 - 70 * s); q.quadraticCurveTo(75 + 30 * s, 84 - 52 * s, 75 + 58 * s, 84 - 52 * s); q.quadraticCurveTo(75 + 62 * s, 84 + 26 * s, 75, 84 + 72 * s); q.quadraticCurveTo(75 - 62 * s, 84 + 26 * s, 75 - 58 * s, 84 - 52 * s); q.quadraticCurveTo(75 - 30 * s, 84 - 52 * s, 75, 84 - 70 * s); q.closePath(); };
        path(1); q.fillStyle = GX(q, 15, 135, ['#fff3b8', '#ffc53d', '#b9751a']); q.fill(); q.strokeStyle = ink; q.lineWidth = 3.4; q.stroke(); path(.82); q.fillStyle = GX(q, 25, 125, ['#8ad0ff', '#3b82ec', '#1c479c']); q.fill(); q.strokeStyle = 'rgba(20,30,60,.8)'; q.lineWidth = 2; q.stroke(); q.save(); path(.82); q.clip(); poly(q, [[20, 20], [66, 20], [36, 150], [0, 150]], 'rgba(255,255,255,.28)'); q.restore(); OT(q, '퇴근', 75, 66, 27, '#fff', 7); OT(q, SC.context.off, 75, 98, 21, '#ffe27a', 6); });
      const txtS = {}, txt = (s, px, col) => txtS[s] || (txtS[s] = label(s, px, col));
      const shield = combo => { const X = 124, Y = 256, tt = txt(combo > 1 ? `연속 방어 ×${combo}` : '칼퇴 방어!', 30, '#ffe27a'), hit = [.3, .39, .48], from = [772, 120], ctl = [470, -150], off = []; hit.forEach((_, i) => off.push([rn(-190, -60), rn(-150, -40), rn(-7, 7)]));
        run(1.05, (k, q) => { const s = k * 1.05, a = s > .85 ? 1 - (s - .85) / .2 : 1, z = s < .16 ? back(s / .16) : 1, pu = hit.reduce((m, x) => s > x && s < x + .12 ? Math.max(m, 1 - (s - x) / .12) : m, 0);
          glow(q, glowW, X, Y, 150 * z, .75 * a); q.save(); q.globalAlpha = Math.max(0, a); q.translate(X - pu * 7, Y); q.scale(z + pu * .07, z + pu * .07); q.drawImage(shieldS.k, -66, -74, 132, 148); q.restore(); q.globalAlpha = 1;
          hit.forEach((x, i) => { if (s < x) { const u = e01((s - (x - .3)) / .3); if (u <= 0) return; const p = bez(from, ctl, [X + 40, Y - 20 + i * 16], u); q.save(); q.translate(p[0], p[1]); q.rotate(u * 5 + i); q.drawImage(SHEET[i % 3], -13, -16, 26, 32); q.restore(); } else { const u = s - x; q.save(); q.globalAlpha = Math.max(0, a); q.translate(X + 40 + off[i][0] * u, Y - 20 + i * 16 + off[i][1] * u + 560 * u * u); q.rotate(off[i][2] * u); q.drawImage(SHEET[i % 3], -13, -16, 26, 32); q.restore(); } });
          if (s > .3) { const u = Math.min(1, (s - .3) / .12), z2 = 1.6 - .6 * u; q.globalAlpha = Math.max(0, u * a); q.drawImage(tt.k, X - tt.w * z2 / 2, Y - 106 - tt.h * z2 / 2, tt.w * z2, tt.h * z2); q.globalAlpha = 1; } });
        hit.forEach((x, i) => c.after(x * 1000, () => { ring(X + 44, Y - 20 + i * 16, 46, '255,236,150'); burst2(X + 44, Y - 20 + i * 16, 14, i % 2 ? '#fff' : '#ffd36b', 190); })); };

      /* ---------- 결말 장면 ---------- */
      const PX = 650, PY = 404, HR = (parseInt(SC.context.off, 10) + 11) % 12 + 1;
      const paintRoom = ok => { const [k, q] = mk(W + 24, H + 24); q.translate(12, 12); q.fillStyle = G2(q, 0, 430, P.wall); q.fillRect(-12, -12, W + 24, 444); q.fillStyle = 'rgba(255,255,255,.1)'; for (let x = -12; x < W + 12; x += 40) q.fillRect(x, -12, 20, 444);
        /* 허리 몰딩 */ q.fillStyle = G2(q, 330, 430, P.wood); q.fillRect(-12, 330, W + 24, 100); q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(-12, 330, W + 24, 2.5); q.strokeStyle = 'rgba(0,0,0,.25)'; q.lineWidth = 2; for (let x = 4; x < W; x += 74) q.strokeRect(x, 344, 62, 72);
        windowAt(q, 34, 122, 290, 158, 1.45);
        /* 문 */ { const x = 404, y = 156, w = 132, hh = 276; q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(x - 8, y - 6, w + 26, hh + 6); RR(q, x - 12, y - 12, w + 24, hh + 12, 4, GX(q, x - 12, x + w + 12, ['#f4ead8', '#b9a588']), ink, 2.4);
          if (ok) { q.fillStyle = G2(q, y, y + hh, ['#ffb45c', '#ffe0a0', '#fff8dc']); q.fillRect(x, y, w, hh); q.save(); q.beginPath(); q.rect(x, y, w, hh); q.clip(); const sg = q.createRadialGradient(x + 66, y + 150, 0, x + 66, y + 150, 130); sg.addColorStop(0, '#fffef0'); sg.addColorStop(.3, 'rgba(255,240,180,.9)'); sg.addColorStop(1, 'rgba(255,220,140,0)'); q.fillStyle = sg; q.fillRect(x, y, w, hh); q.fillStyle = 'rgba(200,110,70,.55)'; for (let i = 0; i < 7; i++) { const b = 40 + (i * 37 % 60); q.fillRect(x + i * 20, y + 220 - b, 18, b + 90); } poly(q, [[x, y + hh], [x + w, y + hh], [x + 92, y + 212], [x + 44, y + 212]], '#f3d6a4'); q.restore(); poly(q, [[x, y], [x - 34, y - 6 + 14], [x - 34, y + hh + 16], [x, y + hh]], GX(q, x - 34, x, ['#6e4a30', '#a8764c']), ink, 2.4); EL(q, x - 27, y + 168, 3.4, 5, '#ffe08a', ink, 1.4); }
          else { q.fillStyle = GX(q, x, x + w, ['#9a6a44', '#7c5030', '#5c3820']); q.fillRect(x, y, w, hh); q.strokeStyle = 'rgba(0,0,0,.35)'; q.lineWidth = 2.4; for (const yy of [16, 158]) q.strokeRect(x + 16, y + yy, w - 32, 124); EL(q, x + w - 15, y + 160, 5, 7, '#e8c050', ink, 2); }
          q.strokeStyle = ink; q.lineWidth = 2.4; q.strokeRect(x, y, w, hh); RR(q, x + 26, y - 40, 80, 25, 4, ok ? '#1f9a58' : '#5a2a2a', ink, 2.4); TX(q, ok ? '퇴근 EXIT' : 'EXIT', x + 66, y - 27, 13, ok ? '#eafff0' : '#c08a80'); }
        /* 바닥 */ q.fillStyle = G2(q, 430, H + 12, ok ? ['#c99a68', '#8f623c'] : ['#8a7068', '#4e3c3c']); q.fillRect(-12, 430, W + 24, 142); q.fillStyle = 'rgba(255,255,255,.3)'; q.fillRect(-12, 430, W + 24, 2.4); q.strokeStyle = 'rgba(30,12,6,.2)'; q.lineWidth = 1.8; for (let i = -12; i < 14; i++) { q.beginPath(); q.moveTo(426 + i * 60, 432); q.lineTo(426 + i * 128, H + 12); q.stroke(); } for (const y of [452, 480, 516]) { q.beginPath(); q.moveTo(-12, y); q.lineTo(W + 12, y); q.stroke(); }
        if (ok) { q.save(); q.globalCompositeOperation = 'lighter'; const lg = q.createLinearGradient(0, 430, 0, H); lg.addColorStop(0, 'rgba(255,220,140,.6)'); lg.addColorStop(1, 'rgba(255,200,110,.06)'); poly(q, [[404, 431], [536, 431], [650, H + 12], [270, H + 12]], lg); q.restore();
          /* 로그아웃된 자리 */ const x = 60, y = 356; blur(q, 6, () => { q.fillStyle = 'rgba(0,0,0,.35)'; q.fillRect(26, 512, 230, 26); }); RR(q, 14, 444, 236, 92, 4, G2(q, 444, 536, P.wood), ink, 2.4); RR(q, 6, 436, 252, 15, 4, G2(q, 436, 451, ['#ffffff', '#c9b89c']), ink, 2.4); RR(q, x + 54, y + 62, 34, 20, 2, '#3a4050', ink, 2); RR(q, x, y - 44, 142, 108, 8, G2(q, y - 44, y + 64, ['#4a5064', '#1c1f2a']), ink, 2.4); RR(q, x + 7, y - 37, 128, 90, 3, G2(q, y - 37, y + 53, ['#2f62c4', '#12244e'])); TX(q, '로그아웃', x + 71, y - 2, 21, '#fff'); TX(q, '되었습니다', x + 71, y + 22, 13.5, '#cfe0ff'); poly(q, [[x + 10, y - 36], [x + 48, y - 36], [x + 24, y + 52], [x + 10, y + 52]], 'rgba(255,255,255,.12)'); plant(q, 226, 438, .74); }
        if (isBoss) { blur(q, 5, () => { q.fillStyle = 'rgba(0,0,0,.42)'; q.fillRect(PX - 6, PY + 58, W + 24 - PX, 22); }); partition(q, PX, PY); }
        const vg = q.createRadialGradient(426, 280, 240, 426, 280, 560); vg.addColorStop(0, ok ? 'rgba(60,20,0,0)' : 'rgba(10,4,20,.1)'); vg.addColorStop(1, ok ? 'rgba(70,24,0,.4)' : 'rgba(8,4,20,.72)'); q.fillStyle = vg; q.fillRect(-12, -12, W + 24, H + 24); if (!ok) { q.fillStyle = 'rgba(16,8,34,.36)'; q.fillRect(-12, -12, W + 24, isBoss ? PY + 12 : H + 24); if (isBoss) { q.fillRect(-12, PY, PX + 12, 160); q.fillRect(PX, PY + 68, W + 12 - PX, 96); } } return k; };
      const sayS = (s, w, px, side) => { const [, m] = mk(2, 2), ls = wrapT(m, s, w, px), lh = px * 1.4, bw = Math.max(...ls.map(l => m.measureText(l).width)) + 26, bh = ls.length * lh + 16; return spr(bw + (side ? 18 : 8), bh + 18, q => { q.translate(4, 3); RR(q, 0, 0, bw, bh, 11, G2(q, 0, bh, ['#ffffff', '#fff3d8']), ink, 2.4); if (side) { poly(q, [[bw - 1, bh / 2 - 7], [bw - 1, bh / 2 + 7], [bw + 11, bh / 2 + 3]], '#fff8e6'); q.strokeStyle = ink; q.lineWidth = 2.4; q.beginPath(); q.moveTo(bw, bh / 2 - 7); q.lineTo(bw + 11, bh / 2 + 3); q.lineTo(bw, bh / 2 + 7); q.stroke(); } const tx = bw / 2; if (!side) poly(q, [[tx - 8, bh - 1], [tx + 8, bh - 1], [tx + 3, bh + 11]], '#fff3d8'); q.strokeStyle = ink; q.lineWidth = 2.4; q.beginPath(); if (!side) q.moveTo(tx - 8, bh); if (!side) { q.lineTo(tx + 3, bh + 11); q.lineTo(tx + 8, bh); q.stroke(); } ls.forEach((l, i) => TX(q, l, bw / 2, 9 + lh * (i + .5), px, '#1d1b22')); }); };
      /* 서류 묶음 · 되돌아온 서류 · 놓친 내용 · 담당표 · 시계 */
      const stackS = [0, 1, 2, 3].map(i => spr(96, 46, q => { RR(q, 7, 36, 84, 7, 3, 'rgba(0,0,0,.3)'); const n = 5; for (let j = n; j >= 0; j--) { const dx = Math.sin(i * 3 + j * 2) * 4; RR(q, 8 + dx, 5 + j * 5.4, 78, 7.5, 1.5, j === 2 ? ['#e0584a', '#3f7be0', '#e0a63c', '#3a9a64'][i] : G2(q, 5 + j * 5.4, 13 + j * 5.4, ['#ffffff', '#cdd3e2']), ink, 1.5); } RR(q, 28, 4, 36, 9, 2, ['#ffe27a', '#ffb8a8', '#b8e0ff', '#c8f4c8'][i], ink, 1.3); }));
      const pile = []; for (let r = 0; r < 6; r++) { const n = [9, 8, 6, 5, 3, 1][r]; for (let i = 0; i < n; i++) pile.push({ x: 318 + (i - (n - 1) / 2) * 64 + rr() * 10 - 5, y: 538 - r * 29, r, k: Math.floor(rr() * 4) }); }
      const paperS = (tt, body, note, w0, rs) => { const w = w0 || 420, [, m] = mk(2, 2), ls = body.flatMap(b => wrapT(m, b, w - 44 - (rs || 0), 16.5)).slice(0, 4), hh = 62 + ls.length * 24 + (note ? 26 : 0); return spr(w + 14, hh + 14, q => { q.translate(5, 4); RR(q, 5, 7, w, hh, 8, 'rgba(0,0,0,.35)'); RR(q, 0, 0, w, hh, 8, G2(q, 0, hh, ['#ffffff', '#eaf0ff']), ink, 2.6); q.save(); q.beginPath(); q.roundRect(1, 1, w - 2, 34, [7, 7, 0, 0]); q.fillStyle = G2(q, 0, 35, ['#6b9dfa', '#2f68cc']); q.fill(); q.restore(); q.fillStyle = ink; q.fillRect(0, 34, w, 2); TX(q, tt, 16, 18.5, 16, '#fff', 'left'); ls.forEach((l, i) => TX(q, l, 20, 56 + i * 24, 16.5, '#141a2c', 'left')); if (note) TX(q, note, 20, hh - 17, 14, '#c0281f', 'left'); }); };
      const magS = spr(150, 170, q => { q.save(); q.translate(100, 116); q.rotate(.72); RR(q, -4, -9, 62, 18, 8, G2(q, -9, 9, ['#c98a50', '#6e3f1c']), ink, 3); q.restore(); EL(q, 66, 70, 56, 56, null, ink, 15); EL(q, 66, 70, 56, 56, null, '#ffd36b', 9); EL(q, 66, 70, 50, 50, 'rgba(190,225,255,.12)'); q.strokeStyle = 'rgba(255,255,255,.9)'; q.lineWidth = 5; q.lineCap = 'round'; q.beginPath(); q.arc(66, 70, 40, 3.5, 4.5); q.stroke(); });
      const clockS = spr(210, 210, q => { EL(q, 108, 110, 96, 96, 'rgba(0,0,0,.35)'); EL(q, 105, 105, 96, 96, GX(q, 9, 201, ['#ff9a80', '#d8402f', '#8a1c18']), ink, 3.4); EL(q, 105, 105, 80, 80, G2(q, 25, 185, ['#ffffff', '#dfe6f4']), ink, 2.6); for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6 - Math.PI / 2; TX(q, String(i), 105 + Math.cos(a) * 64, 105 + Math.sin(a) * 64, 16, i === HR ? '#d02a20' : '#1d2233'); } });
      const crackS = spr(210, 210, q => { q.strokeStyle = '#1d1b22'; q.lineWidth = 2.6; q.lineJoin = 'round'; for (const l of [[[96, 100], [70, 74], [76, 50], [48, 34]], [[96, 100], [128, 118], [150, 104], [180, 124]], [[96, 100], [98, 138], [80, 160], [88, 186]], [[128, 118], [140, 150], [128, 172]], [[70, 74], [46, 84], [28, 78]]]) { q.beginPath(); l.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); q.stroke(); } });
      const boltS = [0, 1, 2].map(() => spr(150, 330, q => { const p = [[75, 4]]; let x = 75; for (let i = 1; i < 9; i++) { x += rr() * 60 - 30; x = Math.max(24, Math.min(126, x)); p.push([x, 4 + i * 40]); } q.lineJoin = 'round'; q.lineCap = 'round'; const ln = pts => { q.beginPath(); pts.forEach((o, i) => i ? q.lineTo(o[0], o[1]) : q.moveTo(o[0], o[1])); q.stroke(); }, bra = [p[4], [p[4][0] + 34, p[4][1] + 26], [p[4][0] + 26, p[4][1] + 62]]; for (const [w, col, bl] of [[22, 'rgba(255,70,60,.65)', 7], [11, '#ffb23a', 1], [5, '#fffbe0', 0]]) { q.save(); if (bl) q.filter = `blur(${bl}px)`; q.strokeStyle = col; q.lineWidth = w; ln(p); q.lineWidth = w * .6; ln(bra); q.restore(); } }));

      const finale = o => { fin = Object.assign({ t: 0 }, o); fin.room = paintRoom(o.ok); jobs.length = 0; if (o.line) fin.say = sayS(o.line, 186, 15);
        if (o.ok) { fin.ti = label('추가 업무 방어 성공!', 36, '#ffe27a'); fin.su = spr(400, 34, q => { RR(q, 2, 2, 396, 30, 15, 'rgba(18,14,34,.82)', '#ffd36b', 2); TX(q, `퇴근 시간이 지켜졌습니다!${o.combo > 1 ? ` · 연속 방어 ×${o.combo}` : ''}`, 200, 17.5, 16, '#fff'); }); party(430, 150, 46); c.after(420, () => party(300, 120, 30)); c.after(900, () => party(560, 130, 30)); }
        else if (o.type === 'E' || o.type === 'F') fin.pp = paperS(o.pt, o.pb, o.pn, 430, o.type === 'E' ? 96 : 0);
        else if (o.type === 'C') { fin.say2 = sayS('그건 제 담당이 아닌데요…', 120, 15, 1); fin.who = SIDS.find(k => o.text.includes(SNAME[k])) || sid; if (fin.who === spkSid) fin.who = sid; need1(fin.who, 430); fin.re = spr(150, 44, q => { q.translate(75, 22); q.rotate(-.05); RR(q, -66, -17, 132, 34, 4, 'rgba(255,255,255,.95)', '#c8302a', 3.4); TX(q, '되돌아온 일', 0, 1, 17, '#c8302a'); }); }
        else if (o.type === 'B') fin.hf = [0, 1].map(s => spr(330, 92, q => { q.save(); q.beginPath(); const z = [[165, -2], [150, 20], [176, 38], [150, 58], [172, 74], [158, 96]]; q.moveTo(s ? 340 : -4, -2); z.forEach(p => q.lineTo(p[0], p[1])); q.lineTo(s ? 340 : -4, 96); q.closePath(); q.clip(); RR(q, 6, 6, 316, 78, 16, G2(q, 6, 84, ['#fff0a8', '#ffca3a']), ink, 3); TX(q, '무례한', 84, 46, 30, '#7a1c14'); TX(q, '답장', 246, 46, 30, '#7a1c14'); q.restore(); q.strokeStyle = ink; q.lineWidth = 2.6; q.beginPath(); z.slice(1, 5).forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); q.stroke(); }));
        else if (o.type === 'G') fin.ub = paperS('보내지 못한 답장', ['(아직 고르는 중…)'], '', 262); };
      const CNT = {}, cnt = n => CNT[n] || (CNT[n] = spr(200, 40, q => { RR(q, 3, 3, 194, 34, 10, G2(q, 3, 37, ['#ff6a58', '#b8241c']), ink, 2.6); TX(q, `쌓인 일 ${n}건`, 100, 21, 19, '#fff'); }));
      const drawFin = dt => { const f = fin, s = f.t += dt, q = g, IN = Math.min(1, s / .22); q.globalAlpha = IN; q.drawImage(f.room, -12, -12, W + 24, H + 24); q.globalAlpha = 1; if (IN < 1) return;
        const spkTop = () => { if (!f.say || s < .3) return; const a = Math.min(1, (s - .3) / .14), z = back(a), w = f.say.w * z, hh = f.say.h * z, bx = isBoss ? 742 : 742, by = isBoss ? 262 : 306; q.drawImage(f.say.k, Math.min(bx - w / 2, 846 - w), by - hh, w, hh); };
        if (f.ok) { glow(q, glowW, 470, 280, 250 + Math.sin(t * 3) * 10, .34); rays(470, 280, '255,226,150', .075); q.globalCompositeOperation = 'lighter'; for (const p of amb) { const x = 300 + p.x * 340, y = 520 - ((p.y * 400 + t * p.v * 2.2) % 400); q.globalAlpha = .3 + .3 * Math.sin(t * 2 + p.ph); q.drawImage(glowW, x - 5, y - 5, 10, 10); } q.globalAlpha = 1; q.globalCompositeOperation = 'source-over';
          if (isBoss) { bossBehind(s < .8 ? 'shock' : 'idle', PX, PY, 0 - ease(e01((s - .5) / 1.1)) * 34); if (s > .3 && s < 2) put(q, emoS.sweat, PX + 88, PY - 150 + ease(e01((s - .5) / 1.1)) * 34); } else { EL(q, 742, 536, 36, 6, 'rgba(0,0,0,.28)'); person(spkSid, 742, 536, 0, 430); }
          drawFx(dt); const jy = Math.abs(Math.sin(Math.max(0, s - .25) * 5.6)) * 26 * (s < 2.6 ? 1 : .6); EL(q, 470, 536, 40 - jy * .5, 6.5, 'rgba(60,20,0,.35)'); person(sid, 470, 537, Math.round(jy), 430);
          const k = Math.min(1, s / .24), z = back(k); q.globalAlpha = k; q.drawImage(f.ti.k, 426 - f.ti.w * z / 2, 40 - f.ti.h * z / 2, f.ti.w * z, f.ti.h * z); q.globalAlpha = 1; if (s > .3) { const u = ease(e01((s - .3) / .2)); put(q, f.su, 226, 72 + (1 - u) * 12, u); } stamp('정시 퇴근', true, 706, 176, s - .55); return; }
        /* 실패 */
        const ang = f.type === 'B';
        if (isBoss) { glow(q, ang ? glowR : glowP, PX + 92, PY - 70, 130 + Math.sin(t * 7) * 10, ang ? .85 : .5); bossBehind(f.face, PX, PY, Math.sin(e01(s / .4) * 3.14) * 12 + (ang ? Math.sin(t * 40) * 1.4 : 0)); if (f.emo) put(q, emoS[f.emo], PX + 104, PY - 158 + Math.sin(t * 4) * 2); } else { EL(q, 742, 536, 36, 6, 'rgba(0,0,0,.35)'); person(spkSid, 742, 537, Math.round(Math.sin(e01(s / .35) * 3.14) * 10), 430); }
        if (f.type === 'A' || f.type === 'D') { const d0 = f.type === 'D' ? .75 : .12; let n = 0; pile.forEach((p, i) => { const st0 = i === 0 && f.type === 'D' ? .1 : d0 + i * .042, u = s - st0; if (u < 0) return; const y = Math.min(p.y, -60 + 620 * u + 1900 * u * u), land = y >= p.y; if (land) { n++; if (!p.hit) { p.hit = 1; if (i % 3 === 0) { shk = Math.max(shk, 1.6); burst2(p.x, p.y, 5, '#e8dcc8', 90); f.thud && f.thud(i); } } } const lt = land ? e01((u - .4) / .15) : 0; put(q, stackS[p.k], p.x - 48, y - 40 + (land && lt < 1 ? Math.sin(lt * 3.14) * 2 : 0)); }); if (n) { const m = Math.max(1, Math.ceil(n)); put(q, cnt(m), 444, 350); } }
        else if (f.type === 'B') { for (const [a, x, k, y] of [[.05, 40, 0, 200], [.42, 470, 1, 190], [.95, 230, 2, 230], [1.55, 420, 0, 200], [2.2, 60, 1, 210], [2.75, 480, 2, 190]]) { const u = s - a; if (u > 0 && u < .3) { if (!f['z' + a]) { f['z' + a] = 1; shk = 5; if (a > .1 && a < 1) flash2('bad'); f.thud && f.thud(a); burst2(x + 80, y + 290, 20, '#ffd36b', 240); } q.globalAlpha = u < .08 || (u > .12 && u < .18) ? 1 : (1 - u / .3) * .6; q.drawImage(boltS[k].k, x, y, 150, 330); q.globalAlpha = 1; } } const u = e01((s - .42) / .5), dr = ease(u); q.save(); q.translate(330, 440); if (s < .42) { q.translate(rn(-2, 2), rn(-2, 2)); } q.save(); q.translate(-20 * dr, 14 * dr); q.rotate(-.09 * dr); q.drawImage(f.hf[0].k, -165, -46, 330, 92); q.restore(); q.save(); q.translate(20 * dr, 22 * dr); q.rotate(.1 * dr); q.drawImage(f.hf[1].k, -165, -46, 330, 92); q.restore(); q.restore(); }
        else if (f.type === 'C') { EL(q, 560, 536, 36, 6, 'rgba(0,0,0,.35)'); person(f.who, 560, 537, Math.round(Math.abs(Math.sin(e01((s - .35) / .5) * 3.14)) * 14), 430); if (s > .55) { const z = back(Math.min(1, (s - .55) / .16)); q.drawImage(f.say2.k, 432 - f.say2.w * z / 2, 398 - f.say2.h * z, f.say2.w * z, f.say2.h * z); } const u = s < .45 ? ease(s / .45) : 1 - ease(e01((s - .75) / .6)), p = bez([110, 498], [330, s < .45 ? 330 : 470], [520, 430], u), land = s > 1.35; q.save(); q.translate(p[0], p[1]); q.rotate(land ? -.06 : s * 11); q.drawImage(stackS[0].k, -58, -28, 116, 56); q.restore(); if (land) { if (!f.hit) { f.hit = 1; shk = 4; ring(110, 496, 60, '255,120,100'); burst2(110, 496, 18, '#ffb0a0', 180); f.thud && f.thud(1); } const z = 1.7 - .7 * Math.min(1, (s - 1.35) / .12); q.drawImage(f.re.k, 112 - 75 * z, 446 - 22 * z, 150 * z, 44 * z); } }
        else if (f.type === 'E' || f.type === 'F') { const u = back(e01((s - .1) / .22)), pw = f.pp.w * u, ph = f.pp.h * u, py = 440; glow(q, glowW, 320, py, 220, .28); q.drawImage(f.pp.k, 320 - pw / 2, py - ph / 2, pw, ph); if (f.type === 'E') { const k = ease(e01((s - .4) / .8)), x = 130 + k * 330 + Math.sin(t * 2) * 6, y = py - 26 + Math.cos(t * 2.4) * 5; if (s > .3) q.drawImage(magS.k, x - 40, y - 50 + 40, 112, 127); } else if (s > .55) { const z = 1.7 - .7 * Math.min(1, (s - .55) / .12); if (!f.hit) { f.hit = 1; shk = 3; f.thud && f.thud(1); } q.save(); q.translate(488, 478); q.rotate(-.12); q.scale(z, z); RR(q, -74, -21, 148, 42, 6, 'rgba(255,255,255,.95)', '#c8302a', 4); TX(q, '담당 김사원', 0, 1, 20, '#c8302a'); q.restore(); } }
        else if (f.type === 'G') { const x = 250, y = 438, stop = s > .95, m = stop ? Math.PI * 2 : ease(e01(s / .95)) * Math.PI * 6, a6 = HR * Math.PI / 6; if (stop && !f.hit) { f.hit = 1; shk = 5; burst2(x, y, 26, '#ffd0c0', 240); ring(x, y, 110, '255,120,100'); f.thud && f.thud(1); } q.drawImage(clockS.k, x - 105, y - 105, 210, 210); const hand = (an, len, w, col) => { q.strokeStyle = col; q.lineWidth = w; q.lineCap = 'round'; q.beginPath(); q.moveTo(x, y); q.lineTo(x + Math.sin(an) * len, y - Math.cos(an) * len); q.stroke(); }; hand(stop ? a6 : a6 - .5 + m / 40, 38, 8, ink); hand(stop ? 0 : m, 58, 5, '#c8302a'); EL(q, x, y, 6, 6, ink); if (stop) q.drawImage(crackS.k, x - 105, y - 105, 210, 210); if (s > .6) { const z = back(Math.min(1, (s - .6) / .16)); q.drawImage(f.ub.k, 486 - f.ub.w * z / 2, 440 - f.ub.h * z / 2, f.ub.w * z, f.ub.h * z); } }
        drawFx(dt); spkTop(); };

      /* ---------- 한 장면 ---------- */
      let tick = 0, ddt = 0; /* 창밖 · 책상 · 화상 창은 한 번씩 번갈아 그림(눈에는 이어져 보이고 한 프레임의 일은 절반) */
      const frame = dt => { t += dt; if (ending) endT += dt; shk = Math.max(0, shk - dt * 10); OX = shk && !calm ? (Math.random() - .5) * shk * 2 : 0; OY = shk && !calm ? (Math.random() - .5) * shk * 1.4 : 0;
        if (!fin || fin.t < .25) { ddt += dt; tick++; if (tick === 1 || dt === 0) { drawWindow(); drawDesk(0); drawSide(0); } else if (tick % 2) { drawSide(ddt); ddt = 0; } else if (tick % 4 === 0 && !buzz) drawWindow(); else drawDesk(Math.min(.1, dt * (buzz ? 2 : 4))); }
        const act = fin || jobs.length || rings.length || sparks.length || conf.length || pops.length;
        if (act || dirty) { g.setTransform(1, 0, 0, 1, 0, 0); if (!fin || fin.t < .25) g.clearRect(0, 0, W * 2, H * 2); dirty = !!act; }
        if (!act) return; g.setTransform(2, 0, 0, 2, OX * 2, OY * 2);
        if (fin) { drawFin(dt); return; }
        for (let i = jobs.length - 1; i >= 0; i--) { const j = jobs[i]; j.t += dt; if (j.t >= j.d) { jobs.splice(i, 1); if (j.done) j.done(); } else j.draw(j.t / j.d, g); } drawFx(dt); };
      const side = h('div', { class: 'jmk-side' }, sCv, h('span', { class: 'rec' }, isBoss ? '지부장실' : D.TEAM[spk]));
      return { M: P, sid, cv, frame, face, B, plane, shield, finale, side, bgCv, wCv, dCv, burst2, ring, flash2, run, FMAP,
        phone: n => { buzz = .5; phOn = 2.6; nMsg = n; badgeS = spr(22, 22, q => { EL(q, 11, 11, 9, 9, G2(q, 2, 20, ['#ff8a70', '#d8281e']), '#fff', 2); TX(q, String(n), 11, 11.8, 12, '#fff'); }); }, phoneOff: () => { badgeS = null; },
        end: () => { ending = true; }, get t() { return t; }, get endT() { return endT; }, ready: () => !!bustOf(FACES.idle, 'idle', BUSTD, BUSTH) || !isBoss };
    })();

    /* ---------- 소리 ---------- */
    let nb = null;
    const noise = (sec, f, vol, when) => { if (opt.muted || !actx) return; try { if (!nb) { nb = actx.createBuffer(1, actx.sampleRate / 2, actx.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(), t1 = actx.currentTime + (when || 0); s.buffer = nb; fl.type = 'bandpass'; fl.frequency.value = f; gn.gain.setValueAtTime(vol, t1); gn.gain.exponentialRampToValueAtTime(.0001, t1 + sec); s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(t1); s.stop(t1 + sec + .05); } catch (e) {} };
    const SND = {
      open: () => { [392, 523, 659].forEach((f, i) => tone(f, .09, 'square', .03, i * .07)); },
      recv: () => { tone(988, .06, 'triangle', .05); tone(1319, .09, 'triangle', .045, .06); },
      type: () => noise(.02, 3600, .035),
      ready: () => tone(1175, .05, 'square', .022),
      hover: () => tone(1568, .02, 'square', .012),
      select: () => { tone(660, .04, 'square', .03); tone(880, .05, 'square', .03, .04); },
      send: () => { noise(.12, 2400, .05); tone(740, .05, 'triangle', .04, .02); tone(1109, .07, 'triangle', .04, .07); },
      read: () => tone(1480, .03, 'sine', .03),
      del: () => { noise(.14, 900, .06); tone(330, .08, 'square', .025, .03); },
      edit: () => { tone(880, .04, 'square', .025); tone(740, .04, 'square', .025, .05); tone(988, .05, 'square', .025, .1); },
      att: () => { noise(.05, 5200, .05); tone(523, .05, 'triangle', .035, .03); },
      modal: () => { noise(.08, 1600, .05); tone(587, .06, 'triangle', .035, .04); },
      menu: () => noise(.03, 4200, .05),
      warn: () => tone(1320, .05, 'square', .03),
      buzz: () => { for (let i = 0; i < 2; i++) { tone(92, .12, 'square', .03, i * .16); noise(.1, 210, .05, i * .16); } },
      fold: () => { noise(.06, 4800, .05); noise(.05, 3200, .05, .07); },
      fly: () => { noise(.34, 1500, .06, .02); [660, 880, 1175, 1568].forEach((f, i) => tone(f, .05, 'triangle', .028, .06 + i * .07)); },
      land: () => { tone(1568, .08, 'sine', .04); tone(2093, .12, 'sine', .03, .06); },
      shield: () => { [0, .09, .18].forEach((w, i) => { tone(1047 + i * 262, .16, 'triangle', .05, .3 + w); noise(.07, 2600, .07, .3 + w); }); tone(523, .3, 'triangle', .035, .5); tone(784, .3, 'triangle', .035, .5); },
      gauge: () => { [392, 523, 659, 784].forEach((f, i) => tone(f, .06, 'square', .02, i * .05)); },
      logout: () => { [880, 659, 523].forEach((f, i) => tone(f, .1, 'triangle', .045, i * .09)); noise(.12, 700, .04, .3); },
      thud: () => { tone(88, .12, 'sine', .09); noise(.08, 360, .07); },
      thunder: () => { noise(.1, 2600, .12); noise(.4, 140, .16, .04); tone(58, .4, 'sawtooth', .06, .03); },
      crack: () => { noise(.09, 3800, .1); tone(196, .2, 'square', .04); tone(147, .3, 'square', .04, .12); },
      win: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .13, 'square', .045, i * .09)); },
      fail: () => { tone(247, .18, 'sawtooth', .045); tone(185, .3, 'sawtooth', .045, .17); noise(.2, 300, .05, .1); } };
    const play = k => { cov.snd[k] = (cov.snd[k] || 0) + 1; SND[k](); };

    /* ---------- 시간 · 얼굴 ---------- */
    const [H0, M0] = g.now.split(':').map(Number);
    const fmtT = add => { const mm = H0 * 60 + M0 + (add || 0), hh = Math.floor(mm / 60) % 24, m = mm % 60; return `${hh < 12 ? '오전' : '오후'} ${hh % 12 || 12}:${String(m).padStart(2, '0')}`; };
    const offStr = SC.context.off;
    const dnBy = {}; for (const k in DN_FACES) dnBy[DN_FACES[k].name] = DN_FACES[k];
    const el = (t, cls, kids, at) => h(t, Object.assign({ class: cls }, at || {}), kids);
    const avatar = (who, face, sm) => {
      const box = el('div', 'jm-av' + (sm ? ' sm' : ''));
      if (who === '지피티') {
        const F = A.FACES[face] || A.FACES.basic; cov.faces[face || 'basic'] = (cov.faces[face || 'basic'] || 0) + 1;
        box.append(h('img', { class: 'f', src: BOSS_FACE[F[0]], alt: '' })); if (F[1]) box.append(h('img', { class: 'ov px', src: A.ov[F[1]], alt: '' })); if (F[2]) box.classList.add(F[2]);
      } else { const f = dnBy[who]; box.append(h('img', { class: 'f', src: f ? f.p64 : BOSS_FACE.idle, alt: '' })); }
      box.dataset.face = face || 'basic'; return box; };

    /* ---------- 화면 뼈대 ---------- */
    const wrap = el('div', 'jm');
    /* 위 띠: 미션 · 부제 · 시간 */
    const tmB = h('b', null, '0:16'), tmU = h('u'), tmBox = el('div', 'jm-tm', [h('img', { class: 'px', src: A.ic.clock, alt: '' }), tmB, h('i', null, tmU), h('span', { class: 'jmk-hrt', 'aria-hidden': 'true' }, '♥')]);
    /* 퇴근 방어 게이지: 질문 하나를 막을 때마다 차오름 */
    const NQ = SC.dialogueNodes.length, gzU = h('u'), gzE = h('em', null, `0/${NQ}`), gz = el('div', 'jmk-gz', ['퇴근 방어', h('i', null, gzU), gzE]);
    const gauge = n => { gzU.style.transform = `scaleX(${(n / NQ).toFixed(3)})`; gzE.textContent = `${n}/${NQ}`; gz.classList.remove('up'); void gz.offsetWidth; gz.classList.add('up'); { const q = at(gzU.parentNode), x = q.x + 118 * n / NQ - 8; FX.burst2(x, 21, 12, '#ffe27a', 90); FX.ring(x, 21, 14, '255,226,122'); } };
    const top = el('div', 'jm-top', [h('img', { class: 'ic px', src: A.ic.msg, alt: '' }), el('div', 'jm-mis', [h('b', null, g.sub), h('span', null, `${FX.M.name} · 퇴근 ${offStr}`)]), gz, tmBox]);
    /* 포스트잇: 오늘 할 일 */
    const tasks = SC.context.tasks, nDone = tasks.filter(t => t.done).length;
    const note = el('div', 'jm-note', [h('h4', null, ['오늘 할 일', h('em', null, `퇴근 ${offStr}`)]),
      h('ul', null, tasks.map(t => el('li', t.done ? 'ok' : 'no', [h('img', { class: 'px', src: t.done ? A.ic.check : A.ic.box, alt: '' }), t.done ? h('s', null, t.name) : h('span', null, t.name + ' (진행 중)')]))),
      el('div', 'jm-prog', [h('span', null, `지금 ${g.now}`), h('i', null, h('u', { style: `width:${Math.round(nDone / tasks.length * 100)}%` })), h('span', null, `${nDone}/${tasks.length} 완료`)])]);
    /* 내 상황 */
    const X = SC.context, items = [];
    items.push(['clock', offStr === '18:00' ? '근무 시간 09:00~18:00' : `오늘 근무 종료 ${offStr}`]); X.sched.forEach(t => items.push(['cal', t])); if (X.car) items.push(['car', X.car]); X.away.forEach(t => items.push(['trip', t]));
    X.duty.forEach(t => items.push(['pin', t])); X.notice.forEach(t => items.push(['mega', t])); X.extra.forEach(t => items.push(['dot', t]));
    const ctxCard = el('div', 'jm-ctx', [h('h4', null, ['내 상황', h('em', null, '김사원 · 영업팀')]),
      h('ul', null, items.length > 1 ? items.map(([k, t]) => h('li', null, [h('img', { class: 'px', src: A.ic[k], alt: '' }), h('span', null, t)])) : [h('li', null, [h('img', { class: 'px', src: A.ic.clock, alt: '' }), h('span', null, items[0][1])]), el('li', 'none', [h('img', { class: 'px', src: A.ic.dot, alt: '' }), h('span', null, '그 밖의 일정 없음')])])]);

    /* 메신저 창 */
    const toastAt = (msg, ms) => { const t = el('div', 'jm-toast', msg); mainEl.append(t); setTimeout(() => t.remove(), fast ? 300 : ms || 1400); };
    const shake = n => { n.classList.remove('jm-shake'); void n.offsetWidth; n.classList.add('jm-shake'); };
    const tbBtn = (txt, cls) => { const b = h('button', { class: cls || '', 'aria-label': txt === '×' ? '닫기' : '창 조절' }, txt); b.onclick = () => { play('menu'); FX.face('smile'); toastAt('퇴근 전까지 메신저는 닫을 수 없습니다!'); shake(winEl); }; return b; };
    const tb = el('div', 'jm-tb', [h('img', { class: 'px', src: A.ic.bubble, alt: '', style: 'width:18px;height:18px' }), h('b', null, '지력상사 사내 메신저'), h('span', { class: 'on' }, '온라인'), h('span', { class: 'sp' }), tbBtn('_'), tbBtn('□'), tbBtn('×', 'x')]);
    const badge = h('span', { class: 'bd' }, '');
    const railBtn = (k, ic, lb, extra) => { const b = h('button', { 'data-k': k }, [h('img', { class: 'px', src: A.ic[ic], alt: '' }), lb, extra || null]); b.onclick = () => openPane(k); return b; };
    const rail = el('div', 'jm-rail', [railBtn('msg', 'msg', '메시지', badge), railBtn('notice', 'notice', '공지사항'), railBtn('org', 'org', '조직도'), railBtn('docs', 'docs', '업무자료')]);
    rail.firstChild.classList.add('on');
    /* 대화방 머리 */
    const members = SC.chatType === 'group' ? [...new Set(['지피티', spk, ...SC.dialogueNodes.flatMap(n => n.messages.filter(m => m && m.f).map(m => m.f)), ...['라무', '목츄리', '이투', '한아련']])].slice(0, 6) : null;
    let hdAv = avatar(spk, 'basic');
    const hd = el('div', 'jm-hd', [hdAv, el('div', 'nm', SC.chatType === 'group'
      ? [h('b', null, [SC.room, h('small', null, `${members.length + 1}명`)]), h('span', null, '단체 대화방')]
      : [h('b', null, [spk, h('small', null, `${D.RANK[spk]} · ${D.TEAM[spk]}`)]), h('span', null, '● 대화 가능')]),
      members ? el('div', 'mem', members.slice(1).map(n => h('img', { src: n === '지피티' ? BOSS_FACE.idle : (dnBy[n] || {}).p64, alt: '', title: n }))) :
      el('div', 'tools', [h('img', { class: 'px', src: A.ic.search, alt: '' }), h('img', { class: 'px', src: A.ic.phone, alt: '' }), h('img', { class: 'px', src: A.ic.more, alt: '' })])]);
    const list = el('div', 'jm-list'); list.style.backgroundImage = `url(${A.skyline})`;
    const typing = el('div', 'jm-typing', [h('span', { class: 'tw' }, ''), h('i'), h('i'), h('i')]);
    /* 화상 창 아래: 이름 · 지금 표정 · 압박 */
    const mdS = h('span', null, '화상 연결 중'), prU = h('u'), nm2 = el('div', 'nm2', [h('b', null, `${spk} ${D.RANK[spk]}`), mdS, h('em', null, ['압박', h('i', null, prU)])]); FX.side.append(nm2);
    const MOOD = { basic: '답장을 기다리는 중', smile: '웃으며 떠보는 중', meaningful: '빤히 보는 중', bright: '기대하는 중', serious: '진지함', flustered: '당황함', angry: '버럭!', doubt: '의심하는 중', worried: '풀이 죽음', giveup: '물러섬', satisfied: '흐뭇해하는 중', bye: '인사하는 중', grin: '아주 흐뭇함', stare: '노려보는 중', shock: '움찔!' };
    const mood = (f, press, txt) => { FX.face(f); FX.B.pressTo = press; prU.style.transform = `scaleX(${Math.max(.04, press)})`; mdS.textContent = txt || MOOD[f] || MOOD.basic; };
    const repLb = el('div', 'lb', [h('span', null, '답장 선택 (1 · 2 · 3)'), h('em', null, '')]);
    const optBox = h('div');
    const rep = el('div', 'jm-rep lock', [repLb, optBox]);
    const mainEl = el('div', 'jm-main', [hd, list, typing]), upEl = el('div', 'jmk-up', [rail, mainEl, FX.side]);
    const boot = el('div', 'jmk-boot', [h('img', { class: 'px', src: A.ic.msg, alt: '', style: 'width:64px;height:52px' }), '지력상사 사내 메신저', h('i', null, h('u')), h('small', null, '김사원 님 로그인 중…')]);
    const winEl = el('div', 'jm-win', [tb, upEl, rep, boot]), monEl = el('div', 'jmk-mon', h('b'));
    wrap.append(FX.bgCv, FX.wCv, FX.dCv, top, note, ctxCard, monEl, winEl, el('div', 'jmk-hur'));
    const at = n => { const w0 = wrap.getBoundingClientRect(), q = n.getBoundingClientRect(), z = w0.width / 852 || 1; return { x: (q.left - w0.left) / z, y: (q.top - w0.top) / z, w: q.width / z, h: q.height / z }; };
    /* 메시지 도착: 말풍선이 튀고 · 알림 물결 · 모니터 빛 · 책상 위 휴대폰이 떨림 */
    const arrive = (o, mine) => { const n = o.r || o; n.classList.add('pop'); const q = at(n.querySelector('.jm-bub,.jm-att') || n), y = Math.max(104, Math.min(300, q.y + 14)); if (mine) { FX.ring(q.x + q.w, y, 26, '255,220,110'); return; }
      FX.ring(q.x - 20, y, 26, '120,180,255'); FX.burst2(q.x - 6, y, 7, '#9fd0ff', 70); monEl.classList.add('lit'); c.after(170, () => monEl.classList.remove('lit')); FX.phone(Math.max(1, unread)); play('buzz'); badge.classList.remove('go'); void badge.offsetWidth; badge.classList.add('go'); };
    root.append(wrap);
    /* 긴 할 일 · 상황은 칸 안에 들어오게 글자를 조금만 줄임 */
    note.querySelectorAll('li>s,li>span').forEach(n => { for (let px = 13.5; px > 10.5 && n.offsetWidth > 182; px -= .5) n.style.fontSize = px + 'px'; });
    { const ul = ctxCard.querySelector('ul'); for (let px = 13; px > 11 && ul.scrollHeight > ul.clientHeight + 1; px -= .5) ul.querySelectorAll('li').forEach(n => { n.style.fontSize = px + 'px'; n.style.marginBottom = '1px'; }); }

    /* ---------- 메시지 그리기 ---------- */
    let lastWho = null, unread = 0;
    const scrollEnd = () => { list.scrollTop = list.scrollHeight; };
    const row = (who, kids, opt2) => {
      opt2 = opt2 || {};
      const me = who === '김사원', cls = 'jm-row ' + (me ? 'me' : who === spk ? 'boss' : 'staff') + (opt2.prev ? ' prev' : '');
      const showHead = !me && lastWho !== who; lastWho = who;
      const tmEl = el('div', 'jm-tm2', opt2.tm || '');
      const col = el('div', 'jm-col', [showHead ? el('div', 'jm-who', [who, h('small', null, who === '지피티' ? '지부장' : D.RANK[who] || '')]) : null, el('div', 'jm-line', [kids, tmEl])]);
      const r = el('div', cls, [me ? null : showHead ? avatar(who, opt2.face || 'basic', true) : el('div', 'sp'), col]);
      list.append(r); scrollEnd(); return { r, tmEl, col }; };
    const bubble = (who, text, opt2) => { const b = el('div', 'jm-bub', text); const o = row(who, b, opt2); o.b = b; return o; };
    const attCard = i => {
      const a = SC.attachments[i]; const card = el('div', 'jm-att', [h('img', { class: 'px', src: /\.xlsx$/.test(a.name) ? A.ic.xls : A.ic.doc, alt: '' }), h('div', null, [h('b', null, a.name), h('span', null, `${a.kb}KB · 첨부파일`)]), h('em', null, '미리보기')]);
      card.onclick = () => openAtt(i, card); return card; };
    const quote = (m) => el('div', 'jm-bub', [h('span', { class: 'q' }, [h('b', null, m.q[0] + ' '), m.q[1]]), m.t]);
    /* 이전 대화(흐리게) */
    if (SC.previousMessages.length) {
      list.append(el('div', 'jm-day', '이전 대화'));
      SC.previousMessages.forEach(([who, text, tm]) => bubble(who, text, { prev: 1, tm }));
    }
    list.append(el('div', 'jm-day', `오늘 · ${fmtT(0)}`));
    lastWho = null;

    /* 한 메시지 내보내기 → 걸리는 시간(초) */
    const typeOn = (who, on) => { typing.classList.toggle('on', on); typing.firstChild.textContent = on ? `${who === '지피티' ? '지부장님' : who + ' ' + (D.RANK[who] || '') + '님'}이 입력 중입니다...` : ''; };
    let typeT = 0;
    const emit = (m, mi, then) => {
      const who = m && m.f ? m.f : spk, txt = typeof m === 'string' ? m : m.t || m.del || (m.ed && m.ed[0]) || (m.att != null ? SC.attachments[m.att].name : '');
      const dur = fast ? .01 : D.typing(txt);
      typeOn(who, true); if (who === spk) { FX.B.typing = true; FX.B.tyT = 0; FX.B.pressTo = .55; prU.style.transform = 'scaleX(.55)'; mdS.textContent = '입력 중…'; } const tick = c.every(130, () => play('type'));
      typeT = c.after(dur * 1000, () => {
        clearInterval(tick); typeOn(who, false); FX.B.typing = false;
        const tm = fmtT(st.k);
        const face = st.k === 0 && mi === 0 ? (SC.isTrick ? 'meaningful' : 'smile') : 'basic';
        if (who === spk) mood(face, .4); let o1 = null;
        if (typeof m === 'string') o1 = bubble(who, m, { tm, face });
        else if (m.q) o1 = row(who, quote(m), { tm, face });
        else if (m.att != null) { o1 = row(who, attCard(m.att), { tm, face }); play('att'); }
        else if (m.del) { const o = bubble(who, m.del, { tm, face }); play('recv'); unread++; badge.textContent = unread; arrive(o);
          return c.after(fast ? 5 : 1100, () => { o.b.textContent = '삭제된 메시지입니다.'; o.b.classList.add('del'); play('del'); { const q = at(o.b); FX.burst2(q.x + q.w / 2, q.y + 12, 12, '#a9b4cc', 90); } then(); }); }
        else if (m.ed) { const o = bubble(who, m.ed[0], { tm, face }); play('recv'); unread++; badge.textContent = unread; arrive(o);
          return c.after(fast ? 5 : 1150, () => { o.b.replaceChildren(m.ed[1], h('span', { class: 'ed' }, '(수정됨)')); o.b.classList.add('edited'); play('edit'); { const q = at(o.b); FX.burst2(q.x + 20, q.y + 12, 10, '#7fb6ff', 80); } scrollEnd(); then(); }); }
        else o1 = bubble(who, m.t, { tm, face });
        play('recv'); unread++; badge.textContent = unread; arrive(o1);
        then(); }); };
    let curOpts = [];
    const renderOpts = (k, enabled) => {
      curOpts = enabled ? g.order[k] : [];
      optBox.replaceChildren(...(enabled ? curOpts.map((o, i) => {
        const b = h('button', { class: 'jm-opt', 'data-i': i + 1, 'aria-label': `${i + 1}번 답장: ${o.text}` }, [h('span', { class: 'n' }, String(i + 1)), h('img', { class: 'px', src: A.ic.plane, alt: '' }), h('span', null, o.text)]);
        b.onclick = () => pick(i); b.onmouseenter = () => { if (st.state === 'PLAYING') { cov.hover++; play('hover'); const q = at(b.firstChild); FX.ring(q.x + 15, q.y + 15, 22, '110,180,255'); } }; return b; })
        : [0, 1, 2].map(i => { const b = h('button', { class: 'jm-opt wait', disabled: '' }, [h('span', { class: 'n' }, String(i + 1)), h('span', null, '메시지를 끝까지 읽는 중…')]); return b; })));
      /* 긴 답장이 세 줄이 되면 세 보기의 글자를 똑같이 조금 줄임 */
      if (enabled) { let px = 17; const sp = [...optBox.querySelectorAll('.jm-opt>span:last-child')], tall = () => sp.some(n => n.offsetHeight > px * 1.24 * 2 + 3); sp.forEach(n => { n.style.fontSize = px + 'px'; }); while (px > 14 && tall()) { px -= .5; sp.forEach(n => { n.style.fontSize = px + 'px'; }); } }
      rep.classList.toggle('lock', !enabled);
      repLb.lastChild.textContent = SC.multiStep ? `질문 ${k + 1} / ${SC.dialogueNodes.length}` : '';
    };

    /* 한 질문(노드) 진행: 입력 중에는 시계 멈춤 */
    let lookT = 0;
    const runNode = k => {
      st.k = k; st.state = 'READING'; c.pause(true); renderOpts(k, false);
      const ms = SC.dialogueNodes[k].messages; let i = 0;
      const next = () => { if (c.over) return; if (i < ms.length) { const m = ms[i]; emit(m, i++, () => c.after(fast ? 1 : 260, next)); return; }
        st.state = 'PLAYING'; c.pause(false); renderOpts(k, true); play('ready'); scrollEnd(); lookT = 0; };
      next(); };

    /* ---------- 결과 ---------- */
    let ended = false;
    /* 지부장이 아닌 사람이 부탁한 대화 2편(라무 · 이투)은 그 사람 말투로 */
    const SPL = { 라무: { ok: '아, 그렇구나. 그럼 내일 얘기하자!', A: '고마워! 역시 김사원밖에 없어!', B: '어… 그렇게까지 말할 일이야?', G: '답이 없네? 그럼 부탁한 걸로 알게!' }, 이투: { ok: '네… 제가 먼저 해 보고 내일 여쭤볼게요!', A: '정말요? 감사합니다, 선배님!', C: '김쿼카 님도 바쁘실 텐데요…', G: '답이 없으시네요… 그럼 부탁드린 걸로 알게요!' } }[spk] || {};
    /* 왜 틀렸는지(유형별) */
    const WHY = { A: '부탁을 받아들이는 말이라 일이 내 것이 됩니다. 사정을 말하고 정중히 거절하세요.', B: '거절할 수는 있지만 말투가 무례합니다. 이유를 붙여 정중하게 말하세요.', C: '동료에게 일을 넘기는 답입니다. 다른 사람 이야기 말고 내 사정만 말하세요.', D: '일부만 맡아도 일을 받은 것입니다. 추가로 온 일은 전부 정중히 거절하세요.', E: '메시지 · 첨부 · 내 상황에 나온 사실과 맞지 않는 답입니다. 마지막 내용까지 확인하세요.', F: '원래 내 담당인 일까지 미뤘습니다. 내 일은 하고, 추가로 온 일만 거절하세요.', G: '답장을 고르기 전에 시간이 끝났습니다. 답을 보내지 않으면 맡은 것으로 봅니다.' };
    const STAMP = { A: '추가\n업무', D: '추가\n업무', B: '면담\n요청', C: '반송', E: '확인\n부족', F: '담당\n업무', G: '시간\n초과' };
    /* 결과 띠에서 낱말 가운데가 끊기지 않게, 긴 답은 가운데 가까운 띄어쓰기에서 줄을 바꿈 */
    const two = s => { if (s.length < 38) return s; const m = s.length / 2; let b = -1; for (let i = 0; i < s.length; i++) if (s[i] === ' ' && Math.abs(i - m) - (s[i - 1] === '.' ? 6 : 0) < Math.abs(b - m) - (s[b - 1] === '.' ? 6 : 0)) b = i; return b < 0 ? s : s.slice(0, b) + '\n' + s.slice(b + 1); };
    const okText = k => (SC.dialogueNodes[k].answerOptions.find(o => o.isCorrect) || {}).text || '';
    /* 놓친 내용(E) · 담당표(F)에 보여 줄 글 */
    const attRows = (re, n) => { const a = SC.attachments[0], ls = a.head ? a.rows.map(r => r.join(' · ')) : a.lines.slice(), keep = new Set(ls.filter(l => re.test(l)).slice(0, n)); for (const l of ls) if (keep.size < n) keep.add(l); return ls.filter(l => keep.has(l)); };
    const missed = k => { const n = SC.dialogueNodes[k], tx = m => typeof m === 'string' ? m : m.t || (m.ed && m.ed[1]) || '', last = [...n.messages].reverse().map(tx).find(Boolean) || '', q = n.messages.find(m => m && m.q), pv = SC.previousMessages[SC.previousMessages.length - 1];
      if (SC.trickType === 'att' && SC.attachments[0]) return [`첨부파일 · ${SC.attachments[0].name}`, attRows(/마감|확정|완료|김사원/, 3)];
      const ed = n.messages.find(m => m && m.ed); if (SC.trickType === 'edit' && ed) return ['수정된 메시지', [ed.ed[1]]];
      if (SC.trickType === 'prev' && q) return [`${q.q[0]}의 말`, [q.q[1]]]; if (SC.trickType === 'prev' && pv) return [`이전 대화 · ${pv[0]}`, [pv[1]]];
      const td = tasks.filter(t => /\(/.test(t.name)); if (SC.trickType === 'prev' && td.length) return ['오늘 할 일', td.map(t => t.name)];
      const ctx2 = [...X.notice, ...X.duty, ...X.sched, ...X.away, ...(X.car ? [X.car] : []), ...X.extra]; if (SC.trickType !== 'edit' && ctx2.length) return ['내 상황에 나온 내용', ctx2.slice(0, 2)]; return ['마지막 메시지', [last]]; };
    const finish2 = (ok, o, j, k) => {
      ended = true; closePane(); closeModal(); wrap.classList.remove('hurry');
      if (ok) { play('logout'); winEl.classList.add('off'); c.after(fast ? 1 : 230, () => winEl.classList.add('off2'));
        c.after(fast ? 1 : 380, () => { FX.finale({ ok: true, combo: st.combo }); wrap.classList.add('fin', 'jmk-fin'); play('win'); FX.flash2('ok'); c.after(fast ? 30 : 2100, () => c.win()); }); return; }
      const ty = j.type, duty = X.duty.length ? X.duty.slice(0, 2) : tasks.filter(t => !t.done).map(t => `${t.name} (진행 중)`), ms = ty === 'E' ? missed(k) : ty === 'F' ? !duty.length && SC.attachments.length ? [`내 담당 — ${SC.attachments[0].name}`, attRows(/김사원/, 1)] : ['내 담당 업무', duty.length ? duty : [SC.dialogueNodes[k].messages.map(m => typeof m === 'string' ? m : m.t || '').find(Boolean) || '맡고 있던 업무']] : ['', []], tn = {};
      const good = okText(k); st.why = `${j.res} / ${WHY[ty]} / 좋은 답: ${good}`;
      const F0 = FX.FMAP[j.face] || FX.FMAP.basic; FX.finale({ ok: false, type: ty, face: F0[0], emo: F0[1] || '', line: j.line, text: o ? o.text : '', pt: (ty === 'E' ? '놓친 내용 — ' : '') + ms[0], pb: ms[1].map(String), pn: ty === 'E' ? '답장하기 전에 여기를 확인!' : '', thud: a => { const nw = performance.now(); if (nw - (tn.t || 0) < 60) return; tn.t = nw; play(ty === 'B' ? 'thunder' : 'thud'); } });
      wrap.classList.add('fin', 'jmk-fin'); play(ty === 'G' ? 'crack' : 'fail'); FX.flash2('bad');
      const line = (cl, lb, t2) => h('p', { class: cl }, [h('i', null, lb), h('span', null, t2)]);
      wrap.append(el('div', 'jmk-card', [h('h3', null, j.res), o ? line('me', '내 답', `“${o.text}”`) : null, line('why', '이유', WHY[ty]), line('ok', '좋은 답', `“${good}”`), el('div', 'jm-stamp', STAMP[ty])]));
      c.after(fast ? 30 : 3100, () => c.fail(`${j.res}\n좋은 답: “${two(good)}”`)); };
    const pick = i => {
      if (st.state !== 'PLAYING') return;
      const o = curOpts[i]; if (!o) return;
      st.state = 'SENDING'; c.pause(true); play('select'); st.picked.push(o.answerId); if (modalEl) closeModal(); if (paneEl) closePane(); wrap.classList.remove('hurry');
      const bt = optBox.children[i], q = at(bt);
      [...optBox.children].forEach((b, j) => { b.disabled = true; if (j === i) b.classList.add('pick'); });
      const k = st.k, j = D.judge(SC, k, o.answerId); mood('stare', .5, '답장을 보는 중');
      c.after(fast ? 1 : 90, () => { play('fold'); FX.plane(q.x + q.w - 22, q.y + q.h / 2); play('fly'); });
      c.after(fast ? 1 : 150, () => {
        const me = bubble('김사원', o.text, { tm: '전송 중…' }); arrive(me, true); play('send'); unread = 0; badge.textContent = ''; FX.phoneOff();
        c.after(fast ? 1 : 400, () => { me.tmEl.replaceChildren(h('span', null, '전송 완료'), h('span', null, fmtT(k))); play('land');
          c.after(fast ? 1 : 200, () => { me.tmEl.replaceChildren(h('span', { class: 'rd' }, '읽음'), h('span', null, fmtT(k))); play('read');
            typeOn(spk, true); FX.B.typing = true; FX.B.tyT = 0; FX.B.pressTo = .7; prU.style.transform = 'scaleX(.7)'; mdS.textContent = '입력 중…'; const tick = c.every(130, () => play('type'));
            c.after(fast ? 1 : j.ok ? 650 : 750, () => { clearInterval(tick); typeOn(spk, false); FX.B.typing = false; react(o, j, k); }); }); }); });
    };
    /* 막아 냄: 방패가 서류를 튕겨 내고 지부장이 움찔한 뒤 물러섬 · 게이지가 차오름 */
    const block = k => { st.combo++; FX.shield(st.combo); play('shield'); c.after(fast ? 1 : 300, () => { mood('shock', .08); FX.B.backTo = .7; }); c.after(fast ? 1 : 430, () => { gauge(k + 1); play('gauge'); }); };
    const react = (o, j, k) => {
      if (j.ok && !j.last) {
        arrive(bubble(spk, j.line, { tm: fmtT(k + 1), face: 'meaningful' })); play('recv'); { const n2 = avatar(spk, 'meaningful'); hdAv.replaceWith(n2); hdAv = n2; } block(k);
        /* 다음 질문으로: 써 버린 시간 일부를 돌려줌(최대 6초) */
        const back = Math.min(6, Math.floor(c.elapsed() / 1000)); if (back > 0) c.addTime(back);
        c.after(fast ? 1 : 900, () => { FX.B.backTo = 0; runNode(k + 1); }); return; }
      if (j.ok) {
        const n = SC.dialogueNodes[k], line = SPL.ok || n.reply || g.win, face = pick2(['giveup', 'worried', 'bye', 'basic']);
        arrive(bubble(spk, line, { tm: fmtT(k + 1), face })); play('recv'); st.state = 'SUCCESS'; st.result = 'win'; FX.end(); block(k);
        c.after(fast ? 1 : 640, () => { mood(face, .04, '물러섬'); FX.B.backTo = 1; }); c.after(fast ? 1 : 880, () => finish2(true)); return; }
      const F = Object.assign({}, D.FAIL[j.type], SPL[j.type] ? { line: SPL[j.type] } : null); j.line = F.line;
      arrive(bubble(spk, F.line, { tm: fmtT(k + 1), face: F.face })); play('recv'); mood(F.face, 1);
      st.state = 'FAILED'; st.result = 'fail'; st.failType = j.type; FX.end(); if (j.type === 'B') { FX.flash2('bad'); play('thunder'); shake(winEl); }
      c.after(fast ? 1 : 900, () => finish2(false, o, j, k));
    };
    const pick2 = a => a[Math.floor(Math.random() * a.length)];

    /* ---------- 덧창: 공지 · 조직도 · 업무자료 · 첨부 ---------- */
    let paneEl = null, modalEl = null;
    const closePane = () => { if (paneEl) { paneEl.remove(); paneEl = null; } st.pane = null; [...rail.children].forEach(b => b.classList.toggle('on', b.dataset.k === 'msg')); };
    const openPane = k => {
      if (ended || c.over) return;
      play('menu'); cov.menus[k] = (cov.menus[k] || 0) + 1; closePane(); if (k === 'msg') { scrollEnd(); return; }
      st.pane = k; [...rail.children].forEach(b => b.classList.toggle('on', b.dataset.k === k));
      const close = h('button', null, '대화로 돌아가기'); close.onclick = () => { play('menu'); closePane(); };
      let body;
      if (k === 'notice') body = [...X.notice.map(t => h('p', null, ['📢 ', h('b', null, t)])), h('p', null, '· 12월 사내 보안 교육: 이번 주 금요일 15:00(대회의실)'), h('p', null, '· 1층 카페 원두 교체 안내'), h('p', null, '· 주차장 3층 도색 공사: 다음 주 월요일')];
      else if (k === 'org') {
        const team = (nm, ppl) => el('div', 'tm', [h('b', null, nm), ...ppl.map(n => el('div', 'pp' + (X.away.length && n === '김사원' ? '' : ''), [h('img', { src: (dnBy[n] || {}).p64 || BOSS_FACE.idle, alt: '' }), h('span', null, `${n} ${D.RANK[n]}`)]))]);
        body = [el('div', 'jm-boss', [h('img', { src: BOSS_FACE.idle, alt: '' }), h('span', null, [h('b', null, '지피티 지부장'), ' · 부장실'])]),
          el('div', 'jm-org', [team('총무팀', ['한아련', '메루', '모나양']), team('영업팀', ['라무', '목츄리', '이투']), team('개발팀', ['김병살', '싱유', '김쿼카'])]),
          h('p', { style: 'margin-top:8px;color:#5a6178' }, '나: 김사원 · 영업팀 사원')]; }
      else body = [h('p', null, h('b', null, '오늘 할 일')), ...tasks.map(t => h('p', null, `${t.done ? '✔' : '□'} ${t.name}${t.done ? '' : ' (진행 중)'}`)),
        ...(X.duty.length ? [h('p', null, h('b', null, '내 담당 업무')), ...X.duty.map(t => h('p', null, '📌 ' + t))] : []),
        h('p', null, h('b', null, '받은 첨부파일')), ...(SC.attachments.length ? SC.attachments.map((a, i) => { const p = h('p', null, [`📎 ${a.name} (${a.kb}KB) `]); const b = h('button', { style: 'font:inherit;font-size:11px;border:2px solid #1d2233;background:#fff;cursor:pointer' }, '열기'); b.onclick = () => openAtt(i); p.append(b); return p; }) : [h('p', { style: 'color:#5a6178' }, '없음')])];
      paneEl = el('div', 'jm-pane', [h('h5', null, [{ notice: '공지사항', org: '조직도', docs: '업무자료' }[k], h('span', { class: 'sp' }), close]), el('div', 'pb', body)]);
      upEl.append(paneEl); };
    const closeModal = () => { if (modalEl) { modalEl.remove(); modalEl = null; } };
    const openAtt = (i, card) => {
      if (ended || c.over) return;
      closeModal(); play('modal'); cov.att++; st.seenAtt.add(i); if (card) card.classList.add('seen');
      list.querySelectorAll('.jm-att').forEach(n => { if (n.querySelector('b').textContent === SC.attachments[i].name) { n.classList.add('seen'); n.querySelector('em').textContent = '확인함'; } });
      const a = SC.attachments[i], x = h('button', { 'aria-label': '닫기' }, '×'); x.onclick = () => { play('menu'); closeModal(); };
      const body = a.head ? h('table', null, [h('tr', null, a.head.map(t => h('th', null, t))), ...a.rows.map(r => h('tr', null, r.map(t => h('td', null, t))))]) : h('div', null, a.lines.map(t => el('div', 'ln', t)));
      modalEl = el('div', 'jm-modal', [h('h5', null, [h('img', { class: 'px', src: /\.xlsx$/.test(a.name) ? A.ic.xls : A.ic.doc, alt: '', style: 'width:18px;height:16px' }), a.name, h('span', { class: 'sp' }), x]), el('div', 'pb', body), el('div', 'ft', `${a.kb}KB · 미리보기 (Esc로 닫기)`)]);
      wrap.append(modalEl); FX.ring(470, 206, 60, '120,255,180'); };

    /* ---------- 키보드 ---------- */
    c.on(document, 'keydown', e => {
      if (e.repeat) return;
      if (e.key === 'Escape') { if (modalEl) closeModal(); else if (paneEl) closePane(); else return; e.preventDefault(); return; }
      if (/^[123]$/.test(e.key) && st.state === 'PLAYING') { e.preventDefault(); cov.keys++; if (modalEl) closeModal(); if (paneEl) closePane(); pick(+e.key - 1); }
    });

    /* ---------- 시계 · 효과 ---------- */
    let lastWhole = 99, lookN = '', lastTxt = '', lastNw = performance.now();
    c.frame(dt0 => {
      const dt = dt0 / (c.speed || 1); lookT += dt;
      const rem = Math.max(0, (c.limit - c.elapsed()) / 1000), whole = Math.ceil(rem), s0 = st.failType === 'G' ? '0:00' : `0:${String(whole).padStart(2, '0')}`;
      if (s0 !== lastTxt) { lastTxt = s0; tmB.textContent = s0; } tmU.style.transform = `scaleX(${(rem / (c.limit / 1000)).toFixed(3)})`;
      const reading = st.state === 'READING' || st.state === 'SENDING';
      tmBox.classList.toggle('hold', reading);
      const warn = rem <= 5 && st.state === 'PLAYING'; tmBox.classList.toggle('warn', warn); wrap.classList.toggle('hurry', warn);
      if (warn && whole < lastWhole) { tmBox.classList.remove('beat'); void tmBox.offsetWidth; tmBox.classList.add('beat'); FX.ring(736, 21, 30, '255,110,90'); if (whole > 3) play('warn'); } lastWhole = whole;
      /* 답을 기다리는 동안 지부장의 표정(남은 시간만 보고 바뀜 — 보기와는 상관없음) */
      if (st.state === 'PLAYING') { const f = rem <= 5 ? 'grin' : lookT < 1.2 ? '' : lookT % 7 < 3.4 ? 'stare' : 'basic', p = Math.max(.25, 1 - rem / (c.limit / 1000)); if (f && f !== lookN) { lookN = f; mood(f, p, rem <= 5 ? '승리를 예감하는 중' : MOOD[f]); } FX.B.pressTo = p; if (Math.random() < .1) prU.style.transform = `scaleX(${p.toFixed(2)})`; } else lookN = '';
      /* 시간 초과: 지부장 반응을 보여 주고 끝냄(공통 시간 초과보다 한 박자 먼저) */
      if (st.state === 'PLAYING' && rem <= .12) {
        st.state = 'FAILED'; st.result = 'fail'; st.failType = 'G'; c.pause(true); FX.end(); wrap.classList.remove('hurry');
        [...optBox.children].forEach(b => { b.disabled = true; });
        const gl = SPL.G || D.FAIL.G.line; arrive(bubble(spk, gl, { tm: fmtT(st.k + 1), face: D.FAIL.G.face })); mood('grin', 1); play('recv');
        c.after(fast ? 1 : 800, () => finish2(false, null, Object.assign({ type: 'G' }, D.FAIL.G, { line: gl }), st.k)); }
      /* 효과의 시간은 실제 시계로: 느린 기기에서 한 프레임이 50ms 를 넘어도 타이머(결말 길이)와 어긋나지 않게 */
      const nw = performance.now(), rd = Math.min(.15, Math.max(0, (nw - lastNw) / 1000)); lastNw = nw; FX.frame(rd);
    });

    /* ---------- 시작: 화면 켜짐 → 메신저 열림 → 첫 메시지(입력 중에는 시계 멈춤) ---------- */
    c.pause(true); renderOpts(0, false); FX.frame(0);
    c.after(fast ? 1 : 80, () => { winEl.classList.add('open'); monEl.classList.add('lit'); play('open'); });
    c.after(fast ? 1 : 560, () => { boot.classList.add('out'); monEl.classList.remove('lit'); mood('basic', .1, '화상 연결됨'); });
    c.after(fast ? 2 : 700, () => runNode(0)); c.after(fast ? 3 : 820, () => boot.remove());

    window.__toegun = window.__toegun || {};
    window.__toegun.chat = {
      st: () => ({ st: st.state === 'SUCCESS' ? 'won' : st.state === 'FAILED' ? 'fail' : 'play', t: +FX.t.toFixed(2), endT: +FX.endT.toFixed(2), ready: st.state !== 'INIT' && FX.ready(), map: bgId, staff: FX.sid, combo: st.combo, state: st.state, id: SC.scenarioId, cat: SC.category, diff: SC.difficulty, dk, trick: SC.trickType, k: st.k, nodes: SC.dialogueNodes.length, bg: bgId, now: g.now, sub: g.sub, result: st.result, failType: st.failType, picked: st.picked, pane: st.pane, att: [...st.seenAtt], cov, limit: c.limit, elapsed: c.elapsed() }),
      opts: () => curOpts.map(o => ({ id: o.answerId, text: o.text, code: o.code })),
      answer: () => (curOpts.findIndex(o => o.isCorrect)), pick, openPane, openAtt, closePane, closeModal };
    c.cleanup(() => { clearTimeout(typeT); window.__chatLast = { st: st.result === 'win' ? 'won' : 'fail', map: bgId, staff: FX.sid, why: st.why, relax: !!c.relax, t: +(c.elapsed() / 1000).toFixed(2), id: SC.scenarioId, result: st.result, failType: st.failType, picked: st.picked.slice(), nodes: SC.dialogueNodes.length }; if (window.__toegun && window.__toegun.chat) delete window.__toegun.chat; });
  } };
