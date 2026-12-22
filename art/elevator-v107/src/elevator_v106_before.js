G.elevator = { id: 'elevator', name: '엘리베이터', cmd: '엘리베이터가 내 층에 온 순간 잡아라', hint: '버튼 또는 스페이스 · 기회는 한 번', boss: '(멀리서) 김사원! 김사원 어디 갔나!', time: 10,
  setup(root, c) {
    const floors = 9, fh = 54, my = irand(3, 7), myRow = floors - my, v = (c.relax ? 2.1 : 3.5) + rand(0, 0.5);
    let pos = myRow > 4 ? 0 : floors - 1, dir = myRow > 4 ? 1 : -1;
    const shaft = h('div', { class: 'shaft' }, Array.from({ length: floors }, (_, r) => h('div', { class: 'fl' + (r === myRow ? ' my' : ''), style: `top:${r * fh}px` }, (floors - r) + 'F')));
    const car = h('div', { class: 'car' }); shaft.append(car);
    const ind = h('div', { class: 'ind' }, '9F');
    const call = e => {
      if (e) e.preventDefault(); if (c.over) return;
      const at = floors - Math.round(pos);
      if (Math.abs(pos - myRow) <= 0.42) c.win();
      else c.fail(at === my ? `한 박자 어긋났습니다. ${my}층 문이 닫혔습니다.` : `버튼을 누른 순간 엘리베이터는 ${at}층이었습니다.\n내 층은 ${my}층입니다.`);
    };
    const btn = h('button', { class: 'btn call', type: 'button' }, '지금 잡기');
    btn.addEventListener('pointerdown', call);
    c.on(window, 'keydown', e => { if ((e.code === 'Space' || e.key === 'Enter') && !e.repeat) call(e); });
    root.append(h('div', { class: 'elv' }, shaft, h('div', { class: 'elv-r' }, h('p', { class: 'note' }, `나는 지금 ${my}층에 있습니다`), ind, btn)));
    c.frame(dt => {
      pos += dir * v * dt;
      if (pos < 0) { pos = -pos; dir = 1; } if (pos > floors - 1) { pos = 2 * (floors - 1) - pos; dir = -1; }
      car.style.transform = `translateY(${pos * fh}px)`; ind.textContent = (floors - Math.round(pos)) + 'F';
    });
  } };

G.elevator.setup2D = G.elevator.setup;
G.elevator.setup = function (root, c) {
  const k = g3(root, c); if (!k) return this.setup2D(root, c);
  const { T, scene, cam, M, box, rb, cyl, put, lin } = k, floors = 9, my = irand(3, 7), myRow = floors - my, v = (c.relax ? 2.1 : 3.5) + rand(0, 0.5);
  let pos = myRow > 4 ? 0 : floors - 1, dir = myRow > 4 ? 1 : -1, t = 0;
  scene.background = lin(0x151C28); cam.fov = 34; cam.updateProjectionMatrix(); cam.position.set(2.4, 4.6, 15.6); cam.lookAt(2.4, 4.5, 0);
  const ink = M(0x2a211e, { roughness: .5 }), steel = M(0xa3acbb, { roughness: .3, metalness: .7 }), slab = M(0x5a4a44), wall = M(0xe9dcc3), wallMy = M(0xf9dfa6), door = M(0xBD7A5F, { roughness: .6 }), gold = M(0xF2BB66, { roughness: .4, metalness: .5 }), white = M(0xfffdf8), clay = M(0xBD7A5F), leaf = M(0x4a8a6e, { flatShading: true }), wood = M(0xb98a5e), lampM = new T.MeshBasicMaterial({ color: 0xfff1c9, toneMapped: false });
  box(9.6, 9.5, .3, M(0x3a3048), 1.3, 4.5, -1.4); box(1.6, 9.2, .1, M(0x1d2230), -.7, 4.5, -1.2); rb(.1, 9.2, .1, .03, steel, -1.42, 4.5, -.4); rb(.1, 9.2, .1, .03, steel, .02, 4.5, -.4);
  for (let f = 0; f < floors; f++) {
    const mine = f + 1 === my;
    rb(9.6, .14, 2.2, .04, slab, 1.3, f, 0); box(5.9, .86, .1, mine ? wallMy : wall, 3.1, f + .5, -1.15); box(5.9, .12, .12, wood, 3.1, f + .13, -1.12);
    rb(.6, .8, .06, .02, ink, 1.0, f + .46, -1.09); rb(.5, .72, .06, .02, door, 1.0, f + .43, -1.07); put(new T.SphereGeometry(.035, 8, 6), gold, 1.18, f + .4, -1.02);
    const wx = 3.2 + (f % 2) * .9; rb(1.0, .56, .06, .02, ink, wx, f + .56, -1.1); const wn = new T.Mesh(new T.PlaneGeometry(.9, .46), k.sky); wn.position.set(wx, f + .56, -1.065); scene.add(wn); box(.03, .46, .03, white, wx, f + .56, -1.05);
    box(.7, .04, .2, lampM, 2.2, f + .9, -.6); if (mine) k.glow(0xffd9a0, 2.6, .35, 2.2, f + .7, -.2);
    if (f % 3 === 1) { cyl(.11, .08, .18, clay, 5.2, f + .16, -.6, null, 10); put(new T.IcosahedronGeometry(.17, 0), leaf, 5.2, f + .42, -.6); put(new T.IcosahedronGeometry(.11, 0), leaf, 5.32, f + .32, -.56); }
    else if (f % 3 === 2) { rb(.7, .05, .4, .015, wood, 5.1, f + .36, -.7); box(.05, .3, .05, ink, 4.82, f + .2, -.7); box(.05, .3, .05, ink, 5.38, f + .2, -.7); rb(.34, .24, .04, .015, ink, 5.1, f + .53, -.8); }
    else { rb(.3, .56, .3, .03, M(0x8a94a6, { roughness: .5 }), 5.3, f + .35, -.8); box(.2, .02, .02, ink, 5.3, f + .44, -.64); box(.2, .02, .02, ink, 5.3, f + .26, -.64); }
    const lb = new T.Sprite(new T.SpriteMaterial({ map: k.ctex(96, 48, g => { g.fillStyle = mine ? '#F2BB66' : '#241C1A'; g.fillRect(0, 0, 96, 48); g.fillStyle = mine ? '#241C1A' : '#FBF3E4'; g.font = 'bold 32px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText((f + 1) + 'F', 48, 26); }), toneMapped: false })); lb.scale.set(.8, .4, 1); lb.position.set(-2.3, f + .5, .2); scene.add(lb);
  }
  rb(9.6, .2, 2.2, .04, slab, 1.3, floors + .04, 0);
  const W = K3.worker(), me = W.g; me.position.set(.55, my - 1 + .07, .5); me.scale.setScalar(.36); me.rotation.y = -.5; scene.add(me);
  const glow = new T.PointLight(0xffd9a0, 1.2, 5, 2); glow.position.set(.8, my - .4, 1.2); scene.add(glow);
  const car = new T.Group(); scene.add(car);
  rb(1.34, .94, 1.12, .07, steel, 0, .47, 0, car, 2); rb(1.1, .78, .04, .03, ink, 0, .47, .55, car); const lit = new T.Mesh(new T.PlaneGeometry(1.0, .7), new T.MeshBasicMaterial({ color: 0xfff1c9, toneMapped: false })); lit.position.set(0, .47, .575); car.add(lit); box(.04, .7, .02, ink, 0, .47, .585, car); rb(.5, .1, .5, .03, ink, 0, .98, 0, car); box(.05, 10, .05, ink, 0, 6.0, 0, car);
  k.glow(0xfff1c9, 2.2, .4, 0, .47, .9, car);
  const ind = h('div', { class: 'ind' }, '9F');
  const call = e => {
    if (e) e.preventDefault(); if (c.over) return;
    const at = floors - Math.round(pos);
    if (Math.abs(pos - myRow) <= 0.42) c.win();
    else c.fail(at === my ? `한 박자 어긋났습니다. ${my}층 문이 닫혔습니다.` : `버튼을 누른 순간 엘리베이터는 ${at}층이었습니다.\n내 층은 ${my}층입니다.`);
  };
  const btn = h('button', { class: 'btn call', type: 'button' }, '지금 잡기'); btn.addEventListener('pointerdown', call);
  c.on(window, 'keydown', e => { if ((e.code === 'Space' || e.key === 'Enter') && !e.repeat) call(e); });
  root.append(h('div', { class: 'elv3' }, h('p', null, `나는 지금 ${my}층에 있습니다`), ind, btn));
  c.frame(dt => {
    t += dt; pos += dir * v * dt;
    if (pos < 0) { pos = -pos; dir = 1; } if (pos > floors - 1) { pos = 2 * (floors - 1) - pos; dir = -1; }
    car.position.set(-.7, floors - 1 - pos, -.5); ind.textContent = (floors - Math.round(pos)) + 'F';
    me.position.y = my - 1 + .07 + Math.abs(Math.sin(t * 6)) * .04; W.head.rotation.y = Math.sin(t * 2) * .4; W.armR.rotation.x = Math.sin(t * 6) * .2; cam.position.x = 2.4 + Math.sin(t * .6) * .15; k.render();
  });
};
