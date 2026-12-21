G.joke = { id: 'joke', name: '아재개그 피하기', cmd: '날아오는 아재개그를 전부 피하라', hint: '마우스나 ← → 로 이동 · 개그 10개를 버티면 통과 · 맞으면 실패', boss: '김사원, 내가 재밌는 얘기 하나 해줄까?', time: 20, need: 9.2,
  setup(root, c) {
    const W = root.clientWidth, H = root.clientHeight, jokes = shuffle(JOKES.slice()), need = 10, shots = [];
    const boss = h('div', { class: 'jk-boss', 'data-mood': 'smug' }); boss.innerHTML = BOSS;
    const q = h('div', { class: 'jk-q' }, '흠흠, 잘 듣게.'), hud = h('p', { class: 'dot-hud' });
    if (!(G.joke.set3d && G.joke.set3d(root, c))) root.insertAdjacentHTML('afterbegin', SNEAK_BG);
    root.append(boss, q, hud);
    const me = walker(root, c);
    let t = 0, acc = 0.1, n = 0, passed = 0; const gap = c.relax ? 1.1 : 0.74, sp = c.relax ? 250 : 365;
    const show = () => hud.textContent = `버틴 개그 ${passed} / ${need}`; show();
    c.frame(dt => {
      t += dt; acc += dt; me.step(dt);
      const bx = W / 2 + Math.sin(t * 1.3) * 250; boss.style.transform = `translateX(${bx - 70}px)`;
      if (n < need && acc > gap) {
        acc = 0; const j = jokes[n % jokes.length]; n++; q.textContent = j[0];
        const el = h('div', { class: 'jk-shot' }, j[1]); root.append(el);
        const dx = me.x - bx, dy = H - 70 - 190, d = Math.hypot(dx, dy);
        shots.push({ el, j, x: bx, y: 190, vx: dx / d * sp, vy: dy / d * sp, w: el.offsetWidth });
        tone(300 + n * 30, .06, 'square', .04);
      }
      for (const sh of shots) {
        if (sh.dead) continue;
        sh.x += sh.vx * dt; sh.y += sh.vy * dt; sh.el.style.transform = `translate(${sh.x - sh.w / 2}px,${sh.y - 20}px)`;
        if (Math.abs(sh.x - me.x) < sh.w / 2 + 14 && sh.y + 20 > H - 110 && sh.y - 20 < H - 12) { c.fail(`“${sh.j[0]} ${sh.j[1]}”\n아재개그에 맞아 웃음이 터졌습니다. 지부장이 2절을 시작합니다.`); return; }
        if (sh.y > H + 30) { sh.dead = true; sh.el.remove(); passed++; show(); if (passed >= need) { c.win(); return; } }
      }
    });
  } };