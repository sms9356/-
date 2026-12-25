add({ id: 'wipe', name: '화이트보드 지우기', cmd: '회의 낙서를 싹 지워라 · 빨간 칸은 건드리지 마라', hint: '마우스를 누른 채 문지르기 · “지우지 마시오” 칸을 지우면 실패', boss: '회의실 보드 좀 지우게. 내 메모는 빼고.', time: WIPE_CONFIG.BASE_TIME, lv: 1, icon: '🧽',
  setup(root, c) {
    /* v4.2 remaster: 회의 시안 5종(셔플 백) · 실제 글씨 레이어를 destination-out으로 지움 · 진행률은 남은 글씨 픽셀 기준 · 보호 메모는 별도 레이어와 손상 격자.
       규칙은 그대로: 일반 글씨 97% 이상 지우면 성공, "지우지 마시오" 칸을 문지르면 실패. */
    if (!document.getElementById('wp-css')) document.head.append(h('style', { id: 'wp-css' }, WIPE_CSS));
    const CFG = WIPE_CONFIG, G = WIPE_GEO, M = WIPE_MARK, LW = 852, LH = 548, R = CFG.RES, TW = LW * R, TH = LH * R;
    const design = selectWipeDesign(), dens = CFG.RANDOM_INK_DENSITY ? rand(CFG.INK_DENSITY_MIN, CFG.INK_DENSITY_MAX) : 1, IM = wipeImgs();
    const mk = cls => { const cv = h('canvas', { class: 'wp-cv wp-' + cls, width: TW, height: TH }); return [cv, cv.getContext('2d', cls === 'ink' || cls === 'prot' ? { willReadFrequently: true } : undefined)]; };
    const [bgC, bg] = mk('bg'), [inkC, ink] = mk('ink'), [prC, pr] = mk('prot'), [topC, top] = mk('top'), [fxC, fx] = mk('fx');
    /* HUD · 아이템 바(DOM, 기존 HUD 위치) */
    const pctEl = h('span', null, '100'), barEl = h('u'), dmgBar = h('u'), dmgEl = h('p', { class: 'wp-dmg' }, '중요 메모 손상 ', h('i', null, dmgBar));
    const hud = h('div', { class: 'wp-hud' }, h('b', null, '남은 낙서 ', pctEl, '%'), h('i', { class: 'wp-pbar' }, barEl), dmgEl);
    const nameEl = h('small', null, '');
    const btns = {};
    const bar = h('div', { class: 'wp-bar' }, h('div', { class: 'wp-lab' }, h('b', null, '사용할 아이템 ▶'), nameEl),
      ...WIPE_TOOL_IDS.map(k => (btns[k] = h('button', { type: 'button', class: 'wp-tool', 'aria-label': WIPE_TOOLS[k].name, onpointerdown: e => { e.preventDefault(); e.stopPropagation(); setTool(k, true); } },
        h('img', { src: WIPE_TOOL_IMG[k].src, alt: '', draggable: 'false' }), h('b', null, WIPE_TOOLS[k].name.replace('화이트보드 ', '')), h('i', null, WIPE_TOOLS[k].key)))));
    const doneEl = h('div', { class: 'wp-done' }, h('b', null, '청소 완료!'), h('small', null, design.name + ' 보드를 깨끗하게 지웠습니다'));
    root.append(bgC, inkC, prC, topC, fxC, hud, bar, doneEl);

    /* ---------- 회의 내용 변수 ---------- */
    const staffAll = (() => { try { return Object.entries(STAFF).filter(([n]) => n !== '지피티').map(([n, v]) => `${n} ${v.rank}`); } catch (e) { return WIPE_STAFF_FALLBACK.slice(); } })();
    const teams = (() => { try { return ['총무팀', '영업팀', '개발팀'].map(t => { const mem = Object.entries(STAFF).filter(([, v]) => v.team === t); const lead = mem.find(([, v]) => v.rank === '팀장'); return { team: t, lead: lead ? lead[0] + ' 팀장' : '', mem: mem.filter(m => m !== lead).map(([n, v]) => `${n} ${v.rank}`) }; }); } catch (e) { return [{ team: '총무팀', lead: '한아련 팀장', mem: ['메루 대리', '모나양 사원'] }, { team: '영업팀', lead: '라무 팀장', mem: ['목츄리 대리', '이투 사원'] }, { team: '개발팀', lead: '김병살 팀장', mem: ['싱유 대리', '김쿼카 사원'] }]; } })();
    const DOW = ['일', '월', '화', '수', '목', '금', '토'];
    const day = (() => { const dt = new Date(2026, irand(0, 11), irand(1, 28)); while (dt.getDay() === 0 || dt.getDay() === 6) dt.setDate(dt.getDate() + 1); return dt; })();
    const month = day.getMonth() + 1;
    const V = { dens, month, teams, staff: staffAll,
      pickCol: () => pick([M.B, M.B, M.G, M.R, M.K]),
      fill: s => String(s).replace(/\{n\}/g, () => pick(staffAll)).replace(/\{p\}/g, () => irand(5, 35)).replace(/\{d\}/g, () => `${month}/${irand(2, 28)}`).replace(/\{m(\d)\}/g, (_, k) => (month + +k - 1) % 12 + 1).replace(/\{m\}/g, month).replace(/\{k\}/g, () => irand(2, 15)).replace(/\{c\}/g, () => pick(WIPE_CLIENTS)) };
    /* 칸 배치: 3열×2행, 보호 칸 1개(시안별 후보 좌표) + 회의 블록 5개 */
    const pc = CFG.RANDOM_PROTECTED_ZONE ? pick(design.protCells) : design.protCells[0];
    const cells = []; for (let r = 0; r < 2; r++) for (let q = 0; q < 3; q++) if (q !== pc[0] || r !== pc[1]) cells.push([q, r]);
    const blocks = (CFG.RANDOM_NOTE_LAYOUT ? shuffle(design.blocks.slice()) : design.blocks.slice()).slice(0, cells.length);
    const cellRect = (q, r, pad) => [G.GX + q * G.CW + pad, G.GY + r * G.CH + pad, G.CW - pad * 2, G.CH - pad * 2];
    const [PX, PY, PW, PH] = cellRect(pc[0], pc[1], 8);
    const PIN = [PX + 3, PY + 3, PW - 6, PH - 6];          // 손상 판정 범위 = 빨간 점선 안쪽
    const SAFE = 18;                                         // 일반 글씨는 보호 칸에서 18 이상 떨어뜨림(가장 작은 도구로 안전하게 지울 수 있게)
    /* 고정 장식 위치 */
    const hit = (a, b) => a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];
    const protPad = [PX - 22, PY - 22, PW + 44, PH + 44];
    const postSpots = shuffle([[764, 228], [764, 302], [60, 384], [452, 392], [690, 388]]).filter(([x, y]) => !hit([x - 4, y - 4, 64, 60], protPad)).slice(0, dens > .93 ? 2 : 1);
    const posts = postSpots.map(([x, y]) => ({ x, y, rot: rand(-.1, .1), p: pick(WIPE_POSTITS) }));
    const mags = shuffle(WIPE_MAGNETS.slice()).slice(0, 3);
    const decor = [[G.BX0 + 8, G.BY0 + 6, 124, 30], ...posts.map(p => [p.x + 3, p.y + 3, 48, 44]), [G.BX1 - 9, 107, 20, 82]];

    /* ---------- LAYER 01~03 · 05 · 07: 회의실 · 프레임 · 깨끗한 보드 · 보호 칸 테두리 (한 번만 그림) ---------- */
    bg.setTransform(R, 0, 0, R, 0, 0);
    { const g = bg;
      let gr = g.createLinearGradient(0, 0, 0, LH); gr.addColorStop(0, '#d6cfc1'); gr.addColorStop(.75, '#cdc4b3'); gr.addColorStop(1, '#c2b8a6'); g.fillStyle = gr; g.fillRect(0, 0, LW, LH);
      g.fillStyle = 'rgba(255,255,255,.06)'; for (let x = 0; x < LW; x += 24) for (let y = 20; y < 460; y += 24) { g.fillRect(x + 10, y + 6, 4, 1); g.fillRect(x + 11.5, y + 4.5, 1, 4); }
      g.fillStyle = 'rgba(80,60,40,.06)'; for (let x = 120; x < LW; x += 210) g.fillRect(x, 16, 1.5, 440);
      g.fillStyle = '#b4ab9b'; g.fillRect(0, 0, LW, 14); g.fillStyle = '#9f9686'; g.fillRect(0, 13, LW, 2);
      for (const lx of [250, 602]) { const rg = g.createRadialGradient(lx, 14, 4, lx, 30, 210); rg.addColorStop(0, 'rgba(255,250,232,.55)'); rg.addColorStop(1, 'rgba(255,250,232,0)'); g.fillStyle = rg; g.fillRect(lx - 220, 14, 440, 240);
        g.fillStyle = '#8d8a84'; g.fillRect(lx - 104, 1, 208, 12); gr = g.createLinearGradient(0, 3, 0, 12); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#ece6d2'); g.fillStyle = gr; g.fillRect(lx - 98, 3, 196, 8); }
      /* 왼쪽 창문 블라인드(저녁 하늘) */
      gr = g.createLinearGradient(0, 40, 0, 430); gr.addColorStop(0, '#3d4f86'); gr.addColorStop(.6, '#c77a6a'); gr.addColorStop(1, '#f0b479'); g.fillStyle = gr; g.fillRect(0, 34, 30, 400);
      for (let y = 36; y < 432; y += 9) { gr = g.createLinearGradient(0, y, 0, y + 7); gr.addColorStop(0, '#eae6dc'); gr.addColorStop(1, '#bdb6a8'); g.fillStyle = gr; g.fillRect(0, y, 30, 6.5); }
      g.fillStyle = '#7d7466'; g.fillRect(28, 30, 5, 408);
      /* 오른쪽 액자 · 시계 */
      g.fillStyle = '#6b4a2b'; g.fillRect(824, 150, 40, 120); g.fillStyle = '#9bb4c9'; g.fillRect(829, 156, 30, 108); g.fillStyle = '#6f8aa6'; g.fillRect(829, 220, 30, 44); g.fillStyle = '#e8ecef'; for (let i = 0; i < 4; i++) g.fillRect(833 + i * 6, 196 - i * 9, 4, 24 + i * 9);
      g.fillStyle = '#3a3a3e'; g.beginPath(); g.arc(838, 34, 19, 0, 7); g.fill(); g.fillStyle = '#f7f5ee'; g.beginPath(); g.arc(838, 34, 15.5, 0, 7); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(838, 34); g.lineTo(838, 23); g.moveTo(838, 34); g.lineTo(830, 37); g.stroke();
      /* 아래 목재 벽판 */
      gr = g.createLinearGradient(0, 452, 0, LH); gr.addColorStop(0, '#8d5d38'); gr.addColorStop(1, '#6a4126'); g.fillStyle = gr; g.fillRect(0, 452, LW, LH - 452);
      g.strokeStyle = 'rgba(40,20,8,.25)'; g.lineWidth = 1; for (let y = 462; y < LH; y += 7) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= LW; x += 40) g.lineTo(x, y + Math.sin(x * .02 + y) * 1.4); g.stroke(); }
      g.fillStyle = '#a4774f'; g.fillRect(0, 448, LW, 6); g.fillStyle = '#5a361f'; g.fillRect(0, 454, LW, 2);
      /* 화분(왼쪽 아래) */
      g.fillStyle = '#2f6b3f'; for (let i = 0; i < 9; i++) { g.save(); g.translate(18, 470); g.rotate(-1.1 + i * .3); g.beginPath(); g.ellipse(0, -34, 7, 30, 0, 0, 7); g.fill(); g.restore(); }
      g.fillStyle = '#3f8a52'; for (let i = 0; i < 6; i++) { g.save(); g.translate(18, 470); g.rotate(-.8 + i * .32); g.beginPath(); g.ellipse(0, -28, 4, 22, 0, 0, 7); g.fill(); g.restore(); }
      /* 화이트보드: 그림자 → 알루미늄 테 → 안쪽 홈 → 표면 */
      g.save(); g.shadowColor = 'rgba(30,20,10,.35)'; g.shadowBlur = 16; g.shadowOffsetY = 6; g.fillStyle = '#9aa1aa'; g.beginPath(); g.roundRect(G.FX0, G.FY0, G.FX1 - G.FX0, G.FY1 - G.FY0, 9); g.fill(); g.restore();
      gr = g.createLinearGradient(0, G.FY0, 0, G.FY1); gr.addColorStop(0, '#eef1f4'); gr.addColorStop(.08, '#b8bec7'); gr.addColorStop(.5, '#d7dbe1'); gr.addColorStop(.92, '#a5acb6'); gr.addColorStop(1, '#7c838e');
      g.fillStyle = gr; g.beginPath(); g.roundRect(G.FX0, G.FY0, G.FX1 - G.FX0, G.FY1 - G.FY0, 9); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1; g.beginPath(); g.roundRect(G.FX0 + 1.5, G.FY0 + 1.5, G.FX1 - G.FX0 - 3, G.FY1 - G.FY0 - 3, 8); g.stroke();
      g.fillStyle = '#6f7680'; g.fillRect(G.BX0 - 3, G.BY0 - 3, G.BX1 - G.BX0 + 6, G.BY1 - G.BY0 + 6);
      gr = g.createLinearGradient(0, G.BY0, 0, G.BY1); gr.addColorStop(0, '#fdfdfc'); gr.addColorStop(1, '#eef0f2'); g.fillStyle = gr; g.fillRect(G.BX0, G.BY0, G.BX1 - G.BX0, G.BY1 - G.BY0);
      g.save(); g.beginPath(); g.rect(G.BX0, G.BY0, G.BX1 - G.BX0, G.BY1 - G.BY0); g.clip();
      for (const [x, w, a] of [[170, 120, .5], [330, 40, .35], [600, 160, .4]]) { gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x, G.BY0); g.lineTo(x + w, G.BY0); g.lineTo(x + w - 140, G.BY1); g.lineTo(x - 140, G.BY1); g.fill(); }
      g.globalAlpha = .05; for (let i = 0; i < 14; i++) { const x = rand(G.BX0 + 30, G.BX1 - 80), y = rand(G.BY0 + 20, G.BY1 - 20); WP.path(g, [[x, y], [x + rand(20, 70), y + rand(-6, 6)], [x + rand(40, 90), y + rand(-10, 10)]], pick(['#2a3a66', '#333']), rand(2, 6)); }
      g.globalAlpha = 1;
      gr = g.createLinearGradient(0, G.BY0, 0, G.BY0 + 10); gr.addColorStop(0, 'rgba(60,70,90,.22)'); gr.addColorStop(1, 'rgba(60,70,90,0)'); g.fillStyle = gr; g.fillRect(G.BX0, G.BY0, G.BX1 - G.BX0, 10);
      g.restore();
      for (const [x, y] of [[G.FX0, G.FY0], [G.FX1 - 16, G.FY0], [G.FX0, G.FY1 - 16], [G.FX1 - 16, G.FY1 - 16]]) { gr = g.createLinearGradient(x, y, x + 16, y + 16); gr.addColorStop(0, '#5a6069'); gr.addColorStop(1, '#2c3036'); g.fillStyle = gr; g.beginPath(); g.roundRect(x, y, 16, 16, 5); g.fill(); }
      for (const cx of [300, 552]) { gr = g.createLinearGradient(0, G.FY0 - 10, 0, G.FY0 + 8); gr.addColorStop(0, '#4a4f57'); gr.addColorStop(1, '#23262b'); g.fillStyle = gr; g.beginPath(); g.roundRect(cx - 16, G.FY0 - 9, 32, 17, 3); g.fill(); g.fillStyle = '#9aa0a8'; g.fillRect(cx - 10, G.FY0 - 5, 20, 3); }
      /* 마커 받침대 + 마커(장식) */
      gr = g.createLinearGradient(0, G.FY1, 0, G.FY1 + 16); gr.addColorStop(0, '#dfe3e8'); gr.addColorStop(.5, '#aab1ba'); gr.addColorStop(1, '#6d747e'); g.fillStyle = gr; g.beginPath(); g.roundRect(G.FX0 + 26, G.FY1 - 2, G.FX1 - G.FX0 - 52, 16, 4); g.fill();
      const mx0 = [140, 196, 252, 600]; ['#1d4cab', '#cc2f28', '#1d7c47', '#22262e'].forEach((col, i) => { const x = mx0[i] + rand(-8, 8), y = G.FY1 - 4; g.fillStyle = '#f2f2ee'; g.beginPath(); g.roundRect(x, y, 46, 8, 3); g.fill(); g.fillStyle = col; g.beginPath(); g.roundRect(x + 30, y - .5, 16, 9, 3); g.fill(); g.fillRect(x + 4, y + 2, 18, 4); });
      /* 보호 칸: 연분홍 바탕 + 빨간 점선 */
      g.fillStyle = 'rgba(255,92,92,.1)'; g.fillRect(PX, PY, PW, PH);
      g.strokeStyle = '#d4362e'; g.lineWidth = 2.6; g.setLineDash([9, 6]); g.strokeRect(PX, PY, PW, PH); g.setLineDash([]);
    }

    /* ---------- LAYER 05 위쪽: 지울 수 없는 고정 장식(로고 스티커 · 포스트잇 · 자석) ---------- */
    top.setTransform(R, 0, 0, R, 0, 0);
    { const g = top;
      g.save(); g.shadowColor = 'rgba(0,0,0,.18)'; g.shadowBlur = 3; g.shadowOffsetY = 1.5; g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(G.BX0 + 8, G.BY0 + 6, 124, 30, 4); g.fill(); g.restore();
      const lx = G.BX0 + 14, ly = G.BY0 + 11; g.fillStyle = '#c9a24a'; g.fillRect(lx, ly + 17, 24, 3); g.fillStyle = '#22355f'; g.fillRect(lx + 2, ly + 7, 6, 10); g.fillRect(lx + 9, ly + 2, 7, 15); g.fillRect(lx + 17, ly + 5, 6, 12);
      g.fillStyle = '#ecd696'; for (const [x, y] of [[lx + 3.5, ly + 9], [lx + 11, ly + 5], [lx + 11, ly + 10], [lx + 18.5, ly + 8]]) g.fillRect(x, y, 2, 2);
      g.fillStyle = '#22355f'; g.font = "800 14px 'IBM Plex Sans KR','Malgun Gothic',sans-serif"; g.fillText('지력상사', lx + 30, ly + 12); g.fillStyle = '#8a7f70'; g.font = "700 6.5px 'IBM Plex Sans KR','Malgun Gothic',sans-serif"; g.fillText('JIRYEOK CORPORATION', lx + 30, ly + 20);
      posts.forEach(p => { g.save(); g.translate(p.x + 27, p.y + 25); g.rotate(p.rot); g.shadowColor = 'rgba(0,0,0,.22)'; g.shadowBlur = 5; g.shadowOffsetY = 2; g.fillStyle = p.p[1]; g.fillRect(-27, -25, 54, 50); g.shadowColor = 'transparent';
        const sg = g.createLinearGradient(0, -25, 0, 25); sg.addColorStop(0, 'rgba(255,255,255,.25)'); sg.addColorStop(1, 'rgba(0,0,0,.06)'); g.fillStyle = sg; g.fillRect(-27, -25, 54, 50);
        p.p[0].split('\n').forEach((ln, i, a) => WP.text(g, ln, 0, 6 + (i - (a.length - 1) / 2) * 15, ln === '☺' ? 30 : 15, '#7a2b2b', 'center', 48));
        g.fillStyle = WIPE_MAGNETS[0]; g.beginPath(); g.arc(0, -22, 4, 0, 7); g.fill(); g.restore(); });
      mags.forEach((col, i) => { const x = G.BX1 + 2, y = 118 + i * 30; g.save(); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 4; g.shadowOffsetY = 2; const mg = g.createRadialGradient(x - 3, y - 3, 1, x, y, 10); mg.addColorStop(0, '#fff'); mg.addColorStop(.25, col); mg.addColorStop(1, col); g.fillStyle = mg; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.restore(); });
    }

    /* ---------- LAYER 04 · 06: 지울 수 있는 회의 글씨 · 지부장 중요 메모 ---------- */
    let ready = false, total = 1, left = 1, tileN = null, TS = 32, TXN = Math.ceil(TW / TS), TYN = Math.ceil(TH / TS), dmgGrid = null, dmgCells = 1, dmgHit = 0;
    const countTiles = (x0, y0, x1, y1) => {
      const tx0 = Math.max(0, Math.floor(x0 / TS)), ty0 = Math.max(0, Math.floor(y0 / TS)), tx1 = Math.min(TXN - 1, Math.floor((x1 - 1) / TS)), ty1 = Math.min(TYN - 1, Math.floor((y1 - 1) / TS));
      if (tx1 < tx0 || ty1 < ty0) return;
      const X = tx0 * TS, Y = ty0 * TS, Wd = Math.min(TW, (tx1 + 1) * TS) - X, Hd = Math.min(TH, (ty1 + 1) * TS) - Y, data = ink.getImageData(X, Y, Wd, Hd).data, A = CFG.INK_ALPHA_MIN;
      for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
        let n = 0; const sx = tx * TS - X, sy = ty * TS - Y, ex = Math.min(sx + TS, Wd), ey = Math.min(sy + TS, Hd);
        for (let y = sy; y < ey; y++) { let o = (y * Wd + sx) * 4 + 3; for (let x = sx; x < ex; x++, o += 4) if (data[o] >= A) n++; }
        const k = ty * TXN + tx; left += n - tileN[k]; tileN[k] = n;
      }
    };
    const build = () => {
      if (c.over || !root.isConnected) return;
      ink.setTransform(R, 0, 0, R, 0, 0); pr.setTransform(R, 0, 0, R, 0, 0);
      const g = ink; g.globalAlpha = .94;
      /* 제목 줄: 회의 제목 · 날짜 */
      const ttl = V.fill(pick(design.titles)), tc = pick([M.B, M.B, M.K]);
      const tw = WP.text(g, ttl, 426, 104, 34, tc, 'center', 340); WP.under(g, 426 - tw / 2 - 6, 113, tw + 12, M.R, Math.random() < .5);
      WP.text(g, `'${String(day.getFullYear()).slice(2)}. ${month}. ${day.getDate()}. (${DOW[day.getDay()]})`, G.BX1 - 54, 98, 17, M.K, 'right');
      if (Math.random() < dens - .55) WP.star(g, 426 + tw / 2 + 24, 92, 9, M.R);
      /* 칸마다 블록 */
      blocks.forEach((b, i) => { const [x, y, w, hh] = cellRect(cells[i][0], cells[i][1], 12); g.save(); g.beginPath(); g.rect(x - 4, y - 4, w + 8, hh + 8); g.clip(); wipeBlock(g, b, x, y, w, hh, V); g.restore(); });
      /* 보호 칸 근처·장식 아래·보드 밖 글씨는 지움(안전 간격 보장) */
      g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
      g.fillRect(PX - SAFE, PY - SAFE, PW + SAFE * 2, PH + SAFE * 2); decor.forEach(r => g.fillRect(...r));
      g.fillRect(0, 0, LW, G.BY0 + 2); g.fillRect(0, G.BY1 - 2, LW, LH); g.fillRect(0, 0, G.BX0 + 2, LH); g.fillRect(G.BX1 - 2, 0, LW, LH);
      /* 마커가 마른 듯한 잔결 */
      g.globalAlpha = .22; for (let i = 0; i < 2600; i++) g.fillRect(rand(G.BX0, G.BX1), rand(G.BY0, G.BY1), rand(.6, 1.6), rand(.6, 1.2));
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      /* 지부장 중요 메모(별도 레이어) */
      { const q = pr, x = PX + 12, w = PW - 24; q.globalAlpha = .95;
        const t1 = WP.text(q, '※ 지우지 마시오!', PX + PW / 2, PY + 30, 25, M.R, 'center', PW - 20); WP.under(q, PX + PW / 2 - t1 / 2, PY + 37, t1, M.R);
        const items = [design.prot.head, ...shuffle(design.prot.items.filter(s => s !== design.prot.head)).slice(0, dens > .9 ? 2 : 1)].map(s => V.fill(s));
        const gap = Math.min(27, (PH - 52) / items.length);
        items.forEach((s, i) => { const y = PY + 62 + i * gap; WP.box(q, x, y - 12, 13, M.R, Math.random() < .4, M.R); WP.text(q, s, x + 20, y, 17, i ? '#9e1f1a' : M.R, 'left', w - 22); });
        if (Math.random() < .5) { const sx = PX + PW - 34, sy = PY + PH - 24; WP.ell(q, sx, sy, 22, 14, M.R, 2.4, .3); WP.text(q, pick(['승인', '확정', '긴급']), sx, sy + 6, 15, M.R, 'center'); } }
      /* 픽셀 집계 */
      tileN = new Int32Array(TXN * TYN); left = 0; countTiles(0, 0, TW, TH); total = Math.max(1, left);
      const gw = Math.ceil(PIN[2] / 2), gh = Math.ceil(PIN[3] / 2); dmgGrid = new Uint8Array(gw * gh); dmgCells = gw * gh; dmgHit = 0;
      ready = true; upd();
    };
    const safeBuild = () => { try { build(); } catch (e) { console.error('wipe build', e); } };
    if (document.fonts && document.fonts.check && document.fonts.check(`20px ${WIPE_FONT}`)) safeBuild(); else wipeFontLoad().then(safeBuild);

    /* ---------- 도구 · 지우기 ---------- */
    let tool = CFG.DEFAULT_TOOL, done = false, down = false, mx = 426, my = 260, lx = 0, ly = 0, carry = 0, still = 0, vx = 0, tilt = 0, press = 0, inBoard = false, speed = 0, wetT = 0, flash = 0, warnT = 0, removedT = 0;
    const path = [], fxp = [], wet = [], trail = [];
    const stampCv = {};
    const stampOf = k => {
      if (stampCv[k]) return stampCv[k];
      const T = WIPE_TOOLS[k], pad = 2, cw = (T.w + pad * 2) * R, ch = (T.h + pad * 2) * R, cv = document.createElement('canvas'); cv.width = Math.ceil(cw); cv.height = Math.ceil(ch); const q = cv.getContext('2d');
      const steps = 7, soft = T.soft * Math.min(T.w, T.h) / 2 * R;
      for (let i = 0; i < steps; i++) { const ins = soft * (1 - i / (steps - 1)); q.globalAlpha = i === steps - 1 ? 1 : 1 / steps; q.fillStyle = '#000'; q.beginPath();
        if (T.shape === 'circle') q.arc(cw / 2, ch / 2, Math.max(1, T.w / 2 * R - ins), 0, 7); else q.roundRect(pad * R + ins, pad * R + ins, Math.max(2, T.w * R - ins * 2), Math.max(2, T.h * R - ins * 2), Math.min(T.w, T.h) * R * .18); q.fill(); }
      return (stampCv[k] = cv);
    };
    const dirty = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 };
    const stamp = (x, y) => {
      const T = WIPE_TOOLS[tool], s = stampOf(tool), X = (x - T.w / 2 - 2) * R, Y = (y - T.h / 2 - 2) * R;
      ink.setTransform(1, 0, 0, 1, 0, 0); ink.globalCompositeOperation = 'destination-out'; ink.globalAlpha = T.strength; ink.drawImage(s, X, Y); ink.globalAlpha = 1; ink.globalCompositeOperation = 'source-over';
      dirty.x0 = Math.min(dirty.x0, X); dirty.y0 = Math.min(dirty.y0, Y); dirty.x1 = Math.max(dirty.x1, X + s.width); dirty.y1 = Math.max(dirty.y1, Y + s.height);
      /* 보호 메모: 실제로 문지른 칸만 손상으로 셈(마우스를 올리기만 하면 셈하지 않음) */
      const core = T.shape === 'circle' ? T.w / 2 * (1 - T.soft * .5) : 0, hw = T.w / 2 * (1 - T.soft * .5), hh = T.h / 2 * (1 - T.soft * .5);
      if (x + hw > PIN[0] && x - hw < PIN[0] + PIN[2] && y + hh > PIN[1] && y - hh < PIN[1] + PIN[3]) {
        pr.setTransform(1, 0, 0, 1, 0, 0); pr.globalCompositeOperation = 'destination-out'; pr.globalAlpha = T.strength; pr.drawImage(s, X, Y); pr.globalAlpha = 1; pr.globalCompositeOperation = 'source-over';
        const gw = Math.ceil(PIN[2] / 2), gh = Math.ceil(PIN[3] / 2); let nw = 0;
        for (let gy = Math.max(0, Math.floor((y - hh - PIN[1]) / 2)); gy < Math.min(gh, Math.ceil((y + hh - PIN[1]) / 2)); gy++) for (let gx = Math.max(0, Math.floor((x - hw - PIN[0]) / 2)); gx < Math.min(gw, Math.ceil((x + hw - PIN[0]) / 2)); gx++) {
          const cx = PIN[0] + gx * 2 + 1, cy = PIN[1] + gy * 2 + 1; if (core && (cx - x) ** 2 + (cy - y) ** 2 > core * core) continue;
          const k = gy * gw + gx; if (!dmgGrid[k]) { dmgGrid[k] = 1; dmgHit++; nw++; } }
        if (nw) { flash = 1; if (warnT <= 0) { snd.warn(); warnT = .45; } }
      }
    };
    const inside = (x, y) => x > G.BX0 - 6 && x < G.BX1 + 6 && y > G.BY0 - 6 && y < G.BY1 + 6;
    const strokeTo = (x, y) => {
      const T = WIPE_TOOLS[tool], sp = Math.max(3, Math.min(T.w, T.h) * .3); let dx = x - lx, dy = y - ly, L = Math.hypot(dx, dy);
      if (L < 1e-3) return; let t = sp - carry;
      while (t <= L) { const px = lx + dx * t / L, py = ly + dy * t / L; if (inside(px, py)) stamp(px, py); t += sp; }
      carry = L - (t - sp); lx = x; ly = y;
    };
    const setTool = (k, byUser) => {
      if (!WIPE_TOOLS[k]) return; tool = k; for (const id of WIPE_TOOL_IDS) btns[id].classList.toggle('on', id === k); nameEl.textContent = `${WIPE_TOOLS[k].name} · ${WIPE_TOOLS[k].key}`;
      if (byUser) snd.pick(); if (nz) nz.bp.frequency.setTargetAtTime(WIPE_TOOLS[k].snd, actx.currentTime, .03);
    };
    /* ---------- 소리(공통 음량·음소거 설정을 그대로 따름) ---------- */
    let nz = null;
    const noiseBuf = (sec, brown) => { const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), d = b.getChannelData(0); let last = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; last = brown ? (last + .06 * w) / 1.06 : w; d[i] = brown ? last * 3.2 : w; } return b; };
    const ensureNoise = () => {
      if (nz || !CFG.ENABLE_CLEANING_SOUND || opt.muted || !actx) return;
      try { const src = actx.createBufferSource(); src.buffer = noiseBuf(1.2, false); src.loop = true; const bp = actx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = WIPE_TOOLS[tool].snd; bp.Q.value = .8; const gn = actx.createGain(); gn.gain.value = 0; src.connect(bp).connect(gn).connect(out()); src.start(); nz = { src, bp, gn }; } catch (e) { nz = null; }
    };
    const burst = (sec, f, vol) => { if (opt.muted || !actx) return; try { const s = actx.createBufferSource(); s.buffer = noiseBuf(sec, false); const hp = actx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = f; const gn = actx.createGain(), t = actx.currentTime; gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(.0001, t + sec); s.connect(hp).connect(gn).connect(out()); s.start(); s.stop(t + sec + .02); } catch (e) {} };
    const snd = { pick: () => { tone(660, .04, 'triangle', .05); tone(990, .05, 'triangle', .035, .04); }, warn: () => { tone(196, .12, 'square', .05); tone(147, .16, 'square', .045, .1); },
      spray: () => burst(.22, 3200, .07), done: () => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, .12, 'triangle', .05, i * .07)); burst(.5, 6000, .025); } };
    c.cleanup(() => { if (nz) { try { nz.src.stop(); nz.src.disconnect(); nz.gn.disconnect(); } catch (e) {} nz = null; } });

    /* ---------- 입력: 마우스 · 터치 · 숫자키 1~5 ---------- */
    const posOf = e => { const p = pt(e, root); return [p[0] * LW / root.offsetWidth, p[1] * LH / root.offsetHeight]; };
    c.on(root, 'pointerdown', e => {
      if (done || c.over || e.target.closest('.wp-bar')) return; const [x, y] = posOf(e); mx = x; my = y; inBoard = inside(x, y);
      if (!ready || !inBoard) return; e.preventDefault(); ensureNoise(); down = true; lx = x; ly = y; carry = 0; still = 0; path.length = 0; stamp(x, y);
      if (tool === 'spray') { snd.spray(); wetT = .25; }
      try { root.setPointerCapture(e.pointerId); } catch (er) {}
    });
    c.on(window, 'pointermove', e => { const [x, y] = posOf(e); vx = vx * .6 + (x - mx) * .4; mx = x; my = y; inBoard = inside(x, y); if (down) path.push([x, y]); });
    const up = () => { down = false; path.length = 0; };
    c.on(window, 'pointerup', up); c.on(window, 'pointercancel', up);
    c.on(window, 'keydown', e => { const i = '12345'.indexOf(e.key); if (i >= 0 && !e.repeat) setTool(WIPE_TOOL_IDS[i], true); });
    setTool(tool, false);

    const upd = () => {
      const pct = Math.max(0, Math.round(left / total * 100)); pctEl.textContent = pct; barEl.style.width = pct + '%';
      const dr = dmgHit / dmgCells; dmgEl.classList.toggle('on', dmgHit > 0); dmgBar.style.width = Math.min(100, dr / CFG.MAX_PROTECTED_DAMAGE_RATIO * 100) + '%';
    };
    const finish = () => {
      done = true; down = false; c.pause(true); snd.done(); root.classList.add('wp-fin');
      for (let i = 0; i < 46; i++) fxp.push({ k: 'spark', x: rand(G.BX0 + 20, G.BX1 - 20), y: rand(G.BY0 + 20, G.BY1 - 20), vx: 0, vy: 0, t: 0, life: rand(.5, 1.1), d: rand(0, .5), s: rand(5, 11) });
      c.after(1000, () => c.win());
    };

    /* ---------- 매 프레임: 지우기 처리 · 집계 · 효과 · 커서 ---------- */
    c.frame(dt => {
      if (!ready) return;
      warnT -= dt; flash = Math.max(0, flash - dt * 2.4); wetT -= dt;
      if (down && !done && !c.over) {
        const before = left;
        if (path.length) { for (const [x, y] of path) strokeTo(x, y); path.length = 0; still = 0; }
        else { still += dt; while (still > .07) { still -= .07; const jx = mx + rand(-2.5, 2.5), jy = my + rand(-1.5, 1.5); if (inside(jx, jy)) stamp(jx, jy); } lx = mx; ly = my; }
        if (dirty.x1 > dirty.x0) { countTiles(dirty.x0, dirty.y0, dirty.x1, dirty.y1); dirty.x0 = dirty.y0 = 1e9; dirty.x1 = dirty.y1 = -1e9; }
        const rem = before - left; removedT = rem > 0 ? .12 : Math.max(0, removedT - dt);
        if (CFG.ENABLE_ERASE_EFFECTS && rem > 0) {
          const T = WIPE_TOOLS[tool], n = Math.min(4, 1 + rem / 900 | 0);
          for (let i = 0; i < n; i++) fxp.push({ k: tool === 'sponge' ? 'foam' : 'dust', x: mx + rand(-T.w / 2, T.w / 2), y: my + T.h / 2 * rand(.2, 1), vx: rand(-20, 20), vy: rand(-10, 20), t: 0, life: rand(.4, .8), s: rand(1, 2.4), col: pick(['#8a93a6', '#6d7790', '#a8adb8', '#5a6a9c']) });
        }
        if (tool === 'spray' && Math.random() < dt * 14) wet.push({ x: mx + rand(-22, 22), y: my + rand(-20, 20), r: rand(2, 6), t: 0, life: rand(1.2, 2.2) });
        if (tool === 'cloth' || tool === 'sponge') trail.push({ x: mx, y: my, t: 0 });
        upd();
        if (dmgHit / dmgCells > CFG.MAX_PROTECTED_DAMAGE_RATIO) { down = false; c.fail('지부장의 중요 메모를 지웠습니다!\n“지우지 마시오”라고 적혀 있었습니다.'); return; }
        if (left <= total * (1 - CFG.TARGET_CLEAN_PERCENT / 100)) finish();
      }
      /* 소리: 문지르는 속도·글씨 유무에 따라 */
      const sp = Math.hypot(mx - lx, my - ly); speed = speed * .8 + (down ? Math.min(1, Math.abs(vx) / 14 + sp / 30 + (still > 0 ? .25 : 0)) : 0) * .2;
      if (nz) nz.gn.gain.setTargetAtTime(down && !done ? (.012 + speed * .03) * (removedT > 0 ? 1 : .55) : 0, actx.currentTime, .05);
      tilt += ((down ? clamp(vx * .02, -.18, .18) : 0) - tilt) * Math.min(1, dt * 12); press += ((down ? 1 : 0) - press) * Math.min(1, dt * 18);
      /* 효과 레이어 */
      const g = fx; g.setTransform(R, 0, 0, R, 0, 0); g.clearRect(0, 0, LW, LH);
      for (let i = wet.length - 1; i >= 0; i--) { const w = wet[i]; w.t += dt; w.y += dt * 4; if (w.t > w.life) { wet.splice(i, 1); continue; } const a = 1 - w.t / w.life; g.fillStyle = `rgba(150,195,235,${.35 * a})`; g.beginPath(); g.arc(w.x, w.y, w.r, 0, 7); g.fill(); g.fillStyle = `rgba(255,255,255,${.8 * a})`; g.beginPath(); g.arc(w.x - w.r * .35, w.y - w.r * .35, w.r * .3, 0, 7); g.fill(); }
      for (let i = trail.length - 1; i >= 0; i--) { const q = trail[i]; q.t += dt; if (q.t > .35) { trail.splice(i, 1); continue; } g.fillStyle = `rgba(255,255,255,${.35 * (1 - q.t / .35)})`; g.beginPath(); g.arc(q.x, q.y, WIPE_TOOLS[tool].w * .45, 0, 7); g.fill(); }
      for (let i = fxp.length - 1; i >= 0; i--) {
        const p = fxp[i]; p.t += dt; if (p.d) { p.d = Math.max(0, p.d - dt); if (p.d) continue; } if (p.t > p.life) { fxp.splice(i, 1); continue; } const a = 1 - p.t / p.life;
        if (p.k === 'spark') { const s = p.s * Math.sin(Math.PI * p.t / p.life); g.fillStyle = `rgba(255,236,150,${a})`; g.beginPath(); g.moveTo(p.x, p.y - s); g.lineTo(p.x + s * .25, p.y - s * .25); g.lineTo(p.x + s, p.y); g.lineTo(p.x + s * .25, p.y + s * .25); g.lineTo(p.x, p.y + s); g.lineTo(p.x - s * .25, p.y + s * .25); g.lineTo(p.x - s, p.y); g.lineTo(p.x - s * .25, p.y - s * .25); g.fill(); continue; }
        p.vy += 120 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.k === 'foam') { g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 1; g.beginPath(); g.arc(p.x, p.y, p.s * 1.4, 0, 7); g.stroke(); }
        else { g.fillStyle = p.col; g.globalAlpha = a * .8; g.fillRect(p.x, p.y, p.s, p.s); g.globalAlpha = 1; }
      }
      if (flash > 0) { g.fillStyle = `rgba(230,40,30,${.28 * flash})`; g.fillRect(PX, PY, PW, PH); g.strokeStyle = `rgba(230,40,30,${flash})`; g.lineWidth = 4; g.strokeRect(PX - 2, PY - 2, PW + 4, PH + 4); }
      if (!done && inBoard) {
        const T = WIPE_TOOLS[tool], hw = T.w / 2, hh = T.h / 2, near = mx + hw > PX && mx - hw < PX + PW && my + hh > PY && my - hh < PY + PH;
        /* 지우는 범위 표시: 판정 범위와 같은 모양 · 보호 칸에 걸리면 빨강 */
        g.save(); g.setLineDash([4, 3]); g.lineWidth = 1.3; g.strokeStyle = near ? 'rgba(220,40,30,.9)' : 'rgba(40,60,110,.45)'; g.beginPath();
        if (T.shape === 'circle') g.arc(mx, my, hw, 0, 7); else g.roundRect(mx - hw, my - hh, T.w, T.h, Math.min(T.w, T.h) * .18); g.stroke(); g.restore();
        if (tool === 'spray' && down) { for (let i = 0; i < 5; i++) { const a = rand(-.5, .5), r = rand(4, hw); fxp.push({ k: 'dust', x: mx - hw - 8 + Math.cos(a) * 2, y: my - 14, vx: 160 + rand(0, 90), vy: rand(-20, 40), t: 0, life: rand(.12, .25), s: rand(1, 2), col: 'rgba(200,225,250,.9)' }); } }
        /* 도구 그림(블렌더 사전 렌더): 누르면 보드에 밀착, 움직이는 방향으로 살짝 기울기 */
        const im = IM[tool], meta = WIPE_TOOL_IMG[tool];
        if (im && im.complete && im.naturalWidth) {
          const dw = meta.dw, dh = dw * im.naturalHeight / im.naturalWidth, ax = tool === 'spray' ? mx - hw - 6 : mx, ay = tool === 'spray' ? my - 12 : my;
          g.fillStyle = `rgba(30,35,50,${.16 - press * .06})`; g.beginPath(); g.ellipse(mx + 6 - press * 4, my + hh * .6 + 6 - press * 4, hw * .9, hh * .5 + 3, 0, 0, 7); g.fill();
          g.save(); g.translate(ax + (1 - press) * 4, ay - (1 - press) * 5); g.rotate(tilt); g.scale(1 + press * .03, 1 - press * .06 + Math.sin(c.elapsed() * 40) * press * speed * .01); g.drawImage(im, -dw * meta.ax, -dh * meta.ay, dw, dh); g.restore();
        }
      }
    });

    if (window.__wipeTest) window.__toegun.wipe = {
      info: () => ({ ready, design: design.id, designName: design.name, tool, total, left, pct: Math.round(left / total * 100), dmg: dmgHit / dmgCells, prot: [PX, PY, PW, PH], cells: cells.slice(), blocks: blocks.map(b => b.t), pc, posts: posts.length, dens: +dens.toFixed(2), done }),
      setTool: k => setTool(k, true),
      bagSim(n) { const sb = wipeDesignBag.slice(), sl = lastWipeDesignId, c0 = {}; let prev = null, rep = 0; for (let i = 0; i < n; i++) { const d = selectWipeDesign().id; c0[d] = (c0[d] || 0) + 1; if (d === prev) rep++; prev = d; } wipeDesignBag = sb; lastWipeDesignId = sl; return { c: c0, rep }; },
      rub(pts, k) { if (k) setTool(k); lx = pts[0][0]; ly = pts[0][1]; carry = 0; stamp(lx, ly); for (const [x, y] of pts.slice(1)) strokeTo(x, y); if (dirty.x1 > dirty.x0) { countTiles(dirty.x0, dirty.y0, dirty.x1, dirty.y1); dirty.x0 = dirty.y0 = 1e9; dirty.x1 = dirty.y1 = -1e9; } upd(); return { pct: Math.round(left / total * 100), dmg: dmgHit / dmgCells }; },
      /* 보호 칸(안전 간격 포함)을 피해 보드 전체를 지그재그로 문지르는 경로 */
      sweep(k = 'largeEraser') { const T = WIPE_TOOLS[k], pts = [], hw = T.w / 2 + 2, hh = T.h / 2 + 2, bad = (x, y) => x + hw > PX - 1 && x - hw < PX + PW + 1 && y + hh > PY - 1 && y - hh < PY + PH + 1; const out = [];
        for (let y = G.BY0 + 4; y <= G.BY1 - 4; y += T.h * .5) { let seg = []; for (let x = G.BX0 + 4; x <= G.BX1 - 4; x += 4) { if (bad(x, y)) { if (seg.length > 1) out.push(seg); seg = []; } else seg.push([x, y]); } if (seg.length > 1) out.push(seg); }
        return out; },
      count: () => { const d = ink.getImageData(0, 0, TW, TH).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] >= CFG.INK_ALPHA_MIN) n++; return { exact: n, tracked: left }; },
      geo: { PX, PY, PW, PH, SAFE, G }
    };
  } });