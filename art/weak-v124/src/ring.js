add({ id: 'ring', name: '퇴근길 전화', cmd: '걸려 오는 전화를 받거나 거절하라', hint: '회사·광고 전화는 거절 · 그 밖의 전화는 받기 · ← → 키도 가능 · 받을 전화를 놓치면 실패', boss: '김사원, 퇴근해도 전화는 꼭 받게.', time: 52, lv: 2, icon: '📱',
  setup(root, c) {
    /* v5.7 remaster: 퇴근 직전 책상(Blender) 위 스마트폰(Blender)에 화면 UI를 그린다. 규칙 · 통화 수 · 벨 시간 · 실패 조건 · 키는 예전 그대로.
       뒤 단계(c.tier)일수록 통화 수가 늘고 벨이 짧아지며, 마지막 구간에서는 버튼 자리가 바뀌기도 한다. */
    if (!document.getElementById('rc-css')) document.head.append(h('style', { id: 'rc-css' }, RING_CSS));
    /* v12.4: 효과 층(art/weak-v124) — 창밖 다섯 풍경 · 소리 고리 · 받기/거절 연출 · 단계 상승 · 퇴근길 지도 · 비교 카드 · 집 가는 길. 규칙 · 출제 · 판정 · 시간은 그대로 */
    const TST = window.__ringTest || null, RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const mathRandom = Math.random; if (TST && TST.seed != null) { let sd = (+TST.seed * 7919 + 17) % 2147483647 || 1; Math.random = () => (sd = sd * 16807 % 2147483647) / 2147483647; }   // 시험에서만: 같은 씨앗 → 같은 출제
    /* [이름, 설명, 아이콘] · 나쁜 전화는 [.., 종류(co 회사 · ad 광고)] — 발신자 목록은 예전과 같음 */
    const GOOD = [['엄마', '가족', 'mom'], ['아빠', '가족', 'dad'], ['택배 기사님', '문 앞에 두고 갑니다', 'box'], ['치킨집', '주문하신 반반 출발했어요', 'food'], ['대리운전', '5분 뒤 도착합니다', 'car'], ['동창 민수', '오늘 저녁 약속', 'friend'], ['세탁소', '맡기신 정장 다 됐어요', 'washer'], ['중고거래 구매자', '지금 역 앞이에요', 'bag'], ['헬스장 PT쌤', '오늘 운동 오시죠?', 'gym']];
    const BAD = [['지부장', '지력상사 · 부장실', 'boss', 'co'], ['지부장 (휴대폰)', '부재중 전화 3통', 'boss', 'co'], ['지력상사 대표번호', '02-546-0000', 'company', 'co'], ['야근 당직실', '지력상사 · 내선 119', 'night', 'co'], ['070-8282-1004', '스팸 의심 · 대출 상담', 'loan', 'ad'], ['[광고] 보험 리모델링', '수신 거부는 9번', 'insure', 'ad'], ['[광고] 신축 분양', '모델하우스 오픈', 'megaphone', 'ad'], ['여론조사', '02-000-1234 · 3분이면 됩니다', 'poll', 'ad']];
    /* v5.7: 전화 20통 · 20통 모두 맞혀야 성공(사용자 요청). 발신자는 17명이라 몇 명은 두 번 걸려 오되 같은 사람이 연달아 오지는 않는다 */
    const tier = c.tier || 0, need = 20, STEP = .72 / need, T = window.__ringTest || null;
    const deal = (src, k, mk) => { let out = []; while (out.length < k) out = out.concat(shuffle(src.slice())); return out.slice(0, k).map(mk); };
    const half = Math.ceil(need / 2), calls = shuffle(deal(GOOD, half, a => ({ n: a[0], s: a[1], ic: a[2], good: true })).concat(deal(BAD, need - half, a => ({ n: a[0], s: a[1], ic: a[2], kind: a[3], good: false }))));
    for (let k = 1; k < calls.length; k++) if (calls[k].n === calls[k - 1].n) { const m = calls.findIndex((q, j) => j > k && q.n !== calls[k - 1].n && (!calls[j + 1] || calls[j + 1].n !== calls[k].n) && calls[j - 1].n !== calls[k].n); if (m > 0) [calls[k], calls[m]] = [calls[m], calls[k]]; else { const q = calls.splice(k, 1)[0]; calls.unshift(q); k = 0; } }
    if (T && T.first) { const i = calls.findIndex(q => q.good === (T.first === 'good')); if (i > 0) calls.unshift(calls.splice(i, 1)[0]); }   // 테스트: 첫 전화 종류 고정
    Math.random = mathRandom;
    const MOODS = ['dusk', 'rain', 'snow', 'neon', 'fog']; let mi = TST && TST.map != null ? clamp(+TST.map || 0, 0, 4) : Math.floor(Math.random() * 5); if (!(TST && TST.map != null) && mi === window.__rcMood) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; window.__rcMood = mi; const MOOD = MOODS[mi];   // 창밖 풍경(바로 앞 판과 다르게)
    document.head.append(h('style', { id: 'rc-fx-css' }, '.work.low:has(.rc-root){animation:none;box-shadow:0 0 0 5px rgba(255,90,60,.55)}.work.low:has(.rc-root) #lowfx{animation:none;opacity:.5}.work.low:has(.rc-fin){box-shadow:none}.work.low:has(.rc-fin) #lowfx{display:none}'));
    const W = 852, H = 548, FNT = "'Galmuri Display','Malgun Gothic',sans-serif", G = RING_GEO;
    const COL = { navy: '#08152E', blue: '#123B78', metal: '#A7B5C6', gold: '#FFC83D', green: '#22C55E', red: '#EF4444', cyan: '#00CFFF', orange: '#FFB82E', white: '#F8FAFC', sub: '#B8C8DD' };
    const clock = `PM 6:0${irand(1, 9)}`;
    root.classList.add('rc-root');
    const cv = h('canvas', { class: 'rc-cv', width: W * 2, height: H * 2 }); root.append(cv);
    const g = cv.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0);
    const rr = (x, y, w, hh, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    const txt = (...a) => TQ(g, ...a);
    const ease = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
    /* ---- 효과 층(art/weak-v122/src/fx.js 를 네 업무에 끼워 넣음 · 852×548 좌표에 그리는 입자 · 고리 · 빛 · 글자, 전부 미리 구운 조각을 붙임) ---- */
    const FXL = (() => {
      const mk = (w, hh, s) => { const k = document.createElement('canvas'); k.width = Math.ceil(w * (s || 2)); k.height = Math.ceil(hh * (s || 2)); const q = k.getContext('2d'); q.scale(s || 2, s || 2); return [k, q]; };
      const RGB = { gold: '255,214,110', white: '255,250,235', red: '255,86,66', green: '110,240,150', blue: '110,190,255', ice: '196,238,255', orange: '255,150,70', pink: '255,140,190', violet: '176,130,255' }, GLOW = {}, STREAK = {}, STAR = {}, RAY = {}, EDGE = {};
      const glow = c0 => GLOW[c0] || (GLOW[c0] = (() => { const [k, q] = mk(64, 64), v = RGB[c0], gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${v},.95)`); gr.addColorStop(.35, `rgba(${v},.42)`); gr.addColorStop(1, `rgba(${v},0)`); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return k; })());
      const PUFF = {}, puff = v => PUFF[v] || (PUFF[v] = (() => { const [k, q] = mk(32, 32); for (const [x, y, r] of [[16, 16, 14], [11, 13, 8], [21, 12, 8], [19, 21, 8]]) { const gr = q.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, v); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.globalAlpha = .5; q.fillStyle = gr; q.beginPath(); q.arc(x, y, r, 0, 6.29); q.fill(); } return k; })());
      const streak = c0 => STREAK[c0] || (STREAK[c0] = (() => { const [k, q] = mk(48, 8), v = RGB[c0], gr = q.createLinearGradient(0, 0, 48, 0); gr.addColorStop(0, `rgba(${v},0)`); gr.addColorStop(.75, `rgba(${v},.85)`); gr.addColorStop(1, 'rgba(255,255,255,.95)'); q.fillStyle = gr; q.beginPath(); q.moveTo(0, 4); q.lineTo(42, 1); q.arc(44, 4, 3, -1.5, 1.5); q.lineTo(0, 4); q.fill(); return k; })());
      const star = c0 => STAR[c0] || (STAR[c0] = (() => { const [k, q] = mk(32, 32), v = RGB[c0]; q.translate(16, 16); for (const [r, w, a] of [[15, 3.6, .55], [13, 2, 1]]) { q.fillStyle = `rgba(${a === 1 ? '255,255,255' : v},${a})`; q.beginPath(); for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4, rr = i % 2 ? w : r; q.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } q.fill(); } return k; })());
      /* 돌아가는 빛살(한 장으로 구움, 바깥은 부드럽게 사라짐) */
      const rayCv = c0 => RAY[c0] || (RAY[c0] = (() => { const [k, q] = mk(512, 512, 1), v = RGB[c0], gr = q.createRadialGradient(256, 256, 0, 256, 256, 256); gr.addColorStop(0, `rgba(${v},.75)`); gr.addColorStop(.5, `rgba(${v},.28)`); gr.addColorStop(1, `rgba(${v},0)`); q.fillStyle = gr; q.translate(256, 256); for (let i = 0; i < 12; i++) { q.save(); q.rotate(i * Math.PI / 6); q.translate(-256, -256); q.beginPath(); q.moveTo(256, 256); q.lineTo(512, 226); q.lineTo(512, 286); q.fill(); q.restore(); } return k; })());
      /* 가장자리 빛 테(색마다 한 장) */
      const edgeCv = v => EDGE[v] || (EDGE[v] = (() => { const [k, q] = mk(284, 183, 1), gr = q.createRadialGradient(142, 92, 74, 142, 92, 172); gr.addColorStop(0, `rgba(${v},0)`); gr.addColorStop(1, `rgba(${v},1)`); q.fillStyle = gr; q.fillRect(0, 0, 284, 183); return k; })());
      const P = [], RI = [], GL = [], PO = [], pick1 = a => Array.isArray(a) ? a[Math.floor(Math.random() * a.length)] : a, F = (q, px) => { q.font = `900 ${px}px 'Galmuri11','Galmuri Display',sans-serif`; };
      const CONF = ['#ffd36b', '#8affa0', '#9ad0ff', '#ff9ab0', '#fff', '#c9a2ff'], LEAF = ['#8fd46a', '#6cc05a', '#cfe88a'];
      const put = o => { if (P.length < 420) P.push(Object.assign({ t: 0, vx: 0, vy: 0, g: 0, drag: 0, r: 0, vr: 0, s: 3, life: .7, k: 'dot', a: 1 }, o)); };
      /* 뿌리기: 부채꼴(ang ± spread) */
      const burst = (x, y, n, o) => { o = o || {}; const sp = o.sp || 160, wide = o.spread == null ? Math.PI : o.spread; for (let i = 0; i < n; i++) { const a = (o.ang || 0) + (Math.random() * 2 - 1) * wide, v = sp * (.35 + Math.random() * .8); put({ k: o.k || 'streak', c: pick1(o.c || 'gold'), x: x + (Math.random() - .5) * (o.w || 0), y: y + (Math.random() - .5) * (o.h || 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.lift || 0), g: o.g == null ? 260 : o.g, drag: o.drag == null ? 1.6 : o.drag, s: (o.s || 3) * (.7 + Math.random() * .6), life: (o.life || .6) * (.7 + Math.random() * .5), r: Math.random() * 6.28, vr: (Math.random() - .5) * 10, a: o.a || 1 }); } };
      const ring = (x, y, r, c0, w, life) => RI.push({ x, y, r, c: RGB[c0] || c0, w: w || 6, t: 0, life: life || .5 });
      const flare = (x, y, r, c0, life, a) => GL.push({ x, y, r, c: c0, t: 0, life: life || .4, a: a || 1 });
      const pop = (s, x, y, c0, px, o) => PO.push(Object.assign({ s, x, y, c: c0 || '#fff', px: px || 22, t: 0, life: 1, rise: 34 }, o));
      const confetti = (x, y, n, w, up) => { for (let i = 0; i < n; i++) put({ k: 'conf', c: CONF[i % 6], x: x + (Math.random() - .5) * (w || 300), y: y + (Math.random() - .5) * 90, vx: (Math.random() - .5) * 380, vy: -(up == null ? 170 : up) - Math.random() * 220, g: 330, drag: .9, life: 2 + Math.random() * .6, r: Math.random() * 6, vr: (Math.random() - .5) * 13, s: 4 + Math.random() * 3 }); };
      const firework = (x, y, c0) => { flare(x, y, 90, c0, .45); ring(x, y, 74, c0, 5, .5); burst(x, y, 26, { c: [c0, 'white'], sp: 210, g: 130, life: .9, drag: 1.9 }); burst(x, y, 8, { k: 'star', c: c0, sp: 120, g: 60, life: .9, s: 9 }); };
      const step = dt => { const go = (A, f) => { for (let i = A.length - 1; i >= 0; i--) { const p = A[i]; p.t += dt; if (p.t >= p.life) A.splice(i, 1); else if (f) f(p); } };
        go(P, p => { const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy = p.vy * k + p.g * dt; p.x += (p.vx + (p.sway ? Math.sin(p.t * 4 + p.r) * p.sway : 0)) * dt; p.y += p.vy * dt; if (p.k !== 'streak') p.r += p.vr * dt; }); go(RI); go(GL); go(PO); };
      const drawP = (g, p) => { const u = p.t / p.life, a = Math.min(1, (1 - u) * 1.8) * p.a; g.globalAlpha = a;
        if (p.k === 'streak') { const v = Math.hypot(p.vx, p.vy), l = Math.min(44, 8 + v * .11); g.save(); g.translate(p.x, p.y); g.rotate(Math.atan2(p.vy, p.vx)); g.drawImage(streak(p.c), -l, -p.s * .8, l, p.s * 1.6); g.restore(); }
        else if (p.k === 'glow') { const s = p.s * (1 - u * .5); g.drawImage(glow(p.c), p.x - s, p.y - s, s * 2, s * 2); }
        else if (p.k === 'star') { const s = p.s * (.6 + .4 * Math.sin(p.t * 14 + p.r)); g.drawImage(star(p.c), p.x - s, p.y - s, s * 2, s * 2); }
        else if (p.k === 'smoke') { const s = p.s * (1 + u * 1.8); g.globalAlpha = a * .8; g.drawImage(puff(p.c), p.x - s * 1.3, p.y - s * 1.3, s * 2.6, s * 2.6); }
        else if (p.k === 'ink') { g.fillStyle = p.c; g.beginPath(); g.ellipse(p.x, p.y, p.s * 1.25, p.s * .8, Math.atan2(p.vy, p.vx), 0, 6.29); g.fill(); }
        else if (p.k === 'snow') { g.strokeStyle = '#eaf8ff'; g.lineWidth = Math.max(1, p.s * .2); const s = p.s, ca = Math.cos(p.r), sa = Math.sin(p.r); g.beginPath(); for (let i = 0; i < 3; i++) { const an = p.r + i * Math.PI / 3, X = Math.cos(an) * s, Y = Math.sin(an) * s; g.moveTo(p.x - X, p.y - Y); g.lineTo(p.x + X, p.y + Y); } g.stroke(); }
        else { g.save(); g.translate(p.x, p.y); g.rotate(p.r); const fl = p.k === 'chip' || p.k === 'shard' ? 1 : .25 + .75 * Math.abs(Math.cos(p.t * 6 + p.s)); g.scale(1, fl); g.fillStyle = p.c;
          if (p.k === 'conf') g.fillRect(-p.s, -p.s * .6, p.s * 2, p.s * 1.2); else if (p.k === 'paper') { g.fillRect(-p.s, -p.s * 1.25, p.s * 2, p.s * 2.5); g.fillStyle = '#a9b0be'; for (let i = 0; i < 3; i++) g.fillRect(-p.s * .65, -p.s * .8 + i * p.s * .55, p.s * (i === 2 ? .7 : 1.3), Math.max(1, p.s * .14)); }
          else if (p.k === 'leaf') { g.beginPath(); g.moveTo(-p.s, 0); g.quadraticCurveTo(0, -p.s * .8, p.s, 0); g.quadraticCurveTo(0, p.s * .8, -p.s, 0); g.fill(); }
          else if (p.k === 'shard') { g.beginPath(); g.moveTo(-p.s, p.s * .5); g.lineTo(0, -p.s * 1.3); g.lineTo(p.s * .8, p.s * .7); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(-p.s, p.s * .5); g.lineTo(0, -p.s * 1.3); g.lineTo(-p.s * .1, p.s * .5); g.fill(); }
          else g.fillRect(-p.s, -p.s * .5, p.s * 2, p.s); g.restore(); } g.globalAlpha = 1; };
      const LIT = { streak: 1, glow: 1, star: 1 };
      /* 그리기: 빛은 더하기 합성, 나머지는 보통 합성 */
      const draw = g => { g.save(); g.lineCap = 'round'; for (const p of P) if (!LIT[p.k]) drawP(g, p);
        g.globalCompositeOperation = 'lighter'; for (const p of GL) { const u = p.t / p.life, s = p.r * (.6 + .5 * u); g.globalAlpha = (1 - u) * (1 - u) * p.a; g.drawImage(glow(p.c), p.x - s, p.y - s, s * 2, s * 2); } g.globalAlpha = 1; for (const p of P) if (LIT[p.k]) drawP(g, p); g.globalCompositeOperation = 'source-over';
        for (const p of RI) { const u = p.t / p.life, e = 1 - (1 - u) * (1 - u); g.strokeStyle = `rgba(${p.c},${(1 - u).toFixed(3)})`; g.lineWidth = Math.max(.6, p.w * (1 - u)); g.beginPath(); g.arc(p.x, p.y, p.r * (.25 + .75 * e), 0, 6.29); g.stroke(); } g.restore(); };
      const label = (g, s, x, y, px, col, lw) => { F(g, px); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = lw || px * .26; g.strokeStyle = 'rgba(20,16,20,.94)'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); };
      const drawPop = g => { for (const p of PO) { const k = Math.min(1, p.t / .14), z = k < 1 ? .5 + .7 * k : 1 + .2 * Math.max(0, 1 - (p.t - .14) / .12); g.save(); g.globalAlpha = Math.min(1, (p.life - p.t) * 4); g.translate(p.x, p.y - p.t * p.rise); g.scale(z, z); label(g, p.s, 0, 0, p.px, p.c); g.restore(); } };
      const rays = (g, x, y, r, c0, a, rot) => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.drawImage(rayCv(c0), -r, -r, r * 2, r * 2); g.restore(); };
      const edge = (g, v, a, W, H) => { if (a <= .01) return; g.globalAlpha = Math.min(1, a); g.drawImage(edgeCv(v), 0, 0, W || 852, H || 548); g.globalAlpha = 1; };
      const spr = (g, kind, c0, x, y, s, a) => { g.globalAlpha = a == null ? 1 : a; g.drawImage(kind === 'star' ? star(c0) : glow(c0), x - s, y - s, s * 2, s * 2); g.globalAlpha = 1; };
      return { P, mk, put, burst, ring, flare, pop, confetti, firework, step, draw, drawPop, rays, edge, spr, label, streak, LEAF, CONF, RGB, clear: () => { P.length = RI.length = GL.length = PO.length = 0; } };
    })();
    /* ---- 여기까지 효과 층 ---- */

    /* ---------- 그림 불러오기(전부 데이터 URI라 바로 풀림) ---------- */
    const IMG = {}; let loaded = 0, total = 0;
    const load = (k, src) => { total++; const im = new Image(); im.onload = () => { if (++loaded >= total) { if (!c.over) bake(); root.classList.add('rc-ready'); } }; im.onerror = im.onload; im.src = src; IMG[k] = im; };
    for (const k in RING_ART) load(k, RING_ART[k]);
    load('bossface', BOSS_FACE.idle); load('bossangry', BOSS_FACE.angry);

    /* ---------- 오늘 전화를 받는 직원: 지력상사 직원 9명(지부장은 전화를 거는 쪽) 가운데 한 명, 한 판 내내 같은 사람 ---------- */
    const ciPool = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(i => i !== RING_LASTCI), ci = T && T.staff ? +T.staff - 1 : T && T.ci ? T.ci : ciPool[Math.floor(Math.random() * ciPool.length)]; RING_LASTCI = ci;
    /* 직원 그림 = 사용자가 준 직원 10명 시트(02~10)를 오린 것(art/ring/staff). 한 장짜리 그림이라 반응은 움직임(놀라 뛰기 · 갸웃 · 떨림 · 들썩임 · 흔들림)과 머리 위 표시로 */
    const NAMES = ['지피티', '김병살', '싱유', '목츄리', '라무', '메루', '김쿼카', '한아련', '이투', '모나양'];
    const who = NAMES[ci], SNO = String(ci + 1).padStart(2, '0'), SDIM = G.staff[ci + 1];
    const rank = (STAFF[who] && STAFF[who].rank) || '사원', team = (STAFF[who] && STAFF[who].team) || '';

    /* ---------- 소리(전용 합성 · 공통 음소거 따름) ---------- */
    const noise = (sec, type, f, vol, qq = 1, when = 0) => { if (opt.muted || !actx) return; try {
      const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0);
      for (let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.2);
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = qq; gn.gain.value = vol;
      s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(actx.currentTime + when); } catch (e) {} };
    const SND = {
      ring: () => { tone(1319, .07, 'triangle', .03); tone(1568, .07, 'triangle', .028, .085); tone(1976, .09, 'triangle', .022, .17); },   // 벨소리
      vib: () => { noise(.16, 'lowpass', 180, .07, .8); noise(.12, 'lowpass', 160, .05, .8, .2); },                                          // 진동
      answer: () => { tone(880, .06, 'sine', .035); tone(1175, .09, 'sine', .035, .06); },                                                    // 받기
      reject: () => { tone(660, .06, 'square', .02); tone(440, .1, 'square', .02, .06); },                                                     // 거절
      click: () => { noise(.03, 'highpass', 3000, .04); },                                                                                    // 버튼 누름
      good: () => { const m = Math.pow(2, ((n % 5) * 2 + Math.floor(n / 5)) / 12); [784, 1046, 1318].forEach((f, i) => tone(f * m, .1, 'triangle', .035, .05 + i * .06)); if (n >= 10) noise(.16, 'bandpass', 900, .03, .7); },                                     // 정답
      wrong: () => { tone(233, .18, 'sawtooth', .04); tone(196, .26, 'sawtooth', .035, .12); noise(.2, 'bandpass', 500, .04, .8); },           // 오답
      warn: () => { tone(1760, .05, 'square', .02); tone(1760, .05, 'square', .02, .12); },
      seg: k => { [523, 659, 784, 1046].forEach((f, i) => tone(f * Math.pow(2, (k - 1) / 6), .13, 'triangle', .04, .1 + i * .07)); },                                // 5통마다
      dnd: () => { [1318, 988, 784, 523].forEach((f, i) => tone(f, .24, 'sine', .035, i * .1)); },                                                                   // 방해 금지
      lamp: i => { tone([784, 988, 1175][i], .2, 'triangle', .032); noise(.03, 'highpass', 2600, .025); },                                                          // 집 창문 불
      home: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .3, 'triangle', .035, i * .05)); noise(.12, 'lowpass', 500, .04, .8); },                   // 문 열림
      bosscall: () => { [0, .28].forEach(d => { tone(932, .1, 'square', .02, .2 + d); tone(740, .12, 'square', .02, .3 + d); }); },                                  // 영상 통화
      missed: () => { [440, 440, 330].forEach((f, i) => tone(f, .2, 'sine', .04, .22 + i * .26)); },                                                                 // 부재중
      off: () => { [660, 520, 390, 260, 160].forEach((f, i) => tone(f, .14, 'triangle', .04, i * .09)); }                                                            // 방전                                                     // 시간 경고
    };

    /* ---------- 배치 ---------- */
    const PS = 480 / G.phoneSize[1], PX = W / 2 - G.phoneSize[0] * PS / 2, PY = 58;
    const SX = PX + G.screen[0] * PS, SY = PY + G.screen[1] * PS, SW = G.screen[2] * PS, SH = G.screen[3] * PS, SR = G.radius * PS, CX = SX + SW / 2;
    const BTN_Y = SY + 370, BTN_R = 29, BTN = [{ x: CX - 56 }, { x: CX + 56 }];
    const SS = .84, CW_ = SDIM[0] * SS, CH_ = SDIM[1] * SS, CH = { x: 670, feet: 488, top: 488 - SDIM[1] * SS };   // 직원: 책상 뒤에 선 모습(허리 아래는 책상 앞층이 가림)

    /* ---------- 진행 상태(규칙은 예전 그대로) ---------- */
    let n = 0, cur = null, left = 0, lim = 0, lock = false, flip = false, spent = 0, warned = false;
    let now = 0, callT = 0, shake = 0, vibT = 0, ringK = 0, stamp = null, bubble = null, react = null, hover = -1, pressed = { i: -1, t: 0 }, ended = null, screenMsg = '';
    /* ---------- v12.4 그림 굽기: 창밖 다섯 풍경 · 책상 빛 · 화면 바탕 · 단추 · 진행 지도 · 집 가는 길. 전부 시작할 때 한 번만 그린다 ---------- */
    const FNS = "'IBM Plex Sans KR','Noto Sans KR','Malgun Gothic','Apple SD Gothic Neo',sans-serif";   // 작은 글자 · 발신자 이름은 획이 뭉치지 않는 글꼴('통'이 '동', '여론조사'가 '여톤조사'로 읽히지 않게)
    const TQ = (q, s, x, y, sz, col, al = 'center', wt = 'bold', maxW = 0) => { q.font = `${wt} ${sz}px ${sz <= 20 ? FNS : FNT}`; if (maxW) { let k = sz; while (k > 11 && q.measureText(s).width > maxW) { k -= .5; q.font = `${wt} ${k}px ${sz <= 20 ? FNS : FNT}`; } } q.textAlign = al; q.textBaseline = 'middle'; q.fillStyle = col; q.fillText(s, x, y); };
    const RQ = (q, x, y, w, hh, r) => { q.beginPath(); q.moveTo(x + r, y); q.arcTo(x + w, y, x + w, y + hh, r); q.arcTo(x + w, y + hh, x, y + hh, r); q.arcTo(x, y + hh, x, y, r); q.arcTo(x, y, x + w, y, r); q.closePath(); };
    const vg = (q, y0, y1, ...st) => { const gr = q.createLinearGradient(0, y0, 0, y1); st.forEach((v, i) => gr.addColorStop(st.length > 1 ? i / (st.length - 1) : 0, v)); return gr; };
    const rg = (q, x, y, r, v, a) => { const gr = q.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${v},${a})`); gr.addColorStop(.45, `rgba(${v},${a * .42})`); gr.addColorStop(1, `rgba(${v},0)`); q.fillStyle = gr; q.fillRect(x - r, y - r, r * 2, r * 2); };
    const seedR = s => () => (s = s * 16807 % 2147483647) / 2147483647, cl = (v, a, b) => Math.max(a, Math.min(b, v)), rA = (a, b) => a + Math.random() * (b - a);
    const PF = { x: PX + G.frame[0] * PS, y: PY + G.frame[1] * PS, w: G.frame[2] * PS, h: G.frame[3] * PS, r: SR + 9 };   // 휴대폰 바깥 테두리
    /* 창 세 칸(원래 그림에서 잰 자리) */
    const PANE = [[[26.6, 5.6], [280.6, 5.6], [287.2, 224], [42.4, 224]], [[298, 5.6], [554, 5.6], [548.6, 224], [303.8, 224]], [[571.8, 5.6], [825.4, 5.6], [809, 224], [565, 224]]], WB = 236;
    /* 건물 한 줄 */
    const blocks = (q, R, o) => { let x = o.x0; while (x < o.x1) { const w = o.w0 + R() * (o.w1 - o.w0), hh = o.h0 + R() * (o.h1 - o.h0), y = o.base - hh, t = R(), cw = o.ww || 3.2, ch = o.wh || 4.4, gx = cw * 2.2, gy = ch * 2;
      q.fillStyle = vg(q, y, o.base, o.c0, o.c1); q.fillRect(x, y, w, hh); if (t < .28) { q.fillRect(x + w * .46, y - 15, 1.6, 15); q.fillRect(x + w * .34, y - 5, w * .3, 5); } else if (t < .6) q.fillRect(x + w * .2, y - 7, w * .42, 7); else if (t < .75) { q.beginPath(); q.moveTo(x, y); q.lineTo(x + w * .5, y - 12); q.lineTo(x + w, y); q.fill(); }
      q.fillStyle = 'rgba(255,255,255,.055)'; q.fillRect(x, y, w * .24, hh); q.fillStyle = 'rgba(0,0,0,.16)'; q.fillRect(x + w * .8, y, w * .2, hh);
      const nx = Math.floor((w - 4) / gx), ox = x + (w - nx * gx + gx - cw) / 2; for (let j = 0; j * gy < hh - 12; j++) for (let i = 0; i < nx; i++) { const lit = R() < o.p, c0 = o.win[Math.floor(R() * o.win.length)], a = .6 + R() * .4; if (lit) { q.globalAlpha = a; q.fillStyle = c0; } else { q.globalAlpha = 1; q.fillStyle = o.dim || 'rgba(255,255,255,.045)'; } q.fillRect(ox + i * gx, y + 7 + j * gy, cw, ch); } q.globalAlpha = 1;
      if (o.snow && !(t >= .6 && t < .75)) { q.fillStyle = '#eef3ff'; RQ(q, x - 1.5, y - 3, w + 3, 5.4, 2.6); q.fill(); q.fillStyle = 'rgba(150,165,215,.55)'; q.fillRect(x, y + 1.6, w, 1.1); }
      x += w + (R() < .35 ? 2 + R() * 9 : 0); } };
    const cloud = (q, R, y, n, v, a, r0, r1) => { for (let i = 0; i < n; i++) rg(q, R() * 852, y + (R() - .5) * 34, r0 + R() * (r1 - r0), v, a * (.6 + R() * .4)); };
    const pine = (q, x, y, s, c0, sn) => { for (let i = 0; i < 4; i++) { const w = s * (.24 + i * .13), yy = y - s + i * s * .24; q.fillStyle = c0; q.beginPath(); q.moveTo(x, yy - s * .1); q.lineTo(x + w, yy + s * .28); q.lineTo(x - w, yy + s * .28); q.fill(); if (sn) { q.fillStyle = '#eef3ff'; q.beginPath(); q.moveTo(x, yy - s * .1); q.lineTo(x + w * .62, yy + s * .14); q.quadraticCurveTo(x + w * .2, yy + s * .06, x, yy + s * .14); q.quadraticCurveTo(x - w * .3, yy + s * .05, x - w * .62, yy + s * .14); q.fill(); } } };
    const NEON = [];   // 네온 간판(깜빡임용): [x, y, w, h, 빛깔 이름, 위상]
    const neon = (q, x, y, w, hh, s, col, glowN, vert) => { NEON.push([x + w / 2, y + hh / 2, Math.max(w, hh) * .95, glowN, NEON.length * 1.7]); q.save(); RQ(q, x, y, w, hh, 4); q.fillStyle = '#120a26'; q.fill(); q.shadowColor = col; q.shadowBlur = 22; q.strokeStyle = col; q.lineWidth = 2; q.stroke(); q.stroke(); const L = [...s], px = Math.min(20, vert ? Math.min(w - 9, (hh - 8) / L.length - 2) : hh - 11); if (vert) L.forEach((t, i) => { TQ(q, t, x + w / 2, y + hh * (i + .5) / L.length, px, '#fff'); }); else TQ(q, s, x + w / 2, y + hh / 2 + .5, px, '#fff'); q.restore(); };
    const LAMPC = { dusk: '255,196,120', rain: '255,206,140', snow: '255,206,130', neon: '255,130,220', fog: '255,236,200' };
    const SKY = { dusk: ['#5b3f86', '#b9628f', '#ffb27a'], rain: ['#0c1532', '#1d3464', '#5078b4'], snow: ['#161c42', '#39457f', '#97a0d6'], neon: ['#0b061c', '#260f4b', '#6d1f7c'], fog: ['#a9bccd', '#d6dfe5', '#f3e6d6'] }[MOOD];
    /* 창밖 풍경 한 장(창 크기) */
    const paintView = q => { const R = seedR(4100 + mi * 97);
      if (MOOD === 'dusk') { q.drawImage(IMG.bg, 0, 0, 1704, WB * 2, 0, 0, W, WB); rg(q, 470, 150, 210, '255,220,150', .5); return; }
      q.fillStyle = vg(q, 0, 214, ...SKY); q.fillRect(0, 0, W, WB);
      if (MOOD === 'rain') { cloud(q, R, 26, 26, '96,116,152', .2, 40, 95); cloud(q, R, 6, 16, '8,12,24', .5, 40, 90);
        blocks(q, R, { x0: 0, x1: W, base: 230, h0: 80, h1: 158, w0: 34, w1: 66, c0: '#2f4a86', c1: '#4a6db0', win: ['#b9d6ff', '#ffe3a8'], p: .2 }); q.fillStyle = vg(q, 60, 236, 'rgba(80,120,190,0)', 'rgba(80,120,190,.42)'); q.fillRect(0, 60, W, 176);
        blocks(q, R, { x0: -10, x1: W, base: 230, h0: 54, h1: 118, w0: 36, w1: 74, c0: '#182a56', c1: '#28427c', win: ['#ffd98a', '#ffedc2', '#8fd0ff'], p: .36, ww: 3.8, wh: 5 }); blocks(q, R, { x0: -20, x1: W, base: 230, h0: 22, h1: 66, w0: 44, w1: 88, c0: '#0b1531', c1: '#14244a', win: ['#ffcf76', '#ffe9b0', '#ff9f7a'], p: .34, ww: 4.6, wh: 6 });
        for (let i = 0; i < 34; i++) { const x = R() * W, y = 168 + R() * 56, r = 5 + R() * 9; q.globalAlpha = .13 + R() * .16; q.fillStyle = ['#ffc46b', '#ff7a66', '#7cd0ff', '#ffe7b0'][i % 4]; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); } q.globalAlpha = 1;
        for (let i = 0; i < 230; i++) { const x = R() * W, y = R() * 224, r = .7 + R() * R() * 2.6; q.fillStyle = 'rgba(10,18,34,.35)'; q.beginPath(); q.ellipse(x, y + .5, r, r * 1.25, 0, 0, 7); q.fill(); q.fillStyle = 'rgba(214,232,255,.5)'; q.beginPath(); q.ellipse(x - r * .15, y - r * .2, r * .62, r * .8, 0, 0, 7); q.fill(); } }
      else if (MOOD === 'snow') { for (let i = 0; i < 70; i++) { q.globalAlpha = .25 + R() * .6; q.fillStyle = '#fff'; q.fillRect(R() * W, R() * 96, 1.1, 1.1); } q.globalAlpha = 1; rg(q, 92, 66, 96, '226,234,255', .6); q.fillStyle = '#f6f3e2'; q.beginPath(); q.arc(92, 66, 23, 0, 7); q.fill(); q.fillStyle = 'rgba(190,188,206,.5)'; for (const [x, y, r] of [[84, 60, 5], [100, 72, 6.5], [97, 56, 3], [86, 77, 3.4]]) { q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); }
        q.fillStyle = '#7c86c0'; q.beginPath(); q.moveTo(0, 150); for (let x = 0; x <= W; x += 30) q.lineTo(x, 132 + Math.sin(x * .013) * 22 + Math.sin(x * .031) * 9); q.lineTo(W, 236); q.lineTo(0, 236); q.fill();
        blocks(q, R, { x0: 0, x1: W, base: 230, h0: 64, h1: 126, w0: 34, w1: 62, c0: '#5b659f', c1: '#7b85bd', win: ['#ffe2a0', '#fff2cf'], p: .2, snow: 1 }); blocks(q, R, { x0: -10, x1: W, base: 230, h0: 34, h1: 84, w0: 40, w1: 76, c0: '#323a6c', c1: '#454f88', win: ['#ffcf7c', '#ffe7b4', '#ffb565'], p: .4, snow: 1, ww: 4.2, wh: 5.4 });
        for (let i = 0; i < 15; i++) pine(q, 14 + i * 60 + R() * 20, 226, 32 + R() * 26, i % 2 ? '#1f3350' : '#26405e', 1); q.fillStyle = '#e6ecff'; q.beginPath(); q.moveTo(0, 236); q.lineTo(0, 212); for (let x = 0; x <= W; x += 20) q.lineTo(x, 214 - Math.sin(x * .028) * 4 - Math.sin(x * .07) * 2); q.lineTo(W, 236); q.fill(); }
      else if (MOOD === 'neon') { rg(q, 210, 200, 210, '255,70,170', .42); rg(q, 700, 200, 230, '60,190,255', .4); blocks(q, R, { x0: 0, x1: W, base: 230, h0: 90, h1: 176, w0: 32, w1: 58, c0: '#2b1758', c1: '#5a2480', win: ['#7fe4ff', '#ff8fd6', '#ffe08a'], p: .24 }); q.fillStyle = vg(q, 40, 236, 'rgba(150,50,180,0)', 'rgba(150,50,180,.4)'); q.fillRect(0, 40, W, 196);
        blocks(q, R, { x0: -12, x1: W, base: 230, h0: 50, h1: 122, w0: 38, w1: 72, c0: '#150a30', c1: '#2c1350', win: ['#57d8ff', '#ff6fc4', '#fff0b0', '#b58cff'], p: .4, ww: 3.8, wh: 5 }); blocks(q, R, { x0: -6, x1: W, base: 230, h0: 14, h1: 40, w0: 40, w1: 80, c0: '#0a0519', c1: '#1a0c33', win: ['#ffd27a', '#ff8fd6'], p: .5, ww: 5, wh: 5 });
        neon(q, 214, 66, 29, 104, '노래방', '#ff4fb4', 'pink', 1); neon(q, 252, 116, 32, 66, '치킨', '#ff9a3c', 'orange', 1); neon(q, 58, 58, 78, 32, '24시', '#39d8ff', 'blue'); neon(q, 576, 64, 84, 32, '편의점', '#4dffa0', 'green'); neon(q, 782, 60, 30, 100, '야시장', '#39d8ff', 'blue', 1); neon(q, 706, 86, 60, 30, '라면', '#ffd84a', 'gold'); q.fillStyle = vg(q, 200, 236, 'rgba(255,90,190,0)', 'rgba(255,120,210,.55)'); q.fillRect(0, 200, W, 36); }
      else { rg(q, 226, 96, 120, '255,244,214', .9); q.fillStyle = 'rgba(255,252,238,.95)'; q.beginPath(); q.arc(226, 96, 17, 0, 7); q.fill(); const veil = (y, a) => { q.fillStyle = vg(q, y, 236, 'rgba(230,236,240,0)', `rgba(230,236,240,${a})`); q.fillRect(0, y, W, 236 - y); };
        blocks(q, R, { x0: 0, x1: W, base: 236, h0: 96, h1: 172, w0: 38, w1: 70, c0: '#a9bac9', c1: '#c6d1d9', win: ['#dfe7ec'], p: .3, dim: 'rgba(255,255,255,.1)' }); veil(70, .8);
        q.strokeStyle = '#8499ac'; q.lineWidth = 5; for (const x of [150, 690]) { q.beginPath(); q.moveTo(x - 9, 226); q.lineTo(x - 4, 82); q.lineTo(x + 4, 82); q.lineTo(x + 9, 226); q.stroke(); } q.lineWidth = 1; for (const x of [150, 690]) for (let i = 1; i < 11; i++) for (const d of [-1, 1]) { q.beginPath(); q.moveTo(x, 84 + i * 3); q.lineTo(x + d * i * 17, 186); q.stroke(); } q.fillStyle = '#8499ac'; q.fillRect(0, 184, W, 7); veil(110, .78);
        blocks(q, R, { x0: -10, x1: W, base: 236, h0: 30, h1: 78, w0: 40, w1: 82, c0: '#71879b', c1: '#a3b3c0', win: ['#ffeccb'], p: .16, dim: 'rgba(255,255,255,.09)', ww: 4.4, wh: 5.4 }); for (let i = 0; i < 17; i++) { rg(q, i * 54 + R() * 20, 214, 24 + R() * 14, '92,120,118', .8); } veil(150, .82); } };
    /* 방 빛: 벽(bg)과 책상(fg)에 같은 빛을 입힘 */
    const lightRoom = q => { const mul = (col, a) => { q.globalCompositeOperation = 'multiply'; q.globalAlpha = a; q.fillStyle = col; q.fillRect(0, 0, W, H); q.globalAlpha = 1; q.globalCompositeOperation = 'lighter'; }, refl = (L, a) => { for (const [x, w, v] of L) { const gr = q.createLinearGradient(x - w, 0, x + w, 0); gr.addColorStop(0, `rgba(${v},0)`); gr.addColorStop(.5, `rgba(${v},${a})`); gr.addColorStop(1, `rgba(${v},0)`); q.fillStyle = gr; q.fillRect(x - w, 350, w * 2, 150); } };
      if (MOOD === 'dusk') { q.globalCompositeOperation = 'lighter'; rg(q, 430, 372, 330, '255,150,70', .2); refl([[180, 60, '255,180,110'], [640, 70, '255,170,100']], .1); }
      else if (MOOD === 'rain') { mul('#5f7cb4', .92); rg(q, 426, 300, 420, '70,120,200', .2); refl([[90, 34, '110,170,255'], [214, 26, '255,190,110'], [292, 20, '120,190,255'], [596, 30, '120,190,255'], [700, 26, '255,180,100'], [812, 30, '110,170,255']], .17); }
      else if (MOOD === 'snow') { mul('#7d84c2', .94); rg(q, 742, 372, 330, '255,176,84', .55); rg(q, 772, 246, 90, '255,226,160', .75); rg(q, 120, 330, 260, '150,175,255', .16); }
      else if (MOOD === 'neon') { mul('#5e4a92', .96); rg(q, 130, 360, 340, '255,50,170', .42); rg(q, 740, 360, 340, '30,170,255', .42); refl([[176, 30, '255,90,190'], [270, 18, '255,160,70'], [612, 30, '90,255,170'], [742, 36, '70,210,255']], .2); }
      else { q.globalAlpha = .2; q.fillStyle = '#dfe8ee'; q.fillRect(0, 0, W, H); q.globalAlpha = 1; q.globalCompositeOperation = 'lighter'; rg(q, 260, 300, 430, '215,232,244', .22); refl([[250, 130, '225,240,250']], .16); }
      q.globalCompositeOperation = 'source-over'; };
    /* 집 가는 길(성공 장면) 한 장 */
    const GND = 470, DOOR = { x: 640, y: 352, w: 54 };
    const paintHome = q => { const R = seedR(777 + mi * 31), night = MOOD !== 'fog' && MOOD !== 'dusk', LC = LAMPC[MOOD], sn = MOOD === 'snow'; q.fillStyle = vg(q, 0, 420, ...SKY); q.fillRect(0, 0, W, H);
      if (sn) { rg(q, 330, 128, 130, '226,234,255', .5); q.fillStyle = '#f6f3e2'; q.beginPath(); q.arc(330, 128, 28, 0, 7); q.fill(); } else if (MOOD === 'rain') cloud(q, R, 90, 22, '90,112,150', .2, 60, 130); else if (MOOD === 'fog') { rg(q, 400, 150, 170, '255,244,214', .9); q.fillStyle = '#fffbe8'; q.beginPath(); q.arc(400, 150, 24, 0, 7); q.fill(); } else rg(q, 260, 380, 330, MOOD === 'neon' ? '255,80,180' : '255,220,150', .5);
      if (night && MOOD !== 'rain') for (let i = 0; i < 90; i++) { q.globalAlpha = .2 + R() * .6; q.fillStyle = '#fff'; q.fillRect(R() * W, R() * 230, 1.3, 1.3); } q.globalAlpha = 1;
      const PAL = { dusk: ['#a5648f', '#c98299', '#5e3d6c', '#7d4e7a'], rain: ['#2f4a86', '#45669f', '#142350', '#203765'], snow: ['#5b659f', '#7a84bc', '#313a6b', '#434d85'], neon: ['#331a62', '#5a2680', '#170b33', '#291250'], fog: ['#a7b8c7', '#c5d0d8', '#7f94a6', '#a2b3c0'] }[MOOD], wn = MOOD === 'neon' ? ['#57d8ff', '#ff6fc4', '#fff0b0'] : ['#ffd98a', '#ffedc2'];
      blocks(q, R, { x0: 0, x1: W, base: 420, h0: 120, h1: 230, w0: 44, w1: 82, c0: PAL[0], c1: PAL[1], win: wn, p: night ? .24 : .12, snow: sn, ww: 4.4, wh: 6 }); blocks(q, R, { x0: -20, x1: 600, base: 424, h0: 50, h1: 116, w0: 60, w1: 104, c0: PAL[2], c1: PAL[3], win: wn, p: night ? .4 : .2, snow: sn, ww: 6, wh: 8 }); if (MOOD === 'fog') { q.fillStyle = vg(q, 210, 430, 'rgba(228,235,240,0)', 'rgba(228,235,240,.8)'); q.fillRect(0, 210, W, 220); }
      /* 담장 · 보도 · 길 */
      const wall = { dusk: '#8a5468', rain: '#2b3a56', snow: '#4a5488', neon: '#2a1650', fog: '#93a3ae' }[MOOD]; q.fillStyle = vg(q, 388, 440, wall, 'rgba(0,0,0,.35)'); q.fillStyle = wall; q.fillRect(0, 392, W, 50); q.fillStyle = 'rgba(0,0,0,.14)'; for (let y = 0; y < 4; y++) for (let x = -20 + (y % 2) * 14; x < W; x += 28) { q.fillRect(x, 396 + y * 11, 1.4, 11); q.fillRect(x, 396 + y * 11, 28, 1); } q.fillStyle = sn ? '#eef3ff' : 'rgba(255,255,255,.2)'; RQ(q, -4, sn ? 385 : 388, W + 8, sn ? 9 : 6, 3); q.fill();
      const road = { dusk: ['#8b6a78', '#5f4657'], rain: ['#3c4c68', '#222d43'], snow: ['#dfe6fb', '#aab5dd'], neon: ['#3b2563', '#1a0f33'], fog: ['#b9c4cb', '#8d9ba6'] }[MOOD]; q.fillStyle = vg(q, 440, 548, ...road); q.fillRect(0, 440, W, 108); q.fillStyle = 'rgba(0,0,0,.13)'; for (let x = -40; x < W; x += 46) { q.beginPath(); q.moveTo(x + 26, 442); q.lineTo(x + 28, 442); q.lineTo(x - 2, 500); q.lineTo(x - 5, 500); q.fill(); } q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(0, 498, W, 5); q.fillStyle = 'rgba(255,255,255,.16)'; q.fillRect(0, 495, W, 3); q.fillStyle = 'rgba(0,0,0,.18)'; q.fillRect(0, 503, W, 45);
      if (MOOD === 'rain' || MOOD === 'neon') { q.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const x = R() * W, v = (MOOD === 'neon' ? ['255,80,180', '60,200,255', '255,220,110'] : ['255,206,130', '110,170,255'])[i % 2], w = 4 + R() * 12, gr = q.createLinearGradient(x - w, 0, x + w, 0); gr.addColorStop(0, `rgba(${v},0)`); gr.addColorStop(.5, `rgba(${v},.22)`); gr.addColorStop(1, `rgba(${v},0)`); q.fillStyle = gr; q.fillRect(x - w, 446, w * 2, 100); } q.globalCompositeOperation = 'source-over'; }
      /* 가로등 */
      for (const x of [96, 360]) { q.fillStyle = night ? '#141a2b' : '#4a5462'; q.fillRect(x - 3, 262, 6, 190); q.fillRect(x - 8, 446, 16, 8); q.fillRect(x - 2, 262, 34, 5); RQ(q, x + 20, 264, 26, 10, 4); q.fill(); q.fillStyle = `rgb(${LC})`; q.fillRect(x + 23, 273, 20, 3.4); q.save(); q.globalCompositeOperation = 'lighter'; const gr = q.createLinearGradient(0, 276, 0, 466); gr.addColorStop(0, `rgba(${LC},.4)`); gr.addColorStop(1, `rgba(${LC},.03)`); q.fillStyle = gr; q.globalAlpha = night ? 1 : .45; q.beginPath(); q.moveTo(x + 24, 276); q.lineTo(x + 42, 276); q.lineTo(x + 104, 466); q.lineTo(x - 38, 466); q.fill(); q.translate(x + 33, 466); q.scale(1, .16); rg(q, 0, 0, 100, LC, .5); q.restore(); q.save(); q.globalCompositeOperation = 'lighter'; rg(q, x + 33, 272, 46, LC, night ? .8 : .4); q.restore(); }
      /* 우리 집 */
      q.fillStyle = 'rgba(0,0,0,.25)'; q.beginPath(); q.ellipse(700, 456, 150, 9, 0, 0, 7); q.fill(); q.fillStyle = vg(q, 250, 454, '#f7e3c0', '#d9b98c'); q.fillRect(580, 262, 236, 192); q.fillStyle = 'rgba(120,74,40,.12)'; for (let y = 276; y < 450; y += 13) q.fillRect(580, y, 236, 1.4); q.fillStyle = '#9a6a45'; q.fillRect(580, 442, 236, 12); q.fillStyle = 'rgba(70,34,14,.2)'; q.fillRect(580, 262, 236, 12);
      q.fillStyle = vg(q, 168, 266, '#c8573c', '#8f3424'); q.beginPath(); q.moveTo(558, 266); q.lineTo(610, 172); q.lineTo(786, 172); q.lineTo(838, 266); q.fill(); q.strokeStyle = 'rgba(60,14,8,.28)'; q.lineWidth = 1.4; for (let i = 1; i < 6; i++) { const y = 172 + i * 16; q.beginPath(); q.moveTo(610 - (y - 172) * .553, y); q.lineTo(786 + (y - 172) * .553, y); q.stroke(); } q.fillStyle = '#6e2517'; q.fillRect(556, 262, 284, 7); q.fillStyle = '#a5543c'; q.fillRect(752, 140, 24, 44); q.fillStyle = '#7c3524'; q.fillRect(748, 136, 32, 8); if (sn) { q.fillStyle = '#f3f6ff'; q.beginPath(); q.moveTo(576, 236); q.lineTo(608, 168); q.lineTo(788, 168); q.lineTo(820, 236); q.quadraticCurveTo(800, 224, 780, 236); q.quadraticCurveTo(752, 218, 724, 232); q.quadraticCurveTo(690, 244, 662, 228); q.quadraticCurveTo(628, 222, 606, 238); q.quadraticCurveTo(590, 226, 576, 236); q.fill(); q.fillRect(746, 130, 36, 8); }
      const pane = (x, y, w, hh) => { q.fillStyle = '#7a4a2c'; RQ(q, x - 5, y - 5, w + 10, hh + 10, 3); q.fill(); q.fillStyle = '#39405a'; q.fillRect(x, y, w, hh); q.fillStyle = '#7a4a2c'; q.fillRect(x + w / 2 - 1.6, y, 3.2, hh); q.fillRect(x, y + hh / 2 - 1.6, w, 3.2); q.fillStyle = sn ? '#f3f6ff' : '#a9704a'; q.fillRect(x - 8, y + hh + 4, w + 16, 5); }; pane(604, 288, 48, 40); pane(724, 288, 60, 40); pane(722, 356, 66, 54);
      q.fillStyle = '#6b3d22'; RQ(q, DOOR.x - 6, DOOR.y - 6, DOOR.w + 12, 454 - DOOR.y + 6, 5); q.fill(); q.fillStyle = vg(q, DOOR.y, 454, '#a5673a', '#7d4826'); q.fillRect(DOOR.x, DOOR.y, DOOR.w, 454 - DOOR.y); q.strokeStyle = 'rgba(60,28,10,.5)'; q.lineWidth = 1.6; q.strokeRect(DOOR.x + 8, DOOR.y + 10, DOOR.w - 16, 30); q.strokeRect(DOOR.x + 8, DOOR.y + 50, DOOR.w - 16, 40); q.fillStyle = '#ffd36b'; q.beginPath(); q.arc(DOOR.x + DOOR.w - 7, DOOR.y + 54, 3, 0, 7); q.fill(); q.fillStyle = '#c8573c'; q.beginPath(); q.moveTo(DOOR.x - 16, DOOR.y - 8); q.lineTo(DOOR.x - 6, DOOR.y - 24); q.lineTo(DOOR.x + DOOR.w + 6, DOOR.y - 24); q.lineTo(DOOR.x + DOOR.w + 16, DOOR.y - 8); q.fill();
      /* 문 앞 택배 상자 · 치킨 봉투(받은 전화들) · 울타리 나무 */
      const box = (x, y, w, hh) => { q.fillStyle = vg(q, y, y + hh, '#d9a566', '#b67f42'); q.fillRect(x, y, w, hh); q.fillStyle = 'rgba(255,240,205,.75)'; q.fillRect(x + w / 2 - 3, y, 6, hh); q.strokeStyle = '#6b4319'; q.lineWidth = 1.6; q.strokeRect(x, y, w, hh); }; box(742, 432, 34, 26); box(747, 412, 24, 20); q.fillStyle = vg(q, 430, 458, '#fff6e6', '#ecd3a8'); q.fillRect(786, 432, 24, 26); q.fillStyle = '#e2493a'; q.fillRect(786, 442, 24, 8); q.strokeStyle = '#7a4a2c'; q.lineWidth = 1.4; q.strokeRect(786, 432, 24, 26); q.beginPath(); q.arc(798, 432, 6, Math.PI, 0); q.stroke();
      if (sn) { pine(q, 520, 452, 84, '#26405e', 1); pine(q, 224, 448, 64, '#1f3350', 1); } else for (const [x, y, s] of [[516, 404, 1], [226, 412, .8]]) { q.fillStyle = '#5a3a26'; q.fillRect(x - 4 * s, y, 8 * s, 46); const c0 = { dusk: ['#5d6b3c', '#8a9450'], rain: ['#1f3c44', '#2f5a5c'], neon: ['#2c2560', '#4b3a92'], fog: ['#6f8a80', '#9db4a6'] }[MOOD]; for (const [dx, dy, r, k] of [[0, -6, 27, 0], [-18, 6, 19, 0], [18, 6, 19, 0], [-6, -14, 17, 1], [9, -4, 12, 1]]) { q.fillStyle = c0[k]; q.beginPath(); q.arc(x + dx * s, y + dy * s, r * s, 0, 7); q.fill(); } } };
    /* 구워 둔 조각들 */
    const K = {};
    const shp = { heart: (q, c0) => { q.fillStyle = c0; q.strokeStyle = '#7d1b3c'; q.lineWidth = 1.8; q.beginPath(); q.moveTo(0, 9); q.bezierCurveTo(-15, -1, -10, -12, -4, -10); q.quadraticCurveTo(-1, -9, 0, -5); q.quadraticCurveTo(1, -9, 4, -10); q.bezierCurveTo(10, -12, 15, -1, 0, 9); q.fill(); q.stroke(); q.fillStyle = 'rgba(255,255,255,.7)'; q.beginPath(); q.ellipse(-5, -5.4, 2.4, 1.6, -.6, 0, 7); q.fill(); },
      talk: (q, c0) => { q.fillStyle = c0; q.strokeStyle = '#1c4a2c'; q.lineWidth = 1.8; RQ(q, -12, -9, 24, 16, 6); q.fill(); q.stroke(); q.beginPath(); q.moveTo(-6, 6); q.lineTo(-7, 12); q.lineTo(1, 6.4); q.fillStyle = c0; q.fill(); q.stroke(); q.fillStyle = '#1f7a41'; for (const x of [-6, 0, 6]) { q.beginPath(); q.arc(x, -1, 1.7, 0, 7); q.fill(); } },
      hang: (q, c0) => { q.fillStyle = c0; q.strokeStyle = '#5e0f14'; q.lineWidth = 1.8; q.beginPath(); q.arc(0, 0, 11, 0, 7); q.fill(); q.stroke(); handset(q, 0, 1, Math.PI, .5); },
      half: (q, c0) => { q.fillStyle = c0; q.strokeStyle = '#5e0f14'; q.lineWidth = 1.6; q.beginPath(); q.moveTo(-10, 2); q.quadraticCurveTo(-9, -9, 3, -8); q.lineTo(0, -3); q.lineTo(4, 0); q.lineTo(-2, 3); q.lineTo(-3, 7); q.closePath(); q.fill(); q.stroke(); },
      note: (q, c0) => { q.strokeStyle = q.fillStyle = c0; q.lineWidth = 2.4; q.beginPath(); q.ellipse(-4, 7, 4, 3, -.3, 0, 7); q.fill(); q.beginPath(); q.moveTo(-.4, 6); q.lineTo(-.4, -9); q.quadraticCurveTo(6, -7, 7, 0); q.stroke(); } };
    const bit = (n, c0) => { const id = n + c0; if (!K[id]) { const [k, q] = FXL.mk(32, 32, 3); q.translate(16, 16); shp[n](q, c0); K[id] = k; } return K[id]; };
    const RIM = { 0: '150,205,255', 1: '0,207,255', 2: '255,122,40', 3: '255,206,70', warm: '255,120,50' };
    function bake() {
      const cut = (s, d, a) => { const [k, q] = FXL.mk(W, d - s, 2); q.translate(0, -s); a(q); return k; };
      const room = cut(0, H, q => { q.drawImage(IMG.bg, 0, 0, W, H); lightRoom(q); }), gR = (s, d) => { const [k, q] = FXL.mk(W, d - s, 2); q.drawImage(room, 0, s * 2, W * 2, (d - s) * 2, 0, 0, W, d - s); return [k, q]; };
      { const [k, q] = gR(0, WB); q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000'; for (const p of PANE) { q.beginPath(); p.forEach(a => q.lineTo(a[0], a[1])); q.fill(); } K.top = k; } K.mid = gR(WB, 354)[0]; K.low = gR(520, H)[0];
      { const hh = H - G.fgTop, [k, q] = FXL.mk(W, hh, 2); q.drawImage(IMG.fg, 0, 0, W, hh); q.save(); q.translate(0, -G.fgTop); lightRoom(q); q.restore(); if (MOOD === 'neon') { q.globalCompositeOperation = 'lighter'; rg(q, 100, 228 - G.fgTop, 118, '50,215,110', .55); }   // 화초가 시들어 보이지 않게
        q.globalCompositeOperation = 'destination-in'; q.drawImage(IMG.fg, 0, 0, W, hh); K.fg = k; }
      { const [k, q] = FXL.mk(W, WB, 2); paintView(q); K.view = k; }
      { const [k, q] = FXL.mk(W, H, 2); paintHome(q); K.home = k; }
      { const [k, q] = FXL.mk(420, 110, 1), R = seedR(9); for (let i = 0; i < 30; i++) rg(q, 60 + R() * 300, 34 + R() * 42, 24 + R() * 32, '236,241,245', .3); K.fog = k; }
      /* 휴대폰 그림자 · 테두리 빛(단계마다) */
      { const [k, q] = FXL.mk(PF.w + 90, PF.h + 90, 1); q.shadowColor = 'rgba(0,0,0,.6)'; q.shadowBlur = 26; q.shadowOffsetY = 12; RQ(q, 49, 49, PF.w - 8, PF.h - 10, PF.r); q.fillStyle = 'rgba(0,0,0,.6)'; q.fill(); K.shadow = k; }
      for (const n in RIM) { const [k, q] = FXL.mk(PF.w + 120, PF.h + 120, 1); q.shadowColor = `rgb(${RIM[n]})`; q.strokeStyle = `rgba(${RIM[n]},.95)`; RQ(q, 60, 60, PF.w, PF.h, PF.r); for (const [b, w] of [[46, 12], [26, 7], [10, 4]]) { q.shadowBlur = b; q.lineWidth = w; q.stroke(); } K['rim' + n] = k; }
      for (const [n, a, b] of [['fl2', '255,214,110', '255,86,20'], ['fl3', '255,250,214', '255,184,40']]) { const [k, q] = FXL.mk(36, 60, 2); for (const [s, v, al] of [[1, b, .55], [.72, b, .7], [.45, a, .95]]) { const gr = q.createRadialGradient(18, 42, 0, 18, 42, 34 * s); gr.addColorStop(0, `rgba(${v},${al})`); gr.addColorStop(1, `rgba(${v},0)`); q.fillStyle = gr; q.beginPath(); q.moveTo(18, 42 - 40 * s); q.bezierCurveTo(18 + 20 * s, 42 - 12 * s, 18 + 17 * s, 42 + 14 * s, 18, 42 + 15 * s); q.bezierCurveTo(18 - 17 * s, 42 + 14 * s, 18 - 20 * s, 42 - 12 * s, 18, 42 - 40 * s); q.fill(); } K[n] = k; }
      /* 화면 바탕 네 가지: 보통 · 영상 통화 · 부재중 · 방해 금지 */
      const scr = (n, a, b, v, al) => { const [k, q] = FXL.mk(SW + 4, SH + 4, 2); q.translate(2 - SX, 2 - SY); RQ(q, SX - 1, SY - 1, SW + 2, SH + 2, SR); q.clip(); q.fillStyle = vg(q, SY, SY + SH, a, b); q.fillRect(SX - 2, SY - 2, SW + 4, SH + 4); rg(q, CX, SY + 130, 150, v, al); const gl = q.createLinearGradient(SX, SY, SX + SW, SY + SH * .6); gl.addColorStop(0, 'rgba(255,255,255,.10)'); gl.addColorStop(.35, 'rgba(255,255,255,.03)'); gl.addColorStop(.36, 'rgba(255,255,255,0)'); q.fillStyle = gl; q.fillRect(SX, SY, SW, SH); K[n] = k; };
      scr('scr', COL.navy, COL.blue, '0,207,255', .26); scr('scrBoss', '#1c0b12', '#5a1622', '255,90,70', .3); scr('scrMiss', '#12131c', '#33364a', '150,160,200', .22); scr('scrDnd', '#0a0c2a', '#2a2566', '150,130,255', .4); scr('scrOff', '#07080c', '#12141c', '90,100,130', .1);
      /* 단추 */
      for (const yes of [0, 1]) { const [k, q] = FXL.mk(90, 90, 2); q.translate(45, 45); q.shadowColor = yes ? 'rgba(34,197,94,.6)' : 'rgba(239,68,68,.6)'; q.shadowBlur = 24; q.shadowOffsetY = 5; const gr = q.createRadialGradient(-8, -12, 4, 0, 0, BTN_R); gr.addColorStop(0, yes ? '#5ee38c' : '#ff8a8a'); gr.addColorStop(1, yes ? COL.green : COL.red); q.fillStyle = gr; q.beginPath(); q.arc(0, 0, BTN_R, 0, 7); q.fill(); q.shadowColor = 'transparent'; q.beginPath(); q.arc(0, 0, BTN_R - 1, Math.PI * 1.1, Math.PI * 1.9); q.strokeStyle = 'rgba(255,255,255,.45)'; q.lineWidth = 2; q.stroke(); handset(q, 0, yes ? -1 : 2, yes ? -Math.PI * .25 : Math.PI, 1.05); K['btn' + yes] = k; }
      /* 발신자 그림(네모 틀) */
      for (const ic of new Set(calls.map(q => q.ic).concat(['mom', 'box', 'food', 'company', 'megaphone']))) { const [k, q] = FXL.mk(100, 100, 2), im = ic === 'boss' ? IMG.bossface : IMG['ic_' + ic]; q.translate(50, 50); q.fillStyle = vg(q, -46, 46, '#f8fafc', '#c9d6e8'); RQ(q, -46, -46, 92, 92, 22); q.fill(); if (im && im.naturalWidth) { q.save(); RQ(q, -45, -45, 90, 90, 21); q.clip(); if (ic === 'boss') q.drawImage(im, -46, -46, 92, 92); else q.drawImage(im, -40, -42, 80, 80); q.restore(); } RQ(q, -46, -46, 92, 92, 22); q.strokeStyle = 'rgba(248,250,252,.95)'; q.lineWidth = 2.5; q.stroke(); K['av_' + ic] = k; }
      bakeHud(); if (ended === 'fail' && !FS.card) FS.card = bakeCard();   // 그림이 다 풀리기 전에 이미 틀린 경우
    }
    /* 위쪽: 규칙 한 줄 + 퇴근길 지도(회사 → 집, 전구 20개) · 왼쪽 아래: 직원 이름표 */
    const RT = { x: 196, y: 5, w: 460, h: 54 }, BX = i => RT.x + 52 + i * 18.7, BY = RT.y + 38;
    const miniOffice = (q, x, y) => { q.fillStyle = '#9db4d4'; q.fillRect(x - 8, y - 11, 16, 21); q.fillStyle = '#5d789f'; q.fillRect(x + 3, y - 11, 5, 21); q.fillStyle = '#ffe6a0'; for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) q.fillRect(x - 6 + i * 4.4, y - 8 + j * 4.4, 2.6, 2.6); }, miniHome = (q, x, y, lit) => { q.fillStyle = '#e2674a'; q.beginPath(); q.moveTo(x - 13, y); q.lineTo(x, y - 12); q.lineTo(x + 13, y); q.fill(); q.fillStyle = '#f7e3c0'; q.fillRect(x - 9, y - 1, 18, 11); q.fillStyle = lit ? '#ffd23c' : '#7a4a2c'; q.fillRect(x - 3, y + 2, 6, 8); };
    const bulb = (q, i, on) => { const x = BX(i), y = BY, big = (i + 1) % 5 === 0, r = big ? 6.4 : 4.6; if (on) { q.save(); q.globalCompositeOperation = 'lighter'; rg(q, x, y, r * 2.5, '255,205,90', .75); q.restore(); } q.fillStyle = on ? '#ffd76a' : '#26365a'; q.strokeStyle = on ? '#fff3c4' : '#7488ad'; q.lineWidth = 1.4; q.beginPath(); if (big) { RQ(q, x - r, y - r, r * 2, r * 2, 2.6); } else q.arc(x, y, r, 0, 7); q.fill(); q.stroke(); if (on) { q.fillStyle = '#fff'; q.beginPath(); q.arc(x - r * .3, y - r * .32, r * .3, 0, 7); q.fill(); } };
    function bakeHud() {
      { const [k, q] = FXL.mk(RT.w + 30, RT.h + 26, 2); q.translate(15 - RT.x, 10 - RT.y); q.save(); q.shadowColor = 'rgba(0,0,0,.4)'; q.shadowBlur = 16; RQ(q, RT.x, RT.y, RT.w, RT.h, 12); q.fillStyle = 'rgba(8,21,46,.94)'; q.fill(); q.restore(); RQ(q, RT.x, RT.y, RT.w, RT.h, 12); q.strokeStyle = 'rgba(255,200,61,.65)'; q.lineWidth = 1.5; q.stroke();
        const pill = (x, s, col, t) => { RQ(q, x, RT.y + 4, 38, 17, 5); q.fillStyle = col; q.fill(); TQ(q, s, x + 19, RT.y + 13, 12, '#fff'); TQ(q, t, x + 45, RT.y + 13, 13, COL.white, 'left'); }; pill(RT.x + 66, '거절', '#d93438', '회사 · 광고 전화'); pill(RT.x + 252, '받기', '#158f45', '그 밖의 전화');
        q.strokeStyle = '#7488ad'; q.lineWidth = 2; q.setLineDash([4, 4]); q.beginPath(); q.moveTo(BX(0) - 16, BY); q.lineTo(BX(19) + 20, BY); q.stroke(); q.setLineDash([]); miniOffice(q, RT.x + 24, BY); miniHome(q, RT.x + RT.w - 24, BY); for (let i = 0; i < need; i++) bulb(q, i, i < n); K.hud = k; K.hudq = q; }
      { const [k, q] = FXL.mk(204, 54, 2); q.translate(-10, -490); RQ(q, 12, 492, 196, 48, 12); q.fillStyle = 'rgba(8,21,46,.9)'; q.fill(); q.strokeStyle = 'rgba(167,181,198,.7)'; q.lineWidth = 1.2; q.stroke(); q.save(); RQ(q, 20, 497, 38, 38, 8); q.clip(); q.fillStyle = COL.blue; q.fillRect(20, 497, 38, 38); const fim = IMG['st_' + SNO]; if (fim && fim.naturalWidth) { const fs = SDIM[1] * .3; q.drawImage(fim, SDIM[0] / 2 - fs / 2, SDIM[1] * .04, fs, fs, 20, 497, 38, 38); } q.restore(); RQ(q, 20, 497, 38, 38, 8); q.strokeStyle = COL.gold; q.lineWidth = 2; q.stroke(); TQ(q, who, 68, 509, 15, COL.white, 'left'); TQ(q, `${team} ${rank} · 퇴근 중`, 68, 527, 11, COL.sub, 'left', '600', 134); K.tag = k; }
    }
    /* ---------- v12.4 연출 상태: 규칙과 무관(누른 뒤 · 벨이 울릴 때만 움직임) ---------- */
    const FS = { t: 0, endAt: 0, kind: '', bits: [], waves: [], tags: [], snd: [], fw: [], sign: null, rip: null, flash: 0, zap: 0, zapT: 3 + Math.random() * 4, bulbT: {}, amb: [], card: null, tierT: 9, home: 0, fired: {} };
    const tierOfHit = () => n >= 15 ? 3 : n >= 10 ? 2 : n >= 5 ? 1 : 0, endT = () => FS.endAt ? (performance.now() - FS.endAt) / 1000 : 0;
    const wave = (v, w, d) => FS.waves.push({ v, w, t: -(d || 0), life: .55 });
    const toss = (im, x, y, vx, vy, s, o) => { if (FS.bits.length < 70) FS.bits.push(Object.assign({ im, x, y, vx, vy, s, d: vx > 0 ? 1 : -1, t: 0, life: .9 + Math.random() * .4, r: rA(-.4, .4), vr: rA(-3, 3), g: 240 }, o)); };
    const edgeAt = d => [d < 0 ? PF.x + 4 : PF.x + PF.w - 4, rA(PF.y + 90, PF.y + PF.h - 150)];
    /* 거절한 발신자 이름표 */
    const tagOf = (name, word) => { const [k0, q0] = FXL.mk(4, 4, 1); q0.font = `bold 15px ${FNS}`; const w = Math.min(210, q0.measureText(name).width) + 74, [k, q] = FXL.mk(w + 8, 40, 2); q.translate(4, 4); RQ(q, 0, 0, w, 30, 7); q.fillStyle = '#fff4f0'; q.fill(); q.strokeStyle = '#8f1f28'; q.lineWidth = 2.4; q.stroke(); RQ(q, 4, 4, 48, 22, 5); q.fillStyle = word === '거절' ? '#d93438' : '#5c6a86'; q.fill(); TQ(q, word, 28, 15.5, word.length > 2 ? 11 : 13, '#fff'); TQ(q, name, 58, 15.5, 15, '#4a1a20', 'left', 'bold', w - 66); return { k, w: w + 8, h: 40 }; };
    const hitFx = (cls, timedOut) => { const T3 = tierOfHit(), yes = cls === 'ans', m = RM ? .4 : 1, col = yes ? 'green' : timedOut ? 'ice' : 'red', v = yes ? '110,240,150' : timedOut ? '170,196,230' : '255,96,86'; if (K.hudq) { FS.bulbT[n - 1] = 0; bulb(K.hudq, n - 1, 1); } FS.flash = .22; FS.flashV = v;
      wave(v, 15); wave(v, 8, .09); if (T3) wave(T3 > 2 ? '255,214,110' : T3 > 1 ? '255,150,70' : '120,220,255', 7, .16); FXL.flare(CX, 300, 250, col, .4, .8);
      for (const d of yes ? [1, 1, -1] : [-1, -1, 1]) { const [x, y] = edgeAt(d); FXL.burst(x, y, Math.round((7 + T3 * 3) * m), { ang: d < 0 ? Math.PI : 0, spread: .9, c: T3 > 1 ? [col, 'gold'] : col, sp: 210 + T3 * 30, g: 120, life: .55, s: 3.4 }); }
      const L = yes ? [bit('heart', '#ff7aa8'), bit('talk', '#eafff0'), bit('heart', '#ffb3cd'), bit('note', '#ffd76a')] : timedOut ? [bit('note', '#a9bcd8')] : [bit('half', '#ff6a5c'), bit('hang', '#ef4444'), bit('half', '#ffb0a0')];
      for (let i = 0; i < Math.round((7 + T3 * 2) * m); i++) { const d = yes ? (i % 4 ? 1 : -1) : (i % 4 ? -1 : 1), [x, y] = edgeAt(d); toss(L[i % L.length], x, y, d * rA(60, 230), rA(-210, -40), rA(11, 17) + (i % 3 ? 0 : 3), yes ? { g: 90, vr: rA(-1, 1) } : {}); }
      if (!yes) { const q = tagOf(cur.n, timedOut ? '끊김' : '거절'); FS.tags.push(Object.assign(q, { x: PF.x + 10, y: 262, vx: -330, vy: -150, t: 0, r: -.04 })); }
      if (n > 1) FS.cmb = { s: `${n}연속!`, c: ['#ffffff', '#8fe3ff', '#ffa25c', '#ffe07a'][T3], px: 19 + T3 * 2, t: 0 };   // 한 번에 하나만(빨리 누르면 앞 글자와 겹치지 않게)
      if (n % 5 === 0 && n < need) { FS.sign = { t: 0, m: n, k: bakeSign(n) }; FS.tierT = 0; SND.seg(n / 5); wave('255,220,120', 18, .05); for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const [x, y] = edgeAt(d); FXL.burst(x, y, Math.round(7 * m), { k: i % 2 ? 'star' : 'streak', c: ['gold', 'white'], ang: d < 0 ? Math.PI : 0, spread: 1.1, sp: 260, g: 90, life: .8, s: i % 2 ? 8 : 4 }); }
        if (!RM) for (const [x, y, c0, d] of [[96, 92, 'gold', 0], [262, 96, 'pink', .18], [716, 82, 'blue', .1], [800, 122, 'green', .3]]) FS.fw.push({ x, y, c: c0, t: -d }); } };
    /* 5통마다: 길 이정표 */
    const STOPS = { 5: '건널목', 10: '버스 정류장', 15: '우리 동네' };
    const bakeSign = m => { const [k, q] = FXL.mk(206, 92, 2); q.fillStyle = '#7b8798'; q.fillRect(38, 60, 7, 32); q.fillRect(160, 60, 7, 32); q.shadowColor = 'rgba(0,0,0,.45)'; q.shadowBlur = 10; RQ(q, 5, 5, 196, 60, 9); q.fillStyle = vg(q, 5, 65, '#1f8f55', '#0f6a3c'); q.fill(); q.shadowColor = 'transparent'; RQ(q, 9, 9, 188, 52, 6); q.strokeStyle = '#eafff2'; q.lineWidth = 2; q.stroke(); TQ(q, STOPS[m] || '', 103, 27, 19, '#fff'); TQ(q, `집까지 ${need - m}통`, 103, 48, 13, '#ffe58a'); return k; };
    const lastOf = (st, why) => { if (window.__ringTest) window.__ringLast = { st, map: mi, mood: MOOD, kind: FS.kind, why, n, t: +FS.t.toFixed(1), left: +((c.limit - c.elapsed()) / 1000).toFixed(2) }; };
    const endFx = kind => { FS.kind = kind; FS.endAt = performance.now(); FS.sign = null; FS.tags.length = FS.snd.length = 0; root.classList.add('rc-fin'); cv.classList.remove('rc-hand'); };
    const winScene = () => { endFx('win'); FS.end = calls[need - 1]; bubble = null; stamp = null; SND.dnd(); c.after(2700, () => { lastOf('won', ''); c.win(); }); };
    const failFx = (yes, reason) => { endFx(yes ? cur.kind : left <= 0 ? 'miss' : 'rej'); FS.reason = reason; wave('255,80,64', 20); wave('255,80,64', 10, .1); FS.flash = .3; FS.flashV = '255,70,60'; FXL.flare(CX, 300, 300, 'red', .5, .9); for (const d of [-1, 1]) for (let i = 0; i < 2; i++) { const [x, y] = edgeAt(d); FXL.burst(x, y, RM ? 4 : 10, { k: 'shard', c: ['#ff6a5c', '#b4232a', '#ffb0a0'], ang: d < 0 ? Math.PI : 0, spread: 1, sp: 240, g: 420, life: .8, s: 5 }); } FS.card = K.hud ? bakeCard() : null; if (yes) SND.bosscall(); else SND.missed(); };
    const timeOver = () => { lock = true; c.pause(true); ended = 'fail'; bubble = null; stamp = null; react = { pose: 'wrong', t: 9, emo: 'x' }; screenMsg = ''; endFx('time'); FS.card = K.hud ? bakeCard() : null; SND.off(); buzz([60, 40, 90], .6); const why = timeUp(); c.after(2550, () => { lastOf('fail', why); c.fail(why); }); };
    const MISS = { mom: '밥 해 놨는데\n왜 안 받니?', dad: '역까지\n데리러 왔는데…', box: '안 계셔서\n다시 가져갑니다.', food: '치킨이 식고 있어요!', car: '기다리다가\n그냥 갑니다.', friend: '바쁜가 보네.\n다음에 보자.', washer: '오늘은 문 닫겠습니다.', bag: '연락이 없어서\n그냥 갈게요.', gym: '회원님,\n또 도망가셨죠?' };
    const WAVBAR = [...Array(23).keys()];
    /* 실패 비교 카드: 거절할 전화 / 받을 전화 */
    const CARD = { x: 12, y: 116, w: 292, h: 300 };
    function bakeCard() {
      const [k, q] = FXL.mk(CARD.w + 24, CARD.h + 24, 2), w = CARD.w; q.translate(12, 10); q.save(); q.shadowColor = 'rgba(0,0,0,.55)'; q.shadowBlur = 22; q.shadowOffsetY = 5; RQ(q, 0, 0, w, CARD.h, 14); q.fillStyle = '#fbf6ea'; q.fill(); q.restore(); RQ(q, 0, 0, w, CARD.h, 14); q.strokeStyle = '#1b2742'; q.lineWidth = 4; q.stroke();
      if (FS.kind === 'time') { TQ(q, `전화가 아직 ${need - n}통 남았는데…`, w / 2, 32, 18, '#8f1f28'); TQ(q, `${n} / ${need} 처리`, w / 2, 74, 24, '#1b2742'); for (let i = 0; i < need; i++) { const x = 41 + (i % 10) * 23.4, y = 114 + Math.floor(i / 10) * 26; RQ(q, x - 9, y - 9, 18, 18, 5); q.fillStyle = i < n ? '#ffc83d' : '#d5d9e2'; q.fill(); q.strokeStyle = i < n ? '#9a6a00' : '#9aa3b5'; q.lineWidth = 1.6; q.stroke(); }
        RQ(q, 18, 172, w - 36, 108, 10); q.fillStyle = '#e9eefa'; q.fill(); for (const [y, yes, s] of [[199, 0, '회사 · 광고 전화'], [252, 1, '그 밖의 전화']]) { q.drawImage(K['btn' + yes], 18, y - 30, 60, 60); TQ(q, yes ? '받기' : '거절', 78, y, 17, yes ? '#137a3a' : '#b4232a', 'left'); TQ(q, s, 122, y, 14, '#1b2742', 'left'); } return k; }
      const yes = FS.kind === 'co' || FS.kind === 'ad', ok = cur.good ? 1 : 0, kindS = cur.good ? '그 밖의 전화' : cur.kind === 'co' ? '회사 전화' : '광고 전화';
      q.save(); RQ(q, 2, 2, w - 4, 66, 12); q.fillStyle = '#1b2742'; q.fill(); q.restore(); q.drawImage(K['av_' + cur.ic], 8, 7, 56, 56); TQ(q, cur.n, 72, 24, 17, '#fff', 'left', 'bold', w - 84); { q.font = `bold 13px ${FNS}`; const tw = q.measureText(kindS).width + 18; RQ(q, 72, 38, tw, 21, 6); q.fillStyle = ok ? '#158f45' : cur.kind === 'co' ? '#d93438' : '#d9742a'; q.fill(); TQ(q, kindS, 72 + tw / 2, 49, 13, '#fff'); }
      const row = (y, r) => { const good = r === ok, col = r ? '#158f45' : '#d93438'; RQ(q, 14, y, w - 28, 98, 11); q.fillStyle = good ? (r ? '#dcfae6' : '#ffe6e2') : '#e6e6e6'; q.fill(); q.strokeStyle = good ? '#f0a800' : '#b7b9c0'; q.lineWidth = good ? 4 : 1.6; q.stroke(); q.save(); if (!good) q.globalAlpha = .55; q.drawImage(K['btn' + r], 12, y + 4, 90, 90); TQ(q, r ? '받기' : '거절', 98, y + 25, 21, col, 'left'); TQ(q, r ? '그 밖의 전화' : '회사 · 광고 전화', 98, y + 49, 14, '#1b2742', 'left'); (r ? ['mom', 'box', 'food'] : ['company', 'megaphone']).forEach((ic, i) => q.drawImage(K['av_' + ic], 97 + i * 32, y + 62, 29, 29)); q.restore();
        const badge = (s, bg, fg) => { q.font = `bold 13px ${FNS}`; const tw = q.measureText(s).width + 18; RQ(q, w - 22 - tw, y + 8, tw, 23, 7); q.fillStyle = bg; q.fill(); TQ(q, s, w - 22 - tw / 2, y + 20, 13, fg); }; if (good) badge('정답', '#f0a800', '#2a1c00'); else if (FS.kind !== 'miss') { badge('내 선택', '#4b5364', '#fff'); q.strokeStyle = '#d3262c'; q.lineWidth = 7; q.lineCap = 'round'; q.beginPath(); q.moveTo(w - 54, y + 48); q.lineTo(w - 28, y + 76); q.moveTo(w - 28, y + 48); q.lineTo(w - 54, y + 76); q.stroke(); } }; row(80, 0); row(188, 1); return k;
    }
    /* 웹 글꼴은 필요한 글자만 늦게 온다: 쓸 글자를 미리 부르고, 도착하면 구워 둔 글자판을 다시 굽는다(첫 판에서 '통'이 '동'처럼 보이지 않게) */
    { const chars = GOOD.concat(BAD).map(a => a[0] + a[1]).join('') + Object.values(MISS).join('') + Object.values(STOPS).join('') + `${who}${team}${rank} · 퇴근 중 집까지 통 회사 광고 전화 거절 받기 그 밖의 정답 내 선택 연속 아직 남았는데… 처리 지력통신 가 왔습니다 화 연결됨 했습니다 벨이 끊겼습니다 끊김 남은 초 키 ←→ 영상 통화 지부장 김사원 근처지? 잠깐 다시 올라오게. 받을 시간은 있었구먼. 끊을 수 없음 막차 놓침 새 문자 부재중 내가 한 종료 배터리 방전 더 울리지 않습니다 오늘 여기까지 다녀왔습니다! 방해 금지 켜짐 12통 노래방 치킨 24시 편의점 야시장 라면 0123456789/:!? 필요한 전화를 놓치지 않았다! 칼퇴근을 지켜냈다! 광고 차단 성공! 중요한 놓쳤다! 앗! 추가 업무가 생겼다! 걸려들었다!`;
      if (document.fonts && document.fonts.load) Promise.all([700, 600].map(w => document.fonts.load(`${w} 15px 'IBM Plex Sans KR'`, chars))).then(() => { if (c.over || !K.hud) return; bakeHud(); if (FS.card) FS.card = bakeCard(); if (FS.sign) FS.sign.k = bakeSign(FS.sign.m); }, () => {}); }
    const round = () => {
      cur = calls[n]; lim = left = Math.max(1.7, (c.relax ? 4.2 : 3.3) - tier * .4 - n * STEP); flip = tier >= 2 && Math.random() < .4;   // 벨 시간: 예전 6통에서 줄던 만큼(0.72초)을 20통에 나눠 줄임
      cur.sub = tier >= 1 && cur.good && Math.random() < .5 ? '' : cur.s;
      lock = false; warned = false; callT = 0; screenMsg = '전화가 왔습니다'; react = { pose: 'surprised', t: .38, emo: '!' };
    };
    const okText = () => cur.good ? '필요한 전화를 놓치지 않았다!' : cur.kind === 'co' ? '칼퇴근을 지켜냈다!' : '광고 차단 성공!';
    const badText = yes => !yes ? '중요한 전화를 놓쳤다!' : cur.kind === 'co' ? '앗! 추가 업무가 생겼다!' : '광고 전화에 걸려들었다!';
    const next = (cls, timedOut) => {
      lock = true; spent += lim - left; n++; if (n >= need) c.pause(true); hitFx(cls, timedOut);
      stamp = { ok: true, t: 0 }; bubble = { text: okText(), ok: true, t: 0 };
      screenMsg = cls === 'ans' ? '통화 연결됨' : timedOut ? '벨이 끊겼습니다' : '거절했습니다';
      react = { pose: cls === 'ans' ? 'talk' : 'happy', t: .9, emo: '♪' };
      c.after(240, () => { if (n >= need) { if (spent / need < .95) mission('phone'); ended = 'win'; winScene(); } else if (!ended) round(); });
    };
    const wrongEnd = (yes, reason) => {
      lock = true; c.pause(true); shake = .45; stamp = { ok: false, t: 0 }; bubble = { text: badText(yes), ok: false, t: 0 };
      screenMsg = yes ? '통화 연결됨' : '거절했습니다'; react = { pose: 'wrong', t: 9, emo: 'x' }; ended = 'fail'; SND.wrong(); buzz([60, 40, 90], .6);
      failFx(yes, reason); c.after(2550, () => { lastOf('fail', reason); c.fail(reason); });
    };
    function act(yes, bi) {
      if (c.over || lock || !cur || ended) return;
      if (bi !== undefined) { pressed = { i: bi, t: .14 }; FS.rip = { i: bi, t: 0 }; }
      SND.click(); (yes ? SND.answer : SND.reject)();
      if (yes === cur.good) { sfx.ok(); SND.good(); return next(yes ? 'ans' : 'rej'); }
      wrongEnd(yes, cur.good ? `“${cur.n}” 전화를 거절했습니다.\n퇴근길에는 회사·광고 전화만 거절합니다.` : cur.kind === 'co' ? `“${cur.n}” 전화를 받았습니다.\n“김사원, 아직 근처지? 잠깐 다시 올라오게.”` : `“${cur.n}” 전화를 받았습니다.\n광고 전화에 붙잡혀 막차를 놓쳤습니다.`);
    }
    /* 왼쪽 버튼 = flip ? 받기 : 거절 (예전과 같음) */
    const press = i => act(i === 0 ? flip : !flip, i);
    c.on(window, 'keydown', e => { if (e.repeat) return; if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); press(0); } else if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); press(1); } });
    const lxy = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    const hit = (x, y) => BTN.findIndex(b => Math.hypot(x - b.x, y - BTN_Y) <= BTN_R + 9);
    c.on(cv, 'pointerdown', e => { const [x, y] = lxy(e), i = hit(x, y); if (i >= 0) { e.preventDefault(); press(i); } });
    c.on(cv, 'pointermove', e => { const [x, y] = lxy(e), i = hit(x, y); if (i !== hover) { hover = i; cv.classList.toggle('rc-hand', i >= 0 && !lock); } });
    c.on(cv, 'pointerleave', () => { hover = -1; cv.classList.remove('rc-hand'); });
    /* 벨(예전과 같은 0.56초 간격) · 두 번에 한 번 진동 */
    c.every(560, () => { if (!lock && cur && !ended) { SND.ring(); FS.snd.push({ t: 0 }); vibT = .16; if (ringK++ % 2 === 0) { SND.vib(); } } });
    round();

    /* ---------- 그리기 ---------- */
    function handset(q, x, y, rot, s) {
      q.save(); q.translate(x, y); q.rotate(rot); q.scale(s, s); q.fillStyle = '#fff'; q.strokeStyle = '#fff'; q.lineCap = 'round';
      q.lineWidth = 4.6; q.beginPath(); q.arc(0, 7, 11, Math.PI * 1.18, Math.PI * 1.82); q.stroke();
      for (const sx of [-1, 1]) { q.save(); q.translate(sx * 9.6, 2.2); q.rotate(sx * .55); RQ(q, -4, -2.6, 8, 6.2, 2.4); q.fill(); q.restore(); }
      q.restore();
    }
    /* 창밖 날씨(창틀 뒤 · 성공 장면에서는 화면 전체) */
    function weather(dt, full) {
      const HH = full ? 548 : 226, A = FS.amb, N = MOOD === 'rain' ? (full ? 120 : 64) : MOOD === 'snow' ? (full ? 130 : 74) : MOOD === 'fog' ? 5 : MOOD === 'dusk' ? 3 : 7;
      while (A.length < N) A.push({ x: rA(0, W), y: rA(0, HH), s: Math.random(), p: rA(0, 6.28) }); const k = RM ? .35 : 1;
      if (MOOD === 'rain') { for (const w of [0, 1]) { g.beginPath(); for (let i = w; i < N; i += 2) { const a = A[i], l = 9 + a.s * 13; a.y += (380 + a.s * 260) * dt * k; a.x -= 60 * dt * k; if (a.y > HH) { a.y = -20; a.x = rA(0, W + 40); } g.moveTo(a.x, a.y); g.lineTo(a.x - l * .15, a.y + l); } g.strokeStyle = w ? 'rgba(190,216,255,.5)' : 'rgba(150,186,240,.28)'; g.lineWidth = w ? 1.3 : 1; g.stroke(); }
        if (!full) for (let i = 0; i < 9; i++) { const y = ((now * (13 + i * 4) + i * 71) % 262) - 24, x = 34 + i * 96 + Math.sin(y * .05 + i) * 4; g.fillStyle = 'rgba(214,234,255,.16)'; g.fillRect(x - 1, y - 34, 2, 34); g.fillStyle = 'rgba(226,240,255,.72)'; g.beginPath(); g.ellipse(x, y, 2.2, 3.4, 0, 0, 7); g.fill(); }
        FS.zapT -= dt; if (FS.zapT < 0 && !RM) { FS.zap = .42; FS.zapT = 6 + Math.random() * 7; } if (FS.zap > 0) { FS.zap -= dt; const a = FS.zap > .34 || (FS.zap < .24 && FS.zap > .16) ? .4 : .1; g.fillStyle = `rgba(200,220,255,${a})`; g.fillRect(0, 0, W, HH); } }
      else if (MOOD === 'snow') { g.fillStyle = '#fff'; for (const q of [0, 1, 2]) { g.globalAlpha = .45 + q * .25; g.beginPath(); for (let i = q; i < N; i += 3) { const a = A[i], r = .8 + q * .8 + a.s * .8; a.p += dt; a.y += (16 + q * 15 + a.s * 10) * dt * k * (full ? 1.6 : 1); a.x += Math.sin(a.p * 1.3) * 8 * dt; if (a.y > HH + 4) { a.y = -4; a.x = rA(0, W); } g.moveTo(a.x + r, a.y); g.arc(a.x, a.y, r, 0, 7); } g.fill(); } g.globalAlpha = 1; }
      else if (MOOD === 'fog') { for (let i = 0; i < N; i++) { const a = A[i]; a.x += (7 + i * 3) * dt * (i % 2 ? 1 : -1) * k; if (a.x > W + 40) a.x = -420; if (a.x < -430) a.x = W + 30; g.globalAlpha = .55; g.drawImage(K.fog, a.x, (full ? 250 : 96) + i * (full ? 42 : 20), 420, 90); } g.globalAlpha = 1; }
      else if (MOOD === 'neon') { if (!full) { NEON.forEach(([x, y, r, c0, p], i) => { const f = RM ? .3 : i === Math.floor(now * .6) % NEON.length && Math.sin(now * 41) > .1 ? .06 : .3 + .12 * Math.sin(now * 2.4 + p); g.globalCompositeOperation = 'lighter'; FXL.spr(g, 'glow', c0, x, y, r, f); }); for (let i = 0; i < N; i++) { const a = A[i], x = (a.x + now * (50 + a.s * 60) * (i % 2 ? 1 : -1)) % (W + 60), X = x < -30 ? x + W + 60 : x; FXL.spr(g, 'glow', i % 2 ? 'red' : 'gold', X, 216 + (i % 2) * 5, 13, .8); FXL.spr(g, 'glow', i % 2 ? 'red' : 'gold', X + 7, 216 + (i % 2) * 5, 13, .8); } g.globalCompositeOperation = 'source-over'; } }
      else { g.strokeStyle = 'rgba(58,30,66,.75)'; g.lineWidth = 1.7; for (let i = 0; i < N; i++) { const x = (now * 13 + i * 26 + 60) % (W + 80) - 40, y = (full ? 130 : 58) + (i % 2) * 11 + Math.sin(now * .7 + i) * 4, f = Math.sin(now * 7 + i * 2) * 4; g.beginPath(); g.moveTo(x - 7, y - f); g.quadraticCurveTo(x - 3, y - 3 - f * .4, x, y); g.quadraticCurveTo(x + 3, y - 3 - f * .4, x + 7, y - f); g.stroke(); } if (!full) { const p = .5 + .5 * Math.sin(now * 3); FXL.spr(g, 'glow', 'red', 239, 36, 9, .35 + p * .5); FXL.spr(g, 'glow', 'red', 125, 53, 8, .85 - p * .5); } }
    }
    function drawRoom(dt) {
      g.drawImage(K.view, 0, 0, W, WB); weather(dt, 0);
      g.globalCompositeOperation = 'lighter'; for (let i = FS.fw.length - 1; i >= 0; i--) { const f = FS.fw[i]; f.t += dt; if (f.t < 0) continue; if (f.t > .95) { FS.fw.splice(i, 1); continue; } const u = f.t / .95, e = 1 - (1 - u) * (1 - u); FXL.spr(g, 'glow', f.c, f.x, f.y, 40 * (1 - u * .5), (1 - u) * .8); for (let j = 0; j < 14; j++) { const a = j * .4488, r = e * (j % 2 ? 46 : 30); FXL.spr(g, j % 2 ? 'glow' : 'star', j % 3 ? f.c : 'white', f.x + Math.cos(a) * r, f.y + Math.sin(a) * r + u * u * 14, j % 2 ? 6 : 5, (1 - u) * 1); } } g.globalCompositeOperation = 'source-over';
      g.drawImage(K.top, 0, 0, W, WB); g.drawImage(K.mid, 0, WB, W, 354 - WB); g.drawImage(K.low, 0, 520, W, 28);
    }
    /* 튀는 조각(오른쪽 것은 직원 뒤로 지나가 얼굴을 가리지 않음) */
    function drawBits(dt, side) {
      for (let i = FS.bits.length - 1; i >= 0; i--) { const b = FS.bits[i]; if (b.d !== side) continue; b.t += dt; if (b.t > b.life) { FS.bits.splice(i, 1); continue; } b.vy += b.g * dt; b.vx *= 1 - .9 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; const s = b.s * Math.min(1, .4 + b.t * 6); g.save(); g.globalAlpha = Math.min(1, (b.life - b.t) * 4); g.translate(b.x, b.y); g.rotate(b.r); g.drawImage(b.im, -s, -s, s * 2, s * 2); g.restore(); }
    }
    function drawCharacter(dt) {
      let pose = 'idle', emo = null;
      if (react && react.t > 0) { pose = react.pose; emo = react.emo; }
      else if (ended === 'win') { pose = 'found'; emo = '♪'; }
      else if (cur && !lock) { const r = left / lim; if (r < .3) { pose = 'wait'; emo = 'sweat'; } else { pose = 'look'; emo = '?'; } }
      /* 자세 → 움직임: 사용자 그림은 돌리거나 늘이지 않고 자리만 옮긴다(뛰기 · 떨림) */
      let dx = 0, dy = 0; const rp = react && react.t > 0 ? react : null, m = RM ? 0 : 1;
      if (pose === 'surprised') dy = -Math.sin(Math.min(1, 1 - rp.t / .38) * Math.PI) * 16;
      else if (pose === 'wait') dx = Math.sin(now * 46) * 1.5 * m;
      else if (pose === 'talk' || pose === 'happy') dy = -Math.abs(Math.sin(now * 10)) * 9;
      else if (pose === 'found') dy = -Math.abs(Math.sin(now * 7)) * 18;
      else if (pose === 'wrong') dx = Math.sin(now * 50) * 5 * Math.min(1, shake * 3) * m; else dy = Math.sin(now * 2.4) * 1.2;
      dx = Math.round(dx * 2) / 2; dy = Math.round(dy * 2) / 2;
      const im = IMG['st_' + SNO]; if (im && im.naturalWidth) g.drawImage(im, CH.x + dx - CW_ / 2, CH.feet + dy - CH_, CW_, im.naturalHeight * SS);
      /* 감정 표시(머리 위) */
      const ex = CH.x + CW_ * .34, ey = CH.top + 14 + dy + Math.sin(now * 6) * 2;
      if (emo === '!' || emo === '?') { g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, ey, 15, 0, 7); g.fill(); g.strokeStyle = COL.navy; g.lineWidth = 2; g.stroke(); txt(emo, ex, ey + 1, 18, emo === '!' ? COL.red : COL.blue); }
      else if (emo === '♪') { FXL.label(g, '♪', ex, ey, 24, COL.gold); FXL.label(g, '♪', ex + 17, ey - 15, 16, '#ffe9a8'); }
      else if (emo === 'x') FXL.label(g, '!!', ex, ey, 26, '#ff6a5c');
      else if (emo === 'sweat') { for (const [dx, dy, k] of [[0, 2, 1.9], [-17, -9, 1.3]]) { const yy = ey + dy + ((now * 30) % 8); g.fillStyle = '#8fd4ff'; g.strokeStyle = '#12305e'; g.lineWidth = 2; g.beginPath(); g.moveTo(ex + dx, yy - 9 * k); g.quadraticCurveTo(ex + dx + 6 * k, yy, ex + dx, yy + 4 * k); g.quadraticCurveTo(ex + dx - 6 * k, yy, ex + dx, yy - 9 * k); g.closePath(); g.stroke(); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + dx - 1.4 * k, yy, 1.1 * k, 0, 7); g.fill(); } }
    }
    function drawBubble() {
      if (!bubble) return; const k = bubble.t, a = k < .12 ? k / .12 : k > 1.15 && bubble.ok ? Math.max(0, 1 - (k - 1.15) / .3) : 1; if (a <= 0) return;
      g.save(); g.globalAlpha = a; g.font = `bold 15px ${FNS}`; const tw = Math.min(250, g.measureText(bubble.text).width + 28), bx = Math.max(560, Math.min(W - 10 - tw, CH.x - tw / 2)), by = Math.max(66, Math.min(84, CH.top - 62)) - (1 - ease(k / .18)) * 8;
      rr(bx, by, tw, 36, 12); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = bubble.ok ? COL.green : COL.red; g.stroke();
      g.beginPath(); g.moveTo(CH.x - 12, by + 35); g.lineTo(CH.x, by + 48); g.lineTo(CH.x + 4, by + 35); g.fillStyle = '#fff'; g.fill();
      txt(bubble.text, bx + tw / 2, by + 18, 15, bubble.ok ? '#137a3a' : '#b4232a', 'center', 'bold', tw - 18); g.restore();
    }
    function drawHud(dt, home) {
      g.drawImage(K.hud, RT.x - 15, RT.y - 10, RT.w + 30, RT.h + 26);
      for (const i in FS.bulbT) { const t = FS.bulbT[i] += dt; if (t > .5) { delete FS.bulbT[i]; continue; } const u = t / .5, x = BX(+i); g.globalCompositeOperation = 'lighter'; FXL.spr(g, 'glow', 'gold', x, BY, 26 * (1 - u * .4), 1 - u); FXL.spr(g, 'star', 'white', x, BY, 15 * (1 - u), 1); g.globalCompositeOperation = 'source-over'; g.strokeStyle = `rgba(255,226,140,${1 - u})`; g.lineWidth = 2; g.beginPath(); g.arc(x, BY, 6 + u * 12, 0, 7); g.stroke(); }
      if (n < need) { const x = BX(n), y = BY - 11 - Math.abs(Math.sin(now * 5)) * 2; g.fillStyle = '#fff'; g.strokeStyle = COL.navy; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y + 5); g.lineTo(x - 5, y - 2); g.lineTo(x + 5, y - 2); g.closePath(); g.fill(); g.stroke(); } else miniHome(g, RT.x + RT.w - 24, BY, 1);
      rr(752, 12, 88, 34, 17); g.fillStyle = 'rgba(8,21,46,.92)'; g.fill(); g.strokeStyle = COL.gold; g.lineWidth = 1.5; g.stroke(); txt(`${Math.min(n + 1, need)} / ${need}`, 796, 30, 16, COL.white);
      if (!home) g.drawImage(K.tag, 10, 490, 204, 54);
    }
    function statusBar(dead) {
      for (let i = 0; i < 4; i++) { g.fillStyle = i < 3 ? COL.white : 'rgba(248,250,252,.35)'; g.fillRect(SX + 13 + i * 3.2, SY + 19 - i * 2, 2.2, 3 + i * 2); }
      txt('지력통신', SX + 29, SY + 16, 11, COL.white, 'left', '600'); txt(clock.slice(3), SX + SW - 38, SY + 16, 11, COL.white, 'right', '600');
      const f = dead ? 0 : cl(1 - c.elapsed() / c.limit, 0, 1); g.strokeStyle = COL.white; g.lineWidth = 1; g.strokeRect(SX + SW - 32, SY + 11, 17, 9); g.fillStyle = f > .5 ? COL.green : f > .22 ? COL.orange : COL.red; g.fillRect(SX + SW - 30.5, SY + 12.5, 14 * f, 6); g.fillStyle = COL.white; g.fillRect(SX + SW - 14, SY + 13.5, 1.6, 4);   // 배터리 = 남은 제한 시간
    }
    const scrBg = n0 => g.drawImage(K[n0], SX - 2, SY - 2, SW + 4, SH + 4);
    function drawFlash(dt) { if (FS.flash > 0) { FS.flash -= dt; g.fillStyle = `rgba(${FS.flashV},${Math.max(0, FS.flash) * 1.5})`; rr(SX, SY, SW, SH, SR); g.fill(); } }
    /* 받으면 안 될 전화를 받음: 지부장 영상 통화(네모 창) */
    function scrBoss(t) {
      scrBg('scrBoss'); statusBar(); if (Math.floor(t * 2.5) % 2 === 0) { g.fillStyle = '#ff5a4a'; g.beginPath(); g.arc(CX - 47, SY + 47, 4, 0, 7); g.fill(); } txt('영상 통화', CX - 4, SY + 47, 13, COL.white); txt(`0:0${Math.min(9, Math.floor(t * 1.2) + 1)}`, CX + 46, SY + 47, 12, '#ffb9ae');
      const x = SX + 13, y = SY + 64, w = SW - 26, hh = 172, k = ease((t - .1) / .22); if (k > 0) { g.save(); g.translate(CX, y + hh / 2); g.scale(1, k); g.translate(-CX, -(y + hh / 2)); g.save(); rr(x, y, w, hh, 10); g.clip(); g.fillStyle = '#c9d6e6'; g.fillRect(x, y, w, hh); g.fillStyle = '#b2c3d8'; for (let i = 0; i < 6; i++) g.fillRect(x + 6 + i * 32, y, 15, hh); g.fillStyle = '#7a5236'; g.fillRect(x, y + 58, 34, hh); for (let i = 0; i < 4; i++) { g.fillStyle = ['#c94f43', '#3f77b5', '#d9a13a', '#4a9468'][i]; g.fillRect(x + 4 + i * 7, y + 70, 5.4, 26); g.fillRect(x + 4 + ((i + 1) % 4) * 7, y + 106, 5.4, 26); }
        const im = IMG.bossangry; if (im && im.naturalWidth) g.drawImage(im, CX - 72 + (RM ? 0 : Math.round(Math.sin(t * 34) * (t < 1.4 ? 1.5 : .5))), y + hh - 167, 144, 144); g.fillStyle = 'rgba(8,16,36,.88)'; g.fillRect(x, y + hh - 23, w, 23); txt('지부장', CX, y + hh - 11, 14, '#fff'); if (t < .36 && !RM) { g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 7; i++) g.fillRect(x, y + (i * 41 + t * 900) % hh, w, 5); } g.restore(); rr(x, y, w, hh, 10); g.strokeStyle = '#ffb9ae'; g.lineWidth = 3; g.stroke(); g.restore(); }
      const b = ease((t - .42) / .2); if (b > 0) { const by = SY + 250 + (1 - b) * 10; g.globalAlpha = b; rr(x, by, w, 66, 11); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#1b2742'; g.lineWidth = 2.5; g.stroke(); g.beginPath(); g.moveTo(CX - 10, by + 1.5); g.lineTo(CX, by - 10); g.lineTo(CX + 10, by + 1.5); g.fillStyle = '#fff'; g.fill(); g.stroke(); g.fillRect(CX - 8, by, 16, 4); const L = FS.kind === 'co' ? ['김사원, 아직 근처지?', '잠깐 다시 올라오게.'] : ['광고 전화 받을 시간은', '있었구먼. 올라오게.']; txt(L[0], CX, by + 23, 14, '#1b2742', 'center', 'bold', w - 14); txt(L[1], CX, by + 45, 14, '#b4232a', 'center', 'bold', w - 14); g.globalAlpha = 1; }
      g.drawImage(K.btn0, CX - 45, BTN_Y - 53, 90, 90); txt(FS.kind === 'co' ? '끊을 수 없음' : '막차 놓침', CX, BTN_Y + 42, 13, '#ffb9ae');
    }
    /* 받을 전화를 거절 · 놓침: 부재중 표시와 상대방 문자 */
    function scrMiss(t) {
      scrBg('scrMiss'); statusBar(); const k = ease(t / .25); g.globalAlpha = .75; g.drawImage(K['av_' + cur.ic], CX - 50, SY + 56, 100, 100); g.globalAlpha = 1; const s = 1 + (RM ? 0 : Math.max(0, .4 - Math.abs(t - .3)) * .8); g.save(); g.translate(CX + 44, SY + 64); g.scale(k * s, k * s); g.fillStyle = '#ef2f36'; g.beginPath(); g.arc(0, 0, 15, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.stroke(); TQ(g, '1', 0, 1, 17, '#fff'); g.restore();
      txt(cur.n, CX, SY + 182, 19, COL.white, 'center', 'bold', SW - 22); txt(FS.kind === 'miss' ? '부재중 전화' : '내가 거절한 전화', CX, SY + 209, 15, '#ff8a80');
      const b = ease((t - .4) / .2); if (b > 0) { const x = SX + 13, w = SW - 26, by = SY + 234 + (1 - b) * 12; g.globalAlpha = b; rr(x, by, w, 74, 12); g.fillStyle = '#ffe45e'; g.fill(); g.strokeStyle = '#1b2742'; g.lineWidth = 2.5; g.stroke(); txt('새 문자', x + 12, by + 18, 12, '#6b5600', 'left'); const m = MISS[cur.ic] || '', i = m.indexOf('\n'); if (i > 0) { txt(m.slice(0, i), CX, by + 38, 14, '#2a2200'); txt(m.slice(i + 1), CX, by + 57, 14, '#2a2200'); } else txt(m, CX, by + 47, 14, '#2a2200', 'center', 'bold', w - 14); g.globalAlpha = 1; }
      for (let i = 0; i < 3; i++) { const p = (t * .8 + i / 3) % 1; g.strokeStyle = `rgba(160,170,205,${(1 - p) * .5})`; g.lineWidth = 2; g.beginPath(); g.arc(CX, BTN_Y - 10, 24 + p * 22, 0, 7); g.stroke(); } g.save(); g.translate(CX, BTN_Y - 10); g.fillStyle = '#596079'; g.beginPath(); g.arc(0, 0, 25, 0, 7); g.fill(); g.restore(); handset(g, 0 + CX, BTN_Y - 8, Math.PI, .9); txt('통화 종료', CX, BTN_Y + 42, 13, '#c3c9dc');
    }
    /* 시간 초과: 배터리 방전 */
    function scrOff(t) { scrBg('scrOff'); const a = .55 + .45 * Math.abs(Math.sin(t * 4)), y = SY + 170; g.strokeStyle = '#cfd6e6'; g.lineWidth = 4; rr(CX - 48, y - 26, 90, 52, 9); g.stroke(); g.fillStyle = '#cfd6e6'; rr(CX + 45, y - 11, 8, 22, 3); g.fill(); g.globalAlpha = a; g.fillStyle = COL.red; rr(CX - 41, y - 19, 13, 38, 4); g.fill(); g.globalAlpha = 1; txt('배터리 방전', CX, SY + 226, 19, '#ff8a80'); txt('벨이 더 울리지 않습니다', CX, SY + 254, 13, '#c3c9dc', 'center', '600', SW - 20); }
    /* 성공: 방해 금지 */
    function scrDnd(t) {
      scrBg('scrDnd'); statusBar(); for (let i = 0; i < 16; i++) FXL.spr(g, 'star', 'white', SX + 18 + (i * 53) % (SW - 36), SY + 44 + (i * 71) % 330, 3 + (i % 3), .35 + .4 * Math.abs(Math.sin(t * 3 + i))); const k = ease(t / .28), y = SY + 128 + (1 - k) * 40; FXL.spr(g, 'glow', 'gold', CX, y, 88, .5 * k); g.save(); g.translate(CX, y); g.scale(.5 + .5 * k, .5 + .5 * k); g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(0, 0, 42, .62, 5.1); g.arc(20, -13, 33, 4.62, .98, true); g.closePath(); g.fill(); g.restore();
      txt('방해 금지', CX, SY + 214, 24, '#fff'); const on = ease((t - .18) / .2), sx = CX - 34; rr(sx, SY + 246, 68, 34, 17); g.fillStyle = on > .5 ? '#34c46b' : '#565b80'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(sx + 17 + 34 * on, SY + 263, 13, 0, 7); g.fill(); txt('오늘 전화는 여기까지', CX, SY + 312, 14, '#cfd0ff', 'center', 'bold', SW - 20);
    }
    function drawScreen(dt) {
      const E1 = endT(); if (ended === 'fail') { if (FS.kind === 'time') scrOff(E1); else if (FS.kind === 'co' || FS.kind === 'ad') scrBoss(E1); else scrMiss(E1); drawFlash(dt); drawStamp(); return; } if (ended === 'win') { scrDnd(E1); return; }
      const r = left / lim, ring = cur && !lock && !ended; scrBg('scr'); statusBar();
      if (cur) {
        const inA = ease(callT / .16), dy = (1 - inA) * 14, AY = SY + 130, fr = cl(r, 0, 1), bc = fr >= .6 ? COL.gold : fr >= .3 ? COL.orange : COL.red; g.globalAlpha = inA;
        const mc = screenMsg === '통화 연결됨' ? COL.green : screenMsg === '전화가 왔습니다' ? COL.sub : COL.orange;
        if (ring && Math.floor(now * 2.5) % 2 === 0) { g.fillStyle = COL.gold; g.beginPath(); g.arc(CX - 52, SY + 46, 3, 0, 7); g.fill(); }
        txt(screenMsg, CX + (ring ? 4 : 0), SY + 46, 13, mc, 'center', '600');
        /* 물결 · 남은 벨 시간 고리 · 발신자 그림 */
        if (ring) for (let k = 0; k < 3; k++) { const p = ((now * .9) + k / 3) % 1; g.beginPath(); g.arc(CX, AY + dy, 64 + p * 26, 0, 7); g.strokeStyle = `rgba(0,207,255,${(1 - p) * .5})`; g.lineWidth = 2; g.stroke(); }
        g.lineWidth = 4; g.strokeStyle = 'rgba(248,250,252,.15)'; g.beginPath(); g.arc(CX, AY + dy, 68, 0, 7); g.stroke(); if (ring) { g.strokeStyle = bc; g.lineCap = 'round'; g.beginPath(); g.arc(CX, AY + dy, 68, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(.005, fr)); g.stroke(); g.lineCap = 'butt'; }
        const icS = 100 * (1 + (ring && !RM ? Math.sin(now * 11) * .015 : 0)); g.drawImage(K['av_' + cur.ic], CX - icS / 2, AY + dy - icS / 2, icS, icS);
        /* 이름 · 설명 */
        txt(cur.n, CX, SY + 219 + dy, 20, COL.white, 'center', 'bold', SW - 20);
        if (cur.sub) txt(cur.sub, CX, SY + 243 + dy, 12, COL.sub, 'center', '600', SW - 18);
        g.globalAlpha = 1;
        /* 소리 물결 */
        g.fillStyle = `rgba(0,207,255,${ring ? .9 : .35})`; for (const i of WAVBAR) { const k = ring ? .35 + .65 * Math.abs(Math.sin(now * 7 + i * .7) * Math.sin(now * 3.1 + i * 1.3)) : .12, hh = 3 + k * 16; g.fillRect(CX - 80 + i * 7, SY + 267 - hh / 2, 4, hh); }
        /* 남은 시간 */
        const bx = SX + 22, bw = SW - 44; txt('남은 벨', bx, SY + 291, 11, COL.sub, 'left', '600'); txt(`${Math.max(0, left).toFixed(1)}초`, bx + bw, SY + 291, 12, fr < .3 && ring ? '#ff8a80' : COL.white, 'right', 'bold');
        rr(bx, SY + 301, bw, 8, 4); g.fillStyle = 'rgba(248,250,252,.14)'; g.fill(); if (fr > 0) { rr(bx, SY + 301, Math.max(8, bw * fr), 8, 4); g.fillStyle = bc; g.fill(); }
        /* 버튼 */
        for (let i = 0; i < 2; i++) { const yes = i === 0 ? flip : !flip, b = BTN[i], pr = pressed.i === i && pressed.t > 0, hv = hover === i && !lock, s = pr ? .88 : hv ? 1.07 : 1, z = 90 * s; g.globalAlpha = lock ? .45 : 1; g.drawImage(K['btn' + (yes ? 1 : 0)], b.x - z / 2, BTN_Y - z / 2, z, z); if (hv) { g.beginPath(); g.arc(b.x, BTN_Y, BTN_R * s + 4, 0, 7); g.strokeStyle = 'rgba(248,250,252,.75)'; g.lineWidth = 2; g.stroke(); } g.globalAlpha = 1; txt(yes ? '받기' : '거절', b.x, BTN_Y + 43, 14, COL.white); txt(i === 0 ? '← 키' : '→ 키', b.x, BTN_Y + 59, 11, COL.sub, 'center', '600'); }
        if (FS.rip) { const q = FS.rip; q.t += dt; const u = q.t / .3; if (u >= 1) FS.rip = null; else { g.strokeStyle = `rgba(255,255,255,${(1 - u) * .9})`; g.lineWidth = 5 * (1 - u) + 1; g.beginPath(); g.arc(BTN[q.i].x, BTN_Y, BTN_R + u * 16, 0, 7); g.stroke(); } }
      }
      drawFlash(dt); drawStamp();
    }
    function drawStamp() {
      if (!stamp || stamp.t >= (stamp.ok ? .25 : .34) || stamp.ok && !lock) return; const k = ease(stamp.t / .1), a = stamp.ok ? Math.max(0, 1 - Math.max(0, stamp.t - .16) / .08) : Math.min(1, (.34 - stamp.t) * 8); g.save(); g.globalAlpha = a; g.translate(CX, SY + 130); g.scale(.6 + .4 * k, .6 + .4 * k); g.fillStyle = stamp.ok ? COL.green : COL.red; g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.stroke();
      g.strokeStyle = '#fff'; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); if (stamp.ok) { g.moveTo(-19, 1); g.lineTo(-5, 15); g.lineTo(20, -13); } else { g.moveTo(-15, -15); g.lineTo(15, 15); g.moveTo(15, -15); g.lineTo(-15, 15); } g.stroke(); g.restore();
    }
    /* 휴대폰 뒤: 소리 고리 · 파동 · 단계 빛 · 불꽃 · 조각 · 이름표 */
    function drawBehind(dt, tens) {
      const T3 = ended === 'fail' ? 0 : tierOfHit(), P = (e, o) => rr(PF.x - e, PF.y - e * .8, PF.w + e * 2, PF.h + e * 1.6, PF.r + e); FS.tierT += dt;
      const rim = (n0, a) => { if (a > .01) { g.globalAlpha = Math.min(1, a); g.drawImage(K['rim' + n0], PF.x - 60, PF.y - 60, PF.w + 120, PF.h + 120); g.globalAlpha = 1; } };
      if (T3 >= 2) { g.globalCompositeOperation = 'lighter'; const fl = K['fl' + T3], up = ended === 'win' ? Math.max(0, 1 - endT() / .55) : Math.min(1, FS.tierT / .4); for (let i = 0; i < 40; i++) { const s = i < 32 ? (i % 2 ? 1 : -1) : 0, j = i >> 1, f = up * (.8 + (RM ? 0 : .3 * Math.sin(now * 8.3 + i * 2.13) + .16 * Math.sin(now * 17 + i * 1.7))), w = (s ? 36 : 34) * (.7 + .3 * f), hh = (s ? 104 : 44) * f, x = s ? CX + s * (PF.w / 2 + 7 + 5 * Math.sin(i * 2.7 + now * 3)) : PF.x + 18 + (i - 32) * 26.5, y = s ? PF.y + 48 + j * 23.6 : PF.y + 12; g.drawImage(fl, x - w / 2, y - hh * .72, w, hh); } g.globalCompositeOperation = 'source-over'; }
      if (T3) rim(T3, (.72 + .22 * Math.sin(now * 4)) * Math.min(1, FS.tierT / .3)); else if (!ended && cur && !lock) rim(0, .3 + vibT * 2.4); if (ended === 'win') rim(3, .9); if (tens > 0) rim('warm', tens * (RM ? .85 : .8 + .25 * Math.sin(now * 14)));
      if (T3 === 3 && !ended) for (let i = 0; i < 8; i++) { const u = (now * .16 + i / 8) % 1, L = 2 * (PF.w + PF.h), d = u * L, [x, y] = d < PF.w ? [PF.x + d, PF.y] : d < PF.w + PF.h ? [PF.x + PF.w, PF.y + d - PF.w] : d < PF.w * 2 + PF.h ? [PF.x + PF.w * 2 + PF.h - d, PF.y + PF.h] : [PF.x, PF.y + L - d]; FXL.spr(g, 'star', 'gold', x, y, 11 + 4 * Math.sin(now * 9 + i), 1); }
      for (let i = FS.snd.length - 1; i >= 0; i--) { const q = FS.snd[i]; q.t += dt; const u = q.t / .85; if (u >= 1) { FS.snd.splice(i, 1); continue; } const e = 1 - (1 - u) * (1 - u); g.strokeStyle = `rgba(214,240,255,${((1 - u) * .62).toFixed(3)})`; g.lineWidth = 4.5 * (1 - u) + .8; P(4 + e * 58); g.stroke(); g.lineWidth = 5 * (1 - u) + 1.4; for (const s of [-1, 1]) { g.beginPath(); g.arc(CX + s * (PF.w / 2 - 10), PF.y + 86, 34 + e * 62, s > 0 ? -.55 : Math.PI - .55, s > 0 ? .55 : Math.PI + .55); g.stroke(); } }
      for (let i = FS.waves.length - 1; i >= 0; i--) { const q = FS.waves[i]; q.t += dt; if (q.t < 0) continue; const u = q.t / q.life; if (u >= 1) { FS.waves.splice(i, 1); continue; } const e = 1 - (1 - u) * (1 - u) * (1 - u); g.strokeStyle = `rgba(${q.v},${((1 - u) * .9).toFixed(3)})`; g.lineWidth = q.w * (1 - u) + 1; P(6 + e * 66); g.stroke(); }
      FXL.draw(g);
      drawBits(dt, -1);
      for (let i = FS.tags.length - 1; i >= 0; i--) { const b = FS.tags[i]; b.t += dt; if (b.t > .85) { FS.tags.splice(i, 1); continue; } b.vy += 620 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r -= 1.1 * dt; g.save(); g.globalAlpha = Math.min(1, (.85 - b.t) * 5); g.translate(b.x, b.y); g.rotate(b.r); g.drawImage(b.k, -b.w / 2, -b.h / 2, b.w, b.h); g.restore(); }
    }
    function drawPhone(dt, tens) {
      const ring = cur && !lock && !ended, r = left / lim, m = RM ? 0 : 1; let ox = 0, rot = 0;
      if (ring && vibT > 0) { const amp = (r < .3 ? 2.6 : 1.4) * m; ox = Math.sin(now * 95) * amp; rot = Math.sin(now * 80) * .006 * amp; } if (shake > 0) ox += Math.sin(now * 60) * 7 * shake * m;
      g.save(); g.translate(W / 2 + ox, PY + 240); g.rotate(rot); g.translate(-W / 2, -(PY + 240)); g.drawImage(K.shadow, PF.x - 45, PF.y - 45, PF.w + 90, PF.h + 90); drawScreen(dt);
      if (IMG.phone && IMG.phone.naturalWidth) g.drawImage(IMG.phone, PX, PY, G.phoneSize[0] * PS, G.phoneSize[1] * PS); g.restore();
    }
    const cardIn = () => { if (!FS.card || ended !== 'fail') return; const E1 = endT(), k = ease((E1 - .22) / .26); if (k <= 0) return; const x = CARD.x - (1 - k) * 330; g.drawImage(FS.card, x - 12, CARD.y - 10, CARD.w + 24, CARD.h + 24); if (FS.kind !== 'time' && E1 > .6) { const y = CARD.y + (cur.good ? 237 : 129), p = RM ? .8 : .55 + .45 * Math.sin(E1 * 9); g.strokeStyle = `rgba(255,190,30,${p})`; g.lineWidth = 6; rr(x + 9, y - 54, CARD.w - 18, 108, 14); g.stroke(); } };
    /* 성공 뒤 절반: 집으로 가는 길 */
    let ACT = null; staffParts(SNO, 300, p => { ACT = p; });
    function drawHome(dt, E1) {
      g.drawImage(K.home, 0, 0, W, H); const LC = LAMPC[MOOD]; if (MOOD !== 'rain' && MOOD !== 'snow') weather(dt, 1);
      [[724, 288, 60, 40, 1.15], [604, 288, 48, 40, 1.4], [722, 356, 66, 54, 1.62]].forEach(([x, y, w, hh, t0], i) => { const k = cl((E1 - t0) / .18, 0, 1); if (k <= 0) return; if (!FS.fired['w' + i]) { FS.fired['w' + i] = 1; SND.lamp(i); FXL.burst(x + w / 2, y + hh / 2, RM ? 4 : 9, { k: 'star', c: 'gold', sp: 80, g: 20, life: .8, s: 6 }); } g.globalAlpha = k; g.fillStyle = '#ffd98c'; g.fillRect(x, y, w, hh); g.fillStyle = '#fff1c4'; g.fillRect(x, y, w, hh * .45); g.fillStyle = '#e98b5a'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * .26, y); g.lineTo(x, y + hh * .8); g.moveTo(x + w, y); g.lineTo(x + w * .74, y); g.lineTo(x + w, y + hh * .8); g.fill(); g.fillStyle = '#7a4a2c'; g.fillRect(x + w / 2 - 1.6, y, 3.2, hh); g.fillRect(x, y + hh / 2 - 1.6, w, 3.2); g.globalCompositeOperation = 'lighter'; FXL.spr(g, 'glow', 'orange', x + w / 2, y + hh / 2, 74, .5 * k); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; });
      const d = ease((E1 - 2) / .22); if (d > 0) { if (!FS.fired.door) { FS.fired.door = 1; SND.home(); FXL.flare(DOOR.x + 27, 402, 120, 'gold', .6, .7); if (!RM) FXL.confetti(DOOR.x - 60, 330, 46, 260, 90); } g.fillStyle = '#ffe3a0'; g.fillRect(DOOR.x, DOOR.y, DOOR.w * d, 102); g.fillStyle = '#fff4d0'; g.fillRect(DOOR.x + 6, DOOR.y + 8, Math.max(0, DOOR.w * d - 12), 94); g.fillStyle = '#8f5530'; g.fillRect(DOOR.x + DOOR.w * d, DOOR.y, DOOR.w * (1 - d) + 5 * d, 102); }
      if (!RM) [[1.2, 470, 118, 'gold'], [1.5, 236, 196, 'pink'], [1.85, 396, 172, 'blue'], [2.25, 150, 214, 'green']].forEach(([t, x, y, c0], i) => { if (E1 > t && !FS.fired['f' + i]) { FS.fired['f' + i] = 1; if (MOOD === 'fog') { FXL.confetti(x, y, 12, 90, 40); FXL.burst(x, y, 10, { k: 'star', c: c0, sp: 110, g: 60, life: .9, s: 9 }); } else FXL.firework(x, y, c0); } });
      FXL.draw(g); if (MOOD === 'rain' || MOOD === 'snow') weather(dt, 1);
      if (ACT) { const u = cl((E1 - .95) / 1.15, 0, 1), px = 170 + 408 * (u * u * (3 - 2 * u)), mv = u < 1, ph = Math.floor(E1 * 9) % 4, up = Math.round(Math.abs(Math.sin(E1 * 14.1)) * (mv ? 12 : 0)), ly = mv && ph === 0 ? -14 : 0, ry = mv && ph === 2 ? -14 : 0, X = Math.round(px * 2), Y = GND * 2 - 8; g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(px, GND - 3, 32, 5, 0, 0, 7); g.fill(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(ACT.l.c, X + ACT.l.x, Y + ACT.l.y + ly); g.drawImage(ACT.r.c, X + ACT.r.x, Y + ACT.r.y + ry); g.drawImage(ACT.u.c, X + ACT.u.x, Y + ACT.u.y - (up >> 1)); g.setTransform(2, 0, 0, 2, 0, 0); if (mv && Math.random() < dt * 14) FXL.put({ k: 'glow', c: 'white', x: px - 10, y: GND - 4, vx: rA(-50, -10), vy: rA(-34, -8), s: 6, life: .4, a: .5 });
        const b = ease((E1 - 2.08) / .16); if (b > 0) { g.globalAlpha = b; rr(px - 72, 268, 126, 34, 11); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = COL.green; g.lineWidth = 2.5; g.stroke(); g.beginPath(); g.moveTo(px - 14, 300.6); g.lineTo(px - 4, 312); g.lineTo(px + 4, 300.6); g.fillStyle = '#fff'; g.fill(); txt('다녀왔습니다!', px - 9, 285, 15, '#137a3a'); g.globalAlpha = 1; } }
      const k = ease((E1 - 1.05) / .25); if (k > 0) { const x = 22 - (1 - k) * 280, y = 82; rr(x, y, 256, 62, 13); g.fillStyle = 'rgba(16,16,52,.93)'; g.fill(); g.strokeStyle = '#b9a8ff'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(x + 32, y + 31, 15, .62, 5.1); g.arc(x + 39, y + 26.4, 11.8, 4.62, .98, true); g.closePath(); g.fill(); txt('방해 금지 켜짐', x + 60, y + 22, 17, '#fff', 'left'); txt('지부장 부재중 전화 12통', x + 60, y + 44, 12, '#cfc6ff', 'left', '600'); }
    }
    function draw(dt) {
      if (!K.hud) return; g.setTransform(2, 0, 0, 2, 0, 0); FXL.step(dt); const E1 = endT(), ring = cur && !lock && !ended, r = left / lim; let tens = 0; if (ring && r < .42) tens = cl((.42 - r) / .3, 0, 1);
      const hm = ended === 'win' ? cl((E1 - .85) / .28, 0, 1) : 0;
      if (hm < 1) { const dim = (y0, y1) => { if (!ended) return; g.fillStyle = ended === 'win' ? 'rgba(10,10,46,.32)' : 'rgba(30,4,12,.4)'; g.globalAlpha = Math.min(1, E1 * 4); g.fillRect(0, y0, W, y1 - y0); g.globalAlpha = 1; }; drawRoom(dt); dim(0, G.deskBack); drawBits(dt, 1); drawCharacter(dt); g.drawImage(K.fg, 0, G.fgTop, W, H - G.fgTop); dim(G.deskBack, H); if (tens > .02) FXL.edge(g, '255,120,40', tens * (RM ? .4 : .42 + .1 * Math.sin(now * 14))); drawBehind(dt, tens); drawPhone(dt, tens);
        if (FS.sign) { const q = FS.sign; q.t += dt; if (q.t > 1.35) FS.sign = null; else { const u = q.t < .22 ? 1 - ease(q.t / .22) : q.t > 1.15 ? (q.t - 1.15) / .2 : 0; g.drawImage(q.k, 18 - u * 230, 158, 206, 92); } }
        if (!ended && FS.cmb) { const q = FS.cmb; q.t += dt; if (q.t >= .75) FS.cmb = null; else { const z = q.t < .14 ? .5 + 5 * q.t : 1 + .2 * Math.max(0, 1 - (q.t - .14) / .12); g.save(); g.globalAlpha = Math.min(1, (.75 - q.t) * 4); g.translate(254, 140 - q.t * 26); g.scale(z, z); FXL.label(g, q.s, 0, 0, q.px, q.c); g.restore(); } } cardIn(); drawBubble(); }
      if (hm > 0) { if (!FS.home) { FS.home = 1; FXL.clear(); FS.amb.length = 0; } g.globalAlpha = 1; if (hm < 1) { g.save(); g.beginPath(); g.arc(CX, 300, 30 + hm * 520, 0, 7); g.clip(); drawHome(dt, E1); g.restore(); g.strokeStyle = 'rgba(255,233,170,.9)'; g.lineWidth = 7; g.beginPath(); g.arc(CX, 300, 30 + hm * 520, 0, 7); g.stroke(); } else drawHome(dt, E1); }
      drawHud(dt, hm > 0);
    }
    c.frame(dt => {
      const rdt = dt / (c.speed || 1); now += rdt; callT += rdt; FS.t += rdt;
      if (!ended && n < need && c.limit - c.elapsed() <= 60) timeOver();   // 어차피 시간 초과인 순간(60ms 전) → 내 끝 장면
      if (vibT > 0) vibT -= rdt; if (shake > 0) shake = Math.max(0, shake - rdt * .6); if (pressed.t > 0) pressed.t -= rdt;
      if (stamp) stamp.t += rdt; if (bubble) bubble.t += rdt; if (react && react.t > 0) react.t -= rdt;
      if (!lock && cur && !ended) {
        left -= dt;
        if (!warned && left / lim < .3) { warned = true; SND.warn(); buzz(30, .3); }
        /* a company or ad call may simply be left to ring out; a call that should be taken may not */
        if (left <= 0) { if (cur.good) wrongEnd(false, `“${cur.n}” 전화를 받지 못했습니다.\n벨이 끊기기 전에 받아야 합니다.`); else { SND.reject(); next('rej', true); } }
      }
      draw(rdt);
    });
    c.cleanup(() => { Math.random = mathRandom; FXL.clear(); root.classList.remove('rc-fin'); const x = document.getElementById('rc-fx-css'); if (x) x.remove(); for (const k in K) delete K[k]; });
    if (T && window.__toegun) {
      const api = window.__toegun.ring = {
        st: () => ({ st: ended === 'win' ? 'won' : ended === 'fail' ? 'fail' : 'play', t: +FS.t.toFixed(2), endT: +endT().toFixed(2), ready: root.classList.contains('rc-ready') && !!ACT, map: mi, mood: MOOD, n, tier: tierOfHit(), kind: FS.kind, left: c.limit - c.elapsed(), parts: FXL.P.length + FS.bits.length, staff: SNO }),
        info: () => ({ n, need, tier, relax: !!c.relax, cur: cur && { n: cur.n, good: cur.good, kind: cur.kind || null, sub: cur.sub, ic: cur.ic }, flip, left, lim, lock, ended, who, ci, bubble: bubble && bubble.text, calls: calls.map(q => q.n) }),
        client: i => { const r = cv.getBoundingClientRect(); return [r.left + BTN[i].x / W * r.width, r.top + BTN_Y / H * r.height]; },
        yesIndex: () => flip ? 0 : 1
      };
      c.cleanup(() => { if (window.__toegun && window.__toegun.ring === api) delete window.__toegun.ring; });
    }
  } });
