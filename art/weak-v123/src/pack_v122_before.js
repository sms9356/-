G.pack = { id: 'pack', name: '퇴근 준비', cmd: '내 물건은 가방에, 회사 물건은 서랍에', hint: '물건을 끌어다 놓기 · 잘못 넣으면 실패', boss: '책상은 정리하고 가야지?', time: PACK_CONFIG.TIME_LIMIT,
  setup(root, c) {
    /* v4.3 remaster: 블렌더로 만든 소품 100종 중 개인 10 + 회사 10이 책상에 놓임. 들고 가까이 가면 가방·서랍이 열리고(가까운 쪽 하나만, 정답과 무관),
       놓는 순간 판정: 맞으면 안으로 들어가는 연출, 틀리면 즉시 실패. 20개를 모두 넣으면 성공 */
    if (!document.getElementById('pk-css')) document.head.append(h('style', { id: 'pk-css' }, PACK_CSS));
    const CFG = PACK_CONFIG, SC = PACK_SCENE, LW = 852, LH = 548, AS = CFG.ANIMATION_SPEED || 1, dur = v => v / AS;
    root.classList.add('pk-root');
    packValidate();
    const round = generatePackRound(PACK_ITEMS.filter(i => i.destination === 'bag'), PACK_ITEMS.filter(i => i.destination === 'drawer'));
    const total = round.length; let placed = 0, ready = false, finished = false, drag = null;
    const imgs = [];
    const im = (src, cls, extra) => { const e = h('img', Object.assign({ class: cls, src, alt: '', draggable: 'false' }, extra || {})); imgs.push(e); return e; };

    /* LAYER 01~03: 사무실·책상·고정 장식(한 장으로 사전 렌더) */
    root.append(im(SC.desk, 'pk-desk'));

    /* ---------- 가방·서랍: 상태 CLOSED → OPENING → OPEN → ITEM_ENTERING → CLOSING ---------- */
    const mkCont = (key, openMs, closeMs, plq, sub, plqXY) => {
      const S = SC[key], [x0, y0, x1, y1] = S.box, W = x1 - x0, H = y1 - y0, pos = `left:${x0}px;top:${y0}px;width:${W}px;height:${H}px`;
      const back = h('div', { class: 'pk-cont pk-' + key, style: pos }), fr = S.frames.map(src => im(src, '')); back.append(...fr);
      // 앞면(입구선 아래) 레이어: 들어가는 물건을 가림. 프레임과 같은 비율로 전환
      const front = h('div', { class: 'pk-front', style: `left:${x0}px;top:${S.frontTop}px;width:${W}px;height:${(y1 - S.frontTop).toFixed(2)}px` }), fz = S.fronts.map(src => im(src, '')); front.append(...fz);
      const o = S.open, hit = key === 'bag' ? { x0: o[0] - 16, y0: o[1] - 46, x1: o[2] + 16, y1: LH } : { x0: o[0] - 12, y0: y0 + 18, x1: o[2] + 12, y1: LH };
      const p = h('div', { class: 'pk-plq' + (key === 'drawer' ? ' dr' : ''), style: `left:${plqXY[0]}px;top:${plqXY[1]}px` }, h('b', null, plq), h('small', null, sub));
      root.append(back, front, p);
      return { key, S, back, front, fr, fz, hit, w: hit.x1 - hit.x0, openMs, closeMs, p: 0, state: 'CLOSED', want: false, entering: 0, shown: -1,
        mouth: { x0: o[0], x1: o[2], y: (o[1] + o[3]) / 2, lip: o[3] } };
    };
    const bag = mkCont('bag', CFG.BAG_OPEN_DURATION, CFG.BAG_CLOSE_DURATION, '내 가방', '집에 가져갈 물건', [200, 521]);
    const drawer = mkCont('drawer', CFG.DRAWER_OPEN_DURATION, CFG.DRAWER_CLOSE_DURATION, '회사 서랍', '회사에 두고 갈 물건', [640, 392]);
    const conts = [bag, drawer];
    const showFrame = k => {
      const n = k.fr.length - 1, f = k.p * n, i0 = Math.floor(f + 1e-6), t = f - i0;
      for (let i = 0; i <= n; i++) { const o = i === i0 ? 1 : i === i0 + 1 ? t.toFixed(3) : 0; k.fr[i].style.opacity = o; k.fz[i].style.opacity = o; }
    };
    conts.forEach(showFrame);

    /* ---------- 소리(공통 음량·음소거를 그대로 따름) ---------- */
    const nbuf = {};
    const noiseBuf = sec => { if (nbuf[sec]) return nbuf[sec]; const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return (nbuf[sec] = b); };
    const burst = (sec, type, f, vol, q = 1, delay = 0) => { if (opt.muted || !actx) return; try { const s = actx.createBufferSource(); s.buffer = noiseBuf(sec); const fl = actx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = actx.createGain(), t = actx.currentTime + delay; g.gain.setValueAtTime(0, actx.currentTime); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + sec); s.connect(fl).connect(g).connect(out()); s.start(t); s.stop(t + sec + .02); } catch (e) {} };
    const last = {};
    const SND = {
      pick: () => { tone(520, .035, 'triangle', .04); burst(.05, 'highpass', 2500, .02); },
      card: () => burst(.12, 'highpass', 3600, .06), key: () => { tone(2600, .05, 'triangle', .03); tone(3300, .06, 'triangle', .025, .05); tone(2900, .05, 'triangle', .02, .11); },
      leather: () => burst(.2, 'lowpass', 700, .1), paper: () => burst(.17, 'bandpass', 2300, .08, .7), thud: () => { tone(110, .09, 'sine', .09); burst(.06, 'lowpass', 400, .05); },
      fabric: () => burst(.22, 'lowpass', 900, .07), plastic: () => { tone(900, .03, 'square', .025); tone(1300, .03, 'square', .02, .03); },
      metal: () => { tone(1900, .08, 'triangle', .035); tone(2700, .1, 'triangle', .02, .02); }, slide: () => burst(.22, 'bandpass', 1500, .06, .6),
      clunk: () => { tone(150, .1, 'square', .05); tone(1800, .05, 'triangle', .025, .02); }, ceramic: () => { tone(1400, .12, 'triangle', .04); tone(2350, .1, 'sine', .025, .01); },
      glass: () => { tone(2100, .14, 'sine', .035); tone(3100, .1, 'sine', .02, .02); },
      bagOpen: () => { burst(.18, 'lowpass', 520, .09); tone(180, .12, 'triangle', .03); }, bagClose: () => { tone(120, .08, 'sine', .08); burst(.08, 'lowpass', 600, .06); },
      drawerOpen: () => { burst(.24, 'bandpass', 950, .06, .5); tone(230, .16, 'sawtooth', .01); }, drawerClose: () => { tone(170, .07, 'square', .04); tone(2200, .05, 'triangle', .03, .03); },
      done: () => [659, 784, 988, 1319].forEach((f, i) => tone(f, .13, 'triangle', .05, i * .08))
    };
    const snd = k => { const now = performance.now(); if (last[k] && now - last[k] < 60) return; last[k] = now; try { (SND[k] || SND.plastic)(); } catch (e) {} };

    /* ---------- HUD ---------- */
    const nEl = h('b', null, '0'), barEl = h('u'), tEl = h('b', null, '01:00');
    root.append(h('div', { class: 'pk-hud' }, h('span', null, '분류 완료 ', nEl, ` / ${total}`), h('i', { class: 'pk-bar' }, barEl), h('span', null, '남은 시간 ', tEl)));
    const doneEl = h('div', { class: 'pk-done' }, h('b', null, '퇴근 준비 완료!'), h('small', null, '내 물건은 가방에, 회사 물건은 서랍에'));
    root.append(doneEl);
    let lastSec = -1;
    const updHud = () => { nEl.textContent = placed; barEl.style.width = (placed / total * 100) + '%'; };

    /* ---------- 책상 위 20개: 5×4 칸에 무작위 배정 + 작은 흔들림 ---------- */
    const COLS = 5, ROWS = 4, AX0 = 18, AX1 = 834, AY0 = 34, AY1 = 300, CWd = (AX1 - AX0) / COLS, CHt = (AY1 - AY0) / ROWS;
    const slots = []; for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) slots.push([AX0 + (q + .5) * CWd, AY0 + (r + .5) * CHt - 6]);
    const order = CFG.RANDOM_ITEM_POSITION ? shufflePackItems(slots) : slots;
    const MAXW = 118, MAXH = 54;
    const items = round.map((it, i) => {
      const A = PACK_IMG[it.id], [sx, sy] = order[i], use3d = CFG.ENABLE_3D_ASSETS && A;
      const k = use3d ? Math.min(MAXW / A.w, MAXH / A.h) * it.scale : 1, w = use3d ? A.w * k : 0, hh = use3d ? A.h * k : 0;
      const x = sx + rand(-14, 14), y = sy + rand(-3, 3), rot = rand(-6, 6);
      const el = h('div', { class: 'pk-item', style: `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px` });
      const box = `width:${w.toFixed(1)}px;height:${hh.toFixed(1)}px;left:${(-w / 2).toFixed(1)}px;top:${(-hh / 2).toFixed(1)}px`;
      let imgEl = null, shEl = null;
      if (use3d) { shEl = im(A.s, 'pk-sh', { style: box }); imgEl = im(A.i, 'pk-img', { style: box + `;--r:${rot.toFixed(1)}deg` }); el.append(shEl, imgEl); }
      // 본체 영역(그림자 제외) 기준으로 잡기 범위·이름표 배치. 작은 물건도 최소 64×40은 잡히게
      const bb = use3d && A.b ? A.b : [0, 0, 1, 1], bx0 = -w / 2 + w * bb[0], bx1 = -w / 2 + w * bb[2], by0 = -hh / 2 + hh * bb[1], by1 = -hh / 2 + hh * bb[3];
      const cx = (bx0 + bx1) / 2, hw = Math.max(bx1 - bx0, 64) / 2 + 4, ht = Math.max(by1 - by0, 26);
      const tag = h('span', { class: 'pk-tag', style: `left:${cx.toFixed(1)}px;top:${(by1 + 1).toFixed(1)}px` }, it.name);
      const hit = h('i', { class: 'pk-hit', style: `left:${(cx - hw).toFixed(1)}px;top:${(by1 - ht - 4).toFixed(1)}px;width:${(hw * 2).toFixed(1)}px;height:${(ht + 22).toFixed(1)}px` });
      el.append(tag, hit); root.append(el);
      return { it, el, imgEl, shEl, tag, hit, x, y, ox: x, oy: y, w, hh, done: false };
    });

    /* ---------- 판정 범위 · 근접 ---------- */
    const distTo = (k, x, y) => Math.hypot(Math.max(k.hit.x0 - x, 0, x - k.hit.x1), Math.max(k.hit.y0 - y, 0, y - k.hit.y1));
    const inside = (k, x, y) => x >= k.hit.x0 && x <= k.hit.x1 && y >= k.hit.y0 && y <= k.hit.y1;
    const proximity = () => {
      for (const k of conts) {
        if (!drag) { k.want = false; continue; }
        const d = distTo(k, drag.x, drag.y) / k.w;
        k.cand = CFG.ENABLE_PROXIMITY_OPEN ? d <= (k.want ? CFG.PROXIMITY_CLOSE_DISTANCE : CFG.PROXIMITY_OPEN_DISTANCE) : inside(k, drag.x, drag.y);
        k.d = d;
      }
      if (!drag) return;
      const cs = conts.filter(k => k.cand).sort((a, b) => a.d - b.d);
      for (const k of conts) k.want = cs.length > 0 && k === cs[0];
    };

    /* ---------- 입력: 마우스·터치 드래그 ---------- */
    const okPtr = e => (e.pointerType === 'touch' || e.pointerType === 'pen') ? CFG.ENABLE_TOUCH : CFG.ENABLE_MOUSE;
    for (const I of items) {
      c.on(I.hit, 'pointerdown', e => {
        if (!ready || finished || c.over || I.done || drag || !okPtr(e)) return;
        e.preventDefault(); e.stopPropagation(); try { I.hit.setPointerCapture(e.pointerId); } catch (er) {}
        const [px, py] = pt(e, root); drag = { I, id: e.pointerId, dx: I.x - px, dy: I.y - py, x: I.x, y: I.y, vx: 0 };
        I.el.classList.add('drag'); if (!CFG.ENABLE_DRAG_SHADOW && I.shEl) I.shEl.style.visibility = 'hidden'; snd('pick'); proximity();
      });
      c.on(I.hit, 'pointermove', e => {
        if (!drag || drag.I !== I || e.pointerId !== drag.id) return;
        const [px, py] = pt(e, root), nx = clamp(px + drag.dx, 8, LW - 8), ny = clamp(py + drag.dy, 8, LH - 8);
        drag.vx = drag.vx * .7 + (nx - drag.x) * .3; drag.x = I.x = nx; drag.y = I.y = ny;
        I.el.style.left = nx.toFixed(1) + 'px'; I.el.style.top = ny.toFixed(1) + 'px'; I.el.style.setProperty('--tl', clamp(drag.vx * .8, -8, 8).toFixed(1) + 'deg');
        proximity();
      });
      const release = e => {
        if (!drag || drag.I !== I || (e && e.pointerId !== drag.id)) return;
        const x = drag.x, y = drag.y; drag = null; I.el.classList.remove('drag'); if (I.shEl) I.shEl.style.visibility = '';
        const tgt = !e || e.type === 'pointercancel' ? null : conts.find(k => inside(k, x, y));
        proximity();
        if (c.over || finished) return;
        if (!tgt) { goHome(I); return; }
        judge(I, tgt);
      };
      c.on(I.hit, 'pointerup', release); c.on(I.hit, 'pointercancel', release); c.on(I.hit, 'lostpointercapture', e => { if (drag && drag.I === I) release(e); });
    }
    const goHome = I => {
      const dx = I.x - I.ox, dy = I.y - I.oy; I.x = I.ox; I.y = I.oy; I.el.style.left = I.ox.toFixed(1) + 'px'; I.el.style.top = I.oy.toFixed(1) + 'px';
      try { I.el.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'translate(0,0)' }], { duration: dur(180), easing: 'cubic-bezier(.2,.8,.3,1)' }); } catch (e) {}
      snd('plastic');
    };

    /* 놓는 순간 판정: 맞으면 수납 연출(판정은 이미 끝남), 틀리면 즉시 기존 실패 처리 */
    const judge = (I, k) => {
      const it = I.it;
      if (it.destination !== k.key) {
        k.back.classList.remove('bad'); void k.back.offsetWidth; k.back.classList.add('bad');
        if (CFG.INSTANT_FAIL_ON_WRONG_DROP) c.fail(it.destination === 'drawer' ? `가방에 넣은 물건: ${it.name}\n회사 물건은 서랍에 두고 가야 합니다.` : `서랍에 넣은 물건: ${it.name}\n내 물건은 가방에 챙겨야 합니다.`);
        else goHome(I);
        return;
      }
      I.done = true; placed++; updHud(); k.entering++;
      const lastOne = placed === total;
      if (lastOne) { finished = true; c.pause(true); }   // 마지막 정답에서 성공 확정: 남은 연출 중 시간이 다 돼도 뒤집히지 않음
      enter(I, k, () => {
        k.entering--; sfx.ok();
        if (CFG.ENABLE_DROP_EFFECT) { const pop = h('i', { class: 'pk-pop', style: `left:${I.tx.toFixed(0)}px;top:${(k.mouth.lip - 14).toFixed(0)}px` }, '✓'); root.append(pop); c.after(dur(600), () => pop.remove()); }
        if (lastOne) { snd('done'); root.classList.add('pk-fin'); c.after(dur(1100), () => c.win()); }
      });
    };

    /* 수납 연출: 입구 위로 이동 → 앞판 뒤로 내려감(앞쪽 레이어가 가림). 물건 종류마다 다른 움직임 */
    const enter = (I, k, done) => {
      const it = I.it, m = k.mouth, tx = m.x0 + (m.x1 - m.x0) * (it.pocket + rand(-.08, .08)), ty = m.y - 4;
      I.tx = tx; const dx = tx - I.x, dy = ty - I.y, sink = (m.lip - ty) + I.hh * .9 + 10;
      const A = { slide: ['rotate(0deg) scale(.86)', 'rotate(0deg) scale(.8,.5)'], spin: ['rotate(160deg) scale(.8)', 'rotate(330deg) scale(.7)'], tilt: ['rotate(-14deg) scale(.82)', 'rotate(-18deg) scale(.76)'],
        flat: ['scale(.86,.62)', 'scale(.8,.42)'], drop: ['scale(.86)', 'scale(.8)'], squash: ['scale(.94,.78)', 'scale(.84,.62)'], pocket: ['scale(.76)', 'scale(.6)'],
        upright: ['scale(.84)', 'scale(.8)'], turn: ['rotate(-8deg) scale(.82)', 'rotate(0deg) scale(.76)'], heavy: ['scale(.88)', 'scale(.86)'] }[it.anim] || ['scale(.85)', 'scale(.8)'];
      I.el.classList.add('in'); snd(it.snd);
      if (I.tag) I.tag.style.opacity = 0; if (I.shEl) I.shEl.style.opacity = 0;
      const D = dur(CFG.DROP_ANIMATION_DURATION) * (it.weightClass === 'heavy' ? 1.15 : 1);
      let fin = false; const end = () => { if (fin) return; fin = true; I.el.remove(); done(); };
      try {
        const an = I.el.animate([{ transform: 'translate(0,0)', offset: 0 }, { transform: `translate(${dx}px,${dy - (it.anim === 'spin' ? 10 : 4)}px) ${A[0]}`, offset: .5 },
          { transform: `translate(${dx}px,${dy + sink}px) ${A[1]}`, offset: 1 }], { duration: D, easing: it.anim === 'heavy' ? 'cubic-bezier(.5,0,.85,1)' : 'cubic-bezier(.3,.1,.6,1)', fill: 'forwards' });
        an.onfinish = end;
      } catch (e) { end(); }
      c.after(D + 120, end);
    };

    /* ---------- 매 프레임: 가방·서랍 애니메이션(실제 시간 기준 1.0배속) · 남은 시간 ---------- */
    const opened = { bag: 'bagOpen', drawer: 'drawerOpen' }, closed = { bag: 'bagClose', drawer: 'drawerClose' };
    c.frame(dtS => {
      const dt = dtS / (c.speed || 1) * CFG.GAME_SPEED;     // 공통 루프가 곱한 업무 가속을 되돌림 → 정배속
      for (const k of conts) {
        const target = (k.want || k.entering > 0) ? 1 : 0, p0 = k.p;
        if (!CFG.ENABLE_CONTAINER_ANIMATION) k.p = target;
        else if (target > k.p) k.p = Math.min(1, k.p + dt * 1000 / dur(k.openMs));
        else if (target < k.p) k.p = Math.max(0, k.p - dt * 1000 / dur(k.closeMs));
        const st0 = k.state;
        k.state = k.p >= 1 ? (k.entering > 0 ? 'ITEM_ENTERING' : 'OPEN') : k.p <= 0 ? 'CLOSED' : target ? 'OPENING' : 'CLOSING';
        if (k.state === 'OPENING' && (st0 === 'CLOSED' || st0 === 'CLOSING' && p0 < .35)) snd(opened[k.key]);
        if (k.state === 'CLOSED' && st0 !== 'CLOSED') { snd(closed[k.key]); k.back.classList.remove('thump'); void k.back.offsetWidth; k.back.classList.add('thump'); }
        if (k.p !== p0 || k.shown < 0) { showFrame(k); k.shown = 1; }
        k.back.classList.toggle('near', !!drag && k.want);
      }
      const sec = Math.max(0, Math.ceil((c.limit - c.elapsed()) / 1000));
      if (sec !== lastSec) { lastSec = sec; tEl.textContent = `${String(sec / 60 | 0).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`; }
    });

    /* 필수 그림이 모두 준비되기 전에는 시계를 멈춰 둠(데이터 URL 디코딩) */
    c.pause(true);
    const go = () => { if (ready || c.over) return; ready = true; c.pause(false); root.classList.add('pk-ready'); };
    Promise.all(imgs.map(e => (e.decode ? e.decode() : Promise.resolve()).catch(() => {}))).then(go);
    c.after(4000, go);

    if (window.__packTest) window.__toegun.pack = {
      info: () => ({ ready, placed, total, finished, valid: packValidate(), ids: round.map(r => r.id), personal: round.filter(r => r.destination === 'bag').length, company: round.filter(r => r.destination === 'drawer').length,
        states: conts.map(k => ({ key: k.key, state: k.state, p: +k.p.toFixed(2), want: k.want })), limit: c.limit, speed: c.speed }),
      items: () => items.filter(I => !I.done).map(I => ({ id: I.it.id, name: I.it.name, dest: I.it.destination, x: +I.x.toFixed(1), y: +I.y.toFixed(1), w: +I.w.toFixed(1), h: +I.hh.toFixed(1), tag: I.tag.textContent, hx: +(I.x + I.hit.offsetLeft + I.hit.offsetWidth / 2).toFixed(1), hy: +(I.y + I.hit.offsetTop + I.hit.offsetHeight / 2 - 8).toFixed(1) })),
      geo: () => ({ bag: { ...bag.hit, mouth: bag.mouth }, drawer: { ...drawer.hit, mouth: drawer.mouth } }),
      round: () => generatePackRound(PACK_ITEMS.filter(i => i.destination === 'bag'), PACK_ITEMS.filter(i => i.destination === 'drawer')).map(r => r.id)
    };
  } };