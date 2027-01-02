// v7.1 미연시 화면 보강: 대사창 아래 빠른 메뉴 · 대화 기록 · 장소 자막 · 인물별 말소리 · 용어 밑줄 · 대사창 모양과 글꼴 · 이미 고른 선택지 표시.
// 엔진(js/engine.js)은 여기 있는 함수를 부르기만 한다. 이 파일이 없으면 예전 화면 그대로 움직인다.
'use strict';
const LoveVN = (() => {
  const A = () => Game.vn, $ = s => document.querySelector(s);
  // 새 설정의 처음 값(옛 저장에는 없는 칸이라 여기서 채운다)
  const DEF = { qm: 1, blip: 1, plc: 1, pv: 1, tip: 1, dsk: 0, fnt: 0 };
  const O = k => { const v = A().opt[k]; return v === undefined ? DEF[k] : +v; };
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  // ───────── 설정 → 화면 ─────────
  const SKIN = [['결재 서류', '지금까지의 아이보리 대사창'], ['유리창 너머', '짙은 남색 유리 · 밤에 편한 화면'], ['편지지', '줄이 그어진 종이 위에'], ['영화 자막', '창 없이 그림 위에 글자만']];
  const FONT = [['고운 돋움', '담백한 고딕'], ['나눔 명조', '소설책 느낌'], ['둥근 글씨', '통통하고 귀엽게']];
  function opt(st) {
    st.classList.toggle('qm', !!O('qm'));
    for (let i = 1; i < SKIN.length; i++) st.classList.toggle('dsk' + i, O('dsk') === i);
    for (let i = 1; i < FONT.length; i++) st.classList.toggle('fnt' + i, O('fnt') === i);
  }
  function put(k, v) { A().opt[k] = v; A().applyOpt(); A().store(A().OPT_KEY, A().opt); }
  // 화면 꾸미기: 대사창 모양 · 글꼴 · 말소리 · 자막 · 예고편 · 빠른 메뉴
  function look() {
    const seg = (k, list) => `<div class="seg" data-k="${k}">${list.map(([v, t]) => `<button type="button" data-v="${v}" class="${O(k) === v ? 'on' : ''}">${t}</button>`).join('')}</div>`;
    return A().modal(`<h3>🎨 화면 꾸미기<small>고르는 즉시 바뀌어요</small></h3><div class="scroll"><div class="look">
      <h4>대사창 모양</h4><div class="skins" data-k="dsk">${SKIN.map(([t, d], i) => `<button type="button" data-v="${i}" class="sk${i}${O('dsk') === i ? ' on' : ''}"><i><em>메루</em>후배님, 오늘 점심은?</i><b>${t}</b><small>${d}</small></button>`).join('')}</div>
      <h4>대사 글꼴</h4><div class="skins fonts" data-k="fnt">${FONT.map(([t, d], i) => `<button type="button" data-v="${i}" class="ft${i}${O('fnt') === i ? ' on' : ''}"><i>오늘은 누구와</i><b>${t}</b><small>${d}</small></button>`).join('')}</div>
      <div class="segs"><label>말소리</label>${seg('blip', [[1, '사람마다 다르게'], [2, '타자 소리'], [0, '끄기']])}
      <label class="nq">빠른 메뉴 <small>대사창 아래</small></label>${seg('qm', [[1, '켜기'], [0, '끄기']])}
      <label>장소 자막</label>${seg('plc', [[1, '켜기'], [0, '끄기']])}
      <label>용어 밑줄</label>${seg('tip', [[1, '켜기'], [0, '끄기']])}
      <label>다음 주 예고</label>${seg('pv', [[1, '켜기'], [0, '끄기']])}</div></div></div><div class="row"><button class="btn" data-close>닫기</button></div>`,
      m => { m.querySelectorAll('[data-k]').forEach(g => { g.onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; put(g.dataset.k, +b.dataset.v); g.querySelectorAll('[data-v]').forEach(x => x.classList.toggle('on', x === b)); SND.sfx('choice'); if (g.dataset.k === 'blip' && +b.dataset.v) { let n = 0; const t = setInterval(() => { tick(['meru', 'gpt', 'mok', 'byeong'][n >> 2]); if (++n > 15) clearInterval(t); }, 70); } }; }); });
  }

  // ───────── 말소리 ───────── 사람마다 높이와 음색이 다르다. 실제 목소리가 아니라 짧은 신호음이다
  const BLIP = { gpt: [196, 'triangle'], meru: [587, 'triangle'], singyu: [494, 'sine'], byeong: [392, 'triangle'], itwo: [440, 'sine'], quokka: [659, 'triangle'], ramu: [523, 'sine'], mok: [698, 'triangle'], aryeon: [370, 'sine'], mona: [554, 'sine'], me: [294, 'sine'] };
  function tick(who) {
    const m = O('blip'); if (!m) return;
    const b = m === 1 && BLIP[who];
    if (b && SND.blip) SND.blip(b[0], b[1]); else SND.sfx('tick');
  }

  // ───────── 빠른 메뉴 ───────── 위쪽 단추를 대신 눌러 준다(동작은 엔진 한 곳에만 있다)
  let qEl = null;
  const QM = [['log', '기록'], ['auto', '자동'], ['skip', '스킵'], ['save', '저장'], ['hide', '숨기기'], ['menu', '설정']];
  function init() {
    const d = $('#dlg'); if (!d || qEl) return;
    qEl = document.createElement('div'); qEl.id = 'dlg-q'; qEl.innerHTML = QM.map(([k, t]) => `<button type="button" data-q="${k}" tabindex="-1">${t}</button>`).join(''); d.appendChild(qEl);
    qEl.addEventListener('click', e => {
      e.stopPropagation(); const b = e.target.closest('button'); if (!b || A().busy) return; b.blur();
      if (b.dataset.q === 'save') { SND.sfx('click'); A().openSlots(true); return; }
      const h = $(`#hud-btns [data-act=${b.dataset.q}]`); if (h) h.click();
    });
    // 휠을 위로 올리면 대화 기록
    $('#stage').addEventListener('wheel', e => { if (e.deltaY > -20 || A().busy || d.classList.contains('hidden') || e.target.closest('.screen, #phone, #modal, #hub, #cine, #lap')) return; openLogOnce(); }, { passive: true });
    // 밑줄 친 말
    d.addEventListener('click', e => { const t = e.target.closest('u.tip'); if (!t || A().busy) return; e.stopPropagation(); tipCard(t.dataset.tip); }, true);
    const o = A().opt; for (const k in DEF) if (o[k] === undefined) o[k] = DEF[k]; A().applyOpt();
  }
  let logAt = 0;
  function openLogOnce() { const n = performance.now(); if (n - logAt < 700) return; logAt = n; A().openLog(); }
  // 자동 · 스킵 불빛과 저장 단추(4월 본편에서만)
  function hud(auto, skip) {
    if (!qEl) return;
    qEl.querySelector('[data-q=auto]').classList.toggle('on', auto); qEl.querySelector('[data-q=skip]').classList.toggle('on', skip);
    qEl.querySelector('[data-q=save]').hidden = !(A().G && !A().SPECIAL && !A().s2);
  }

  // ───────── 대화 기록 ───────── 얼굴 · 이름 색 · 내가 고른 말
  function log(L) {
    const by = {}; for (const id of CHAR_IDS) by[CHARS[id].name] = id;
    const row = l => {
      const n = String(l.n || ''), tel = (n.match(/ \((메신저|단톡방|개인톡|채팅)\)$/) || [])[1] || '', nm = tel ? n.slice(0, -(tel.length + 3)) : n, id = CHARS[l.w] ? l.w : by[nm];
      const npc = !id && l.w !== 'me' && (l.w === null || nm === '알림' || (tel === '채팅' && nm !== '나'));   // 엄마 · 경비실처럼 열 사람도 나도 아닌 목소리
      if (n.startsWith('▶')) return `<div class="pk"><span>${esc(l.t)}</span></div>`;
      if (!n) return `<div class="nr">${esc(l.t)}</div>`;
      return `<div class="ln${id ? '' : npc ? ' npc' : ' me'}" style="--c:${id ? CHARS[id].color : npc ? '#7f8bb0' : '#c8607a'}">${id ? `<img src="${A().facePath(id, l.e || 'smile')}" alt="">` : `<i>${npc ? esc(nm[0]) : ''}</i>`}<p><b>${esc(nm)}${tel ? ` <small>${tel === '메신저' ? '톡' : tel}</small>` : ''}</b>${esc(l.t)}</p></div>`;
    };
    return A().modal(`<h3>📜 대화 기록<small>최근 ${L.length}줄 · 대사 중에 휠을 위로 올려도 열려요</small></h3><div class="scroll"><div class="log2">${L.map(row).join('') || '<div class="nr">아직 기록이 없어요</div>'}</div></div>`, m => { const s = m.querySelector('.scroll'); s.scrollTop = s.scrollHeight; });
  }

  // ───────── 장소 자막 ───────── 새 장소로 옮길 때 한 번. 같은 곳이면 다시 나오지 않는다
  let plcLast = '', plcAt = 0, plcT = 0;
  function place(key, time) {
    if (!O('plc') || A().fast() || !(A().G || A().s2) || $('#stage').classList.contains('on-title') || $('#world').classList.contains('dream') || (A().s2 && ['busstop', 'camp', 'batting', 'copy', 'studio'].includes(key))) return;   // 5 · 6월에는 이 배경들을 골목 · 숙소 · 매표소 · 인쇄소 · 방송국으로도 빌려 쓴다
    const nm = (typeof PLACE71 !== 'undefined' && PLACE71[key]) || (LOCS[key] || (typeof ELOCS !== 'undefined' && ELOCS[key]) || {}).name || (typeof LoveWalkV62 !== 'undefined' && LoveWalkV62.places[key] || {}).name;
    const k = key + '/' + (A().G ? A().G.day : ''), now = performance.now(); if (!nm || k === plcLast || (now - plcAt < 9000 && plcAt)) { if (nm) plcLast = k; return; }
    plcLast = k; plcAt = now;
    let el = $('#plc'); if (!el) { el = document.createElement('div'); el.id = 'plc'; $('#stage').appendChild(el); }
    // 날짜는 4월 본편에서만: 엔딩 뒤(5월 이야기)와 배드 엔딩의 뒷이야기에는 붙이지 않는다. 낮 · 밤은 배경 그림에서 온 말이라 본문과 어긋날 수 있어 요일을 적는다
    const g = A().G, day = g && !A().SPECIAL && !A().s2 && g.phase !== 'interview' && !g.ended && !$('#stage').classList.contains('badend') ? `4월 ${g.day + 1}일 ${'목금토일월화수'[g.day % 7]}요일` : '';
    el.innerHTML = `${day ? `<small>${day}</small>` : ''}<b>${nm}</b><i></i>`; el.className = ''; void el.offsetWidth; el.className = 'on';
    clearTimeout(plcT); plcT = setTimeout(() => { el.className = ''; }, 3300);
  }

  // ───────── 용어 밑줄 ─────────
  const TIPS = typeof TIPS71 !== 'undefined' ? TIPS71 : [];   // 자료 파일을 못 받아도 게임은 그대로 돌아간다
  const RE = TIPS.map(t => [t[0], new RegExp(t[4] || t[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))]).sort((a, b) => b[0].length - a[0].length);
  const shown = new Map();   // 이번에 밑줄 친 횟수: 같은 말에 자꾸 긋지 않는다
  function lined(o, txt, text) {
    if (!O('tip') || A().fast()) return;
    const al = A().album(), T = al.tips || {};
    const hit = RE.find(([k, re]) => (shown.get(k) || 0) < (T[k] === 2 ? 0 : 2) && re.test(text)); if (!hit) return;
    const [k, re] = hit, m = text.match(re), w = m[1] || m[0], i = m.index + m[0].length - w.length; shown.set(k, (shown.get(k) || 0) + 1);
    txt.textContent = ''; txt.append(text.slice(0, i)); const u = document.createElement('u'); u.className = 'tip'; u.dataset.tip = k; u.title = '용어 사전'; u.textContent = w; txt.append(u, text.slice(i + w.length));
    if (!T[k]) { al.tips = T; T[k] = 1; A().store(A().ALBUM_KEY, al); }
  }
  function tipCard(k) {
    const t = TIPS.find(x => x[0] === k); if (!t) return;
    const al = A().album(); al.tips = al.tips || {}; if (al.tips[k] !== 2) { al.tips[k] = 2; A().store(A().ALBUM_KEY, al); }
    SND.sfx('page'); const p = A().modal(`<div data-close>${tipHtml(t)}</div>`), md = $('#modal'); md.classList.add('tipm');
    return p.then(() => md.classList.remove('tipm'));
  }
  const tipHtml = t => `<div class="tipc" style="--c:${CHARS[t[2]].color}"><img src="${A().bustPath(t[2], 'smile')}" alt=""><div><small>${t[1]}</small><h4>${t[0]}</h4><p>${t[3]}</p><span>— ${CHARS[t[2]].name}</span></div></div>`;

  // ───────── 이미 고른 선택지 ───────── 고른 말을 읽은 대사 기록에 함께 적는다. 이 기록이 없던 옛 앨범은 고른 뒤의 첫 대사로 알아낸다
  const optKey = p => A().readKey({ who: 'me', text: '▶' + p.text });
  function optMark(p) { A().readMark(optKey(p)); }
  function optSeen(p) {
    if (A().READ.has(optKey(p))) return true;
    const f = L => { for (const o of L || []) { if (o.op === 'say' && o.text.length > 7 && /[가-힣]{2}/.test(o.text)) return o; const r = o.op === 'if' ? f(o.a) || f(o.b) : null; if (r) return r; } return null; };   // 「……」 같은 짧은 말은 다른 장면에도 있어 건너뛴다
    const s = f(p.ops); return !!s && A().READ.has(A().readKey(s));
  }
  return { init, opt, look, tick, hud, log, place, lined, tipCard, tipHtml, optSeen, optMark, O, esc, SKIN, FONT };
})();
