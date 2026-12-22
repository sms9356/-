add({ id: 'call', d3: 'screen', name: '전화 돌리기', cmd: '찾는 사람 자리로 전화를 돌려라', hint: '벨이 끊기기 전에 그 사람 내선 버튼 클릭 · 자리는 매번 바뀝니다 · 틀리면 실패', boss: '전화 좀 받게. 나 찾으면 없다고 하고.', time: 22, lv: 2, icon: '☎️',
  setup(root, c) {
    const need = c.relax ? 4 : 5, w = XW(root), q = h('div', { class: 'x-q' }), bar = h('i'), grid = h('div', { class: 'x-ext' }); let n = 0, tgt, left = 0, lim = 0;
    w.append(h('span', { class: 'x-step' }), q, h('div', { class: 'x-ring' }, bar), grid);
    const round = () => { const ppl = shuffle(NAMES.slice()).slice(0, 6); tgt = pick(ppl); lim = left = Math.max(2.1, (c.relax ? 4 : 3.3) - n * .25); w.firstChild.textContent = `${n + 1} / ${need}`; q.textContent = `“${tgt} 님 계신가요?”`; tone(880, .09, 'square', .05); c.after(140, () => tone(880, .09, 'square', .05));
      grid.replaceChildren(...ppl.map((nm, i) => h('button', { class: 'btn', type: 'button', onclick: () => { if (c.over) return; if (nm === tgt) { sfx.ok(); n++; if (n >= need) c.win(); else round(); } else c.fail(`${nm} 님 자리로 돌렸습니다.\n전화는 ${tgt} 님을 찾고 있었습니다.`); } }, pf(nm), h('b', null, nm), h('em', null, `내선 ${101 + i}`)))); };
    round(); c.frame(dt => { left -= dt; bar.style.width = clamp(left / lim * 100, 0, 100) + '%'; if (left <= 0) c.fail(`전화가 끊겼습니다.\n${tgt} 님을 찾는 전화였습니다.`); });
  } });
