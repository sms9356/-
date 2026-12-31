// v7.1 영상: 오프닝 「오늘은 누구와」 · 다음 주 예고 · 막간 카드.
// 새 그림 없이 게임 안의 컷신을 노래 박자에 맞춰 이어 붙인다. 저장은 앨범의 opSeen(오프닝) · pv(예고편)만 쓴다(봤다는 표시).
// 화면이나 Enter · 스페이스를 한 번 누르면 「건너뛰기」가 나오고, 한 번 더 누르거나 Esc 를 누르면 끝난다.
'use strict';
const LoveCine = (() => {
  const A = () => Game.vn;
  const $ = s => document.querySelector(s);
  // op.ogg 를 재어 본 값: 121.01BPM · 첫 박 0.285초 · 후렴은 22마디째(43.9초) · 후렴 끝 40마디째(79.6초)
  const BPM = 121.01, T0 = .285, BAR = 240 / BPM, bar = n => T0 + n * BAR;
  // 인물 소개: [영문 직책, 한 줄]
  const WHO = {
    gpt: ['BRANCH MANAGER', '퇴근을 결재하는 사람'], meru: ['PLANNING', '별표를 그려 주는 사수'], singyu: ['FINANCE', '300원을 반려한 사람'],
    byeong: ['MARKETING', '직구만 던지는 사람'], itwo: ['PEOPLE TEAM', '끝까지 들어 주는 사람'], quokka: ['IT SUPPORT', '껐다 켜 주는 사람'],
    ramu: ['SALES', '꿀차를 건네는 사람'], mok: ['OPERATIONS', '오늘을 행사로 만드는 사람'], aryeon: ['DESIGN', '선 하나를 서른 번 긋는 사람'], mona: ['GENERAL AFFAIRS', '포스트잇을 남기는 사람'],
  };
  const LINE = ['meru', 'singyu', 'byeong', 'itwo', 'quokka', 'ramu', 'mok', 'aryeon', 'mona', 'gpt'];
  // [마디, 종류, 내용…]  cg = 그림 한 장(움직임 in·out·l·r·u·d), duo = 두 장 나란히, who = 인물, word = 글자, faces = 얼굴 줄, logo = 제목
  const OP = [
    [-.144, 'word', '지력상사', 'JIRYEOK TRADING CO.'],
    [1, 'word', '4월 1일, 목요일', ''],
    [2, 'cg', 'ill_pro', 'in', '첫 출근 날'],
    [4, 'cg', 'ill_idcard', 'l', '사원증을 받았고'],
    [5, 'cg', 'ill_brief', 'out', '외워야 할 이름이 열이었다'],
    [6, 'cg', 'ill_meru3', 'in', '처음에는'],
    [7, 'cg', 'ill_itwo3', 'in', '모두'],
    [8, 'cg', 'ill_gpt3', 'in', '뒷모습이었다'],
    [9, 'duo', ['ill_quokka3', 'ill_mok3']],
    [10, 'duo', ['ill_aryeon3', 'ill_mona3']],
    [11, 'cg', 'ill_ramu3', 'out', '누군가 먼저 손을 흔들기 전까지는'],
    ...LINE.map((id, i) => [12 + i, 'who', id]),
    [22, 'cg', 'ill_fri2', 'out', '오늘은 누구와', 'big'],
    [23, 'cg', 'ill_picnic', 'l'], [23.5, 'cg', 'ill_picnic2', 'r'],
    [24, 'cg', 'ill_bowl', 'in'], [24.5, 'cg', 'ill_bowl2', 'out'],
    [25, 'cg', 'ill_market', 'r'], [25.5, 'cg', 'ill_popup', 'l'],
    [26, 'cg', 'ill_fri1', 'in'], [26.5, 'cg', 'ill_fri1b', 'u'],
    [27, 'cg', 'ill_bike0', 'l'], [27.5, 'cg', 'ill_bike1', 'out'],
    [28, 'cg', 'ill_bbq', 'r'], [28.5, 'cg', 'ill_bbq2', 'u'],
    [29, 'cg', 'ill_sud8', 'in'], [29.5, 'cg', 'ill_rnd7b', 'out'],
    [30, 'cg', 'ill_date_meru', 'in'], [30.5, 'cg', 'ill_date_singyu', 'l'],
    [31, 'cg', 'ill_date_byeong', 'r'], [31.5, 'cg', 'ill_date_itwo', 'in'],
    [32, 'cg', 'ill_date_quokka', 'out'], [32.5, 'cg', 'ill_date_ramu', 'l'],
    [33, 'cg', 'ill_date_mok', 'u'], [33.5, 'cg', 'ill_date_aryeon', 'in'],
    [34, 'cg', 'ill_date_mona', 'in'], [34.5, 'cg', 'ill_pl_gpt', 'r'],
    [35, 'cg', 'ill_umbrella', 'in', '우산은 하나면 됐고'],
    [36, 'cg', 'ill_rain', 'out', '혼자 걷던 길은'],
    [37, 'cg', 'ill_hands', 'in', '둘이 걷기에 딱 좋았다'],
    [38, 'cg', 'ill_fin', 'u', '4월 30일 밤'],
    [39, 'faces', '누구의 이름을 적을까'],
    [40, 'logo'],
  ];
  const OP_END = bar(42);

  let live = null;   // 지금 틀고 있는 영상
  const pic = n => A().ap(`img/cg/${A().cgFile(n)}.webp`);
  const reduce = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

  function shotHtml(s) {
    const [, k, a, b, c, d] = s;
    if (k === 'word') return `<div class="wd"><b>${a}</b>${b ? `<small>${b}</small>` : ''}<i></i></div>`;
    if (k === 'cg') return `<div class="im mv-${b}" style="background-image:url(${pic(a)})"></div><div class="vg"></div>${c ? `<div class="cp${d ? ' ' + d : ''}">${c}</div>` : ''}`;
    if (k === 'duo') return a.map((n, i) => `<div class="hf h${i}"><div class="im mv-${i ? 'd' : 'u'}" style="background-image:url(${pic(n)})"></div></div>`).join('') + '<div class="vg"></div>';
    if (k === 'who') {
      const x = CHARS[a], w = WHO[a], side = LINE.indexOf(a) % 2;
      return `<div class="wb" style="--c:${x.color}"></div><div class="en">${w[0]}</div><div class="fg s${side}"><img src="${A().standPath(a, '')}" alt=""></div><div class="nm s${side}" style="--c:${x.color}"><small>${x.role.split(' · ')[0]}</small><b>${x.name}</b><p>${w[1]}</p></div>`;
    }
    if (k === 'faces') return `<div class="fc">${LINE.map((id, i) => `<div style="--c:${CHARS[id].color};--d:${(i * .13).toFixed(2)}s"><img src="${A().bustPath(id, 'smile')}" alt=""></div>`).join('')}</div><div class="cp big">${a}</div>`;
    if (k === 'logo') return `<div class="im mv-out" style="background-image:url(${A().ap('img/bg/rooftop_eve.webp')})"></div><div class="vg"></div><div class="lg"><small>JIRYEOK TRADING CO. · 지력상사</small><b>내 마음,</b><b><i>결재</i> 바랍니다</b><em>결재<br>대기</em></div>`;
    return '';
  }
  // 영상 한 편: shots = [[시작 초, 종류, …]], end = 끝나는 초
  async function play({ shots, end, song, cls = '', label = '' }) {
    if (live || A().fast()) return 'skip';
    const el = document.createElement('div'); el.id = 'cine'; el.className = cls + (reduce() ? ' calm' : '');
    el.innerHTML = `<div class="v"></div><div class="lb t"></div><div class="lb b"></div>${label ? `<div class="tt">${label}</div>` : ''}<button class="sk" type="button">건너뛰기 ▶▶</button><div class="wh"></div>`;
    $('#stage').appendChild(el); $('#hud').classList.add('off');
    const v = el.querySelector('.v'), need = shots.map(s => (s[1] === 'cg' ? [pic(s[2])] : s[1] === 'duo' ? s[2].map(pic) : s[1] === 'who' ? [A().standPath(s[2], '')] : []));
    const get = i => Promise.all((need[i] || []).map(u => A().picGet(u)));
    let stop = false, askT = 0;
    const quit = () => { stop = true; };
    const press = e => { e.stopPropagation(); if (!el.classList.contains('on')) return; if (e.target.closest('.sk') || el.classList.contains('ask')) return quit(); el.classList.add('ask'); clearTimeout(askT); askT = setTimeout(() => el.classList.remove('ask'), 3200); };
    const key = e => {
      if (!['Escape', 'Enter', 'Control', ' '].includes(e.key)) return; e.preventDefault(); e.stopImmediatePropagation();
      if (e.repeat || !el.classList.contains('on')) return;   // 그림을 기다리는 동안이나 누르고 있던 키로 끝나 버리지 않게
      if ((e.key === ' ' || e.key === 'Enter') && !el.classList.contains('ask')) press({ stopPropagation() {}, target: el }); else quit();
    };
    el.addEventListener('click', press); addEventListener('keydown', key, true);
    live = { quit };
    await Promise.race([Promise.all([0, 1, 2, 3, 4].flatMap(i => (need[i] || []).map(u => A().picWait(u, 5000)))), A().sleep(5000)]);   // 늦으면 「그림을 받는 중」 안내가 뜬다
    const dark = $('#fade').classList.contains('on'); void el.offsetWidth; el.classList.add('on'); $('#fade').classList.remove('on');
    if (song) { SND.bgm('off'); SND.bgm(song); }
    // 노래가 실제로 흐르는 위치를 따라가고, 소리가 없으면(끔 · 파일로 열기) 시계로 간다
    const t0 = performance.now(); let base = null;
    const now = () => {
      const p = performance.now(), s = song ? SND.status() : null, pos = s && s.playing === song && s.pos > 0 ? s.pos : null;
      if (pos != null) { const g = p / 1000 - pos; if (base == null || Math.abs(base - g) > .12) base = g; }
      else if (base == null && (!song || p - t0 > 1600)) base = p / 1000;
      return base == null ? -1 : p / 1000 - base;
    };
    let i = 0;
    await new Promise(res => {
      const tick = () => {
        if (stop) return res();
        const t = now();
        while (i < shots.length && shots[i][0] <= t) {
          const s = shots[i], d = document.createElement('div'); d.className = 'sh k-' + s[1] + (i % 2 ? ' odd' : ''); d.innerHTML = shotHtml(s);
          v.appendChild(d); for (const o of [...v.children].slice(0, -2)) o.remove();
          if (s[1] === 'logo') { const w = el.querySelector('.wh'); w.classList.add('go'); FX.on('sakura'); setTimeout(() => { if (!stop) SND.sfx('stamp'); }, 700); }
          get(i + 4); get(i + 5); i++;
        }
        if (t >= end) return res();
        requestAnimationFrame(tick);
      };
      tick();
    });
    clearTimeout(askT); removeEventListener('keydown', key, true);
    el.classList.add('bye'); if (song) SND.bgm('off');
    if (A().G) FX.off('sakura'); if (dark) $('#fade').classList.add('on');   // 제목 장면의 꽃잎과 덮개를 원래대로
    await A().sleep(stop ? 260 : 900); el.remove(); live = null;
    return stop ? 'skip' : 'end';
  }
  async function opening() {
    const r = await play({ shots: OP.map(s => [bar(s[0]), ...s.slice(1)]), end: OP_END, song: 'op', cls: 'op' });
    const al = A().album(); if (!al.opSeen) { al.opSeen = 1; A().store(A().ALBUM_KEY, al); }
    return r;
  }
  // 첫 회차 첫날 아침이 끝난 뒤 한 번만. 다시 보기는 감상실 · 영상
  async function openingOnce() { if (A().album().opSeen || A().fast()) return; await opening(); }

  // ───────── 다음 주 예고 (4월 일요일 밤) ─────────
  // [낮은 자리에 깔리는 그림…, 글] 말하는 사람이 다음 주에 있을 일을 자기 말투로 짧게 알려 준다
  const NEXT = typeof VN_NEXT !== 'undefined' ? VN_NEXT : {};
  async function preview(k, force) {
    const p = (typeof VN_NEXT !== 'undefined' ? VN_NEXT : NEXT)[k]; if (!p) return;
    if (!force) { const al = A().album(); al.pv = al.pv || {}; if (!al.pv[k]) { al.pv[k] = 1; A().store(A().ALBUM_KEY, al); } if (A().opt.pv === 0) return; }   // 그 주가 지나면 감상실에서 볼 수 있다
    if (!force && !A().fast() && A().G) { const g = A().G; g.calKnown = g.calKnown || {}; for (const d of p.d || []) g.calKnown[d] = 1; A().save(); }   // 예고에서 들은 일정은 달력에 열린다
    const step = 2.7, shots = [[0, 'word', '다음 주 예고', p.sub]];
    p.l.forEach(([img, t], i) => shots.push([1.7 + i * step, 'cg', img, ['in', 'l', 'out', 'r'][i % 4], t]));
    shots.push([1.7 + p.l.length * step, 'word', p.end, CHARS[p.who] ? '— ' + CHARS[p.who].name : '']);
    SND.bgm(p.bgm || 'weekend');
    const r = await play({ shots, end: 1.7 + p.l.length * step + 2.6, cls: 'pv', label: '다음 주 예고' });
    return r;
  }
  return { opening, openingOnce, preview, play, OP, WHO, LINE, bar, get live() { return live; }, quit: () => live && live.quit() };
})();
