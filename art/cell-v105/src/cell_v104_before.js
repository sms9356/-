add({ id: 'cell', d3: 'screen', name: '엑셀 좌표', cmd: '지부장이 부르는 셀을 클릭하라', hint: '열(A~H)과 행(1~8)을 찾아 클릭 · 다른 셀을 누르면 실패', boss: '거기 그 셀 말이야, 그 셀. 아 답답하네.', time: 15, lv: 1, icon: '📊',
  setup(root, c) {
    const need = c.relax ? 3 : 5, COLS = 'ABCDEFGH', w = XW(root, 'x-top'), q = h('div', { class: 'x-q' }), tb = h('div', { class: 'x-xl' }); let n = 0, tgt = '', used = new Set();
    const next = () => { do tgt = COLS[irand(0, 7)] + irand(1, 8); while (used.has(tgt)); used.add(tgt); q.textContent = `“${tgt} 셀 좀 눌러 보게.”  (${n + 1} / ${need})`; };
    tb.append(h('i')); for (const ch of COLS) tb.append(h('i', null, ch));
    for (let r = 1; r <= 8; r++) { tb.append(h('i', null, String(r))); for (const ch of COLS) { const id = ch + r, b = h('button', { type: 'button', onclick: () => { if (c.over || b.classList.contains('ok')) return; if (id === tgt) { b.classList.add('ok'); b.textContent = '✔'; sfx.ok(); n++; if (n >= need) c.win(); else next(); } else c.fail(`${id} 셀을 눌렀습니다.\n지부장이 부른 셀은 ${tgt}였습니다.`); } }, (r * 7 + ch.charCodeAt(0) * 3) % 4 === 0 ? String(((r * 37 + ch.charCodeAt(0) * 11) % 90 + 10) * 100) : ''); tb.append(b); } }
    w.append(q, tb); next();
  } });
