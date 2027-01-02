// v7.1 보이는 지력 라디오: 창립 20주년 특집으로 점심시간에 하는 사내 생방송. 날마다 진행자가 바뀌고 주인공은 채팅 담당 막내 작가다.
// 장면 글은 js/story_v71.js 에 있고, 여기서는 @radio · @chat 명령을 화면으로 그린다. 점심 자리(누구와 먹을지)는 쓰지 않는다.
'use strict';
const LoveRadio = (() => {
  const A = () => Game.vn, $ = s => document.querySelector(s), esc = t => LoveVN.esc(t);
  let el = null, host = '', view = 0, t0 = 0, clock = 0, q = [], qt = 0, free = 0;   // free: 다음 채팅이 올라와도 되는 때
  // 방송이 있는 날(4월 1일 = 0)과 순서. 그날 진행자가 자리에 없거나 다른 일이 겹치면 다음 날로 밀린다
  const DAYS = [4, 5, 7, 11, 15, 18, 19, 21, 25, 26], ORDER = ['mok', 'quokka', 'meru', 'gpt', 'byeong', 'ramu', 'singyu', 'mona', 'itwo', 'aryeon'], LAST = 28;

  // ───────── 화면 ─────────
  const CREW = { 나: ['#c8607a', ''] };
  function who(n) { const id = CHAR_IDS.find(i => CHARS[i].name === n || (i === 'gpt' && n === '지부장')); return id ? [CHARS[id].color, id] : CREW[n] || ['#7f8bb0', '']; }
  function on(h, title) {
    off(true); addEventListener('click', hurry); addEventListener('keydown', hurry); host = h; view = 18 + Math.floor(Math.random() * 6); t0 = performance.now();
    el = document.createElement('div'); el.id = 'radio'; el.style.setProperty('--c', (CHARS[h] || CHARS.mok).color);
    el.innerHTML = `<div class="rt"><span>생방송</span><div><b>보이는 지력 라디오</b><small>${esc(title || '')}</small></div></div><div class="rc"><h5>채팅<small><u>${view}</u>명 · <time>00:00</time></small></h5><div class="rl"><p class="sys">방송이 시작되었어요</p></div></div><i class="k1"></i><i class="k2"></i><i class="k3"></i><i class="k4"></i>`;
    $('#stage').appendChild(el); void el.offsetWidth; el.classList.add('on'); SND.sfx('chime');
    clock = setInterval(() => { if (!el) return; const s = Math.floor((performance.now() - t0) / 1000); el.querySelector('time').textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }, 1000);
    return A().fast() ? null : A().sleep(700);
  }
  function off(now) {
    clearInterval(clock); clearTimeout(qt); qt = 0; const left = q; q = []; for (const x of left) if (x[2]) x[2](); if (!el) return null; removeEventListener('click', hurry); removeEventListener('keydown', hurry); const e = el; el = null; e.classList.remove('on');
    if (now) { e.remove(); return null; } setTimeout(() => e.remove(), 500); return A().fast() ? null : A().sleep(420);
  }
  // 방송을 끝낼 때는 줄 서 있던 채팅을 마저 올리고 닫는다
  async function drain() {
    clearTimeout(qt); qt = 0; const gap = Math.min(460, 1600 / Math.max(1, q.length));
    while (q.length && el) { put(); if (!A().fast()) await A().sleep(gap); }
    if (el && !A().fast()) await A().sleep(620);
    return off();
  }
  // 채팅은 하나씩 올라오고, 그 줄이 올라온 다음에 이야기가 이어진다(대답이 채팅보다 먼저 나오지 않게). 누르면 기다리지 않고 바로 올린다
  function chat(rest) {
    if (!el) return; const i = rest.indexOf(':'), n = rest.slice(0, i).trim(), t = A().fmt(rest.slice(i + 1).trim());
    A().logAdd(n + ' (채팅)', t, who(n)[1]); if (A().fast()) { q.push([n, t]); while (q.length) put(); return; }
    return new Promise(r => { q.push([n, t, r]); if (!qt) next(); });
  }
  function next(now) { qt = setTimeout(() => { qt = 0; if (!q.length || !el) return; put(); if (q.length) next(); }, now ? 0 : Math.max(230, free - performance.now())); }
  function hurry(e) { if (el && qt && q.length && (e.type === 'click' || e.key === ' ' || e.key === 'Enter') && !e.repeat) { clearTimeout(qt); next(true); } }
  function put() {
    const [n, t, done] = q.shift(), L = el.querySelector('.rl'), [c, id] = who(n), d = document.createElement('p'); d.className = n === '나' ? 'me' : ''; d.style.setProperty('--n', c);
    d.innerHTML = `${id ? `<img src="${A().facePath(id, 'smile')}" alt="">` : ''}<span><b>${esc(n)}</b>${esc(t)}</span>`; L.appendChild(d); while (L.children.length > 24) L.firstChild.remove(); L.scrollTop = L.scrollHeight;
    if (!A().fast()) SND.sfx('tick'); view = Math.min(43, view + (Math.random() < .55 ? 1 : 0)); el.querySelector('u').textContent = view;
    free = performance.now() + Math.min(820, Math.max(440, 320 + t.length * 14)); if (done) done();
  }
  function op(a, rest) {
    if (a[0] === 'off') return drain(); if (a[0] === 'on') return on(a[1], (rest.split('|')[1] || '').trim());
    if (a[0] === 'view' && el) { view = +a[1]; el.querySelector('u').textContent = view; }
  }

  // ───────── 점심 방송 ─────────
  function pick(G) {
    if (!G || G.slot !== 0 || G.day < DAYS[0] || G.today._sud || G.today._mood || G.today._radio || (G.sick && G.sick.day === G.day) || !A().SCENES.radio_mok) return null;   // 누가 아파서 쉬는 날에는 방송도 쉰다
    const f = id => G.flags['radio_' + id]; if (G.day >= LAST) return G.day === LAST && !f('all') && ORDER.filter(f).length > 2 && A().SCENES.radio_all ? 'all' : null;   // 옛 저장: 세 편은 들은 사람에게만 마지막 방송
    const left = ORDER.filter(id => !f(id) && A().SCENES['radio_' + id]), due = DAYS.filter(d => d <= G.day).length, done = ORDER.length - left.length;
    if (!left.length || done >= due) return null;
    // 첫 방송은 언제나 츄리 씨가 연다. 그 뒤로는 정해진 차례, 자리에 없으면 다음 사람
    const ok = left.filter(id => !A().away(id)); if (left.includes('mok')) return ok.includes('mok') ? 'mok' : null;
    return ok[0] || null;
  }
  async function lunch() {
    const G = A().G; if (A().SPECIAL || A().s2) return false; const id = pick(G); if (!id) return false;
    await A().fadeIn(); await A().run('radio_' + id);
    G.flags['radio_' + id] = 1; G.today._radio = 1;   // 끝까지 들은 뒤에 적는다(중간에 나가도 다시 들을 수 있게). 방송한 점심에만 다른 일을 막는다(저녁의 돌발 상황 · 처음 보는 얼굴은 그대로)
    await A().fadeOut(); A().endScene(); SND.bgm('office'); A().save(); return true;
  }
  return { op, chat, on, off, lunch, pick, DAYS, ORDER, LAST, get live() { return !!el; } };
})();
