G.match = { id: 'match', name: '명함 짝 맞추기', cmd: '같은 명함끼리 짝을 맞춰라', hint: '두 장씩 뒤집기 · 여섯 쌍을 모두 맞추면 통과', boss: '명함 정리 좀 해두게.', time: 42,
  setup(root, c) {
    const names = shuffle(NAMES.slice()).slice(0, 6); let open = [], lock = false, left = 6;
    const cards = shuffle(names.concat(names)).map(nm => { const b = h('button', { class: 'mt-card', type: 'button', onclick: () => {
      if (c.over || lock || b.classList.contains('on')) return; b.classList.add('on'); sfx.tap(); open.push({ b, nm });
      if (open.length === 2) { const [x, y] = open; open = [];
        if (x.nm === y.nm) { x.b.classList.add('ok'); y.b.classList.add('ok'); sfx.ok(); if (--left <= 0) c.win(); }
        else { lock = true; c.after(c.relax ? 800 : 550, () => { x.b.classList.remove('on'); y.b.classList.remove('on'); lock = false; }); } }
    } }, h('span', { class: 'f' }, pf(nm), h('small', null, '(주)지력상사'), nm), h('span', { class: 'b' }, '명함')); return b; });
    root.append(h('div', { class: 'pad col ctr' }, h('div', { class: 'mt-grid' }, cards)));
  } };
