G.sneak = { id: 'sneak', name: '지부장 눈 피하기', cmd: '지부장이 안 볼 때만 움직여라', hint: '마우스 버튼이나 스페이스를 누르고 있는 동안 이동', boss: '(모니터를 보며) 타닥타닥…', time: 18, need: 9.5,
  setup(root, c) {
    const W = root.clientWidth, goal = W - 150, speed = c.relax ? 135 : 160;
    let x = 30, hold = false, state = 'work', t = rand(1.2, 2.0), lookT = 0;
    const boss = h('div', { class: 'sn-boss', 'data-mood': 'down' }); boss.innerHTML = BOSS;
    const bub = h('div', { class: 'sn-bub' }, '타닥');
    const me = h('div', { class: 'sn-me' }); me.innerHTML = ME;
    root.insertAdjacentHTML('beforeend', SNEAK_BG); root.append(h('div', { class: 'sn-wall' }), h('div', { class: 'sn-clock' }, 'PM 5:57'), h('div', { class: 'sn-plant' }), h('div', { class: 'sn-glare' }), h('div', { class: 'sn-cone' }), boss, h('div', { class: 'sn-desk' }), h('div', { class: 'sn-mon' }), bub, h('div', { class: 'sn-door' }, '비상구'), me, h('p', { class: 'sn-tip' }, '“…?” 가 뜨면 곧 고개를 듭니다. 손을 떼세요.'));
    const set = s => { state = s; root.dataset.state = s; boss.dataset.mood = s === 'look' ? 'angry' : s === 'warn' ? 'sus' : 'down'; bub.textContent = s === 'look' ? '!!' : s === 'warn' ? '…?' : '타닥'; if (s === 'look') { lookT = 0; tone(196, .12, 'sawtooth', .05); } if (s === 'warn') tone(660, .05, 'triangle', .05); };
    set('work');
    c.on(root, 'pointerdown', e => { hold = true; e.preventDefault(); });
    c.on(window, 'pointerup', () => hold = false); c.on(window, 'pointercancel', () => hold = false); c.on(window, 'blur', () => hold = false);
    c.on(window, 'keydown', e => { if (e.code === 'Space') { hold = true; e.preventDefault(); } });
    c.on(window, 'keyup', e => { if (e.code === 'Space') hold = false; });
    c.frame(dt => {
      t -= dt;
      if (t <= 0) { if (state === 'work') { set('warn'); t = c.relax ? 0.65 : 0.38; } else if (state === 'warn') { set('look'); t = rand(0.8, 1.5); } else { set('work'); t = rand(0.8, 2.0); } }
      if (state === 'look') { lookT += dt; if (hold && lookT > 0.1) { c.fail('움직이다가 지부장과 눈이 마주쳤습니다.\n“김사원, 어디 가나?”'); return; } }
      const moving = hold && state !== 'look';
      if (moving) x += speed * dt;
      me.style.transform = `translateX(${x}px)`; me.classList.toggle('walk', moving);
      if (x >= goal) c.win();
    });
  } };