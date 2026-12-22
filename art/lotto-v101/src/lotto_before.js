  lotto: { id: 'lotto', mis: 'lotto', name: '즉석복권', cmd: '은박을 긁어 같은 그림 세 개를 찾아라', hint: '문질러서 긁기 · 다 긁으면 당첨 확인 · 꽝은 없습니다', boss: '근무 시간에 복권을 긁나, 김사원?', time: 16, icon: '🎫', prize: '당첨',
    reward(c) { S.bonus += c.prizeN || 0; },
    setup(root, c) {
      const SYM = { b: ['보너스', '#f2bb66', 800], y: ['연차', '#9fc5a8', 500], k: ['커피', '#e0b98c', 300] }, r = Math.random(), win = r < .12 ? 'b' : r < .45 ? 'y' : 'k', o = Object.keys(SYM).filter(k => k !== win), FILL = ['야근', '회의', '보고', '회식'];
      const cells = shuffle([win, win, win, o[0], o[0], o[1], o[1], pick(FILL), pick(FILL)]);
      const w = XW(root, 'x-wood lt'), grid = h('div', { class: 'lt-grid' }, cells.map(k => { const s = SYM[k]; return h('i', { class: s ? 'p' : '', style: s ? `--c:${s[1]}` : '', 'data-k': k }, s ? s[0] : k); }));
      const cv = h('canvas', { class: 'lt-foil', width: '396', height: '246' }), q = cv.getContext('2d', { willReadFrequently: true }), msg = h('p', { class: 'lt-msg' }, '긁어 주세요');
      const g = q.createLinearGradient(0, 0, 396, 246); g.addColorStop(0, '#c9ccd4'); g.addColorStop(.5, '#eef0f4'); g.addColorStop(1, '#aeb3bd'); q.fillStyle = g; q.fillRect(0, 0, 396, 246);
      q.fillStyle = 'rgba(70,76,92,.35)'; q.font = '700 15px sans-serif'; for (let y = 22; y < 246; y += 34) for (let x = (y / 34 | 0) % 2 ? 8 : 52; x < 396; x += 96) q.fillText('긁으세요', x, y);
      w.append(h('div', { class: 'lt-card' }, h('b', null, '지력상사 즉석복권'), h('small', null, '같은 그림 3개면 당첨 · 보너스 800 · 연차 500 · 커피 300'), h('div', { class: 'lt-box' }, grid, cv), msg));
      let lx = null, ly = null, done = false; q.globalCompositeOperation = 'destination-out'; q.lineCap = 'round'; q.lineJoin = 'round'; q.lineWidth = 46;
      const rub = e => { if (c.over || done) return; const b = cv.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 396, y = (e.clientY - b.top) / b.height * 246; q.beginPath(); q.moveTo(lx == null ? x : lx, ly == null ? y : ly); q.lineTo(x + .1, y + .1); q.stroke(); if (lx == null || Math.hypot(x - lx, y - ly) > 14) tone(900 + Math.random() * 500, .015, 'square', .012); lx = x; ly = y; };
      c.on(cv, 'pointermove', rub); c.on(cv, 'pointerdown', e => { lx = ly = null; rub(e); e.preventDefault(); }); c.on(cv, 'pointerleave', () => { lx = ly = null; });
      c.every(180, () => {
        if (done) return; let im; try { im = q.getImageData(0, 0, 396, 246).data; } catch (e) { return; }
        let clear = 0, all = 0; for (let y = 6; y < 246; y += 12) for (let x = 6; x < 396; x += 12) { all++; if (im[(y * 396 + x) * 4 + 3] < 40) clear++; }
        msg.textContent = `긁은 정도 ${Math.round(clear / all * 100)}%`;
        if (clear / all >= .6) { done = true; c.pause(true); cv.classList.add('off'); const s = SYM[win]; c.prizeN = s[2]; c.prize = `${s[0]} 당첨 · +${s[2]}점`; grid.querySelectorAll(`[data-k="${win}"]`).forEach(el => el.classList.add('hit')); msg.textContent = `${s[0]} 세 개! +${s[2]}점`; sfx.ok(); c.after(1100, () => c.win()); }
      });
    } },
