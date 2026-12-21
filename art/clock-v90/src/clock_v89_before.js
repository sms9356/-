G.clock = { id: 'clock', name: '칼퇴 타이밍', cmd: '정확히 6시 정각에 퇴근 버튼을 눌러라', hint: '초침이 12에 닿을 때 클릭 또는 스페이스 · 노란 바늘이 초록 구간 안이면 성공', boss: '6시 전에 일어나는 사람은 없겠지?', time: 10,
  setup(root, c) {
    const lead = rand(3.4, 4.8), win = c.relax ? .62 : .45, X = t => clamp((t + 5) / 6, 0, 1) * 100; let t = -lead, lastS = -1; const za = win * 6 * Math.PI / 180, zx = 85 * Math.sin(za), zy = 100 - 85 * Math.cos(za);
    const ticks = Array.from({ length: 60 }, (_, i) => `<line class="${i % 5 ? 'tk' : 'tk big'}" x1="100" y1="${i % 5 ? 17 : 15}" x2="100" y2="${i % 5 ? 22 : 28}" transform="rotate(${i * 6} 100 100)"/>`).join('');
    const face = h('div', { class: 'ck-face' }); face.innerHTML = `<svg viewBox="0 0 200 212" aria-hidden="true"><rect class="sh" x="14" y="16" width="180" height="190" rx="90"/><circle class="rim" cx="100" cy="100" r="96"/><circle class="in" cx="100" cy="100" r="85"/><path class="zone" d="M100 100 L${100 - zx} ${zy} A85 85 0 0 1 ${100 + zx} ${zy} Z"/>${ticks}<text x="100" y="50">12</text><text x="100" y="171">6</text><text x="160" y="108">3</text><text x="40" y="108">9</text><line class="hh" x1="100" y1="108" x2="100" y2="56"/><line class="mh" x1="100" y1="110" x2="100" y2="32"/><line class="sh2" x1="100" y1="122" x2="100" y2="24"/><circle class="hub" cx="100" cy="100" r="6"/></svg>`;
    const [hh, mh, sh] = ['.hh', '.mh', '.sh2'].map(q => face.querySelector(q));
    const disp = h('div', { class: 'ck-time' }), pin = h('i', { class: 'ck-pin' }), btn = h('button', { class: 'btn go ck-btn', type: 'button' }, '퇴근!');
    const bar = h('div', { class: 'ck-bar' }, h('i', { class: 'ck-zone', style: `left:${X(-win)}%;width:${X(win) - X(-win)}%` }), h('b', { class: 'ck-six', style: `left:${X(0)}%` }, '6:00'), pin);
    const press = e => { if (e) e.preventDefault(); if (c.over) return; if (Math.abs(t) <= win) c.win(); else c.fail(t < 0 ? `${(-t).toFixed(2)}초 일찍 일어났습니다.\n“아직 6시 아닌데?”` : `${t.toFixed(2)}초 늦었습니다.\n“마침 잘됐네, 이것 좀 보고 가게.”`); };
    btn.addEventListener('pointerdown', press); c.on(window, 'keydown', e => { if (e.code === 'Space' && !e.repeat) press(e); });
    root.append(h('div', { class: 'ck' }, face, h('div', { class: 'ck-side' }, h('p', { class: 'note ck-note' }, '시계가 6:00:00이 되는 순간!'), disp, bar, btn)));
    c.frame(dt => {
      t += dt; if (t > win + .05) { c.fail('6시가 지나도록 앉아 있었습니다.\n“마침 잘됐네, 이것 좀 보고 가게.”'); return; }
      const s = 60 + t, sec = Math.floor(s); if (sec !== lastS) { lastS = sec; tone(sec >= 60 ? 1320 : 880, .03, 'square', .03); }
      disp.textContent = t >= 0 ? `PM 6:00:${pad2(Math.floor(t))}.${pad2(Math.floor(t * 100) % 100)}` : `PM 5:59:${pad2(sec)}.${pad2(Math.floor(s * 100) % 100)}`;
      const ok = Math.abs(t) <= win; disp.classList.toggle('hot', ok); btn.classList.toggle('hot', ok); pin.style.left = X(t) + '%';
      sh.setAttribute('transform', `rotate(${s * 6} 100 100)`); mh.setAttribute('transform', `rotate(${354 + s * .1} 100 100)`); hh.setAttribute('transform', `rotate(${179.5 + s / 120} 100 100)`);
    });
  } };