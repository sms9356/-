/* ==== 막차 잡기(sprint) v7.7 리마스터 — 밤거리 옆 스크롤 · 맵 5 · 막차 · 직원 9명(사용자 전신 그림) ==== */
/* 규칙은 그대로: ← → 번갈아 한 번에 2.7m(완화 3.4m), 같은 쪽 두 번 = 0.4초 휘청, 100m · 11초 */
const SP_MAPS = [
  { id: 'rain', name: '비 오는 밤', stop: '지력로 정류장', sky: ['#0d1426', '#1c2a46', '#33405e'], far: '#1a2236', farWin: ['#f6d27a', '#9fc4ff'], mid: ['#2a3047', '#343a54', '#232838'], sign: ['24시 편의점', '국밥', '약국', '김밥'], neon: ['#7fe3ff', '#ffd36b', '#9cffb0', '#ff8fb1'], walk: '#3b4458', road: '#1d2230', weather: 'rain', moon: 0 },
  { id: 'snow', name: '눈 오는 밤', stop: '지력공원 정류장', sky: ['#121a2e', '#26355a', '#4a5a82'], far: '#202a44', farWin: ['#ffe6a8', '#ffd08a'], mid: ['#3a3446', '#45405a', '#2c2838'], sign: ['붕어빵', '호떡', '카페', '꽃집'], neon: ['#ffe08a', '#ffb0c8', '#a8e6ff', '#ffffff'], walk: '#8d97ad', road: '#2a3044', weather: 'snow', moon: 1 },
  { id: 'neon', name: '네온 번화가', stop: '지력사거리 정류장', sky: ['#160a26', '#2d1248', '#4a1f5e'], far: '#1e1030', farWin: ['#ff7ad9', '#7af0ff'], mid: ['#2a1838', '#37204a', '#1f1230'], sign: ['노래방', '치킨', 'PC방', '호프'], neon: ['#ff5fd2', '#5ff2ff', '#ffe45f', '#9b7bff'], walk: '#463a5c', road: '#1c1428', weather: 'none', moon: 0 },
  { id: 'bridge', name: '강변 다리', stop: '지력대교 남단 정류장', sky: ['#0a1830', '#163058', '#2a4c7a'], far: '#14243e', farWin: ['#ffd98a', '#ffffff'], mid: ['#0f2a46', '#123456', '#0b2038'], sign: [], neon: ['#ffd98a', '#9fd4ff', '#ffb36b', '#ffffff'], walk: '#4a5468', road: '#1a2234', weather: 'none', moon: 1, river: 1 },
  { id: 'friday', name: '금요일 번화가', stop: '지력먹자골목 정류장', sky: ['#1e1024', '#3a1a32', '#6a2e3a'], far: '#2a1626', farWin: ['#ffc46b', '#ff9a6b'], mid: ['#3a2026', '#48282e', '#2c181c'], sign: ['삼겹살', '포차', '분식', '디저트'], neon: ['#ffb84d', '#ff6b6b', '#ffe6a0', '#ff9ad5'], walk: '#5a4448', road: '#24161a', weather: 'lights', moon: 0 }
];
const SP_BAG = { last: -1, map: -1 };
add({ id: 'sprint', name: '막차 잡기', cmd: '← → 를 번갈아 눌러 버스까지 달려라', hint: '← → 번갈아 연타 (화면 왼쪽·오른쪽 클릭도 가능) · 같은 쪽을 두 번 누르면 휘청', boss: '막차 시간이라고? 그럼 뛰어야지.', time: 11, lv: 2, icon: '🚌',
  setup(root, c) {
    const TST = window.__sprintTest || null, W = 852, H = 548, GY = 452, PX = 26, GOAL = 100, PLX = 236;
    const STAFF = ['02', '03', '04', '05', '06', '07', '08', '09', '10'];
    let si = TST && TST.staff != null ? TST.staff % 9 : Math.floor(Math.random() * 9); if (!(TST && TST.staff != null) && si === SP_BAG.last) si = (si + 1 + Math.floor(Math.random() * 8)) % 9; SP_BAG.last = si;
    let mi = TST && TST.map != null ? TST.map % 5 : Math.floor(Math.random() * 5); if (!(TST && TST.map != null) && mi === SP_BAG.map) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; SP_BAG.map = mi;
    const sid = STAFF[si], M = SP_MAPS[mi], NAME = ODD_META.staff.staff[sid].name; let PARTS = null;
    /* 주인공: 사용자 제공 직원 전신 그림을 윗몸 · 두 다리로 나눠 키 104(내부 208px)로 고품질 축소 */
    staffParts(sid, 208, p => { PARTS = p; });
    if (!document.getElementById('sp-css')) document.head.append(h('style', { id: 'sp-css' }, `
.sp{position:absolute;inset:0;overflow:hidden;background:#0d1426;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;color:#fff}
.sp-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.sp-top{position:absolute;left:16px;right:16px;top:12px;height:44px;display:flex;align-items:center;gap:12px;pointer-events:none}
.sp-tag{flex:none;padding:5px 10px;border-radius:8px;background:rgba(10,14,28,.72);box-shadow:0 0 0 2px rgba(255,255,255,.18) inset;font-size:12px;line-height:1.25}
.sp-tag b{display:block;font-size:14px;color:#ffd36b}
.sp-track{position:relative;flex:1;height:18px;border-radius:9px;background:rgba(10,14,28,.72);box-shadow:0 0 0 2px rgba(255,255,255,.18) inset}
.sp-track i{position:absolute;left:3px;top:3px;bottom:3px;width:0;border-radius:6px;background:linear-gradient(90deg,#ffb84d,#ffe08a)}
.sp-track em{position:absolute;top:-9px;width:34px;height:34px;margin-left:-17px;border-radius:50%;background:#1b1530 center/cover no-repeat;box-shadow:0 0 0 2px #ffe08a}
.sp-track s{position:absolute;right:-6px;top:-8px;font-size:22px;text-decoration:none;line-height:1}
.sp-m{flex:none;min-width:88px;text-align:right;font-size:13px;padding:5px 10px;border-radius:8px;background:rgba(10,14,28,.72)}
.sp-m b{font-size:18px;color:#fff}
.sp-keys{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);display:flex;gap:16px;pointer-events:none}
.sp-keys span{width:64px;height:52px;border-radius:10px;display:grid;place-items:center;font-size:26px;background:#2a2f44;color:#8e94aa;box-shadow:0 4px 0 #151827,0 0 0 2px rgba(255,255,255,.12) inset;transition:transform .06s}
.sp-keys span.next{background:#ffd36b;color:#2b1d08;box-shadow:0 4px 0 #a8741c,0 0 18px rgba(255,211,107,.7);animation:spP .5s ease-in-out infinite alternate}
.sp-keys span.hit{transform:translateY(3px);box-shadow:0 1px 0 #151827}
@keyframes spP{to{filter:brightness(1.12)}}
.sp-pop{position:absolute;left:0;right:0;top:150px;text-align:center;font-size:26px;font-weight:900;color:#ffd36b;text-shadow:0 3px 0 #1b1530,0 0 12px rgba(0,0,0,.6);opacity:0;transition:opacity .15s;pointer-events:none}
.sp-pop.on{opacity:1}
.sp-say{position:absolute;padding:6px 10px;border-radius:10px;background:#fffaf0;color:#2a1d14;font-size:13px;font-weight:700;box-shadow:0 3px 0 rgba(0,0,0,.35);opacity:0;transition:opacity .15s;pointer-events:none;white-space:nowrap}
.sp-say.on{opacity:1}
.sp-say:after{content:'';position:absolute;left:18px;bottom:-7px;border:7px solid transparent;border-bottom:0;border-top-color:#fffaf0}
@media (prefers-reduced-motion:reduce){.sp-keys span.next{animation:none}}
`));
    root.classList.add('sp');
    const cv = h('canvas', { class: 'sp-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d');
    const fill = h('i'), face = h('em'), mEl = h('b', null, '100'), popEl = h('div', { class: 'sp-pop' }), sayEl = h('div', { class: 'sp-say' });
    face.style.backgroundImage = `url(${STAFF_FULL[sid].src})`; { const b = STAFF_FULL[sid].bust, k = 34 / b[2]; face.style.backgroundSize = `${Math.round(STAFF_FULL[sid].w * k)}px ${Math.round(STAFF_FULL[sid].h * k)}px`; face.style.backgroundPosition = `${-Math.round(b[0] * k)}px ${-Math.round(b[1] * k)}px`; }
    const kL = h('span', null, '←'), kR = h('span', null, '→');
    root.append(cv, h('div', { class: 'sp-top' }, h('div', { class: 'sp-tag' }, h('b', null, M.name), M.stop), h('div', { class: 'sp-track' }, fill, face, h('s', null, '🚌')), h('div', { class: 'sp-m' }, '남은 ', mEl, 'm')), h('div', { class: 'sp-keys' }, kL, kR), popEl, sayEl);

    /* ---------- 배경(맵마다 한 번 그림, 2배 해상도) ---------- */
    let seed = 1234 + mi * 977; const rr = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = w * 2; k.height = hh * 2; const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };
    const TW = 1200;
    const [skyC, sq] = mk(W, H); { const gr = sq.createLinearGradient(0, 0, 0, 330); gr.addColorStop(0, M.sky[0]); gr.addColorStop(.6, M.sky[1]); gr.addColorStop(1, M.sky[2]); sq.fillStyle = gr; sq.fillRect(0, 0, W, H);
      for (let i = 0; i < 70; i++) { sq.fillStyle = `rgba(255,255,255,${.25 + rr() * .5})`; const s = rr() < .15 ? 2 : 1; sq.fillRect(Math.floor(rr() * W), Math.floor(rr() * 220), s, s); }
      if (M.moon) { sq.fillStyle = 'rgba(255,240,200,.12)'; sq.beginPath(); sq.arc(690, 92, 46, 0, 7); sq.fill(); sq.fillStyle = '#fff3d0'; sq.beginPath(); sq.arc(690, 92, 24, 0, 7); sq.fill(); sq.fillStyle = M.sky[1]; sq.beginPath(); sq.arc(700, 84, 21, 0, 7); sq.fill(); }
      if (M.weather === 'rain') { sq.fillStyle = 'rgba(30,38,60,.8)'; for (let i = 0; i < 9; i++) { const x = rr() * W, y = 40 + rr() * 90, w = 120 + rr() * 160; sq.beginPath(); sq.ellipse(x, y, w / 2, 18 + rr() * 10, 0, 0, 7); sq.fill(); } } }
    const [farC, fq] = mk(TW, 360); { let x = 0; while (x < TW) { const w = 50 + Math.floor(rr() * 70), hh = 90 + Math.floor(rr() * 150), y = 330 - hh; fq.fillStyle = M.far; fq.fillRect(x, y, w, hh + 30); if (rr() < .3) fq.fillRect(x + w / 2 - 2, y - 18, 3, 18);
        for (let yy = y + 10; yy < 320; yy += 14) for (let xx = x + 6; xx < x + w - 8; xx += 11) if (rr() < .38) { fq.fillStyle = M.farWin[rr() < .7 ? 0 : 1]; fq.globalAlpha = .35 + rr() * .5; fq.fillRect(xx, yy, 5, 6); fq.globalAlpha = 1; }
        x += w + Math.floor(rr() * 8); } }
    const [midC, mq] = mk(TW, 460); {
      if (M.river) { const gr = mq.createLinearGradient(0, 330, 0, 430); gr.addColorStop(0, '#0e2440'); gr.addColorStop(1, '#081626'); mq.fillStyle = gr; mq.fillRect(0, 330, TW, 100);
        for (let i = 0; i < 140; i++) { mq.fillStyle = M.neon[Math.floor(rr() * 4)]; mq.globalAlpha = .25 + rr() * .4; mq.fillRect(Math.floor(rr() * TW), 336 + Math.floor(rr() * 88), 6 + Math.floor(rr() * 18), 2); } mq.globalAlpha = 1;
        mq.fillStyle = '#2b3954'; mq.fillRect(0, 380, TW, 6); for (let x = 0; x < TW; x += 40) { mq.fillRect(x, 386, 4, 44); } mq.fillStyle = '#3d4d6e'; mq.fillRect(0, 378, TW, 3);
        for (let x = 20; x < TW; x += 200) { mq.fillStyle = '#1c2840'; mq.fillRect(x, 250, 8, 136); mq.fillStyle = '#ffe9b0'; mq.fillRect(x - 10, 248, 28, 5); mq.fillStyle = 'rgba(255,233,176,.12)'; mq.beginPath(); mq.moveTo(x - 10, 253); mq.lineTo(x - 40, 380); mq.lineTo(x + 48, 380); mq.lineTo(x + 18, 253); mq.fill(); }
      } else { let x = 0, n = 0; while (x < TW) { const w = 150 + Math.floor(rr() * 70), top = 200 + Math.floor(rr() * 50), col = M.mid[n % 3];
          mq.fillStyle = col; mq.fillRect(x, top, w, 260); mq.fillStyle = 'rgba(0,0,0,.25)'; mq.fillRect(x + w - 4, top, 4, 260);
          for (let yy = top + 12; yy < 320; yy += 26) for (let xx = x + 12; xx < x + w - 20; xx += 30) { mq.fillStyle = rr() < .55 ? M.farWin[0] : '#1a1a26'; mq.globalAlpha = .7; mq.fillRect(xx, yy, 16, 14); mq.globalAlpha = 1; }
          /* 가게: 유리창 · 차양 · 간판 */
          const sy = 350, sc = M.neon[n % 4]; mq.fillStyle = '#10121c'; mq.fillRect(x + 8, sy, w - 16, 80); const gl = mq.createLinearGradient(0, sy, 0, sy + 80); gl.addColorStop(0, 'rgba(255,230,170,.55)'); gl.addColorStop(1, 'rgba(255,200,120,.2)'); mq.fillStyle = gl; mq.fillRect(x + 14, sy + 8, w - 28, 66);
          { const ix = x + 14, iw = w - 28, kind = n % 3; mq.save(); mq.beginPath(); mq.rect(ix, sy + 8, iw, 66); mq.clip();
            if (kind === 0) { for (let r2 = 0; r2 < 3; r2++) { const yy = sy + 22 + r2 * 18; mq.fillStyle = 'rgba(60,40,30,.55)'; mq.fillRect(ix + 4, yy + 8, iw - 8, 3); for (let xx = ix + 6; xx < ix + iw - 8; xx += 7) { mq.fillStyle = M.neon[Math.floor(rr() * 4)]; mq.globalAlpha = .75; mq.fillRect(xx, yy, 5, 8); mq.globalAlpha = 1; } } }
            else if (kind === 1) { for (let xx = ix + 14; xx < ix + iw - 20; xx += 46) { mq.fillStyle = 'rgba(255,220,150,.6)'; mq.fillRect(xx + 8, sy + 10, 10, 6); mq.fillStyle = 'rgba(60,35,25,.8)'; mq.fillRect(xx, sy + 52, 28, 5); mq.fillRect(xx + 4, sy + 57, 3, 14); mq.fillRect(xx + 21, sy + 57, 3, 14);
                if (rr() < .7) { mq.fillStyle = 'rgba(30,20,28,.75)'; mq.beginPath(); mq.arc(xx - 2, sy + 34, 6, 0, 7); mq.fill(); mq.fillRect(xx - 7, sy + 40, 10, 14); } } }
            else { mq.fillStyle = 'rgba(40,28,24,.8)'; mq.fillRect(ix + 8, sy + 46, iw - 16, 26); mq.fillStyle = 'rgba(255,240,210,.85)'; mq.fillRect(ix + 12, sy + 14, 46, 22); mq.fillStyle = 'rgba(60,40,30,.6)'; for (let k2 = 0; k2 < 3; k2++) mq.fillRect(ix + 16, sy + 18 + k2 * 6, 38, 2);
              mq.fillStyle = 'rgba(30,20,28,.75)'; mq.beginPath(); mq.arc(ix + iw - 40, sy + 32, 6, 0, 7); mq.fill(); mq.fillRect(ix + iw - 46, sy + 38, 12, 10); }
            mq.restore(); }
          mq.fillStyle = 'rgba(30,20,20,.5)'; mq.fillRect(x + 14 + (w - 28) / 2 - 1, sy + 8, 3, 66); mq.fillStyle = 'rgba(255,255,255,.12)'; mq.beginPath(); mq.moveTo(x + 20, sy + 8); mq.lineTo(x + 44, sy + 8); mq.lineTo(x + 24, sy + 74); mq.lineTo(x + 14, sy + 74); mq.fill();
          for (let k = 0; k < (w - 16) / 18; k++) { mq.fillStyle = k % 2 ? sc : '#f4efe6'; mq.beginPath(); mq.moveTo(x + 8 + k * 18, sy - 14); mq.lineTo(x + 26 + k * 18, sy - 14); mq.lineTo(x + 26 + k * 18, sy); mq.quadraticCurveTo(x + 17 + k * 18, sy + 8, x + 8 + k * 18, sy); mq.fill(); }
          if (M.sign.length) { const tx = M.sign[n % M.sign.length]; mq.font = "700 18px 'Galmuri11',sans-serif"; const tw = mq.measureText(tx).width + 22; const bx = x + w / 2 - tw / 2, by = sy - 46;
            mq.fillStyle = '#0c0d16'; mq.fillRect(bx - 3, by - 3, tw + 6, 30); mq.shadowColor = sc; mq.shadowBlur = 12; mq.strokeStyle = sc; mq.lineWidth = 2; mq.strokeRect(bx, by, tw, 24); mq.fillStyle = sc; mq.textAlign = 'center'; mq.textBaseline = 'middle'; mq.fillText(tx, bx + tw / 2, by + 13); mq.shadowBlur = 0; }
          x += w + 6; n++; } }
      if (M.weather === 'lights') { for (let x = 0; x < TW; x += 120) { mq.strokeStyle = 'rgba(40,30,30,.9)'; mq.lineWidth = 1.5; mq.beginPath(); mq.moveTo(x, 300); mq.quadraticCurveTo(x + 60, 330, x + 120, 300); mq.stroke(); for (let k = 1; k < 8; k++) { const t2 = k / 8, px = x + 120 * t2, py = 300 + 30 * 4 * t2 * (1 - t2) * .5; mq.fillStyle = M.neon[k % 4]; mq.beginPath(); mq.arc(px, py + 3, 3, 0, 7); mq.fill(); } } }
    }
    const [frontC, nq] = mk(TW, H); {
      nq.fillStyle = M.walk; nq.fillRect(0, 430, TW, 44); for (let x = 0; x < TW; x += 48) { nq.fillStyle = 'rgba(0,0,0,.16)'; nq.fillRect(x, 430, 2, 44); } nq.fillStyle = 'rgba(255,255,255,.08)'; nq.fillRect(0, 430, TW, 3);
      if (M.weather === 'snow') { nq.fillStyle = '#e8eef8'; nq.fillRect(0, 428, TW, 5); for (let x = 0; x < TW; x += 9) nq.fillRect(x, 426 + Math.floor(rr() * 3), 6, 3); }
      nq.fillStyle = '#9aa0ae'; nq.fillRect(0, 474, TW, 7); nq.fillStyle = '#5c6270'; nq.fillRect(0, 481, TW, 3);
      nq.fillStyle = M.road; nq.fillRect(0, 484, TW, 64); nq.fillStyle = '#e8e2c8'; for (let x = 0; x < TW; x += 80) nq.fillRect(x, 520, 40, 4);
      if (M.weather === 'rain') for (let i = 0; i < 18; i++) { const x = rr() * TW, w = 40 + rr() * 60; nq.fillStyle = 'rgba(160,200,255,.18)'; nq.beginPath(); nq.ellipse(x, 452 + rr() * 16, w / 2, 4, 0, 0, 7); nq.fill(); }
      for (let x = 100; x < TW; x += 300) { nq.fillStyle = '#20242f'; nq.fillRect(x, 300, 6, 132); nq.fillRect(x - 2, 428, 10, 4); nq.fillRect(x, 296, 30, 5); nq.fillStyle = '#fff1c9'; nq.fillRect(x + 20, 301, 14, 4); const gl = nq.createRadialGradient(x + 27, 306, 2, x + 27, 380, 120); gl.addColorStop(0, 'rgba(255,240,190,.28)'); gl.addColorStop(1, 'rgba(255,240,190,0)'); nq.fillStyle = gl; nq.beginPath(); nq.moveTo(x + 22, 305); nq.lineTo(x - 40, 452); nq.lineTo(x + 100, 452); nq.lineTo(x + 34, 305); nq.fill(); }
    }
    /* 버스(왼쪽을 보고 서 있음, 앞문은 왼쪽 앞) */
    const BW = 330, BH = 168; const [busC, bq] = mk(BW + 20, BH + 30); {
      const x0 = 10, y0 = 6; bq.fillStyle = 'rgba(0,0,0,.35)'; bq.beginPath(); bq.ellipse(x0 + BW / 2, y0 + BH + 8, BW / 2, 8, 0, 0, 7); bq.fill();
      bq.fillStyle = '#2f7a5c'; bq.beginPath(); bq.roundRect(x0, y0 + 10, BW, BH - 22, 14); bq.fill(); bq.fillStyle = '#3f9a74'; bq.fillRect(x0 + 6, y0 + 16, BW - 12, 8);
      bq.fillStyle = '#f2f0e6'; bq.fillRect(x0, y0 + 98, BW, 16); bq.fillStyle = '#e8b830'; bq.fillRect(x0, y0 + 114, BW, 4);
      bq.fillStyle = '#162232'; bq.beginPath(); bq.roundRect(x0 + 4, y0 + 28, 46, 64, 8); bq.fill(); bq.fillStyle = 'rgba(160,210,255,.35)'; bq.fillRect(x0 + 8, y0 + 32, 16, 56);
      for (let i = 0; i < 5; i++) { bq.fillStyle = '#1b2a3e'; bq.fillRect(x0 + 112 + i * 42, y0 + 34, 36, 46); bq.fillStyle = 'rgba(255,230,160,.55)'; bq.fillRect(x0 + 114 + i * 42, y0 + 36, 32, 42); bq.fillStyle = 'rgba(40,30,30,.55)'; if (i % 2) bq.fillRect(x0 + 122 + i * 42, y0 + 52, 14, 26); }
      bq.fillStyle = '#0c0f16'; bq.fillRect(x0 + 8, y0 + 11, 210, 17); bq.fillStyle = '#ffb84d'; bq.font = "700 11px sans-serif"; bq.textBaseline = 'middle'; bq.fillText('N37 심야 · 우리집 방면', x0 + 14, y0 + 20);
      bq.fillStyle = '#ffe9a0'; bq.fillRect(x0 - 2, y0 + 112, 8, 10); bq.fillStyle = '#ff5a4a'; bq.fillRect(x0 + BW - 6, y0 + 104, 6, 14);
      for (const wx of [x0 + 74, x0 + BW - 70]) { bq.fillStyle = '#111'; bq.beginPath(); bq.arc(wx, y0 + BH - 12, 20, 0, 7); bq.fill(); bq.fillStyle = '#8a8f9a'; bq.beginPath(); bq.arc(wx, y0 + BH - 12, 9, 0, 7); bq.fill(); }
      bq.fillStyle = '#2f7a5c'; bq.font = "900 13px sans-serif"; bq.fillText('지력운수', x0 + 236, y0 + 106);
    }
    /* ---------- 상태 ---------- */
    const step0 = c.relax ? 3.4 : 2.7;
    let dist = 0, shown = 0, last = 0, stun = 0, fr = 0, t = 0, won = 0, winT = 0, steps = 0, stumbles = 0, hitL = 0, hitR = 0, door = 0, busX = 0, honked = 0, rate = 0, lastStepT = -1, popT = 0;
    const parts = []; const wx = M.weather;
    for (let i = 0; i < (wx === 'rain' ? 90 : wx === 'snow' ? 70 : 0); i++) parts.push({ x: Math.random() * W, y: Math.random() * H, v: wx === 'rain' ? 520 + Math.random() * 200 : 30 + Math.random() * 40, s: Math.random() });
    const dust = [];
    const pop = (s, ms) => { popEl.textContent = s; popEl.classList.add('on'); popT = (ms || 700) / 1000; };
    const say = (s, x, y) => { sayEl.textContent = s; sayEl.style.left = x + 'px'; sayEl.style.top = y + 'px'; sayEl.classList.add('on'); };
    const step = side => { if (won || c.over) return; if (stun > 0) return;
      if (side === last) { stun = .4; stumbles++; tone(150, .12, 'sawtooth', .05); tone(110, .14, 'square', .04, .05); pop('휘청! 번갈아 누르세요', 650); return; }
      last = side; dist += step0; steps++; fr ^= 1; if (side < 0) hitL = .09; else hitR = .09;
      rate = lastStepT >= 0 ? rate * .6 + .4 / Math.max(.06, t - lastStepT) : 0; lastStepT = t;
      tone(side > 0 ? 330 : 290, .035, 'square', .03); if (steps % 2) dust.push({ x: PLX - 10, y: GY - 2, t: 0 }); };
    c.on(window, 'keydown', e => { if (e.repeat) return; const k = e.code; if (k === 'ArrowLeft' || k === 'KeyA') { e.preventDefault(); step(-1); } else if (k === 'ArrowRight' || k === 'KeyD') { e.preventDefault(); step(1); } });
    c.on(cv, 'pointerdown', e => { const r = cv.getBoundingClientRect(); step(e.clientX - r.left < r.width / 2 ? -1 : 1); });
    tone(392, .12, 'square', .03); tone(330, .18, 'square', .03, .14);
    /* 테스트 */
    window.__toegun.sprint = { st: () => ({ dist: +dist.toFixed(1), steps, stumbles, stun: +stun.toFixed(2), won, map: M.id, staff: sid, name: NAME, last, goal: GOAL, step: step0 }), step };
    c.cleanup(() => { window.__sprintLast = { dist, steps, stumbles, won, map: M.id, staff: sid }; delete window.__toegun.sprint; });

    const piece = (k, fx, fy, dx, dy) => { if (!PARTS) return; const P = PARTS[k]; g.drawImage(P.c, Math.round(fx * 2 + P.x + dx * 2), Math.round(fy * 2 + P.y + dy * 2)); };
    c.frame(dt => {
      t += dt; stun = Math.max(0, stun - dt); hitL = Math.max(0, hitL - dt); hitR = Math.max(0, hitR - dt); popT -= dt; if (popT <= 0) popEl.classList.remove('on');
      if (t - lastStepT > .5) rate *= Math.exp(-dt * 3);
      shown += (Math.min(dist, GOAL) - shown) * Math.min(1, dt * 10);
      const rem = c.limit / 1000 - c.elapsed() / 1000;
      if (!won && dist >= GOAL) { won = 1; winT = 0; door = 1; tone(523, .1, 'square', .04); tone(659, .1, 'square', .04, .1); tone(784, .2, 'square', .04, .2); pop('막차 탑승!', 1200); sayEl.classList.remove('on'); c.pause(true); c.after(1500, () => c.win()); }
      if (won) winT += dt;
      /* 화면 */
      const scroll = shown * PX; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(skyC, 0, 0);
      const lay = (img, f, y) => { const off = ((scroll * f) % TW + TW) % TW; g.drawImage(img, -off * 2, y * 2); g.drawImage(img, (TW - off) * 2, y * 2); };
      lay(farC, .12, 120); lay(midC, .45, 0); lay(frontC, 1, 0);
      /* 버스: 앞문(왼쪽 앞)이 목표 지점 */
      const doorX = PLX + (GOAL - shown) * PX + 12; let bxp = doorX - 38;
      if (won && winT > .9) bxp -= (winT - .9) * (winT - .9) * 260;
      if (bxp < W + 20) { g.setTransform(2, 0, 0, 2, 0, 0); g.drawImage(busC, Math.round(bxp - 10), GY - BH + 22, BW + 20, BH + 30);
        const blink = rem < 3 && !won && Math.floor(t * 4) % 2; if (blink) { g.fillStyle = '#ffb000'; g.fillRect(Math.round(bxp - 2), GY - BH + 132, 8, 6); g.fillRect(Math.round(bxp + BW - 8), GY - BH + 120, 6, 6); }
        const dOpen = won ? Math.max(0, 1 - winT * 2.2) : rem < 1.2 ? Math.max(0, rem / 1.2) : 1; g.fillStyle = '#0c1520'; g.fillRect(Math.round(bxp + 54), GY - BH + 60, Math.round(36 * dOpen), 80); g.fillStyle = 'rgba(255,230,160,.4)'; g.fillRect(Math.round(bxp + 56), GY - BH + 62, Math.round(32 * dOpen), 36);
        if (!won && rem < 3 && bxp < W - 60) { const r = cv.getBoundingClientRect(), k = r.width / W; say(rem < 1.2 ? '문 닫습니다!' : '곧 출발합니다~', Math.round((bxp + 20) * k), Math.round((GY - BH - 22) * k)); } }
      /* 주인공(사용자 직원 그림 조각, 뒤집지 않음 · 늘이지 않음) */
      if (!(won && winT > .45)) { const boarding = won ? Math.min(1, winT / .45) : 0, fx = Math.round(PLX + boarding * Math.max(0, doorX - PLX)), fy = GY;
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = won ? 1 - boarding * .6 : 1;
        g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(fx * 2, fy * 2 + 4, 42, 9, 0, 0, 7); g.fill();
        const running = rate > .8 && !stun; let lu = 0, ru = 0, bob = 0, sx = 0;
        if (stun > 0) { sx = Math.floor(t * 24) % 2 ? 2 : -2; } else if (running || t - lastStepT < .25) { if (fr) { lu = -4; ru = 1; } else { ru = -4; lu = 1; } bob = -1; }
        piece('l', fx, fy, 0, lu); piece('r', fx, fy, 0, ru); piece('u', fx, fy, sx + (running ? 1 : 0), bob);
        g.globalAlpha = 1;
        if (stun > 0) { g.setTransform(2, 0, 0, 2, 0, 0); g.fillStyle = '#9fd4ff'; g.strokeStyle = '#2d5d8a'; g.lineWidth = 1; const dy = Math.floor(t * 6) % 2; g.beginPath(); g.moveTo(fx + 30, fy - 98 + dy); g.quadraticCurveTo(fx + 36, fy - 88 + dy, fx + 30, fy - 84 + dy); g.quadraticCurveTo(fx + 24, fy - 88 + dy, fx + 30, fy - 98 + dy); g.fill(); g.stroke(); }
        if (running && !won) { g.setTransform(2, 0, 0, 2, 0, 0); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5; for (let i = 0; i < 4; i++) { const yy = fy - 88 + i * 20 + ((t * 40 + i * 7) % 6), x1 = fx - 30 - ((t * 300 + i * 37) % 30); g.beginPath(); g.moveTo(x1, yy); g.lineTo(x1 - 18 - Math.min(30, rate * 3), yy); g.stroke(); } } }
      /* 먼지 · 날씨 */
      g.setTransform(2, 0, 0, 2, 0, 0);
      for (let i = dust.length - 1; i >= 0; i--) { const d = dust[i]; d.t += dt; d.x -= 60 * dt; if (d.t > .4) { dust.splice(i, 1); continue; } g.fillStyle = `rgba(220,220,230,${.35 * (1 - d.t / .4)})`; g.beginPath(); g.arc(d.x, d.y - d.t * 10, 4 + d.t * 14, 0, 7); g.fill(); }
      for (const p of parts) { p.y += p.v * dt; p.x -= (wx === 'rain' ? 120 : 20 + Math.sin(t + p.s * 6) * 20) * dt + rate * 2 * dt * 10; if (p.y > H) { p.y = -10; p.x = Math.random() * W + 60; } if (p.x < -20) p.x += W + 40;
        if (wx === 'rain') { g.strokeStyle = 'rgba(170,200,255,.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - 4, p.y + 12); g.stroke(); } else { g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(Math.round(p.x), Math.round(p.y), p.s > .7 ? 3 : 2, p.s > .7 ? 3 : 2); } }
      /* HUD */
      const pr = Math.min(1, shown / GOAL); fill.style.width = `calc(${(pr * 100).toFixed(1)}% - 6px)`; face.style.left = `${(pr * 100).toFixed(1)}%`; mEl.textContent = String(Math.max(0, Math.ceil(GOAL - shown)));
      const nextL = last >= 0, nextR = last <= 0; kL.classList.toggle('next', nextL && !stun && !won); kR.classList.toggle('next', nextR && !stun && !won); kL.classList.toggle('hit', hitL > 0); kR.classList.toggle('hit', hitR > 0);
      if (!honked && !won && rem < 3) { honked = 1; tone(220, .16, 'square', .04); tone(277, .2, 'square', .04, .16); }
    });
  } });
