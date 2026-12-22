add({ id: 'wifi', d3: 'screen', name: '손님용 와이파이', cmd: '와이파이 비밀번호를 외워 그대로 입력하라', hint: '비밀번호는 잠깐만 보입니다 · 화면 자판 클릭 또는 키보드 입력 · 틀리면 실패', boss: '손님 오셨는데 와이파이 좀 잡아 드리게.', time: 22, lv: 2, icon: '📶',
  setup(root, c) {
    const L = 'JRTGKB', code = pick(L.split('')) + pick(L.split('')) + Array.from({ length: c.relax ? 3 : 4 }, () => irand(0, 9)).join(''), w = XW(root), show = h('b', { class: 'x-pw' }, code), inp = h('b', { class: 'x-in' }), pad = h('div', { class: 'x-keys' }); let val = '', ready = false;
    const upd = () => { inp.textContent = val.padEnd(code.length, '·'); };
    const press = ch => { if (!ready || c.over) return; if (ch === '←') val = val.slice(0, -1); else if (val.length < code.length) val += ch; sfx.tap(); upd(); if (val.length === code.length) { ready = false; c.after(250, () => { if (val === code) c.win(); else c.fail(`비밀번호가 틀렸습니다.\n${code} 를 ${val} 로 입력했습니다.`); }); } };
    (L + '0123456789←').split('').forEach(ch => pad.append(h('button', { class: 'btn', type: 'button', onclick: () => press(ch) }, ch)));
    w.append(h('div', { class: 'x-sub' }, 'JIRYEOK-GUEST 비밀번호'), show, inp, pad); upd();
    c.after(c.relax ? 3400 : 2600, () => { show.textContent = '●'.repeat(code.length); show.classList.add('gone'); ready = true; pad.classList.add('on'); });
    c.on(window, 'keydown', e => { if (e.key === 'Backspace') { e.preventDefault(); press('←'); } else if (/^[a-zA-Z0-9]$/.test(e.key)) press(e.key.toUpperCase()); });
  } });
