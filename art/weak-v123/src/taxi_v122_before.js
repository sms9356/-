add({ id: 'taxi', name: '빈 택시 잡기', cmd: '빨간 “빈차” 등이 켜진 택시만 잡아라', hint: '빨강 = 빈차 · 초록 = 예약 · 꺼져 있으면 손님 탑승 · 잘못 잡으면 실패', boss: '택시 좀 잡아 주게. 나 먼저 타고 가게.', time: 14, lv: 1, icon: '🚕',
  setup(root, c) {
    /* v3.8 remaster: same rules as before — spawn every 0.55~1.05 s, an empty taxi guaranteed 2~4.2 s in and every 2.2~3.6 s after, speeds 70~112 (now ×2 for the
       426-wide canvas), two lanes, wrong pick = fail at once. Only the drawing, the hit box (whole car incl. roof sign) and the success/fail staging changed.
       The answer is the car's state value, never a colour read from the screen. */
    if (!document.getElementById('tx-css')) document.head.append(h('style', { id: 'tx-css' }, TX_CSS));
    const A = TXA.get(), W = TXA.W, H = TXA.H, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cv = h('canvas', { class: 'lowres tx-cv', width: W, height: H }), g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    const msgEl = h('b', null, '빈차를 잡으세요!'), plate = h('div', { class: 'tx-plate' }, h('img', { src: A.url.taxi, alt: '' }), msgEl);
    const leg = h('div', { class: 'tx-leg' }, ...[['빈차', 0], ['예약', 1], ['손님 탑승', 2]].map(([t, i]) => h('span', null, h('img', { src: A.url['sign' + i], alt: '' }), t)));
    const colon = h('i', null, ':'), clockMin = h('span'), clock = h('div', { class: 'tx-clock', 'aria-hidden': 'true' }, h('small', null, 'PM'), '5', colon, clockMin);
    root.append(cv, h('i', { class: 'lowres-fx' }), h('div', { class: 'tx-hud' }, plate, leg), clock);
    const mm = typeof S !== 'undefined' && S.playing && !S.practice ? Math.min(59, 46 + S.idx) : 54; clockMin.textContent = String(mm).padStart(2, '0');
    /* ---- traffic (rules unchanged) ---- */
    const cars = [], LANE_Y = [199, 235]; let id = 0;
    let t = 0, next = .4, emptyAt = rand(2, 4.2), done = false;
    const pickModel = () => Math.random() < .4 ? 'yellow' : pick(A.models.filter(m => m !== 'yellow'));
    const spawn = type => { const dir = Math.random() < .5 ? 1 : -1, lane = dir > 0 ? 0 : 1; cars.push({ id: ++id, model: pickModel(), x: dir > 0 ? -70 : W + 4, dir, lane, y: LANE_Y[lane], v: rand(70, 112) * 2 * (c.relax ? .8 : 1), type, wph: Math.random() * 4, brake: 0, door: 0, puff: Math.random() * .4, bobT: Math.random() * 3 }); };
    /* front-most car under the point wins: near lane is drawn last, so search the draw order backwards */
    const drawOrder = () => cars.slice().sort((a, b) => a.lane - b.lane || a.id - b.id);
    const carAt = (x, y) => { const o = drawOrder(); for (let i = o.length - 1; i >= 0; i--) { const q = o[i]; if (x >= q.x + 1 && x <= q.x + 64 && y >= q.y - 9 && y <= q.y + 28) return q; } return null; };
    /* ---- 김사원 on the pavement ---- */
    const kim = { x: 236, y: 186, mode: 'wait', t: 0, look: rand(2.5, 4), alpha: 1, tx: 0, ty: 0 };
    /* ---- effects (capped) ---- */
    const fx = [], petals = [];
    for (let i = 0; i < (RM ? 4 : 14); i++) petals.push({ x: Math.random() * W, y: 80 + Math.random() * 190, vx: rand(8, 20), vy: rand(10, 22), ph: Math.random() * 6, leaf: i < 2 });
    const addFx = o => { if (fx.length < 60) fx.push(Object.assign({ t: 0 }, o)); };
    const clouds = A.clouds.map((cl, i) => ({ cl, x: [30, 170, 250, 380][i], y: [18, 46, 70, 30][i], v: [3, 2, 4, 2.5][i] }));
    let shoot = rand(3, 7), shootT = -1, sx0 = 0, sy0 = 0;
    const flick = A.flick.map(f => ({ f, off: false, t: rand(1, 6) }));
    const snd = { brake: () => { tone(880, .18, 'sawtooth', .025); tone(620, .14, 'sawtooth', .02, .1); }, door: () => { tone(220, .05, 'square', .04); tone(330, .05, 'square', .035, .08); }, ok: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .1, 'triangle', .05, .25 + i * .07)), honk: () => { tone(392, .16, 'square', .05); tone(330, .2, 'square', .05, .18); }, tap: () => tone(660, .03, 'square', .025) };
    const pxOf = e => { const p = pt(e, root); return [p[0] * W / root.offsetWidth, p[1] * H / root.offsetHeight]; };
    c.on(root, 'pointermove', e => { const [x, y] = pxOf(e); cv.classList.toggle('over', !done && !!carAt(x, y)); });
    c.on(root, 'pointerdown', e => {
      e.preventDefault(); if (done || c.over) return; const [x, y] = pxOf(e); addFx({ k: 'ring', x, y, life: .28 });
      const car = carAt(x, y); if (!car) { snd.tap(); return; }
      done = true; cv.classList.remove('over'); c.pause(true);
      if (car.type === 0) {
        /* success: brake → stop → check → 김사원 waves, walks over, gets in → door shuts → win */
        car.brake = 1; car.hit = true; snd.brake(); kim.mode = 'hail'; kim.t = 0; msgEl.textContent = pick(['택시 잡기 성공!', '드디어 집에 간다!', '오늘도 무사히 퇴근!', '야근 탈출 성공!', '기사님, 집으로 가주세요!']); plate.classList.add('ok');
        addFx({ k: 'icon', icon: 'ok', x: car.x + 33, y: car.y - 14, life: 1.1 }); for (let i = 0; i < 10; i++) addFx({ k: 'spark', x: car.x + 33, y: car.y + 4, vx: rand(-60, 60), vy: rand(-70, -10), life: rand(.4, .7), col: pick(['#8CEB9B', '#FFF0AB', '#FFFDF8']) });
      } else {
        /* wrong taxi: red X, the car keeps going, then the usual fail */
        snd.honk(); kim.mode = 'panic'; kim.t = 0; plate.classList.add('bad'); msgEl.textContent = car.type === 1 ? '손님, 예약 차량입니다!' : '이미 손님이 타고 있습니다.';
        addFx({ k: 'icon', icon: 'fail', x: car.x + 33, y: car.y - 14, life: .8, follow: car }); addFx({ k: 'icon', icon: 'exclaim', x: kim.x + 6, y: kim.y - 34, life: .8 });
        c.after(620, () => c.fail(car.type === 1 ? '예약 택시였습니다.\n“손님, 예약 차량입니다!” 기사님이 손을 저으며 지나갔습니다.' : '이미 손님이 탄 택시였습니다.\n빈차 표시등이 꺼져 있었습니다. 기사님이 그냥 지나갔습니다.'));
      }
    });
    if (window.__txTest && window.__toegun) window.__toegun.tx = {
      state: () => ({ done, kim: kim.mode, cars: cars.map(q => ({ id: q.id, type: q.type, model: q.model, x: Math.round(q.x), y: q.y, dir: q.dir, v: Math.round(q.v) })) }),
      at: cid => { const q = cars.find(k => k.id === cid); if (!q) return null; const r = cv.getBoundingClientRect(); return [r.left + (q.x + 33) / W * r.width, r.top + (q.y + 12) / H * r.height]; },
      force: type => spawn(type), art: () => TXA };
    /* ---- drawing ---- */
    const drawCar = q => {
      const X = Math.round(q.x), moving = q.v > 1, bob = moving && !RM && Math.sin(q.bobT * 9) > .7 ? -1 : 0, Y = q.y + bob, R = q.dir > 0;
      /* under the car: wet-road reflection of its lights, shadow, head-lamp beam */
      g.fillStyle = 'rgba(8,8,20,.5)'; g.fillRect(X + 4, q.y + 25, 58, 3); g.fillRect(X + 8, q.y + 28, 50, 1);
      g.globalCompositeOperation = 'lighter';
      const sc = q.type === 0 ? '239,52,57' : q.type === 1 ? '57,217,119' : null;
      for (let y = q.y + 29; y < Math.min(H, q.y + 46); y += 2) { const a = .3 - (y - q.y - 29) / 60; if (sc) { g.fillStyle = `rgba(${sc},${a.toFixed(2)})`; g.fillRect(X + (R ? 30 : 32) + ((y >> 1) % 2), y, 3, 1); } g.fillStyle = `rgba(255,236,170,${(a * .7).toFixed(2)})`; g.fillRect(R ? X + 60 : X + 3, y, 3, 1); g.fillStyle = `rgba(255,60,50,${(a * (q.brake ? 1.2 : .5)).toFixed(2)})`; g.fillRect(R ? X + 3 : X + 60, y, 2, 1); }
      if (R) g.drawImage(A.beam, X + 63, Y + 7); else { g.save(); g.translate(X + 3, 0); g.scale(-1, 1); g.drawImage(A.beam, 0, Y + 7); g.restore(); }
      g.globalCompositeOperation = 'source-over';
      /* body + wheels in the car's own facing */
      g.save(); if (!R) { g.translate(X + 66, 0); g.scale(-1, 1); } else g.translate(X, 0);
      g.drawImage(A.body[q.model], 0, Y);
      if (q.type === 2) { g.fillStyle = '#1c1f2e'; g.fillRect(24, Y + 8, 3, 2); g.fillRect(23, Y + 10, 5, 1); }
      if (q.door > 0) { const d = Math.min(1, q.door); g.fillStyle = '#191B2B'; g.fillRect(19, Y + 6, 13, 15); g.fillStyle = '#FFF6DE'; g.fillRect(18 - Math.round(d * 3), Y + 7, 2, 13); }
      const f = Math.floor(q.wph) % 4; g.drawImage(A.wheel[f], 8, Y + 16 - bob); g.drawImage(A.wheel[(f + 1) % 4], 44, Y + 16 - bob);
      g.globalCompositeOperation = 'lighter'; g.drawImage(A.glowH, 57, Y + 9); if (q.brake) { g.drawImage(A.glowT, -8, Y + 8); g.fillStyle = '#ff5a4a'; g.fillRect(3, Y + 13, 2, 3); } g.globalCompositeOperation = 'source-over';
      g.restore();
      /* roof sign last, never mirrored, its glow equal for 빈차 and 예약 (the answer doesn't shine brighter) */
      const sx = R ? X + 21 : X + 24, sy = Y - 8;
      if (q.type !== 2) { g.globalCompositeOperation = 'lighter'; g.drawImage(q.type === 0 ? A.glowR : A.glowG, sx - 10, sy - 5); g.globalCompositeOperation = 'source-over'; }
      g.drawImage(A.sign[q.type], sx, sy);
    };
    const drawKim = dt => {
      kim.t += dt; let spr = A.kim.wait;
      if (kim.mode === 'wait') { kim.look -= dt; spr = kim.look < 0 ? A.kim.tired : A.kim.wait; if (kim.look < -1.2) kim.look = rand(2.5, 4.5); }
      else if (kim.mode === 'hail') spr = A.kim.hail;
      else if (kim.mode === 'panic') spr = A.kim.panic;
      else if (kim.mode === 'happy') spr = A.kim.happy;
      else if (kim.mode === 'walk') spr = A.kim.walk[Math.floor(kim.t * 8) % 2];
      if (kim.alpha <= 0) return;
      const x = Math.round(kim.x - 9), y = Math.round(kim.y - 24) - (kim.mode === 'happy' && Math.floor(kim.t * 6) % 2 ? 1 : 0);
      g.globalAlpha = kim.alpha; g.fillStyle = 'rgba(8,8,20,.4)'; g.fillRect(x + 3, kim.y, 12, 2);
      g.drawImage(spr, x, y); if (kim.mode !== 'happy' && kim.mode !== 'walk') g.drawImage(A.case, x - 3, y + 15); g.globalAlpha = 1;
    };
    c.frame(dt => {
      t += dt;
      /* spawning — identical to the old rules */
      next -= dt; if (next <= 0 && !done) { next = rand(.55, 1.05); let type = pick([1, 2, 2]); if (t >= emptyAt) { type = 0; emptyAt = t + rand(2.2, 3.6); } spawn(type); }
      for (let i = cars.length - 1; i >= 0; i--) { const q = cars[i]; if (q.brake && q.v > 0) q.v = Math.max(0, q.v - 430 * dt); q.x += q.v * q.dir * dt; q.wph += q.v * dt / 7; q.bobT += dt; if (q.x < -80 || q.x > W + 14) { cars.splice(i, 1); continue; }
        if (q.v > 20 && !RM) { q.puff -= dt; if (q.puff <= 0) { q.puff = rand(.25, .45); addFx({ k: 'puff', x: q.dir > 0 ? q.x - 2 : q.x + 62, y: q.y + 21, vx: -q.dir * rand(10, 22), vy: rand(-6, -2), life: .6 }); } } }
      /* success choreography once the taxi has stopped */
      const hit = cars.find(q => q.hit);
      if (hit && hit.v === 0 && !hit.shut) {
        if (hit.door === 0) { hit.door = .01; snd.door(); kim.mode = 'happy'; kim.t = 0; addFx({ k: 'icon', icon: 'exclaim', x: kim.x + 6, y: kim.y - 36, life: .5 }); }
        hit.door += dt * 5;
        if (kim.mode === 'happy' && kim.t > .35) { kim.mode = 'walk'; kim.t = 0; kim.tx = hit.x + (hit.dir > 0 ? 25 : 41); kim.ty = hit.y + 22; }
        if (kim.mode === 'walk') { const dx = kim.tx - kim.x, dy = kim.ty - kim.y, d = Math.hypot(dx, dy), s = 250 * dt; if (d > s) { kim.x += dx / d * s; kim.y += dy / d * s; } else { kim.mode = 'in'; kim.t = 0; } }
        if (kim.mode === 'in') { kim.alpha = Math.max(0, kim.alpha - dt * 5); if (kim.alpha === 0 && !hit.shut) { hit.shut = true; hit.door = 0; snd.door(); snd.ok(); for (let i = 0; i < 14; i++) addFx({ k: 'spark', x: hit.x + 33, y: hit.y + 2, vx: rand(-80, 80), vy: rand(-90, -20), life: rand(.5, .8), col: pick(['#8CEB9B', '#FFF0AB', '#FFD477']) }); c.after(520, () => c.win()); } }
      }
      /* sky */
      g.drawImage(A.sky, 0, 0); g.globalCompositeOperation = 'lighter'; g.drawImage(A.moonGlow, 352 - 35, 32 - 35); g.globalCompositeOperation = 'source-over';
      if (!RM) for (let i = 0; i < A.stars.length; i++) if (Math.sin(t * 2.3 + i * 1.7) > .55) { g.fillStyle = '#fff3c8'; g.fillRect(A.stars[i][0], A.stars[i][1], 1, 1); g.fillStyle = 'rgba(255,243,200,.4)'; g.fillRect(A.stars[i][0] - 1, A.stars[i][1], 3, 1); }
      for (const k of clouds) { if (!RM) k.x += k.v * dt; if (k.x > W + 10) k.x = -k.cl.width - 10; g.drawImage(k.cl, Math.round(k.x), k.y); }
      shoot -= dt; if (shoot <= 0 && !RM) { shoot = rand(6, 10); shootT = 0; sx0 = rand(60, 300); sy0 = rand(8, 40); }
      if (shootT >= 0) { shootT += dt; for (let k = 0; k < 7; k++) { const p = shootT * 220 - k * 3; g.fillStyle = k ? `rgba(255,240,210,${(.7 - k * .1).toFixed(2)})` : '#fffbe8'; g.fillRect(Math.round(sx0 + p), Math.round(sy0 + p * .42), 1, 1); } if (shootT > .55) shootT = -1; }
      /* city + street */
      g.drawImage(A.city, 0, 0);
      for (const w2 of flick) { w2.t -= dt; if (w2.t <= 0) { w2.off = !w2.off; w2.t = w2.off ? rand(.4, 2) : rand(2, 7); } if (w2.off) { g.fillStyle = '#221f37'; g.fillRect(...w2.f); } }
      for (let i = 0; i < A.avi.length; i++) { const [ax, ay, s] = A.avi[i]; if ((t + i * .37) % 1.4 < .7) { g.fillStyle = '#ff3b3b'; g.fillRect(ax, ay, s, s); g.fillStyle = 'rgba(255,59,59,.3)'; g.fillRect(ax - 1, ay - 1, s + 2, s + 2); } }
      g.globalCompositeOperation = 'lighter'; g.drawImage(A.refl[Math.floor(t * 3) % 2], 0, 0); g.globalCompositeOperation = 'source-over';
      drawKim(dt);
      for (const q of drawOrder()) drawCar(q);
      /* petals and leaves */
      for (const p of petals) { if (!RM) { p.ph += dt * 3; p.x += (p.vx + Math.sin(p.ph) * 8) * dt; p.y += p.vy * dt; } if (p.y > H || p.x > W + 4) { p.y = rand(70, 140); p.x = rand(-20, W * .7); } g.fillStyle = p.leaf ? '#7aa05a' : Math.sin(p.ph) > 0 ? '#f6b8d0' : '#e88ab0'; g.fillRect(Math.round(p.x), Math.round(p.y), Math.sin(p.ph) > .3 ? 2 : 1, 1); }
      /* effects */
      for (let i = fx.length - 1; i >= 0; i--) { const e = fx[i]; e.t += dt; if (e.t >= e.life) { fx.splice(i, 1); continue; } const k = e.t / e.life;
        if (e.k === 'ring') { const rr = 3 + k * 9; g.fillStyle = `rgba(255,246,200,${(1 - k).toFixed(2)})`; for (let a = 0; a < 6.28; a += .5) g.fillRect(Math.round(e.x + Math.cos(a) * rr), Math.round(e.y + Math.sin(a) * rr * .8), 1, 1); }
        else if (e.k === 'spark') { e.x += e.vx * dt; e.y += e.vy * dt; e.vy += 140 * dt; g.fillStyle = e.col; g.globalAlpha = 1 - k; g.fillRect(Math.round(e.x), Math.round(e.y), 2, 2); g.globalAlpha = 1; }
        else if (e.k === 'puff') { e.x += e.vx * dt; e.y += e.vy * dt; g.globalAlpha = .7 * (1 - k); g.drawImage(A.puff[Math.min(2, Math.floor(k * 3))], Math.round(e.x) - 4, Math.round(e.y) - 4); g.globalAlpha = 1; }
        else if (e.k === 'icon') { const ic = A.icon[e.icon], ex = e.follow ? e.follow.x + 33 : e.x, pop = k < .15 ? .6 + k / .15 * .4 : 1; const s = Math.round(16 * pop); g.drawImage(ic, Math.round(ex - s / 2), Math.round(e.y - s / 2 - (k > .7 ? (k - .7) * 20 : 0)), s, s); }
      }
      colon.classList.toggle('off', Math.floor(t * 2) % 2 === 1);
    });
  } });