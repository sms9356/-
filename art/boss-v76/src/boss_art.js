/* 최종 보스전 그림 — 전부 캔버스로 직접 그림(외부 이미지 없음, 지부장 얼굴만 기존 BOSS_FACE). 무대 852×548, 캔버스는 2배 */
const BS_ART = (() => {
  const W = 852, H = 548, G = 488, K = 2;
  const mk = (w, h, f, k) => { k = k || K; const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); f(g, w, h); return c; };
  const rr = (g, x, y, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };
  const rnd = s => { let x = s >>> 0 || 7; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; };
  const FONT = "'Galmuri11','Galmuri Display',sans-serif";
  const lin = (g, y0, y1, stops) => { const gr = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };

  /* ---------- 하늘 · 도시 · 옥상(페이즈 3장) ---------- */
  const SKY = [
    [[0, '#141236'], [.45, '#2c2463'], [.72, '#5b3a7e'], [.9, '#a35f88'], [1, '#d88a8c']],
    [[0, '#1a1030'], [.42, '#43215a'], [.7, '#8e3a62'], [.88, '#d0685e'], [1, '#f0a066']],
    [[0, '#12070e'], [.4, '#3a0f1c'], [.68, '#7e1c22'], [.86, '#c8402a'], [1, '#f07a38']]];
  const CITY = [['#2a2552', '#1d1a3c', '#14122c'], ['#33204a', '#231638', '#170e28'], ['#2e1018', '#1f0a12', '#14060c']];
  function bg(ph) {
    const i = ph - 1, r = rnd(4242 + i * 17);
    return mk(W, H, g => {
      g.fillStyle = lin(g, 0, 400, SKY[i]); g.fillRect(0, 0, W, 410);
      /* 별 */
      for (let k = 0; k < (i === 2 ? 30 : 90); k++) { const x = r() * W, y = r() * 230, s = r() < .15 ? 2 : 1; g.fillStyle = `rgba(255,${240 - i * 40},${230 - i * 60},${.35 + r() * .55})`; g.fillRect(Math.round(x), Math.round(y), s, s); }
      /* 달(1 · 2) · 붉은 연기(3) */
      if (i < 2) { g.fillStyle = 'rgba(255,240,210,.18)'; g.beginPath(); g.arc(716, 74, 46, 0, 7); g.fill(); g.fillStyle = i ? '#ffd9b0' : '#fff2d6'; g.beginPath(); g.arc(716, 74, 26, 0, 7); g.fill(); g.fillStyle = SKY[i][1][1]; g.beginPath(); g.arc(728, 66, 23, 0, 7); g.fill(); }
      else for (let k = 0; k < 9; k++) { const x = 60 + r() * 740, y = 120 + r() * 160, rad = 40 + r() * 70; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(40,10,14,.55)'); gr.addColorStop(1, 'rgba(40,10,14,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
      /* 먼 빌딩 → 가까운 빌딩 */
      const row = (base, hMin, hMax, col, lit, wMin, wMax) => { let x = -10; while (x < W) { const w = wMin + r() * (wMax - wMin), hh = hMin + r() * (hMax - hMin), top = base - hh; g.fillStyle = col; g.fillRect(Math.round(x), Math.round(top), Math.round(w), Math.round(hh + 30));
        if (r() < .3) { g.fillRect(Math.round(x + w / 2 - 1), Math.round(top - 14), 2, 14); g.fillStyle = i === 2 ? '#ff5a3a' : '#ff6a6a'; g.fillRect(Math.round(x + w / 2 - 1), Math.round(top - 16), 2, 2); }
        for (let yy = top + 6; yy < base; yy += 9) for (let xx = x + 4; xx < x + w - 5; xx += 7) if (r() < lit) { g.fillStyle = i === 2 && r() < .35 ? 'rgba(255,90,50,.85)' : r() < .5 ? 'rgba(255,214,120,.8)' : 'rgba(255,240,190,.55)'; g.fillRect(Math.round(xx), Math.round(yy), 3, 4); }
        x += w + 2 + r() * 8; } };
      row(372, 50, 150, CITY[i][0], .16, 30, 60); row(392, 30, 110, CITY[i][1], .22, 40, 80);
      /* 3페이즈: 건너편 빌딩에 경고등 · 연기 기둥 */
      if (i === 2) for (let k = 0; k < 3; k++) { const x = 140 + k * 260 + r() * 60; for (let j = 0; j < 14; j++) { const yy = 330 - j * 18, rad = 14 + j * 2.4; g.fillStyle = `rgba(30,12,16,${.42 - j * .025})`; g.beginPath(); g.arc(x + Math.sin(j * .8) * 10, yy, rad, 0, 7); g.fill(); } }
      /* 옥상 뒤 난간 */
      g.fillStyle = CITY[i][2]; g.fillRect(0, 396, W, 20);
      /* 물탱크(왼쪽 뒤) */
      g.fillStyle = '#3b3f55'; for (const lx of [26, 52, 78]) g.fillRect(lx, 330, 4, 70); g.fillStyle = '#5a6078'; rr(g, 16, 268, 74, 64, 6); g.fill(); g.fillStyle = '#6c738f'; g.fillRect(16, 280, 74, 4); g.fillRect(16, 310, 74, 4); g.fillStyle = '#4a5068'; g.fillRect(18, 268, 70, 6);
      g.fillStyle = '#c8cde0'; g.font = `bold 9px ${FONT}`; g.textAlign = 'center'; g.fillText('지력상사', 53, 300);
      /* 안테나 · 접시 */
      g.strokeStyle = '#2c2f40'; g.lineWidth = 2; g.beginPath(); g.moveTo(640, 400); g.lineTo(640, 290); g.moveTo(628, 318); g.lineTo(652, 318); g.moveTo(632, 340); g.lineTo(648, 340); g.stroke();
      g.fillStyle = '#585e78'; g.beginPath(); g.ellipse(586, 372, 18, 12, -.5, 0, 7); g.fill(); g.fillStyle = '#3a3f55'; g.fillRect(584, 378, 4, 22);
      /* 지력상사 간판(뒤 왼쪽, 철골 위) */
      g.fillStyle = '#23242f'; for (const sx of [134, 214, 294, 374]) g.fillRect(sx, 340, 5, 60); g.strokeStyle = '#2f3140'; g.lineWidth = 2; g.beginPath(); for (let sx = 134; sx < 374; sx += 80) { g.moveTo(sx + 3, 398); g.lineTo(sx + 83, 342); g.moveTo(sx + 3, 342); g.lineTo(sx + 83, 398); } g.stroke();
      g.fillStyle = '#1b1c26'; rr(g, 118, 300, 280, 46, 4); g.fill(); g.strokeStyle = '#4a4c60'; g.lineWidth = 2; rr(g, 118, 300, 280, 46, 4); g.stroke();
      /* 옥상 바닥(원근 타일) */
      const fl = [['#4a4660', '#3c384f', '#2e2b3e'], ['#4e3f5a', '#3e3149', '#2e2436'], ['#4a2c34', '#3a2028', '#2a161c']][i];
      g.fillStyle = lin(g, 410, H, [[0, fl[0]], [1, fl[2]]]); g.fillRect(0, 410, W, H - 410);
      g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 1; for (let yy = 418, d = 6; yy < H; yy += d, d *= 1.32) { g.beginPath(); g.moveTo(0, Math.round(yy) + .5); g.lineTo(W, Math.round(yy) + .5); g.stroke(); }
      for (let k = -14; k <= 14; k++) { g.beginPath(); g.moveTo(W / 2 + k * 40, 410); g.lineTo(W / 2 + k * 92, H); g.stroke(); }
      g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(0, 410, W, 3);
      /* 바닥 앞 주의 띠 · 하단 안내 띠 */
      for (let x = 0; x < W; x += 24) { g.fillStyle = '#e8b830'; g.beginPath(); g.moveTo(x, 520); g.lineTo(x + 12, 520); g.lineTo(x + 4, 528); g.lineTo(x - 8, 528); g.fill(); }
      g.fillStyle = 'rgba(10,8,20,.78)'; g.fillRect(0, 528, W, 20);
      /* 실외기 2대(앞쪽 장식, 낮은 대비) */
      const ac = (x, y) => { g.fillStyle = '#7a8096'; rr(g, x, y, 70, 44, 4); g.fill(); g.fillStyle = '#5e6478'; g.beginPath(); g.arc(x + 46, y + 22, 15, 0, 7); g.fill(); g.strokeStyle = '#454a5c'; g.lineWidth = 2; for (let a = 0; a < 3; a++) { g.beginPath(); g.moveTo(x + 46, y + 22); g.lineTo(x + 46 + Math.cos(a * 2.1) * 13, y + 22 + Math.sin(a * 2.1) * 13); g.stroke(); } g.fillStyle = '#9097ad'; for (let k = 0; k < 4; k++) g.fillRect(x + 6, y + 8 + k * 8, 20, 3); };
      ac(170, 392); ac(474, 392);
      /* 환기구 */
      for (const vx of [270, 410, 560]) { g.fillStyle = '#5c6176'; g.fillRect(vx, 382, 14, 30); g.fillStyle = '#727892'; rr(g, vx - 5, 374, 24, 10, 3); g.fill(); }
      /* 앞 난간(낮은 대비) */
      g.fillStyle = 'rgba(160,168,196,.55)'; g.fillRect(0, 376, W - 130, 3); g.fillRect(0, 390, W - 130, 2); for (let x = 6; x < W - 130; x += 38) g.fillRect(x, 376, 3, 34);
      /* 계단실 · 퇴근 문(오른쪽) */
      g.fillStyle = '#585470'; g.fillRect(724, 312, 128, 178); g.fillStyle = '#6a6684'; g.fillRect(718, 304, 134, 12); g.fillStyle = '#48445e'; g.fillRect(724, 316, 128, 6);
      g.fillStyle = '#2a2838'; g.fillRect(752, 370, 72, 118); g.fillStyle = '#7c7898'; g.fillRect(748, 366, 80, 4); g.fillRect(748, 366, 4, 122); g.fillRect(824, 366, 4, 122);
      g.fillStyle = '#3a3a52'; g.fillRect(756, 374, 64, 114); g.fillStyle = '#46465e'; g.fillRect(760, 380, 26, 46); g.fillRect(790, 380, 26, 46); g.fillRect(760, 432, 56, 50);
      g.fillStyle = '#c8b070'; g.fillRect(808, 432, 6, 10);
      g.fillStyle = '#20202c'; rr(g, 750, 330, 76, 26, 4); g.fill(); g.strokeStyle = '#6a6a88'; g.lineWidth = 1.5; rr(g, 750, 330, 76, 26, 4); g.stroke();
    });
  }
  /* 간판 글자(따로 그려 깜빡임 · 3페이즈 일부 꺼짐) */
  function sign(on, ph) { return mk(280, 46, g => { const L = ['지', '력', '상', '사']; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold 30px ${FONT}`;
    L.forEach((ch, k) => { const x = 40 + k * 66, lit = on[k]; if (lit) { g.shadowColor = ph === 3 ? '#ff6a3a' : '#7af0ff'; g.shadowBlur = 12; g.fillStyle = ph === 3 ? '#ffb08a' : '#c8fbff'; } else { g.shadowBlur = 0; g.fillStyle = '#3a3c4c'; } g.fillText(ch, x, 24); });
    g.shadowBlur = 0; g.fillStyle = on.some(x => x) ? (ph === 3 ? '#ff7a4a' : '#7ae8ff') : '#333'; for (let k = 0; k < 14; k++) g.fillRect(10 + k * 19, 41, 4, 2); }); }

  /* ---------- 책상 기계(페이즈별 몸체) ---------- */
  /* 원점 = 보스 중심, 몸체 폭 w */
  function desk(ph, w) {
    const hw = w / 2, h = 160;
    return mk(w + 80, 260, g => {
      g.translate(hw + 40, 140);
      /* 의자 등받이(머리 뒤를 감싸는 높은 사장님 의자) */
      g.fillStyle = '#2e1c26'; rr(g, -70, -132, 140, 130, 26); g.fill(); g.fillStyle = '#4a2c3c'; rr(g, -60, -124, 120, 116, 20); g.fill();
      g.fillStyle = '#5a3848'; for (const x of [-40, 0, 40]) { g.beginPath(); g.arc(x, -96, 3, 0, 7); g.arc(x, -60, 3, 0, 7); g.fill(); } g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(-54, -118, 10, 100);
      g.fillStyle = ph === 3 ? '#d83a2a' : ph === 2 ? '#c8902a' : '#8a6a7a'; g.fillRect(-70, -134, 140, 4);
    }); }
  /* 책상 앞면(얼굴 앞에 그림) */
  function deskFront(ph, w) {
    const hw = w / 2;
    return mk(w + 80, 200, g => {
      g.translate(hw + 40, 80);
      /* 하부 기계 몸통 */
      g.fillStyle = ph === 3 ? '#3e2a36' : '#3c4258'; rr(g, -hw + 26, 40, w - 52, 30, 8); g.fill();
      g.fillStyle = ph === 3 ? '#5a3040' : '#565e7a'; g.fillRect(-hw + 30, 42, w - 60, 4);
      for (let x = -hw + 36; x < hw - 36; x += 22) { g.fillStyle = '#2a2e3e'; g.beginPath(); g.arc(x, 62, 2, 0, 7); g.fill(); }
      /* 추진기 2 */
      for (const s of [-1, 1]) { const x = s * (hw - 56); g.fillStyle = '#2c3042'; rr(g, x - 16, 62, 32, 18, 5); g.fill(); g.fillStyle = '#7a8098'; g.fillRect(x - 12, 76, 24, 5); g.fillStyle = '#9aa2bc'; g.fillRect(x - 16, 64, 32, 3); }
      /* 책상 판(나무) */
      g.fillStyle = '#5a341e'; rr(g, -hw + 8, -2, w - 16, 46, 6); g.fill();
      g.fillStyle = '#8a5530'; rr(g, -hw + 4, -10, w - 8, 14, 5); g.fill(); g.fillStyle = '#a86c40'; g.fillRect(-hw + 8, -9, w - 16, 3);
      g.fillStyle = '#6e4126'; for (const s of [-1, 1]) { rr(g, s > 0 ? hw - 92 : -hw + 18, 8, 74, 28, 4); g.fill(); g.fillStyle = '#d9b46a'; g.fillRect(s > 0 ? hw - 60 : -hw + 50, 20, 10, 3); g.fillStyle = '#6e4126'; }
      /* 가운데 패널(약점 덮개) */
      g.fillStyle = '#4a2a18'; rr(g, -40, 15, 80, 26, 5); g.fill(); g.strokeStyle = '#2a170c'; g.lineWidth = 2; rr(g, -40, 15, 80, 26, 5); g.stroke();
      /* 명패 */
      g.fillStyle = '#d4a84a'; rr(g, -36, 0, 72, 13, 3); g.fill(); g.fillStyle = '#7a5410'; g.fillRect(-36, 11, 72, 2); g.fillStyle = '#3a2408'; g.font = `bold 10px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('지부장 지피티', 0, 6.5);
      /* 2페이즈부터: 빨간 띠 · 리벳 */
      if (ph >= 2) { g.fillStyle = ph === 3 ? '#d83a2a' : '#c8902a'; g.fillRect(-hw + 8, 40, w - 16, 3); for (let x = -hw + 14; x < hw - 10; x += 26) { g.fillStyle = '#e8d8a0'; g.fillRect(x, 0, 2, 2); } }
    }); }

  /* ---------- 위험물 그림(2배, 판정 상자 크기 그대로) ---------- */
  const OUT = '#d8402e', OUT2 = '#ff9a3a';
  const sheet = (g, w, h, label, tint) => { g.fillStyle = tint || '#fff8ea'; rr(g, 1.5, 1.5, w - 3, h - 3, 2); g.fill(); g.lineWidth = 2.4; g.strokeStyle = OUT; rr(g, 1.5, 1.5, w - 3, h - 3, 2); g.stroke(); g.fillStyle = '#b9ad94'; for (let y = 7; y < h - 4; y += 4) g.fillRect(5, y, w - 10, 1.4); if (label) { g.fillStyle = OUT; g.font = `bold ${Math.min(9, h / 2.6)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, w / 2, h / 2 + .5); } };
  function sprites() {
    const S = {};
    S.report = mk(40, 30, g => { g.fillStyle = '#e8dcc4'; rr(g, 4, 5, 34, 23, 2); g.fill(); g.strokeStyle = OUT2; g.lineWidth = 1.5; rr(g, 4, 5, 34, 23, 2); g.stroke(); g.translate(0, 0); sheet(g, 36, 26, '보고서'); });
    S.paper = mk(34, 24, g => sheet(g, 34, 24, '회의록'));
    S.paper2 = mk(34, 24, g => sheet(g, 34, 24, '견적서', '#fff2e0'));
    S.copy = mk(26, 18, g => sheet(g, 26, 18, '수정', '#eef0f6'));
    S.stapler = mk(30, 16, g => { g.fillStyle = '#2a2a34'; rr(g, 1, 8, 28, 7, 2); g.fill(); g.fillStyle = OUT; rr(g, 2, 2, 26, 7, 3); g.fill(); g.fillStyle = '#ff8a70'; g.fillRect(4, 3, 18, 2); g.strokeStyle = '#1a1a22'; g.lineWidth = 1.5; rr(g, 1, 2, 28, 13, 3); g.stroke(); });
    S.staple = mk(54, 22, g => { g.strokeStyle = '#c8ccd8'; g.lineWidth = 2.5; for (let k = 0; k < 6; k++) { const x = 4 + k * 8.5; g.beginPath(); g.moveTo(x, 21); g.lineTo(x + 3, 6 + (k % 2) * 4); g.lineTo(x + 6, 21); g.stroke(); } g.strokeStyle = OUT; g.lineWidth = 1.5; g.beginPath(); g.moveTo(1, 21); g.lineTo(53, 21); g.stroke(); });
    S.cup = mk(20, 22, g => { g.fillStyle = '#fffaf0'; rr(g, 2, 4, 14, 17, 2); g.fill(); g.fillStyle = '#6b3f1e'; g.fillRect(3, 5, 12, 4); g.strokeStyle = '#fffaf0'; g.lineWidth = 2.5; g.beginPath(); g.arc(16, 12, 3.5, -1.4, 1.4); g.stroke(); g.strokeStyle = OUT; g.lineWidth = 1.6; rr(g, 2, 4, 14, 17, 2); g.stroke(); });
    S.puddle = mk(112, 20, g => { g.fillStyle = 'rgba(92,52,24,.9)'; g.beginPath(); g.ellipse(56, 12, 54, 7, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(150,96,52,.9)'; g.beginPath(); g.ellipse(48, 10, 30, 3, 0, 0, 7); g.fill(); g.strokeStyle = OUT2; g.lineWidth = 1.5; g.beginPath(); g.ellipse(56, 12, 54, 7, 0, 0, 7); g.stroke(); });
    S.meet = mk(46, 46, g => { g.fillStyle = '#f2c040'; g.beginPath(); g.moveTo(23, 4); g.quadraticCurveTo(38, 6, 38, 26); g.lineTo(42, 34); g.lineTo(4, 34); g.lineTo(8, 26); g.quadraticCurveTo(8, 6, 23, 4); g.fill(); g.strokeStyle = OUT; g.lineWidth = 2.4; g.stroke(); g.fillStyle = '#a8701a'; g.beginPath(); g.arc(23, 38, 5, 0, 7); g.fill(); g.fillStyle = '#7a4a0a'; g.font = `bold 9px ${FONT}`; g.textAlign = 'center'; g.fillText('회의', 23, 25); });
    S.missile = mk(34, 18, g => { g.fillStyle = '#fff2dc'; rr(g, 4, 4, 24, 10, 5); g.fill(); g.fillStyle = OUT; g.beginPath(); g.moveTo(28, 3); g.lineTo(34, 9); g.lineTo(28, 15); g.fill(); g.fillStyle = '#8a8fa8'; g.beginPath(); g.moveTo(4, 4); g.lineTo(0, 0); g.lineTo(0, 6); g.fill(); g.beginPath(); g.moveTo(4, 14); g.lineTo(0, 18); g.lineTo(0, 12); g.fill(); g.strokeStyle = OUT; g.lineWidth = 1.6; rr(g, 4, 4, 24, 10, 5); g.stroke(); g.fillStyle = OUT; g.font = `bold 7px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('긴급', 16, 9.5); });
    S.stack = mk(46, 36, g => { for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? '#f6ecd6' : '#fffaf0'; g.fillRect(3 + (k % 2), 6 + k * 7, 40, 7); } g.strokeStyle = '#8a5a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(23, 4); g.lineTo(23, 35); g.moveTo(3, 20); g.lineTo(43, 20); g.stroke(); g.strokeStyle = OUT; g.lineWidth = 2.4; g.strokeRect(2, 5, 42, 30); g.fillStyle = OUT; g.font = `bold 8px ${FONT}`; g.textAlign = 'center'; g.fillText('서류', 33, 15); });
    S.bullet = mk(20, 16, g => { g.fillStyle = '#ff6a3a'; g.beginPath(); g.ellipse(10, 8, 9, 7, 0, 0, 7); g.fill(); g.fillStyle = '#fff1c8'; g.beginPath(); g.ellipse(10, 8, 5.5, 4, 0, 0, 7); g.fill(); g.fillStyle = OUT; g.font = `bold 8px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', 10, 8.5); g.strokeStyle = '#8a1a10'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(10, 8, 9, 7, 0, 0, 7); g.stroke(); });
    S.bomb = mk(24, 24, g => { g.fillStyle = '#2a2a3a'; g.beginPath(); g.arc(12, 14, 9, 0, 7); g.fill(); g.fillStyle = '#fffaf0'; g.fillRect(5, 11, 14, 5); g.fillStyle = OUT; g.font = `bold 5px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('야근', 12, 13.8); g.strokeStyle = '#c89a4a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(12, 5); g.quadraticCurveTo(16, 1, 19, 3); g.stroke(); g.strokeStyle = OUT; g.lineWidth = 1.6; g.beginPath(); g.arc(12, 14, 9, 0, 7); g.stroke(); });
    S.printer = mk(60, 30, g => { g.fillStyle = '#d8dbe6'; rr(g, 6, 4, 48, 18, 4); g.fill(); g.fillStyle = '#9aa0b6'; g.fillRect(10, 8, 40, 4); g.fillStyle = '#fffaf0'; g.fillRect(14, 0, 32, 6); g.fillStyle = '#2a2a34'; for (const lx of [12, 22, 36, 46]) g.fillRect(lx, 22, 4, 7); g.fillStyle = '#ff4a3a'; g.fillRect(46, 14, 4, 3); g.fillStyle = '#4aff8a'; g.fillRect(40, 14, 4, 3); g.strokeStyle = OUT; g.lineWidth = 2; rr(g, 6, 4, 48, 18, 4); g.stroke(); });
    S.drone = mk(64, 26, g => { g.fillStyle = '#3a3f55'; rr(g, 20, 8, 24, 12, 4); g.fill(); g.fillStyle = '#ffcf4a'; g.fillRect(29, 12, 6, 4); g.strokeStyle = '#2a2e40'; g.lineWidth = 3; g.beginPath(); g.moveTo(20, 12); g.lineTo(6, 6); g.moveTo(44, 12); g.lineTo(58, 6); g.stroke(); g.fillStyle = '#8a90a8'; for (const px of [6, 58]) { g.fillRect(px - 9, 3, 18, 2); } g.fillStyle = '#2a2e40'; g.fillRect(30, 20, 4, 6); });
    S.stampTop = mk(104, 74, g => { g.fillStyle = '#7a2a1c'; rr(g, 40, 0, 24, 40, 8); g.fill(); g.fillStyle = '#a83a26'; g.fillRect(44, 4, 6, 30); g.fillStyle = '#5a1c12'; rr(g, 14, 38, 76, 16, 4); g.fill(); g.fillStyle = '#c8402e'; rr(g, 6, 52, 92, 20, 4); g.fill(); g.strokeStyle = '#3a0c06'; g.lineWidth = 2; rr(g, 6, 52, 92, 20, 4); g.stroke(); g.fillStyle = '#ffd8c8'; g.font = `bold 13px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('결 재', 52, 62.5); });
    S.mark = mk(104, 30, g => { g.strokeStyle = 'rgba(210,40,30,.85)'; g.lineWidth = 4; g.beginPath(); g.ellipse(52, 15, 46, 12, 0, 0, 7); g.stroke(); g.fillStyle = 'rgba(210,40,30,.85)'; g.font = `bold 16px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('결재', 52, 16); });
    S.boom = mk(92, 46, g => { g.fillStyle = '#ffd24a'; g.beginPath(); for (let k = 0; k < 16; k++) { const a = Math.PI + k / 15 * Math.PI, rad = k % 2 ? 26 : 44; g.lineTo(46 + Math.cos(a) * rad, 44 + Math.sin(a) * rad); } g.fill(); g.fillStyle = '#ff7a3a'; g.beginPath(); for (let k = 0; k < 12; k++) { const a = Math.PI + k / 11 * Math.PI, rad = k % 2 ? 14 : 26; g.lineTo(46 + Math.cos(a) * rad, 44 + Math.sin(a) * rad); } g.fill(); g.fillStyle = '#7a1a0a'; g.font = `bold 13px ${FONT}`; g.textAlign = 'center'; g.fillText('쾅!', 46, 38); });
    S.coffee = mk(24, 30, g => { g.fillStyle = '#fffaf0'; rr(g, 4, 8, 15, 19, 2); g.fill(); g.fillStyle = '#3fae5a'; g.fillRect(4, 14, 15, 6); g.fillStyle = '#fff'; g.font = `bold 5px ${FONT}`; g.textAlign = 'center'; g.fillText('♥', 11.5, 19); g.strokeStyle = '#fffaf0'; g.lineWidth = 2.5; g.beginPath(); g.arc(19, 17, 4, -1.4, 1.4); g.stroke(); g.strokeStyle = '#2a6a3a'; g.lineWidth = 1.2; rr(g, 4, 8, 15, 19, 2); g.stroke(); });
    /* 플레이어 탄 · 폭탄 */
    S.shot = mk(18, 13, g => { g.fillStyle = '#fffdf6'; rr(g, 1, 1, 16, 11, 1.5); g.fill(); g.strokeStyle = '#e8b830'; g.lineWidth = 1.6; rr(g, 1, 1, 16, 11, 1.5); g.stroke(); g.fillStyle = '#1aa6a0'; g.font = `bold 6.5px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('퇴근', 9, 7); }, 3);
    S.pbomb = mk(26, 26, g => { g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(13, 14, 10, 0, 7); g.fill(); g.strokeStyle = '#e8b830'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#1aa6a0'; g.font = `bold 6px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('퇴근', 13, 14.5); g.strokeStyle = '#d23a2e'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(13, 4); g.quadraticCurveTo(18, 0, 21, 2); g.stroke(); });
    S.approve = mk(120, 120, g => { g.translate(60, 60); g.rotate(-.18); g.strokeStyle = '#d23a2e'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 52, 0, 7); g.stroke(); g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 43, 0, 7); g.stroke(); g.fillStyle = '#d23a2e'; g.font = `bold 22px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('퇴근', 0, -9); g.font = `bold 15px ${FONT}`; g.fillText('승인', 0, 15); });
    return S; }

  /* ---------- HUD 아이콘(도트) ---------- */
  const HEART = ['..XX.XX..', '.XhhXrrX.', 'XhhrrrrrX', 'XrrrrrrrX', 'XrrrrrrrX', '.XrrrrrX.', '..XrrrX..', '...XrX...', '....X....'];
  const BOMB = ['....yy.', '...y...', '..XXX..', '.XwwwX.', 'XwttwwX', 'XwwwwwX', '.XwwwX.', '..XXX..'];
  const icon = (rows, pal, s) => { const c = document.createElement('canvas'); c.width = rows[0].length * s; c.height = rows.length * s; const g = c.getContext('2d');
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x * s, y * s, s, s); } })); return c.toDataURL(); };
  const icons = () => ({ heart: icon(HEART, { X: '#3a0e14', r: '#e8433a', h: '#ffb0a0' }, 3), heartE: icon(HEART, { X: '#3a2a40', r: '#4a3a55', h: '#5a4a66' }, 3), heartG: icon(HEART, { X: '#0e3a1a', r: '#4ad86a', h: '#c0ffd0' }, 3),
    bomb: icon(BOMB, { X: '#2a2236', w: '#fff6dc', t: '#1aa6a0', y: '#e8b830' }, 3), bombE: icon(BOMB, { X: '#3a3048', w: '#4a405a', t: '#4a405a', y: '#4a405a' }, 3) });

  return { W, H, G, K, mk, rr, bg, sign, desk, deskFront, sprites, icons, FONT };
})();
