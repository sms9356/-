add({ id: 'lock', name: '캐비닛 자물쇠', cmd: '메모에 적힌 번호를 외워 자물쇠를 열어라', hint: '번호는 잠깐만 보입니다 · ▲▼ 로 맞추고 “열기” (숫자 키로 입력 가능) · 틀리면 실패', boss: '캐비닛 번호? 메모 붙여 놨잖나. 빨리 보고 떼게.', time: 20, lv: 2, icon: '🔐',
  setup(root, c) {
    const N = c.relax ? 3 : 4, code = Array.from({ length: N }, () => irand(0, 9)), cur = code.map(v => (v + irand(2, 8)) % 10), w = XW(root, 'x-wood'); let typed = 0;
    const memo = h('div', { class: 'x-memo' }, h('small', null, '캐비닛 번호'), h('b', null, code.join(' '))), dials = h('div', { class: 'x-dials' });
    const draw = () => dials.replaceChildren(...cur.map((v, i) => h('div', { class: 'x-dial' }, h('button', { class: 'btn', type: 'button', onclick: () => { cur[i] = (cur[i] + 1) % 10; sfx.tap(); draw(); } }, '▲'), h('b', null, String(v)), h('button', { class: 'btn', type: 'button', onclick: () => { cur[i] = (cur[i] + 9) % 10; sfx.tap(); draw(); } }, '▼'))));
    const open = () => { if (c.over) return; if (cur.join('') === code.join('')) c.win(); else c.fail(`자물쇠가 열리지 않습니다.\n번호는 ${code.join(' ')} 이었습니다.`); };
    w.append(memo, dials, h('button', { class: 'btn sun x-go', type: 'button', onclick: open }, '열기')); draw();
    c.after(c.relax ? 4200 : 3200, () => { memo.classList.add('gone'); memo.lastChild.textContent = code.map(() => '?').join(' '); });
    c.on(window, 'keydown', e => { if (/^[0-9]$/.test(e.key)) { cur[typed % N] = +e.key; typed++; sfx.tap(); draw(); } else if (e.key === 'Enter') { e.stopPropagation(); open(); } }, true);
  } });

/* 보안 인증 문제 자료(cap_build.py가 만듦) */
