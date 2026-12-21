G.mole = { id: 'mole', name: '지부장 두더지', cmd: '고개 내미는 지부장만 눌러라', hint: '지부장 8번 · 다른 직원을 누르면 실패', boss: '김사원~ 어디 있나~', time: 16,
  setup(root, c) {
    const need = 8, holes = [], hud = h('p', { class: 'dot-hud' }), grid = h('div', { class: 'mo-grid' }); let got = 0, acc = .2;
    const show = () => hud.textContent = `잡은 지부장 ${got} / ${need}`;
    for (let i = 0; i < 9; i++) {
      const head = h('div', { class: 'mo-head' }), b = h('button', { class: 'mo-hole', type: 'button' }, head, h('i')), o = { b, head, kind: null, t: 0, hit: false };
      b.addEventListener('pointerdown', e => {
        e.preventDefault(); if (c.over || !o.kind || o.hit) return;
        if (o.kind === 'jr') { c.fail(`${o.who}을(를) 눌렀습니다.\n“김사원… 저한테 왜 그러세요…”`); return; }
        o.hit = true; head.dataset.mood = 'shock'; got++; show(); tone(520 + got * 40, .06, 'square', .05); o.t = .22; if (got >= need) c.win();
      });
      holes.push(o); grid.append(b);
    }
    root.append(h('div', { class: 'mo-wrap' }, grid), hud); show();
    const up = c.relax ? 1.25 : .95, gap = c.relax ? .62 : .5;
    c.frame(dt => {
      acc += dt;
      for (const o of holes) if (o.kind) { o.t -= dt; if (o.t <= 0) { o.kind = null; o.hit = false; o.b.classList.remove('up'); } }
      if (acc > gap) { acc = 0; const free = holes.filter(o => !o.kind); if (free.length) { const o = pick(free); o.kind = Math.random() < .72 ? 'boss' : 'jr'; o.t = up; o.head.dataset.mood = 'smug'; if (o.kind === 'boss') o.head.innerHTML = BOSS; else { o.who = pick(NAMES); o.head.replaceChildren(pf(o.who)); } o.b.classList.add('up'); } }
    });
  } };