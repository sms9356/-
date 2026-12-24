add({ id: 'vend', name: '자판기 심부름', cmd: '딱 맞는 돈을 넣고 시킨 음료를 뽑아라', hint: '동전 버튼으로 금액을 맞춘 뒤 음료 선택! 거스름돈이 나오지 않는 자판기입니다', boss: '자판기에서 하나 뽑아 오게. 잔돈은 안 나와.', time: VEND_CONFIG.TIME_LIMIT, lv: 2, icon: '🥫',
  setup(root, c) {
    /* v5.1 remaster: Blender 자판기 5종(몸체·앞판 따로) · 음료 50종 중 9종 진열 · 배경 5종 · 직원 02~10 중 1명 · 지부장 주문 말풍선.
       규칙은 그대로: 정확한 금액만 성공, 거스름돈 없음, 다른 음료·모자람·넘침은 즉시 실패 */
    if (!document.getElementById('vd-css')) document.head.append(h('style', { id: 'vd-css' }, VEND_CSS));
    const C = VEND_CONFIG, IMG = VEND_IMG, MT = VEND_META, LY0 = MT.layout, AS = (C.ANIMATION_SPEED || 1) * (C.GAME_SPEED || 1);
    const W = 852, H = 548, INK = '#241C1A', FNT = "'Galmuri Display','Malgun Gothic',sans-serif", won = n => n.toLocaleString() + '원';
    const bagPick = (k, keys) => { if (!VEND_BAG[k].length) { VEND_BAG[k] = shuffle(keys.slice()); if (VEND_BAG[k][0] === VEND_LAST[k]) VEND_BAG[k].push(VEND_BAG[k].shift()); } return VEND_LAST[k] = VEND_BAG[k].shift(); };
    const bgId = C.RANDOM_BACKGROUND ? bagPick('bg', Object.keys(IMG.bg)) : 'pantry', vmId = C.RANDOM_MACHINE ? bagPick('vm', Object.keys(IMG.vm)) : 'red';
    const empId = C.RANDOM_EMPLOYEE ? pick(VEND_EMPLOYEES.filter(e => e !== VEND_LAST.emp)) : '07'; VEND_LAST.emp = empId;
    const R = vendSetupRound(Math.random, c.relax), shown = R.shown, orders = R.orders, need = R.need;
    root.classList.add('vd-root');
    const cv = h('canvas', { class: 'vd-cv', width: W * 2, height: H * 2 }), g0 = cv.getContext('2d'); let g = g0; root.append(cv);

    /* ---------- 그림 불러오기: 진열 9종만, 다 불러올 때까지 시계 정지 ---------- */
    const load = src => new Promise(res => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => res(i)); i.onerror = () => res(null); i.src = src; });
    const IM = { drink: {} }; c.pause(true);
    const needs = [load(IMG.bg[bgId]).then(i => IM.bg = i), load(IMG.vm[vmId].body).then(i => IM.body = i), load(IMG.vm[vmId].front).then(i => IM.front = i),
      load(IMG.coin[100]).then(i => IM.c100 = i), load(IMG.coin[500]).then(i => IM.c500 = i), load(IMG.staff).then(i => IM.staff = i), load(IMG.boss).then(i => IM.boss = i)];
    shown.forEach(d => needs.push(load(IMG.drink[d.id]).then(i => IM.drink[d.id] = i)));

    /* ---------- 소리(전용 합성 · 공통 음소거 따름 · 같은 소리 연타 제한) ---------- */
    const last = {}, gate = (k, ms) => { const n = performance.now(); if (last[k] && n - last[k] < ms) return false; last[k] = n; return true; };
    const noise = (sec, type, f, vol, qq = 1, when = 0) => { if (opt.muted || !actx) return; try {
      const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0);
      for (let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.6);
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = qq; gn.gain.value = vol;
      s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(actx.currentTime + when); } catch (e) {} };
    const loops = new Set();
    const SND = {
      coin: v => { if (!gate('coin', 40)) return; const f = v === 500 ? 2300 : 3100; tone(f, .05, 'triangle', .05); tone(f * 1.34, .08, 'sine', .035, .03); noise(.04, 'highpass', 5000, .05); },
      accept: () => { tone(1320, .04, 'square', .025, .17); },
      ret: k => { for (let i = 0; i < Math.min(5, k); i++) { tone(2600 + Math.random() * 900, .05, 'triangle', .04, .12 + i * .05); noise(.03, 'highpass', 4500, .04, 1, .12 + i * .05); } tone(420, .06, 'triangle', .03, .1); },
      btn: () => { if (gate('btn', 50)) { noise(.025, 'bandpass', 1800, .09, 2); tone(220, .03, 'square', .02); } },
      led: () => { if (gate('led', 60)) tone(1760, .03, 'square', .018); },
      motor: () => { noise(.32, 'lowpass', 260, .07, 3); tone(90, .3, 'sawtooth', .02); },
      drop: kind => { const t = .48; if (kind === 'roll') { tone(900, .05, 'triangle', .06, t); noise(.06, 'bandpass', 3200, .08, 3, t); tone(1200, .04, 'triangle', .03, t + .1); }
        else if (kind === 'soft') noise(.07, 'lowpass', 500, .14, 1, t);
        else if (kind === 'cup') { tone(600, .03, 'sine', .04, t); noise(.35, 'bandpass', 1400, .04, .8, t + .05); }
        else { noise(.06, 'lowpass', 700, .12, 1, t); noise(.12, 'bandpass', 900, .04, 2, t + .05); } },
      flap: () => { noise(.04, 'bandpass', 1100, .07, 2); },
      buy: () => { [784, 988, 1175].forEach((f, i) => tone(f, .09, 'triangle', .045, i * .06)); },
      short: () => { tone(330, .14, 'square', .05); tone(247, .2, 'square', .05, .12); },
      excess: () => { tone(520, .1, 'square', .045); tone(520, .1, 'square', .045, .14); tone(392, .22, 'square', .045, .28); },
      wrong: () => { tone(196, .3, 'sawtooth', .06); tone(185, .3, 'square', .03, .02); },
      done: () => { [659, 784, 988, 1319].forEach((f, i) => tone(f, .14, 'triangle', .05, i * .09)); },
      hover: () => { if (gate('hover', 90)) tone(2200, .015, 'sine', .01); }
    };
    let amb = null;
    if (C.ENABLE_MACHINE_LIGHTS && !opt.muted && actx) try {   // 냉장 모터 웅웅(업무가 끝나면 멈춤)
      const o = actx.createOscillator(), gn = actx.createGain(), fl = actx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 58; fl.type = 'lowpass'; fl.frequency.value = 160; gn.gain.value = .0;
      o.connect(fl); fl.connect(gn); gn.connect(out()); o.start(); amb = { o, gn }; loops.add(amb); gn.gain.setTargetAtTime(.012, actx.currentTime, .6);
    } catch (e) {}
    const stopAmb = () => { if (!amb) return; try { amb.gn.gain.setTargetAtTime(0, actx.currentTime, .08); const a = amb; setTimeout(() => { try { a.o.stop(); } catch (e) {} loops.delete(a); }, 400); } catch (e) { loops.delete(amb); } amb = null; };
    c.cleanup(() => { for (const a of loops) try { a.o.stop(); } catch (e) {} loops.clear(); });

    /* ---------- 상태 ---------- */
    let money = 0, shownMoney = 0, ledFlash = 0, n = 0, cur = orders[0], line = '', lineT = 0, lock = true, done = null, t = 0, started = false, endT = 0, idleT = 0;
    let hover = -1, press = { k: null, t: 0 }, fall = null, coinsF = [], retCoins = [], parts = [], held = null, slotGone = -1, slotBack = 0, delivered = [];
    const emp = { face: 'neutral', until: 0, hop: 0, blinkAt: 2 }, boss = { face: 'idle', until: 0, nod: 0, talk: 0 };
    const empSet = (f, s) => { if (!C.ENABLE_EMPLOYEE_REACTION) return; emp.face = f; emp.until = t + s; };
    const bossSet = (f, s) => { if (!C.ENABLE_BOSS_REACTION) return; boss.face = f; boss.until = t + s; };
    const order = () => { cur = orders[n]; line = vendLine(shown[cur]); lineT = t; boss.talk = .9; bossSet('idle', .9); empSet('focus', .8); lock = false; idleT = 0; };

    /* ---------- 좌표 ---------- */
    const SL = LY0.slots.flat(), BTN = { 500: LY0.b500, 100: LY0.b100, ret: LY0.bret }, BW = Math.max(56, LY0.bw), BH = Math.max(22, LY0.bh);
    const slotRect = i => { const s = SL[i]; return [s.tagL[0] + 2, s.top[1] - 4, s.tagR[0] - s.tagL[0] - 4, s.tag[1] - 4 + tagH(i) - s.top[1] + 4]; };
    const hit = (x, y) => {
      for (const k of ['500', '100', 'ret']) { const b = BTN[k]; if (Math.abs(x - b[0]) < BW / 2 + 4 && Math.abs(y - b[1]) < BH / 2 + 4) return k; }
      for (let i = 0; i < SL.length; i++) { const r = slotRect(i); if (x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]) return i; }
      return -1;
    };
    const lxy = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };

    /* ---------- 조작 ---------- */
    const insert = v => {
      if (!started || c.over || done || lock) return; money += v; idleT = 0;          // 누르는 순간 금액 반영
      press = { k: String(v), t }; SND.btn(); SND.coin(v); empSet('focus', .5);
      const b = BTN[v], s = LY0.slot; if (C.ENABLE_COIN_ANIMATION) coinsF.push({ v, x0: b[0] + 20, y0: b[1], x1: s[0], y1: s[1], t: 0, dur: C.COIN_INSERT_MS / 1000 });
      else { shownMoney = money; }
      c.after(C.COIN_INSERT_MS, () => { if (c.over) return; shownMoney = money; ledFlash = 1; SND.accept(); });
    };
    const giveBack = () => {
      if (!started || c.over || done || lock) return; press = { k: 'ret', t }; SND.btn(); idleT = 0;
      if (!money) { empSet('puzzled', .6); return; }
      const k = Math.min(6, Math.ceil(money / 300)), cr = LY0.cret; money = 0; shownMoney = 0; ledFlash = .6; SND.ret(k); empSet('puzzled', .5);
      if (C.ENABLE_COIN_RETURN_ANIMATION) for (let i = 0; i < k; i++) retCoins.push({ v: i % 2 ? 100 : 500, x: (cr[0][0] + cr[1][0]) / 2 + rand(-16, 16), y: cr[0][1] - 10 - i * 4, vy: 40 + i * 20, floor: cr[2][1] - 9 - (i % 3) * 3, t: -i * .04, life: 1.6, bounced: 0 });
    };
    const buy = i => {
      if (!started || c.over || done || lock) return; const d = shown[i], want = shown[cur]; press = { k: i, t }; SND.btn(); idleT = 0;
      const J = vendJudge(d, want, money);
      if (!J.ok) {   // 기존 규칙 그대로: 다른 음료 · 모자람 · 넘침은 바로 실패(확정 뒤 뒤집히지 않음)
        done = 'fail'; endT = t; c.pause(true); lock = true; stopAmb();
        if (J.code === 'WRONG_DRINK') { SND.wrong(); bossSet('angry', 9); empSet('startled', 9); } else if (J.code === 'INSUFFICIENT') { SND.short(); bossSet('down', 9); empSet('caught', 9); } else { SND.excess(); bossSet('shock', 9); empSet('fluster', 9); }
        const txt = vendFailText(J.code, d, want, money); c.after(700, () => { if (!c.over) c.fail(txt); }); return;
      }
      n++; money = 0; shownMoney = 0; lock = true; SND.buy(); SND.motor(); bossSet('smug', 1.2); empSet('focus', .7);
      const last = n >= need; if (last) { c.pause(true); }   // 마지막 성공은 그 순간 시계 정지
      slotGone = i; slotBack = 0; const s = SL[i], df = LY0.disp_floor;
      fall = { i, d, t: 0, dur: C.ENABLE_DRINK_DISPENSE_ANIMATION ? C.DRINK_DISPENSE_MS / 1000 : .05, x0: s.foot[0], y0: s.foot[1], x1: df[0] + rand(-30, 30), y1: df[1], anim: d.dispenseAnimation, landed: false, rest: 0 };
      SND.drop(d.dispenseAnimation);
    };
    c.on(cv, 'pointermove', e => { const p = lxy(e), k = hit(p[0], p[1]); if (k !== hover && k !== -1 && !lock && !done) SND.hover(); hover = k; cv.style.cursor = k !== -1 && !lock && !done ? 'pointer' : 'default'; });
    c.on(cv, 'pointerleave', () => { hover = -1; });
    c.on(cv, 'pointerdown', e => { const p = lxy(e), k = hit(p[0], p[1]); if (k === -1) return; e.preventDefault(); if (k === '500' || k === '100') insert(+k); else if (k === 'ret') giveBack(); else buy(k); });
    if (C.ENABLE_KEYBOARD) c.on(window, 'keydown', e => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key;
      if (k >= '1' && k <= '9') { e.preventDefault(); buy(+k - 1); } else if (e.code === 'KeyQ') { e.preventDefault(); insert(100); } else if (e.code === 'KeyW') { e.preventDefault(); insert(500); } else if (e.code === 'KeyR') { e.preventDefault(); giveBack(); }
    });

    /* ---------- 그리기 도우미 ---------- */
    const txt = (s, x, y, size, col, al = 'center', stroke, sw = 3, wt = '') => { g.font = `${wt}${size}px ${FNT}`; g.textAlign = al; g.textBaseline = 'middle';
      if (stroke) { g.lineJoin = 'round'; g.lineWidth = sw; g.strokeStyle = stroke; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); };
    const fitTxt = (s, x, y, maxW, size, col, min = 9) => { let z = size; g.font = `${z}px ${FNT}`; while (z > min && g.measureText(s).width > maxW) { z -= .5; g.font = `${z}px ${FNT}`; } txt(s, x, y, z, col); };
    const rrect = (x, y, w, hh, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    const poly = pts => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
    const drink = (d, x, y, sc = 1, al = 1, rot = 0, sq = 0) => {   // x, y = 바닥 가운데
      const im = IM.drink[d.id]; if (!im) return; const w = im.width / 2 * sc, hh = im.height / 2 * sc; g.globalAlpha = al;
      if (rot || sq) { g.save(); g.translate(x, y - hh / 2); g.rotate(rot); g.scale(1 + sq, 1 - sq); g.drawImage(im, -w / 2, -hh / 2, w, hh); g.restore(); } else g.drawImage(im, x - w / 2, y - hh, w, hh);
      g.globalAlpha = 1; };
    const coin = (v, x, y, s, spin = 1) => { const im = v === 500 ? IM.c500 : IM.c100; if (!im) return; const r = s * (v === 500 ? 1.08 : 1); g.drawImage(im, x - r * Math.abs(spin), y - r, r * 2 * Math.abs(spin), r * 2); };
    const ease = q => 1 - Math.pow(1 - q, 3);
    const VMB = MT.vm[vmId];
    /* 앞 그림 중 실제로 그려진 곳만 옮겨 그림(빈 곳까지 통째로 섞지 않게): 자판기 앞판 + 버튼 글자 여유 · 포스트잇 */
    const LFR = (() => { const f = VMB.front, x0 = Math.floor(f[0] - 4), y0 = Math.floor(f[1] - 8), x1 = Math.ceil(Math.max(f[0] + f[2], BTN.ret[0] + BW / 2 + 14) + 4), y1 = Math.ceil(f[1] + f[3] + 4);
      return [[x0, y0, x1 - x0, y1 - y0], [14, 96, 204, 200], [606, 8, 240, 168]].map(r => r.map(v => Math.max(0, Math.round(v * 2)))); })();

    /* ---------- 고정 그림 두 장: 뒤(배경·몸체) / 앞(앞판·유리·가격표·버튼·포스트잇) ---------- */
    let LB = null, LF = null, lastKey = '', bakeN = 0, LEDM = null;
    const drawBack = () => {
      if (IM.bg) g.drawImage(IM.bg, 0, 0, W, H); else { g.fillStyle = '#4a3a50'; g.fillRect(0, 0, W, H); }
      const b = VMB.body; if (IM.body) g.drawImage(IM.body, b[0], b[1], b[2], b[3]);
    };
    /* 가격표: 이름이 길면 낱말 경계에서 두 줄로(아이스티·마키아토·음료 등) */
    const SUF = ['아이스티', '마키아토', '수염차', '음료', '탄산', '커피', '우유', '주스', '라테', '두유', '콜라', '사이다', '에일', '소다', '브루'];
    const nameRows = nm => { g.font = `10.5px ${FNT}`; if (g.measureText(nm).width <= 44) return [nm];
      for (const sf of SUF) if (nm.endsWith(sf) && nm.length > sf.length) return [nm.slice(0, nm.length - sf.length), sf];
      if (nm.length <= 5) return [nm]; const k = Math.ceil(nm.length / 2); return [nm.slice(0, k), nm.slice(k)]; };
    const tagH = i => nameRows(shown[i].name).length > 1 ? 36 : 26;
    const tagBox = i => { const s = SL[i], x0 = s.tagL[0] + 2, x1 = s.tagR[0] - 2; return [x0, s.tag[1] - 4, x1 - x0, tagH(i)]; };
    const drawTag = (i, down) => {
      const d = shown[i], [x, y, w, hh] = tagBox(i), dy = down ? 1.5 : 0, rows = nameRows(d.name);
      g.fillStyle = 'rgba(10,8,12,.35)'; rrect(x + 1, y + 2, w, hh, 4); g.fill();
      g.fillStyle = down ? '#e9e2d2' : '#fbf6ea'; rrect(x, y + dy, w, hh, 4); g.fill(); g.strokeStyle = 'rgba(36,28,26,.55)'; g.lineWidth = 1; g.stroke();
      rows.forEach((r, j) => j || rows.length > 1 ? fitTxt(r, x + w / 2 + (j ? 0 : 3), y + 7.5 + j * 10.5 + dy, w - 12, 10.5, INK, 9) : fitTxt(r, x + w / 2 + 3.5, y + 7.5 + dy, w - 13, 10.5, INK, 8.5));
      txt(won(d.price), x + w / 2, y + hh - 7.5 + dy, 11, '#b8402f', 'center', null, 0, 'bold ');
      g.fillStyle = down ? '#3a8a4a' : '#2b2e35'; g.beginPath(); g.arc(x + 1, y + 1 + dy, 6.5, 0, 7); g.fill(); g.strokeStyle = '#fbf6ea'; g.lineWidth = 1.2; g.stroke(); txt(String(i + 1), x + 1, y + 1.5 + dy, 9, '#fffdf8');
    };
    const drawBtn = (k, down) => {
      const b = BTN[k], x = b[0] - BW / 2, y = b[1] - BH / 2 + (down ? 2 : 0), ret = k === 'ret';
      g.fillStyle = 'rgba(0,0,0,.45)'; rrect(x + 1, b[1] - BH / 2 + 3, BW, BH, 7); g.fill();
      const gr = g.createLinearGradient(0, y, 0, y + BH); if (ret) { gr.addColorStop(0, down ? '#d9a630' : '#ffd84a'); gr.addColorStop(1, '#c9921c'); } else { gr.addColorStop(0, down ? '#9aa1aa' : '#eef1f4'); gr.addColorStop(1, '#8e98a5'); }
      g.fillStyle = gr; rrect(x, y, BW, BH, 7); g.fill(); g.strokeStyle = '#1a1c20'; g.lineWidth = 1.2; g.stroke();
      if (ret) { g.strokeStyle = INK; g.lineWidth = 2.2; g.beginPath(); g.arc(x + 15, y + BH / 2, 5, -2.6, 1.6); g.stroke(); g.fillStyle = INK; g.beginPath(); g.moveTo(x + 6.5, y + BH / 2 - 6); g.lineTo(x + 12, y + BH / 2 - 4); g.lineTo(x + 7, y + BH / 2); g.fill(); txt('반환', x + BW / 2 + 7, y + BH / 2 + .5, 11.5, INK, 'center', null, 0, 'bold '); }
      else { coin(+k, x + 12, y + BH / 2, 7.5); txt(k + '원', x + BW / 2 + 8, y + BH / 2 + .5, 11.5, INK, 'center', null, 0, 'bold '); }
      txt(ret ? 'R' : k === '500' ? 'W' : 'Q', x + BW + 7, b[1] + .5, 9, 'rgba(255,253,248,.75)');
    };
    const drawPostit = () => {
      g.save(); g.translate(112, 196); g.rotate(-.04);
      g.fillStyle = 'rgba(30,18,10,.3)'; g.fillRect(-84, -84, 178, 174);
      const gr = g.createLinearGradient(0, -88, 0, 88); gr.addColorStop(0, '#fbe08a'); gr.addColorStop(1, '#f2c45a'); g.fillStyle = gr;
      g.beginPath(); g.moveTo(-88, -88); g.lineTo(88, -88); g.lineTo(88, 66); g.lineTo(66, 88); g.lineTo(-88, 88); g.closePath(); g.fill();
      g.fillStyle = '#d9a640'; g.beginPath(); g.moveTo(88, 66); g.lineTo(66, 66); g.lineTo(66, 88); g.closePath(); g.fill();
      g.fillStyle = '#c0392b'; g.beginPath(); g.arc(0, -84, 6, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(-2, -86, 2, 0, 7); g.fill();
      txt('심부름 방법!', 0, -62, 16.5, '#b8402f', 'center', null, 0, 'bold ');
      const L = [['1', '시킨 음료 확인'], ['2', '동전으로 딱 맞게 넣기'], ['3', '음료 버튼 눌러 뽑기']];
      L.forEach(([k, s], j) => { const yy = -34 + j * 25; g.fillStyle = '#3d755d'; g.beginPath(); g.arc(-72, yy, 8, 0, 7); g.fill(); txt(k, -72, yy + .5, 11, '#fffdf8'); txt(s, -59, yy, 13.5, INK, 'left'); });
      g.fillStyle = 'rgba(120,80,30,.35)'; g.fillRect(-72, 36, 144, 1.5);
      txt('거스름돈은 안 나와요!', 0, 48, 12, '#c0392b', 'center', null, 0, 'bold '); txt('Q 100원 · W 500원', 0, 64, 11, '#5a4a3a'); txt('1~9 음료 · R 반환', 0, 78, 11, '#5a4a3a');
      g.restore();
    };
    const drawFront = () => {
      const f = VMB.front; if (IM.front) g.drawImage(IM.front, f[0], f[1], f[2], f[3]);
      if (C.ENABLE_REFLECTIONS) {   // 진열창 유리 반사
        const w = LY0.window; g.save(); poly(w); g.clip();
        const x0 = w[0][0], y0 = w[0][1], x1 = w[1][0], y1 = w[2][1];
        let gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(255,255,255,.16)'); gr.addColorStop(.35, 'rgba(255,255,255,.02)'); gr.addColorStop(.6, 'rgba(255,255,255,.07)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0);
        g.fillStyle = 'rgba(255,255,255,.09)'; g.beginPath(); g.moveTo(x0 + 30, y0); g.lineTo(x0 + 62, y0); g.lineTo(x0 - 40, y1); g.lineTo(x0 - 72, y1); g.fill();
        g.beginPath(); g.moveTo(x0 + 80, y0); g.lineTo(x0 + 90, y0); g.lineTo(x0 - 12, y1); g.lineTo(x0 - 22, y1); g.fill(); g.restore();
      }
      for (let i = 0; i < SL.length; i++) drawTag(i, false);
      for (const k of ['500', '100', 'ret']) drawBtn(k, false);
      const l = LY0.led; txt('투입 금액', (l[0][0] + l[1][0]) / 2, l[0][1] - 8, 9.5, '#e9edf2');
      drawPostit(); drawBossStatic();
    };
    const bakeAll = () => { if (c.over) return;
      LB = LB || document.createElement('canvas'); LF = LF || document.createElement('canvas'); LB.width = LF.width = W * 2; LB.height = LF.height = H * 2;
      bakeN++; for (const [cvs, fn] of [[LB, drawBack], [LF, drawFront]]) { g = cvs.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; try { fn(); } finally { g = g0; } } };

    /* ---------- 사람(도트): 직원 02~10 중 1명 · 지부장(BOSS_FACE 원형 축소본) ---------- */
    const SM = MT.staff, SE = SM.staff[empId], BM = MT.boss;
    const drawEmp = () => {
      if (!IM.staff) return; const sc = 3, bx = 150, hop = emp.hop > 0 ? Math.abs(Math.sin(emp.hop * 10)) * 8 * Math.min(1, emp.hop) : 0, br = C.ENABLE_CHARACTER_ANIMATION && Math.sin(t * 2.1) > .55 ? 1 : 0;
      const bodyTop = H + 2 - SE.bh * sc - hop, prev = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
      g.drawImage(IM.staff, SM.body * SM.cw, SE.row * SM.ch, 46, SE.bh, bx - 17 * sc, bodyTop + br, 46 * sc, SE.bh * sc);
      let f = emp.until > t ? emp.face : 'neutral'; if (f === 'neutral' && t > emp.blinkAt) { f = 'blink'; if (t > emp.blinkAt + .13) emp.blinkAt = t + 2 + Math.random() * 3; }
      const fi = Math.max(0, SM.order.indexOf(f)); g.drawImage(IM.staff, fi * SM.cw, SE.row * SM.ch, 46, 36, bx - 16 * sc, bodyTop - (SE.yc - 2) * sc + br, 46 * sc, 36 * sc);
      g.imageSmoothingEnabled = prev;
      if (held) { const q = Math.min(1, held.t / .3), hx = held.x0 + (bx + 4 - held.x0) * ease(q), hy = held.y0 + (bodyTop + 30 - held.y0) * ease(q) - Math.sin(q * Math.PI) * 30;
        drink(held.d, hx, hy, .9); g.fillStyle = '#f3d2b8'; g.strokeStyle = INK; g.lineWidth = 1; if (q >= 1) for (const s of [-1, 1]) { g.fillRect(hx + s * 12 - 4, hy - 16, 8, 8); g.strokeRect(hx + s * 12 - 4, hy - 16, 8, 8); } }
      if (emp.until > t && (emp.face === 'startled' || emp.face === 'caught')) txt('!', bx + 46, bodyTop - 70, 26, '#e0405a', 'center', '#fffdf8', 4);
      if (emp.until > t && emp.face === 'puzzled') txt('?', bx + 46, bodyTop - 70, 24, '#4f6f9e', 'center', '#fffdf8', 4);
      if (done === 'win') for (let i = 0; i < 3; i++) { const a = t * 3 + i * 2.1; txt('♪', bx + Math.cos(a) * 44, bodyTop - 80 + Math.sin(a) * 10, 14, '#ffe18a', 'center', INK, 3); }
    };
    const drawBossStatic = () => {   // 지부장 카드 바탕(구워 둠)
      const x = 612, y = 12, w = 228, hh = 150;
      g.fillStyle = 'rgba(20,12,10,.35)'; rrect(x + 3, y + 5, w, hh, 12); g.fill(); g.fillStyle = '#2a2440'; rrect(x, y, w, hh, 12); g.fill(); g.strokeStyle = '#f6bd45'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#3a3360'; rrect(x + 8, y + 30, 82, 92, 8); g.fill(); txt('지부장', x + 49, y + 18, 11.5, '#f6bd45', 'center', null, 0, 'bold ');
      const bx = x + 96, by = y + 28, bw = 124, bh = 66; g.fillStyle = '#fffdf8'; rrect(bx, by, bw, bh, 9); g.fill(); g.beginPath(); g.moveTo(bx, by + 24); g.lineTo(bx - 8, by + 30); g.lineTo(bx, by + 34); g.fill();
    };
    const ROWS = new Map();
    const drawBoss = () => {
      const x = 612, y = 12;
      const face = boss.until > t ? boss.face : (lock && !done ? 'idle' : idleT > 7 ? 'angry' : idleT > 4 ? 'sus' : 'idle');
      const talk = boss.talk > 0 && Math.sin(t * 30) > 0, fi = Math.max(0, BM.faces.indexOf(talk && face === 'idle' ? 'smug' : face)), nod = boss.nod > 0 ? Math.sin(boss.nod * 14) * 2 : 0;
      if (IM.boss) { const prev = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; const sc = 2, hx = x + 12, hy = y + 34 + nod;
        g.drawImage(IM.boss, 0, BM.head, BM.bw, BM.bh, hx + 4, hy + 34 * sc - 10, BM.bw * sc, BM.bh * sc);
        g.drawImage(IM.boss, fi * BM.head, 0, BM.head, BM.head, hx + 4, hy - 6, BM.head * sc, BM.head * sc); g.imageSmoothingEnabled = prev; }
      const bx = x + 96, by = y + 28, bw = 124;
      let s = done === 'fail' ? (boss.face === 'angry' ? '이게 아니잖나!' : boss.face === 'down' ? '돈이 모자라잖나.' : '거스름돈은 어쩌고?') : done === 'win' ? '수고했네. 딱 좋군.' : lock && !line ? '…' : line;
      const shownChars = done ? s.length : Math.floor((t - lineT) * 40); if (!done) s = s.slice(0, shownChars);
      let rows = ROWS.get(s); if (!rows) { g.font = `13.5px ${FNT}`; const words = s.split(' '); rows = []; let r = '';
        for (const wd of words) { const tt = r ? r + ' ' + wd : wd; if (g.measureText(tt).width > bw - 14 && r) { rows.push(r); r = wd; } else r = tt; } if (r) rows.push(r); ROWS.set(s, rows); }
      rows.slice(0, 3).forEach((rw, j) => txt(rw, bx + 7, by + 15 + j * 19 - (rows.length > 2 ? 6 : 0), 13.5, INK, 'left'));
      // 진행
      txt(`심부름 완료 ${n} / ${need}`, x + 96, y + 112, 13, '#fffdf8', 'left', null, 0, 'bold ');
      for (let k = 0; k < need; k++) { const cx = x + 104 + k * 24, cy = y + 134; g.fillStyle = k < n ? '#3d9a5d' : 'rgba(255,255,255,.14)'; rrect(cx - 9, cy - 9, 18, 18, 5); g.fill();
        if (k < n) { g.strokeStyle = '#fffdf8'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(cx - 5, cy); g.lineTo(cx - 1, cy + 4); g.lineTo(cx + 5, cy - 4); g.stroke(); } }
    };
    const drawLED = () => {
      const l = LY0.led, x0 = l[0][0] + 3, y0 = l[0][1] + 2, x1 = l[1][0] - 3, y1 = l[2][1] - 2, ww = x1 - x0, hh = y1 - y0;
      const fl = C.ENABLE_LCD_ANIMATION ? ledFlash : 0, col = `rgba(${90 + 120 * fl | 0},255,${110 + 80 * fl | 0},1)`;
      g.save(); g.beginPath(); g.rect(x0, y0, ww, hh); g.clip();
      g.globalAlpha = .35 + .3 * fl; txt(won(shownMoney), x1 - 4, (y0 + y1) / 2 + 1, 15, 'rgba(80,255,120,1)', 'right', 'rgba(80,255,120,.6)', 4, 'bold '); g.globalAlpha = 1;
      txt(won(shownMoney), x1 - 4, (y0 + y1) / 2 + 1, 15, col, 'right', null, 0, 'bold ');
      if (!LEDM) { LEDM = document.createElement('canvas'); LEDM.width = Math.ceil(ww * 2); LEDM.height = Math.ceil(hh * 2); const q = LEDM.getContext('2d'); q.fillStyle = 'rgba(0,0,0,.5)';
        for (let yy = 0; yy < LEDM.height; yy += 4) q.fillRect(0, yy, LEDM.width, 1.4); for (let xx = 0; xx < LEDM.width; xx += 4) q.fillRect(xx, 0, 1.4, LEDM.height); }
      g.drawImage(LEDM, x0, y0, ww, hh); g.restore();
    };

    /* ---------- 한 프레임 ---------- */
    const go = () => { if (started || c.over) return; started = true; bakeAll(); if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(bakeAll); root.classList.add('vd-ready'); c.pause(false); c.after(250, order); };
    Promise.all(needs).then(go); const fb = setTimeout(go, 4000); c.cleanup(() => clearTimeout(fb));
    const draw = () => {
      g.setTransform(1, 0, 0, 1, 0, 0); if (LB) g.drawImage(LB, 0, 0); g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      if (!LB) drawBack();
      // 진열 음료(빠져나간 칸은 잠시 뒤 다시 채워짐)
      for (let i = 0; i < SL.length; i++) { const s = SL[i], d = shown[i]; let al = 1, dy = 0;
        if (i === slotGone) { if (fall && fall.t < .12) { dy = 0; } else { al = Math.min(1, slotBack / .3); dy = (1 - al) * -6; } }
        if (press.k === i && t - press.t < .14) dy += 1.5;
        drink(d, s.foot[0], s.foot[1] + dy, 1, al); }
      // 떨어지는 음료: 몸체와 앞판 사이에서 그려 앞판에 가려짐
      if (fall) { const F = fall, q = F.t / F.dur, d = F.d;
        if (q < .18) drink(d, F.x0, F.y0 + 2, 1 + q * .4);
        else if (q < .74) { const k = (q - .18) / .56, yy = F.y0 + (F.y1 - F.y0) * k * k, xx = F.x0 + (F.x1 - F.x0) * k; drink(d, xx, yy, 1.07, 1, (F.anim === 'roll' ? 1 : .3) * k * 1.4); }
        else { const k = (q - .74) / .26, b = Math.sin(k * Math.PI) * (F.anim === 'bounce' ? 10 : F.anim === 'soft' ? 2 : 5) * (1 - k);
          if (F.anim === 'roll') drink(d, F.x1 + k * 18, F.y1 - 8, 1, 1, Math.PI / 2 + k * 2.2);
          else if (F.anim === 'soft') drink(d, F.x1, F.y1, 1, 1, 0, .08 * (1 - k));
          else drink(d, F.x1, F.y1 - b, 1, 1, F.anim === 'bounce' ? Math.sin(k * 12) * .12 * (1 - k) : 0); } }
      else if (held && held.t <= 0) drink(held.d, held.x0, held.y0, 1, 1, held.anim === 'roll' ? Math.PI / 2 : 0);
      for (const r of retCoins) if (r.t >= 0) { g.globalAlpha = Math.min(1, (r.life - r.t) / .4); coin(r.v, r.x, r.y, 8, Math.cos(r.t * 18)); g.globalAlpha = 1; }
      // 앞판 · 유리 · 가격표 · 버튼 · 포스트잇
      if (LF) { g.setTransform(1, 0, 0, 1, 0, 0); for (const r of LFR) g.drawImage(LF, r[0], r[1], r[2], r[3], r[0], r[1], r[2], r[3]); g.setTransform(2, 0, 0, 2, 0, 0); } else drawFront();
      // 배출구 덮개(연한 연기색 플라스틱) — 직원이 꺼낼 때 들림
      { const dp = LY0.disp, lift = held ? Math.min(1, held.t / .15) * (held.t < .6 ? 1 : Math.max(0, 1 - (held.t - .6) / .2)) : 0, x0 = dp[0][0] + 3, x1 = dp[1][0] - 3, y0 = dp[0][1] + 2, y1 = y0 + (dp[2][1] - dp[0][1]) * (.62 - .5 * lift);
        g.fillStyle = 'rgba(30,30,38,.38)'; g.fillRect(x0, y0, x1 - x0, y1 - y0); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x0, y1 - 2, x1 - x0, 2); }
      // 진열 칸 위에 올린 표시(모든 음료 같은 효과 — 정답 강조 없음)
      if (typeof hover === 'number' && hover >= 0 && !lock && !done) { const r = slotRect(hover); g.strokeStyle = 'rgba(255,225,138,.95)'; g.lineWidth = 2; rrect(r[0], r[1], r[2], r[3], 6); g.stroke(); }
      if (typeof press.k === 'number' && t - press.t < .14 && C.ENABLE_BUTTON_ANIMATION) drawTag(press.k, true);
      for (const k of ['500', '100', 'ret']) { if (press.k === k && t - press.t < .12 && C.ENABLE_BUTTON_ANIMATION) drawBtn(k, true); else if (hover === k && !lock && !done) { const b = BTN[k]; g.strokeStyle = 'rgba(255,225,138,.9)'; g.lineWidth = 2; rrect(b[0] - BW / 2 - 2, b[1] - BH / 2 - 2, BW + 4, BH + 4, 8); g.stroke(); } }
      drawLED();
      // 조명: 진열창 위 불빛(배출 중 깜빡)
      if (C.ENABLE_MACHINE_LIGHTS) { const w = LY0.window, fl = fall ? .5 + .5 * Math.sin(t * 60) : 1; g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(0, w[0][1], 0, w[0][1] + 40); gr.addColorStop(0, `rgba(255,250,230,${(.16 * fl).toFixed(3)})`); gr.addColorStop(1, 'rgba(255,250,230,0)'); g.fillStyle = gr; g.fillRect(w[0][0], w[0][1], w[1][0] - w[0][0], 40); g.globalCompositeOperation = 'source-over'; }
      // 넣는 동전
      for (const f of coinsF) { const q = Math.min(1, f.t / f.dur), e = ease(q), x = f.x0 + (f.x1 - f.x0) * e, y = f.y0 + (f.y1 - f.y0) * e - Math.sin(q * Math.PI) * 22; coin(f.v, x, y, 9 * (1 - .55 * Math.max(0, q - .7) / .3), Math.cos(q * 9)); }
      for (const p of parts) { g.globalAlpha = Math.max(0, 1 - p.t / p.life); g.fillStyle = p.c; g.fillRect(Math.round(p.x * 2) / 2 - p.s / 2, Math.round(p.y * 2) / 2 - p.s / 2, p.s, p.s); } g.globalAlpha = 1;
      drawEmp(); drawBoss();
      if (done === 'win') { const q = Math.min(1, (t - endT) / .3), cy = 250;
        g.globalAlpha = q; g.fillStyle = 'rgba(30,18,40,.85)'; rrect(426 - 150, cy - 42 - (1 - q) * 10, 300, 84, 14); g.fill(); g.strokeStyle = '#f6bd45'; g.lineWidth = 3; g.stroke();
        g.fillStyle = '#3d9a5d'; g.beginPath(); g.arc(426 - 110, cy - (1 - q) * 10, 16, 0, 7); g.fill(); g.strokeStyle = '#fffdf8'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(426 - 118, cy - (1 - q) * 10); g.lineTo(426 - 112, cy + 6 - (1 - q) * 10); g.lineTo(426 - 101, cy - 7 - (1 - q) * 10); g.stroke();
        txt('심부름 완료!', 426 + 14, cy - 14 - (1 - q) * 10, 22, '#ffe18a', 'center', INK, 5); txt('지부장이 만족했습니다.', 426 + 14, cy + 16 - (1 - q) * 10, 16.5, '#fffdf8', 'center', INK, 4); g.globalAlpha = 1; }
      if (done === 'fail') { const q = Math.min(1, (t - endT) / .25); g.fillStyle = `rgba(200,30,30,${(.16 * q).toFixed(2)})`; g.fillRect(0, 0, W, H); }
    };
    const burst = (x, y, cols, k, sp) => { for (let i = 0; i < k && parts.length < 140; i++) { const a = Math.random() * 6.283, s = sp * (.4 + Math.random() * .6); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, c: cols[i % cols.length], s: 2 + Math.random() * 2, life: .5 + Math.random() * .4, t: 0 }); } };
    const winNow = () => { done = 'win'; endT = t; SND.done(); bossSet('smug', 9); boss.nod = 1; empSet('smile', 9); emp.hop = 1.2; stopAmb();
      const dp = LY0.disp; burst((dp[0][0] + dp[1][0]) / 2, dp[0][1], ['#f6c33a', '#ffe18a', '#ffffff', '#3d9a5d'], 40, 220); c.after(1300, () => { if (!c.over) c.win(); }); };
    c.frame(dt0 => {
      if (!started) return;
      const dt = Math.min(.1, dt0 / (c.speed || 1)) * AS; t += dt; if (!lock && !done) idleT += dt;
      if (ledFlash > 0) ledFlash = Math.max(0, ledFlash - dt * 3); if (emp.hop > 0) emp.hop = Math.max(0, emp.hop - dt); if (boss.talk > 0) boss.talk -= dt; if (boss.nod > 0) boss.nod -= dt;
      if (shownMoney !== money && !coinsF.length) shownMoney = money;
      for (let i = coinsF.length - 1; i >= 0; i--) if ((coinsF[i].t += dt) >= coinsF[i].dur) coinsF.splice(i, 1);
      const cr = LY0.cret;
      for (let i = retCoins.length - 1; i >= 0; i--) { const r = retCoins[i]; r.t += dt; if (r.t < 0) continue; if (r.t > r.life) { retCoins.splice(i, 1); continue; }
        r.vy += 900 * dt; r.y += r.vy * dt; if (r.y > r.floor) { r.y = r.floor; if (r.vy > 60) { r.vy *= -.35; if (!r.bounced++) tone(3000 + Math.random() * 600, .03, 'triangle', .025); } else r.vy = 0; } }
      for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; if (p.t > p.life) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; }
      if (slotGone >= 0 && (!fall || fall.t > .12)) { slotBack += dt; if (slotBack > .5) slotGone = -1; }
      if (fall) { fall.t += dt; if (!fall.landed && fall.t / fall.dur > .74) { fall.landed = true; const F = fall; burst(F.x1, F.y1 - 6, ['#ffffff', F.d.primaryColor], 6, 60); }
        if (fall.t >= fall.dur) { const F = fall; fall = null; held = { d: F.d, x0: F.anim === 'roll' ? F.x1 + 18 : F.x1, y0: F.anim === 'roll' ? F.y1 - 8 : F.y1, t: -.12, anim: F.anim }; } }
      if (held) { const was = held.t; held.t += dt; if (was < 0 && held.t >= 0) { SND.flap(); empSet('smile', .9); emp.hop = .5; }
        if (was < .3 && held.t >= .3) { delivered.push(held.d); if (n >= need && !done) winNow(); }
        if (held.t > (done === 'win' ? 99 : .75)) { held = null; if (!done && n < need) order(); } }
      /* 화면이 바뀔 때만 다시 그림: 움직이는 연출이 있으면 매 프레임, 가만히 있으면 건너뜀 */
      const moving = fall || held || coinsF.length || retCoins.length || parts.length || done || emp.hop > 0 || boss.nod > 0 || boss.talk > 0 || ledFlash > 0 || slotGone >= 0 || t - press.t < .16;
      const ef = emp.until > t ? emp.face : t > emp.blinkAt ? 'blink' : 'neutral', bf = boss.until > t ? boss.face : (lock && !done ? 'idle' : idleT > 7 ? 'angry' : idleT > 4 ? 'sus' : 'idle');
      const key = moving ? 'm' + t : [ef, Math.sin(t * 2.1) > .55, bf, Math.min(line.length, Math.floor((t - lineT) * 40)), line, n, shownMoney, hover, lock, LB ? LB.width : 0, bakeN].join('|');
      if (key !== lastKey) { lastKey = key; draw(); }
    });

    if (window.__vendTest) window.__toegun.vend = {
      info: () => ({ started, done, n, need, money, shownMoney, lock, cur, want: shown[cur] && { id: shown[cur].id, name: shown[cur].name, price: shown[cur].price }, line,
        shown: shown.map(d => ({ id: d.id, name: d.name, price: d.price, ct: d.ct })), orders, bg: bgId, vm: vmId, emp: empId, t: +t.toFixed(2), limit: c.limit, elapsed: c.elapsed(), relax: c.relax, cover: c.over,
        loops: loops.size, coinsF: coinsF.length, retCoins: retCoins.length, falling: !!fall, held: !!held, delivered: delivered.length, bossFace: boss.face, empFace: emp.face }),
      xy: (x, y) => { const r = cv.getBoundingClientRect(); return [r.left + x / W * r.width, r.top + y / H * r.height]; },
      pos: k => { if (typeof k === 'number') { const r = slotRect(k); return [r[0] + r[2] / 2, r[1] + r[3] / 2]; } return BTN[k].slice(); },
      insert, giveBack, buy
    };
  } });