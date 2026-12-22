  safe: { id: 'safe', mis: 'safe', name: '지부장의 비밀 금고', cmd: '금고 비밀번호 세 자리를 알아내라', hint: 'S = 숫자·자리 맞음 · B = 숫자만 맞음 · 서로 다른 숫자 3개 · 키보드 가능', boss: '…내 금고 앞에서 뭐 하나?', who: '', time: 75, icon: '🔐', prize: '실수 면제권',
    reward() { if (!S.shield) S.shield = 1; else S.bonus += 300; },
    setup(root, c) {
      const code = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), max = c.relax ? 10 : 8; let cur = [], n = 0;
      const w = XW(root, 'x-dark sf'), disp = h('div', { class: 'sf-disp' }), log = h('ol', { class: 'sf-log' }), left = h('p', { class: 'sf-left' }), tip = h('p', { class: 'sf-tip' }, '서로 다른 숫자 세 개입니다');
      const draw = () => { disp.replaceChildren(...[0, 1, 2].map(i => h('i', { class: cur[i] == null ? '' : 'on' }, cur[i] == null ? '' : String(cur[i])))); left.textContent = `남은 기회 ${max - n}번`; };
      const submit = () => {
        if (cur.length < 3) return; let s = 0, b = 0; cur.forEach((d, i) => { if (code[i] === d) s++; else if (code.includes(d)) b++; }); n++;
        log.append(h('li', { class: s === 3 ? 'sf-win' : '' }, h('em', null, n + '.'), h('b', null, cur.join(' ')), h('span', null, s === 3 ? '열림!' : s || b ? `${s ? s + 'S ' : ''}${b ? b + 'B' : ''}` : '아웃'))); log.scrollTop = 1e4;
        if (s === 3) { sfx.ok(); c.pause(true); door.classList.add('open'); c.after(800, () => c.win()); return; }
        if (n >= max) { c.fail(`비밀번호는 ${code.join('')}였습니다.\n기회를 모두 썼습니다.`); return; }
        if (n === 4) { const i = irand(0, 2); tip.textContent = `라무의 귀띔: ${i + 1}번째 자리는 ${code[i]}`; tip.classList.add('on'); sfx.tap(); }
        cur = []; draw(); tone(240, .08, 'square', .04);
      };
      const press = d => { if (c.over) return; if (d === 'ok') return submit(); if (d === '←') cur.pop(); else if (cur.length < 3 && !cur.includes(d)) { cur.push(d); tone(520 + d * 30, .04, 'square', .04); } else tone(160, .06, 'square', .04); draw(); };
      const pad = h('div', { class: 'sf-pad' }, [1, 2, 3, 4, 5, 6, 7, 8, 9, '←', 0, 'ok'].map(d => h('button', { type: 'button', class: d === 'ok' ? 'ok' : '', onclick: () => press(d) }, d === 'ok' ? '확인' : String(d))));
      const door = h('div', { class: 'sf-door' }, h('i', { class: 'sf-wheel' }), disp, pad);
      w.append(h('div', { class: 'sf-row' }, door, h('div', { class: 'sf-side' }, h('b', null, '시도 기록'), log, tip, left)));
      c.on(window, 'keydown', e => { if (/^[0-9]$/.test(e.key)) press(+e.key); else if (e.key === 'Backspace') { e.preventDefault(); press('←'); } else if (e.key === 'Enter') { e.preventDefault(); press('ok'); } });
      draw();
    } },
