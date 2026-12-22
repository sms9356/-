G.ladder = { id: 'ladder', name: '사다리 타기', cmd: '사다리를 하나 골라라 · 퇴근 반, 야근 반', hint: '가는 길은 가려져 있습니다 · 여덟 줄 중 넷이 야근 · 지부장의 속임수 주의', boss: '야근할 사람은 공평하게 사다리로 정하지.', time: 13,
  setup(root, c) {
    const n = 8, X = k => 72 + k * 101, top = 112, bot = 436, slots = 18, cnt = irand(13, 17), gap = (bot - top - 56) / (slots - 1);
    const rungs = shuffle([...Array(slots).keys()]).slice(0, cnt).sort((a, b) => a - b).map(s => ({ col: irand(0, n - 2), y: Math.round(top + 28 + s * gap) }));
    const walk = (s, list) => { let p = s; const pts = [[X(p), top]]; for (const r of list) { if (r.col === p) { pts.push([X(p), r.y], [X(p + 1), r.y]); p++; } else if (r.col === p - 1) { pts.push([X(p), r.y], [X(p - 1), r.y]); p--; } } pts.push([X(p), bot]); return { end: p, pts }; };
    /* half of the eight ends are 야근 */
    const bad = new Set(shuffle([...Array(n).keys()]).slice(0, 4)); let picked = false, late = null, lateEl = null;
    /* 지부장의 속임수: 엿보기(길이 잠깐 보임) · 귀띔(야근 줄 하나를 알려 줌) · 가로줄 추가(내려가는 중에 한 줄 더) · 팻말 바꿔치기 · 없음 */
    const trick = pick(c.relax ? ['peek', 'tip', 'none'] : ['peek', 'tip', 'rung', 'swap', 'none']);
    let svg = '<svg class="ld-svg" viewBox="0 0 852 548" aria-hidden="true">'; for (let k = 0; k < n; k++) svg += `<line x1="${X(k)}" y1="${top}" x2="${X(k)}" y2="${bot}"/>`;
    svg += '<g class="ld-rungs">' + rungs.map(r => `<line x1="${X(r.col)}" y1="${r.y}" x2="${X(r.col + 1)}" y2="${r.y}"/>`).join('') + '</g><polyline class="ld-path" points=""/></svg>';
    root.insertAdjacentHTML('beforeend', svg);
    const path = root.querySelector('.ld-path'), me = h('div', { class: 'ld-me' }); me.innerHTML = ME; me.hidden = true;
    const ends = [...Array(n)].map((_, k) => h('div', { class: 'ld-end' + (bad.has(k) ? ' bad' : ' go'), style: `left:${X(k) - 44}px` }, bad.has(k) ? '야근' : '퇴근'));
    const go = k => {
      if (c.over || picked) return; picked = true; c.pause(true); sfx.tap(); root.classList.remove('ld-peek'); root.classList.add('ld-open'); btns.forEach((b, i) => { b.disabled = true; b.classList.toggle('sel', i === k); });
      let list = rungs;
      if (trick === 'rung') {
        /* a new rung is drawn right in the walker's lane, halfway between two slots, in the lower half */
        const ys = [...Array(slots - 1).keys()].map(s => Math.round(top + 28 + (s + .5) * gap)).filter(y => y > top + 150 && y < bot - 56), y = pick(ys);
        let p = k; for (const r of rungs) { if (r.y > y) break; if (r.col === p) p++; else if (r.col === p - 1) p--; }
        late = { col: p === 0 ? 0 : p === n - 1 ? n - 2 : p - irand(0, 1), y }; list = rungs.concat(late).sort((a, b) => a.y - b.y);
        lateEl = document.createElementNS('http://www.w3.org/2000/svg', 'line'); lateEl.setAttribute('class', 'ld-late');
        lateEl.setAttribute('x1', X(late.col)); lateEl.setAttribute('x2', X(late.col + 1)); lateEl.setAttribute('y1', y); lateEl.setAttribute('y2', y); root.querySelector('.ld-rungs').append(lateEl);
      }
      const w = walk(k, list), seg = []; let len = 0; for (let i = 1; i < w.pts.length; i++) { const d = Math.abs(w.pts[i][0] - w.pts[i - 1][0]) + Math.abs(w.pts[i][1] - w.pts[i - 1][1]); seg.push(d); len += d; }
      const dur = clamp(len / 520, 1.6, 2.8); let t = -.4, done = false, last = 0, swapped = false; me.hidden = false; me.style.transform = `translate(${X(k) - 16}px,${top - 52}px)`;
      c.frame(dt => {
        if (done) return; t += dt; let d = clamp(t / dur, 0, 1) * len, i = 0; while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const a = w.pts[i], b = w.pts[i + 1], f = seg[i] ? Math.min(1, d / seg[i]) : 1, x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f;
        path.setAttribute('points', w.pts.slice(0, i + 1).concat([[x, y]]).map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')); me.style.transform = `translate(${(x - 16).toFixed(1)}px,${(y - 52).toFixed(1)}px)`;
        if (i !== last) { last = i; tone(360 + i * 24, .04, 'square', .035); }
        if (late && !late.on && y > late.y - 54) { late.on = true; lateEl.classList.add('on'); say('잠깐, 줄 하나 더 긋지.', 'smug'); tone(196, .16, 'sawtooth', .05); }
        if (trick === 'swap' && !swapped && t > dur * .7) {
          /* the sign under the walker trades places with its neighbour: may save the day, may ruin it */
          swapped = true; const e = w.end, j = e === 0 ? 1 : e === n - 1 ? n - 2 : e + pick([-1, 1]), be = bad.has(e), bj = bad.has(j);
          [[e, bj], [j, be]].forEach(([q, isBad]) => { if (isBad) bad.add(q); else bad.delete(q); ends[q].className = 'ld-end swp ' + (isBad ? 'bad' : 'go'); ends[q].textContent = isBad ? '야근' : '퇴근'; });
          say('아차, 팻말이 바뀌었네?', 'smug'); tone(520, .06, 'square', .05); tone(390, .08, 'square', .05, .08);
        }
        if (t >= dur) {
          done = true; ends[w.end].classList.add('hit'); const ok = !bad.has(w.end); if (ok) sfx.ok(); else tone(150, .25, 'sawtooth', .06);
          c.after(700, () => { if (!ok) return c.fail(`${k + 1}번 사다리는 “야근”으로 이어졌습니다.\n여덟 줄 가운데 네 줄이 야근입니다.`); if (!S.practice) { rec.ladderWins = (rec.ladderWins || 0) + 1; save(); if (rec.ladderWins >= 3) mission('ladder'); } c.win(); });
        }
      });
    };
    const btns = [...Array(n)].map((_, k) => h('button', { class: 'btn ld-top', type: 'button', style: `left:${X(k) - 44}px`, onclick: () => go(k) }, `${k + 1}번`));
    const tag = h('p', { class: 'ld-trick' }, trick === 'peek' ? '엿보기 찬스 · 길이 잠깐 보입니다' : trick === 'tip' ? '라무의 귀띔 · 표시된 줄은 야근' : '대외비 사다리 · 지부장이 지켜보고 있습니다');
    root.append(tag, ...btns, ...ends, h('div', { class: 'ld-cover' }, h('b', null, '대외비'), h('span', null, '가는 길은 골라 봐야 압니다')), me);
    if (trick === 'peek') { root.classList.add('ld-peek'); c.after(1300, () => root.classList.remove('ld-peek')); }
    if (trick === 'tip') { const s = shuffle([...Array(n).keys()]).find(q => bad.has(walk(q, rungs).end)); if (s != null) { btns[s].classList.add('tip'); say(`김사원, ${s + 1}번은 야근이래요…`, 'idle', '라무 팀장'); } }
    c.on(window, 'keydown', e => { const k = '12345678'.indexOf(e.key); if (k >= 0 && !e.repeat) go(k); });
  } };
