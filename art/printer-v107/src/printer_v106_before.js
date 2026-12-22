G.printer = { id: 'printer', name: '프린터 오류', cmd: '불이 켜지는 순서를 외워 그대로 눌러라', hint: '시범이 끝나면 타이머가 흐릅니다', boss: '프린터가 또 말썽이네. 자네가 좀 봐주게.', time: 9,
  setup(root, c) {
    c.pause(true);
    const parts = ['용지함', '토너', '덮개', '전원'], tones = [330, 415, 494, 587], len = c.relax ? 4 : 5, seq = [];
    while (seq.length < len) { const k = irand(0, 3); if (k !== seq[seq.length - 1]) seq.push(k); }
    let pos = 0, input = false;
    const lcd = h('div', { class: 'lcd' }, '오류 E-0559 · 점검 순서를 확인하세요');
    const press = i => btns[i].click();
    const d3 = c.d3 ? c.d3.printer(i => press(i)) : null;
    const flash = i => { const b = btns[i]; b.classList.remove('lit'); void b.offsetWidth; b.classList.add('lit'); if (d3) d3.flash(i); tone(tones[i], .22, 'square', .05); };
    const btns = parts.map((label, i) => h('button', { class: 'pbtn', type: 'button', disabled: true, onclick: () => {
      if (!input || c.over) return; flash(i);
      if (seq[pos] === i) { pos++; lcd.textContent = `입력 ${pos} / ${len}`; if (pos >= len) c.win(); }
      else c.fail(`${pos + 1}번째에 “${parts[i]}”을 눌렀습니다.\n정답 순서: ${seq.map(k => parts[k]).join(' → ')}`);
    } }, h('i'), label));
    if (d3) root.append(h('div', { class: 'prn3' }, lcd, h('p', null, '프린터의 부품을 직접 누르세요')));
    else root.append(h('div', { class: 'prn' }, h('div', { class: 'prn-body' }, lcd, h('div', { class: 'prn-btns' }, btns), h('div', { class: 'prn-slot' }))));
    const step = c.relax ? 850 : 650;
    seq.forEach((k, n) => c.after(600 + n * step, () => { flash(k); lcd.textContent = `점검 순서 ${n + 1} / ${len}`; }));
    c.after(600 + len * step + 150, () => { input = true; btns.forEach(b => b.disabled = false); lcd.textContent = '같은 순서로 누르세요'; c.pause(false); });
  } };
