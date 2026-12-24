add({ id: 'cafe', name: '구내식당 배식', cmd: '식권에 적힌 반찬만 골라 식판에 담아라', hint: '지나가는 반찬 클릭 · 식권에 없는 걸 집으면 실패', boss: '저녁 먹고 야근하지? …아니라고? 그럼 내 것만 받아 오게.', time: CAFE_CONFIG.TIME_LIMIT, lv: 2, icon: '🍱',
  setup(root, c) {
    /* v4.4 remaster: 블렌더로 만든 반찬 80종이 배식대 벨트(왼쪽→오른쪽)로 지나감. 식권(식단 20종 중 하나)에 있는 반찬을 누르면
       배식 도구가 떠서 식판 제자리 칸으로 옮겨 담음. 누르는 순간 판정: 식권에 없는 반찬이면 즉시 실패, 마지막 반찬을 누르는 순간 성공 확정 */
    if (!document.getElementById('cf-css')) document.head.append(h('style', { id: 'cf-css' }, CAFE_CSS));
    const CFG = CAFE_CONFIG, SC = CAFE_SCENE, AS = CFG.ANIMATION_SPEED || 1, dur = v => v / AS;
    root.classList.add('cf-root');
    const ticket = cafeMakeTicket(cafePickMenu()), sp = cafeSpawner(ticket), N = ticket.ids.length;
    const served = new Set(), pans = [], imgs = [];
    let ready = false, finished = false, t = 0, nextIn = 0, beltX = 0;
    const speed = CFG.BELT_SPEED * 4 * (c.relax ? .8 : 1);   // 화면 px/초
    const im = (src, cls, extra) => { const e = h('img', Object.assign({ class: cls || '', src, alt: '', draggable: 'false' }, extra || {})); imgs.push(e); return e; };

    /* LAYER: 배경(벽·창·칠판·배식대·테이블·빈 식판) · 벨트 마디 · 앞 난간 */
    const B = SC.belt;
    const belt = h('div', { class: 'cf-belt', style: `top:${B.top}px;height:${(B.bot - B.top).toFixed(1)}px` });
    root.append(im(SC.bg, 'cf-bg'), belt, im(SC.front, 'cf-front'));

    /* 식권(지력상사 사내식당 · 오늘의 식권) */
    const cells = {};
    const tk = h('div', { class: 'cf-tk' }, h('span', { class: 'cf-tk-tab' }, `오늘의 식권 · ${ticket.menu}`),
      h('div', { class: 'cf-tk-stub' }, h('small', null, '지력상사'), h('b', null, '식권'), h('small', null, '사내식당'), h('i')),
      ticket.ids.map(id => (cells[id] = h('div', { class: 'cf-cell' }, im(CAFE_IMG[id].icon.u, ''), h('b', null, ticket.label(id))))));
    /* 오늘의 메뉴 체크 카드 */
    const rows = {};
    const card = h('div', { class: 'cf-card' }, h('h4', null, '오늘의 메뉴'), h('em', null, ticket.menu), ticket.ids.map(id => (rows[id] = h('p', null, h('i'), ticket.label(id)))));
    /* 시간 · 진행 */
    const nEl = h('b', null, '0'), tEl = h('b', null, '01:00');
    const hud = h('div', { class: 'cf-hud' }, h('span', null, '배식 ', nEl, ` / ${N}`), h('span', null, '남은 시간 ', tEl));
    /* 기존 직원(랜덤 1명) + 말풍선 */
    const who = pick(NAMES.filter(n => FACES[n]));
    const pp = h('div', { class: 'cf-pp' }, pf(who), h('b', null, who)), bub = h('div', { class: 'cf-bub' }, '식권에 있는 메뉴만 정확히 담아요!');
    const say = (txt, cls) => { bub.textContent = txt; bub.classList.remove('pulse'); void bub.offsetWidth; bub.classList.add('pulse'); c.after(140, () => bub.classList.remove('pulse')); if (cls) { pp.classList.remove('hop', 'oops'); void pp.offsetWidth; pp.classList.add(cls); } };
    const done = h('div', { class: 'cf-done' }, h('b', null, '배식 완료!'), h('small', null, '지부장 식사 준비 완료'));
    root.append(tk, card, hud, pp, bub, done);

    /* ---------- 소리(공통 음량·음소거 그대로) ---------- */
    const nbuf = {};
    const noiseBuf = sec => { if (nbuf[sec]) return nbuf[sec]; const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return (nbuf[sec] = b); };
    const burst = (sec, type, f, vol, q = 1, delay = 0) => { if (opt.muted || !actx) return; try { const s = actx.createBufferSource(); s.buffer = noiseBuf(sec); const fl = actx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = actx.createGain(), t0 = actx.currentTime + delay; g.gain.setValueAtTime(0, actx.currentTime); g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0005, t0 + sec); s.connect(fl).connect(g).connect(out()); s.start(t0); s.stop(t0 + sec + .02); } catch (e) {} };
    const SND = {
      paddle: () => { burst(.07, 'lowpass', 700, .05); },
      ladle: () => { tone(1250, .05, 'triangle', .03); burst(.16, 'bandpass', 900, .05, 2, .05); },
      tongs: () => { tone(1700, .03, 'square', .02); tone(2100, .03, 'square', .015); },
      spoon: () => { tone(1500, .04, 'triangle', .03); },
      plop: () => burst(.09, 'lowpass', 420, .07),
      dup: () => tone(440, .06, 'triangle', .03),
      bad: () => { tone(196, .22, 'sawtooth', .05); tone(185, .22, 'sawtooth', .04); },
      done: () => { [660, 880, 1175].forEach((f, i) => c.after(i * 90, () => tone(f, .12, 'triangle', .05))); }
    };

    /* ---------- 김 ---------- */
    const steam = (parent, x, y, n = 2, spread = 26) => { if (!CFG.ENABLE_STEAM_EFFECT) return; for (let i = 0; i < n; i++) parent.append(h('i', { class: 'cf-steam', style: `left:${(x + (i - (n - 1) / 2) * spread / Math.max(1, n - 1) + rand(-4, 4)).toFixed(1)}px;top:${y.toFixed(1)}px;animation-delay:${(-rand(0, 1.8)).toFixed(2)}s;--dx:${rand(-6, 6).toFixed(1)}px` })); };

    /* ---------- 벨트 위 반찬 통: ON_BELT → SELECTED → PICKUP → TRANSFER → SERVING → SETTLE → COMPLETE ---------- */
    const spawn = x => {
      if (pans.length >= CFG.VISIBLE_FOOD_SLOTS) return false;
      const gap = rand(CFG.SPAWN_INTERVAL_MIN, CFG.SPAWN_INTERVAL_MAX), id = sp.next(t, gap), f = CAFE_BY_ID[id], A = CAFE_IMG[id].pan;
      const el = h('div', { class: 'cf-pan', style: `width:${A.w}px;height:${A.h}px` }, im(A.u, ''));
      if (f.hot) steam(el, A.ax, A.ay - (f.slot === 'soup' ? 34 : 24), 2, 40);
      const tag = h('span', { class: 'cf-tag', style: `left:0;top:${SC.labelY.toFixed(1)}px` }, f.name);
      const P = { f, el, tag, A, x: x == null ? -A.w + A.ax : x, state: 'ON_BELT' };
      const press = e => { if ((e.pointerType === 'mouse' && !CFG.ENABLE_MOUSE) || ((e.pointerType === 'touch' || e.pointerType === 'pen') && !CFG.ENABLE_TOUCH)) return; e.preventDefault(); tap(P); };
      c.on(el, 'pointerdown', press);
      root.append(el, tag); pans.push(P); place(P); nextIn = gap; return true;
    };
    const place = P => { P.el.style.transform = `translate(${(P.x - P.A.ax).toFixed(1)}px,${(B.cy - P.A.ay).toFixed(1)}px)`; P.tag.style.transform = `translateX(${P.x.toFixed(1)}px) translateX(-50%)`; };
    const note = (x, y, txt) => { const e = h('span', { class: 'cf-note', style: `left:${x.toFixed(0)}px;top:${y.toFixed(0)}px` }, txt); root.append(e); c.after(900, () => e.remove()); };

    const tap = P => {
      if (c.over || !ready || finished) return;
      const f = P.f;
      if (!ticket.ids.includes(f.id)) {      // 식권에 없는 반찬: 누르는 순간 실패
        if (!CFG.FAIL_ON_WRONG_FOOD) { SND.dup(); note(P.x, B.top - 4, '식권에 없는 반찬이에요'); return; }
        P.state = 'SELECTED'; P.el.classList.add('bad'); SND.bad(); say('앗! 그건 식권에 없어요!', 'oops');
        c.fail(`식권에 없는 반찬입니다! (${f.name})\n지부장은 그 반찬을 싫어합니다.`); return;
      }
      if (served.has(f.id)) { SND.dup(); note(P.x, B.top - 4, '이미 담은 반찬이에요'); return; }
      served.add(f.id); sp.serve(f.id); P.state = 'SELECTED'; P.el.classList.add('used');
      cells[f.id].classList.add('on'); rows[f.id].classList.add('on'); nEl.textContent = served.size;
      const lastOne = served.size >= N;
      if (lastOne) { finished = true; c.pause(true); }   // 마지막 반찬에서 성공 확정: 남은 연출 중 시간이 다 돼도 뒤집히지 않음
      say(lastOne ? '다 담았어요! 배식 완료!' : `좋아요! ${N - served.size}개 남았어요`, 'hop');
      serve(P, lastOne);
    };

    /* 식판 칸 위치(배경 렌더에서 계산한 화면 좌표) */
    const slotXY = id => { const s = SC.slots[ticket.slots[id]]; return [s[0], s[1] - (CAFE_BY_ID[id].slot === 'soup' ? SC.soupLift : 0)]; };
    const serve = (P, lastOne) => {
      const f = P.f, T = CAFE_IMG[f.id].tray, [sx, sy] = slotXY(f.id);
      const por = h('div', { class: 'cf-por', style: `left:${(sx - T.ax).toFixed(1)}px;top:${(sy - T.ay).toFixed(1)}px;width:${T.w}px;height:${T.h}px;--sd:${dur(CFG.FOOD_SETTLE_DURATION)}ms` }, h('img', { src: T.u, alt: '', draggable: 'false', style: 'width:100%;height:100%' }));
      const settle = () => {
        P.state = 'SETTLE'; por.style.visibility = ''; SND.plop();
        if (CFG.ENABLE_TRAY_ANIMATION) { por.classList.add('settle'); const r = h('i', { class: 'cf-ring', style: `left:${sx.toFixed(0)}px;top:${sy.toFixed(0)}px` }); root.append(r); c.after(450, () => r.remove()); }
        c.after(dur(CFG.FOOD_SETTLE_DURATION), () => {
          P.state = 'COMPLETE'; por.classList.remove('settle');
          if (CFG.ENABLE_LIQUID_ANIMATION && f.slot === 'soup') por.classList.add('liq');
          if (f.hot) steam(root, sx, sy - T.h * .45, f.slot === 'side' ? 1 : 2, 30);
          if (lastOne) { SND.done(); root.classList.add('cf-fin'); c.after(dur(1100), () => c.win()); }
        });
      };
      por.style.visibility = 'hidden'; root.append(por);
      if (!CFG.ENABLE_SERVING_ANIMATION) { settle(); return; }
      /* PICKUP: 배식 도구가 반찬 통에서 한 번 뜸 → TRANSFER: 포물선으로 식판 칸까지 → SERVING: 내려놓음 */
      const x0 = P.x, y0 = B.cy - P.A.ay * .55, pk = dur(CFG.ENABLE_FOOD_PICKUP_ANIMATION ? CFG.PICKUP_DURATION : 0), mv = dur(CFG.FOOD_MOVE_DURATION);
      (SND[f.tool] || SND.tongs)();
      P.state = 'PICKUP';
      const fly = h('div', { class: 'cf-fly', style: `width:${T.w}px;height:${T.h}px` }, h('img', { src: T.u, alt: '', draggable: 'false', style: 'width:100%;height:100%' }));
      const ut = CFG.ENABLE_FOOD_PICKUP_ANIMATION ? h('img', { class: 'cf-ut', src: SC.ut[f.tool] || SC.ut.tongs, alt: '', draggable: 'false' }) : null;
      root.append(fly); if (ut) root.append(ut);
      const fs = .55, peak = Math.min(y0, sy) - 70, steps = 9, kf = [], ku = [];
      for (let i = 0; i <= steps; i++) {
        const u = i / steps, x = x0 + (sx - x0) * u, y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * peak + u * u * sy, s = fs + (1 - fs) * u;
        kf.push({ transform: `translate(${(x - T.ax * s).toFixed(1)}px,${(y - T.ay * s).toFixed(1)}px) scale(${s.toFixed(3)})`, transformOrigin: '0 0' });
        ku.push({ transform: `translate(${(x + 26).toFixed(1)}px,${(y - 34).toFixed(1)}px) rotate(${(-18 + 30 * u).toFixed(1)}deg)` });
      }
      fly.style.transformOrigin = '0 0'; fly.style.transform = kf[0].transform; fly.style.opacity = 0;
      if (ut) { ut.animate([{ transform: `translate(${x0 + 26}px,${y0 - 60}px) rotate(-30deg)`, opacity: 0 }, { transform: `translate(${x0 + 26}px,${y0 - 30}px) rotate(-18deg)`, opacity: 1 }], { duration: Math.max(1, pk), fill: 'forwards', easing: 'ease-out' }); }
      c.after(pk, () => {
        if (c.over && !finished) return;
        P.state = 'TRANSFER'; fly.style.opacity = 1;
        fly.animate(kf, { duration: mv, fill: 'forwards', easing: 'cubic-bezier(.3,.1,.4,1)' });
        if (ut) ut.animate(ku, { duration: mv, fill: 'forwards', easing: 'cubic-bezier(.3,.1,.4,1)' });
        c.after(mv, () => {
          P.state = 'SERVING'; fly.remove();
          if (ut) ut.animate([{ opacity: 1 }, { opacity: 0, transform: ku[steps].transform + ' translateY(-14px)' }], { duration: 160, fill: 'forwards' }).onfinish = () => ut.remove();
          settle();
        });
      });
    };

    /* 시작할 때 벨트에 이미 반찬 몇 개가 올라와 있음(오른쪽부터) */
    { let x = 852 - rand(40, 110); const pre = []; while (x > 40) { pre.push(x); x -= speed * rand(CFG.SPAWN_INTERVAL_MIN, CFG.SPAWN_INTERVAL_MAX); } pre.reverse(); t = -pre.length; for (const px of pre.reverse()) { spawn(px); t += 1; } t = 0; nextIn = rand(.15, .4); }

    /* ---------- 매 프레임: 벨트 이동(실제 시간 1.0배속) · 생성 · 남은 시간 ---------- */
    let lastSec = -1;
    c.frame(dtS => {
      const dt = dtS / (c.speed || 1) * CFG.GAME_SPEED;
      if (!ready) return;
      t += dt; beltX = (beltX + speed * dt) % 22; belt.style.backgroundPosition = `${beltX.toFixed(1)}px 0`;
      if (!finished) { nextIn -= dt; if (nextIn <= 0 && !spawn()) nextIn = .1; }
      for (let i = pans.length - 1; i >= 0; i--) {
        const P = pans[i]; P.x += speed * dt;
        if (P.x - P.A.ax > 852 + 10) { P.el.remove(); P.tag.remove(); pans.splice(i, 1); continue; }
        place(P);
      }
      const sec = Math.max(0, Math.ceil((c.limit - c.elapsed()) / 1000));
      if (sec !== lastSec) { lastSec = sec; tEl.textContent = `${String(sec / 60 | 0).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`; }
    });

    /* 그림이 모두 준비되기 전에는 시계를 멈춰 둠(데이터 URL 디코딩) — 반찬 통 80종은 미리 디코딩해 둠 */
    c.pause(true);
    const pre = CAFE_FOODS.map(f => { const e = new Image(); e.src = CAFE_IMG[f.id].pan.u; return e; }).concat(ticket.ids.map(id => { const e = new Image(); e.src = CAFE_IMG[id].tray.u; return e; }), Object.values(SC.ut).map(u => { const e = new Image(); e.src = u; return e; }));
    const go = () => { if (ready || c.over) return; ready = true; c.pause(false); root.classList.add('cf-ready'); };
    Promise.all(imgs.concat(pre).map(e => (e.decode ? e.decode() : Promise.resolve()).catch(() => {}))).then(go);
    c.after(4000, go);

    if (window.__cafeTest) window.__toegun.cafe = {
      info: () => ({ ready, finished, menu: ticket.menu, ids: ticket.ids.slice(), labels: ticket.ids.map(ticket.label), slots: { ...ticket.slots }, served: [...served], valid: cafeValidate(), limit: c.limit, speed: c.speed, beltSpeed: speed, t }),
      pans: () => pans.map(P => { const r = P.el.getBoundingClientRect(), rr = root.getBoundingClientRect(), k = rr.width / 852; return { id: P.f.id, name: P.f.name, want: ticket.ids.includes(P.f.id), x: +P.x.toFixed(1), state: P.state, cx: +(r.left + r.width / 2 - rr.left) / k, cy: +(r.top + r.height * .55 - rr.top) / k }; }),
      sim: (n, menuIndex) => { const tk2 = cafeMakeTicket(menuIndex == null ? cafePickMenu() : menuIndex), s2 = cafeSpawner(tk2); let tt = 0; const out = []; for (let i = 0; i < n; i++) { const g = rand(CFG.SPAWN_INTERVAL_MIN, CFG.SPAWN_INTERVAL_MAX); out.push([+tt.toFixed(2), s2.next(tt, g)]); tt += g; } return { ticket: tk2.ids, menu: tk2.menu, seq: out }; },
      pickMenu: () => cafePickMenu()
    };
  } });