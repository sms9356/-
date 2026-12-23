/* ==== 보안 인증(captcha) v6.6 리마스터 — 지력상사 보안 인증 시스템 V2.0 ==== */
const CP_RECENT = { A: [], B: [], C: [], D: [], E: [] };
let CP_LASTTYPES = '';
add({ id: 'captcha', d3: 'screen', name: '보안 인증', cmd: '로봇이 아님을 증명하라', hint: '3단계 인증 · 사진을 고르거나 조각을 맞추고 “확인” · 실수는 2번까지', boss: '퇴근 신청 시스템에 보안 인증이 생겼더군.', time: 80, lv: 2, icon: '🤖',
  setup(root, c) {
    /* v6.6: 아이콘 3×3 두 번 → 실사 사진 · 3D 렌더 인증 3단계(유형 5개 중 무작위 3개, 1단계 쉬움 · 2단계 보통 · 3단계 어려움).
       사진과 정답 정보는 CAP_DATA(별도 데이터)에 있고, 화면 위치를 섞어도 정답은 사진에 붙어 같이 움직임.
       전체 80초(3단계 공유), 실수 2번까지 허용(오답이면 차감하고 같은 문제 유지, 세 번째 오답이면 실패), 힌트는 한 판에 한 번.
       사진은 captcha/ 폴더에서 필요한 것만 불러오고, 불러오는 동안은 시계를 멈춤. 끝내 못 불러오면 같은 유형의 다른 문제 → 그래도 안 되면 간이 인증(그림 아이콘). */
    if (!document.getElementById('cp-css')) document.head.append(h('style', { id: 'cp-css' }, CAPTCHA_CSS));
    const D = CAP_DATA, T = window.__captchaTest || null, rnd = Math.random;
    const BASE = T && T.base != null ? T.base : D.base;
    const pickOne = a => a[Math.floor(rnd() * a.length)];
    const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const jo = (w, a, b) => { const k = w.charCodeAt(w.length - 1) - 0xAC00; return k >= 0 && k < 11172 && k % 28 ? a : b; };
    const states = new Set(['INIT']); let state = 'INIT';
    const setState = s => { state = s; states.add(s); };
    const cov = { snd: {}, types: [], sets: [], hint: 0, wrong: 0, fallback: 0, loadFail: 0, drags: 0, snaps: 0, rots: 0 };

    /* ---------- 소리 13종 + 사무실 · 전자음 배경 ---------- */
    let nb = null; const loops = [];
    const nbuf = () => { if (nb) return nb; nb = actx.createBuffer(1, actx.sampleRate, actx.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return nb; };
    const noise = (sec, type, f, vol, q, when, f2) => { if (opt.muted || !actx) return; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(), t1 = actx.currentTime + (when || 0); s.buffer = nbuf(); fl.type = type; fl.frequency.setValueAtTime(f, t1); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t1 + sec); fl.Q.value = q || 1; gn.gain.setValueAtTime(vol, t1); gn.gain.exponentialRampToValueAtTime(.0001, t1 + sec); s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(t1); s.stop(t1 + sec + .05); } catch (e) {} };
    const loop = (type, f, q, vol) => { if (opt.muted || !actx) return null; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = nbuf(); s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; gn.gain.value = vol; s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(); loops.push({ s, g: gn }); return true; } catch (e) { return null; } };
    const drone = (f, vol) => { if (opt.muted || !actx) return null; try { const o = actx.createOscillator(), lfo = actx.createOscillator(), lg = actx.createGain(), gn = actx.createGain(); o.type = 'sine'; o.frequency.value = f; lfo.frequency.value = .2; lg.gain.value = vol * .5; gn.gain.value = vol; lfo.connect(lg); lg.connect(gn.gain); o.connect(gn); gn.connect(out()); o.start(); lfo.start(); loops.push({ s: o, s2: lfo, g: gn }); return true; } catch (e) { return null; } };
    const SND = {
      start() { tone(660, .07, 'sine', .05); tone(880, .07, 'sine', .05, .08); tone(1320, .12, 'sine', .045, .16); },
      scan() { noise(.55, 'bandpass', 900, .02, 4, 0, 3600); tone(1600, .04, 'sine', .015, .05); tone(1800, .04, 'sine', .015, .25); },
      select() { tone(1046, .05, 'sine', .045); tone(1568, .04, 'sine', .025, .03); },
      deselect() { tone(784, .05, 'sine', .035); tone(587, .05, 'sine', .025, .03); },
      confirm() { tone(523, .05, 'square', .02); tone(784, .06, 'square', .02, .05); },
      correct() { tone(784, .09, 'sine', .055); tone(988, .09, 'sine', .055, .09); tone(1318, .16, 'sine', .055, .18); },
      wrong() { tone(220, .16, 'square', .045); tone(196, .2, 'square', .045, .14); noise(.18, 'lowpass', 400, .03); },
      pmove() { noise(.06, 'highpass', 2600, .02); },
      psnap() { tone(1200, .03, 'square', .03); noise(.05, 'bandpass', 1800, .04, 3); tone(1600, .05, 'sine', .03, .04); },
      rotate() { noise(.12, 'bandpass', 1400, .025, 6, 0, 2400); tone(880, .03, 'sine', .015); },
      twarn() { tone(1760, .06, 'square', .03); tone(1760, .06, 'square', .03, .12); },
      success() { [523, 659, 784, 1046].forEach((f, i) => tone(f, .18, 'sine', .055, i * .09)); tone(1568, .3, 'triangle', .04, .4); },
      fail() { tone(392, .2, 'sawtooth', .04); tone(311, .24, 'sawtooth', .04, .18); tone(233, .4, 'sawtooth', .04, .4); }
    };
    const play = k => { cov.snd[k] = (cov.snd[k] || 0) + 1; try { SND[k](); } catch (e) {} };
    const amb = { hum: loop('lowpass', 180, .7, .007), elec: drone(240, .0028) };
    c.every(2300, () => { if (!opt.muted && actx && state === 'PLAYING' && rnd() < .55) tone(2200 + Math.floor(rnd() * 4) * 220, .025, 'sine', .006); });
    const stopAmb = () => { for (const L of loops) { try { L.g.gain.setTargetAtTime(0, actx.currentTime, .05); L.s.stop(actx.currentTime + .3); if (L.s2) L.s2.stop(actx.currentTime + .3); } catch (e) {} } loops.length = 0; };

    /* ---------- 출제: 유형 5개 중 3개(같은 조합 연속 줄임), 단계별 난이도, 같은 사진 · 문제 중복 없음 ---------- */
    const TYPE = {
      A: { name: '사진 속 물체 찾기', short: '물체 찾기' }, B: { name: '한 장 사진 분할', short: '사진 분할' }, C: { name: '동물 사진 찾기', short: '동물 찾기' },
      D: { name: '퍼즐 조각 맞추기', short: '퍼즐' }, E: { name: '회전 맞추기', short: '회전' }, F: { name: '간이 인증', short: '간이 인증' } };
    const DIFFN = ['쉬움', '보통', '어려움'];
    let types = T && T.types ? T.types.slice(0, 3) : shuf(['A', 'B', 'C', 'D', 'E']).slice(0, 3);
    if (!(T && T.types) && types.slice().sort().join() === CP_LASTTYPES) types = shuf(['A', 'B', 'C', 'D', 'E']).slice(0, 3);
    CP_LASTTYPES = types.slice().sort().join();
    const diffs = T && T.diffs ? T.diffs : c.relax ? [0, 0, 1] : [0, 1, 2];
    const used = new Set();
    const chooseSet = (type, d, bad) => {
      const all = D[type].sets.map((s, i) => i).filter(i => !(bad && bad.has(i)));
      if (!all.length) return -1;
      let pool = all.filter(i => D[type].sets[i].d === d); if (!pool.length) pool = all;
      const fresh = pool.filter(i => !CP_RECENT[type].includes(i)); if (fresh.length) pool = fresh;
      return pickOne(pool);
    };
    const imgUrl = (type, ref) => BASE + (type === 'A' || type === 'C' ? D[type].img[ref[0]][ref[1]] : ref);
    const urlsOf = st => st.type === 'F' ? [] : st.type === 'A' || st.type === 'C' ? st.set.imgs.map(r => imgUrl(st.type, r)) : [imgUrl(st.type, st.set.f)];
    const stages = types.map((type, i) => {
      const si = T && T.sets && T.sets[type] != null ? T.sets[type] : chooseSet(type, diffs[i]);
      return { type, d: diffs[i], si, set: D[type].sets[si], bad: new Set(), p: null };
    });
    for (const st of stages) { CP_RECENT[st.type].push(st.si); if (CP_RECENT[st.type].length > 6) CP_RECENT[st.type].shift(); }

    /* ---------- 사진 불러오기(실패하면 한 번 더 → 다른 문제 → 간이 인증) ---------- */
    const loadImg = url => new Promise(res => { if (T && T.failUrl && T.failUrl.test(url)) return setTimeout(() => res(null), 30); const im = new Image(); let done = false; const fin = ok => { if (done) return; done = true; clearTimeout(tm); res(ok ? im : null); }; const tm = setTimeout(() => fin(false), 9000); im.onload = () => fin(true); im.onerror = () => fin(false); im.src = url; });
    const loadAll = async urls => { let r = await Promise.all(urls.map(loadImg)); if (r.every(Boolean)) return true; r = await Promise.all(urls.map((u, i) => r[i] || loadImg(u + (u.includes('?') ? '&' : '?') + 'r=' + Date.now()))); return r.every(Boolean); };
    const prepare = st => st.p || (st.p = (async () => {
      for (let k = 0; k < 3; k++) {
        if (st.type === 'F') return true;
        if (await loadAll(urlsOf(st))) return true;
        cov.loadFail++; st.bad.add(st.si); const ni = chooseSet(st.type, st.d, st.bad);
        if (ni < 0 || k === 2) break; st.si = ni; st.set = D[st.type].sets[ni];
      }
      st.type = 'F'; cov.fallback++; return true;
    })());

    /* ---------- 화면 ---------- */
    root.classList.add('cp-host');
    const el = (tag, cls, kids) => h(tag, cls ? { class: cls } : null, kids);
    const top = el('div', 'cp-top', [
      el('div', 'cp-logo', [h('i', null, 'JR'), el('div', null, [h('b', null, '지력상사 미니게임'), h('small', null, (typeof S !== 'undefined' && S.practice ? '연습 — ' : '') + '보안 인증')])]),
      el('div', 'cp-title', [h('b', null, '로봇이 아님을 증명하라!'), h('small', { class: 'cp-sub' }, '지력상사 보안 인증 시스템 V2.0')]),
      el('div', 'cp-help', [h('button', { class: 'cp-ib', type: 'button', onclick: () => howto() }, '? 도움말')])]);
    const kv = (k, v, cls) => { const b = h('b', cls ? { class: cls } : null, v); return [el('div', 'cp-kv', [k, b]), b]; };
    const [kStep, vStep] = kv('단계', '1 / 3'), [kType, vType] = kv('인증 유형', '-'), [kTg, vTg] = kv('찾을 대상', '-', 'cp-tg'), [kCond, vCond] = kv('성공 조건', '-'), [kLim, vLim] = kv('제한 시간', `${Math.round(c.limit / 1000)}초 (3단계 공유)`);
    const stepsEl = el('div', 'cp-steps', stages.map((s, i) => h('i', null, String(i + 1))));
    const left = el('div', 'cp-pn', [h('h4', null, '인증 미션'), kStep, kType, kTg, kCond, kLim, el('div', 'cp-kv', ['진행 상황', stepsEl])]);
    const ask = el('div', 'cp-ask', [h('small', null, '로봇이 아닙니다'), h('b', null, '')]);
    const Q = el('div', 'cp-q');
    const bRe = h('button', { class: 'cp-bt re', type: 'button', onclick: () => reset() }, '다시 선택');
    const bGo = h('button', { class: 'cp-bt go', type: 'button', onclick: () => confirm() }, '확인');
    const mid = el('div', 'cp-mid', [ask, Q, el('div', 'cp-btns', [bRe, bGo])]);
    const tmEl = el('div', 'cp-tm', '1:20'), tmBar = el('div', 'cp-tmbar', [h('i')]);
    const LIVES = c.relax ? 3 : 2; let lives = LIVES;
    const lifeEl = el('div', 'cp-life', Array.from({ length: LIVES }, () => h('i', { class: 'on' }, '♥')));
    const bHint = h('button', { class: 'cp-hb', type: 'button', onclick: () => hint() }, '💡 힌트 (1회)');
    const progEl = el('div', 'cp-prog', [h('i')]);
    const say = el('div', 'cp-say', '');
    const bot = el('div', 'cp-bot');
    bot.innerHTML = `<svg viewBox="0 0 74 80"><line x1="37" y1="4" x2="37" y2="14" stroke="#9cc8ff" stroke-width="3"/><circle cx="37" cy="5" r="4" fill="#3fb0ff"><animate attributeName="opacity" values="1;.35;1" dur="1.4s" repeatCount="indefinite"/></circle>
      <rect x="10" y="14" width="54" height="44" rx="14" fill="#dbe9ff" stroke="#6aa6ef" stroke-width="2.5"/><rect x="16" y="22" width="42" height="22" rx="9" fill="#0f2240"/>
      <g class="vis"><ellipse class="eye" cx="29" cy="33" rx="4.2" ry="5" fill="#5ee0ff"/><ellipse class="eye" cx="45" cy="33" rx="4.2" ry="5" fill="#5ee0ff"/></g>
      <path class="mo" d="M30 49 Q37 52 44 49" stroke="#2b5fa8" stroke-width="2.5" fill="none" stroke-linecap="round"/><rect x="4" y="30" width="6" height="14" rx="3" fill="#9cc8ff"/><rect x="64" y="30" width="6" height="14" rx="3" fill="#9cc8ff"/>
      <rect x="22" y="60" width="30" height="16" rx="6" fill="#c9dcf7" stroke="#6aa6ef" stroke-width="2"/><text x="37" y="72" font-size="8" font-weight="800" text-anchor="middle" fill="#1f5fb8">JR-BOT</text></svg>`;
    bot.prepend(say);
    const right = el('div', 'cp-pn', [h('h4', null, '인증 상태'), el('div', 'cp-kv', ['남은 시간']), tmEl, tmBar, el('div', 'cp-kv', ['남은 실수']), lifeEl, bHint, el('div', 'cp-kv', ['진행률']), progEl, bot]);
    const body = el('div', 'cp-body', [left, mid, right]);
    const R = el('div', 'cp-root', [top, body]);
    root.append(R);
    const subEl = top.querySelector('.cp-sub');
    let moodT = 0;
    const talk = (s, mood) => { say.textContent = s; bot.classList.remove('happy', 'sad', 'scan'); if (mood) { void bot.offsetWidth; bot.classList.add(mood); clearTimeout(moodT); moodT = setTimeout(() => bot.classList.remove('happy', 'sad'), 1400); } };
    const toast = (s, bad) => { const t = h('div', { class: 'cp-toast' + (bad ? ' bad' : '') }, s); mid.append(t); setTimeout(() => t.remove(), 1700); };
    const overlay = (cls, kids) => { const o = el('div', 'cp-ov ' + cls, kids); R.append(o); return o; };
    let howEl = null;
    const howto = () => {
      if (howEl) { howEl.remove(); howEl = null; return; }
      howEl = overlay('cp-howto', [el('div', null, [h('b', null, '보안 인증 도움말'), h('br'),
        '· 3단계를 모두 통과하면 인증 완료. 제한 시간은 3단계가 함께 씁니다.', h('br'),
        '· 사진 고르기: 해당하는 사진(칸)을 모두 누르고 “확인”. 다시 누르면 선택 해제, “다시 선택”은 선택만 지웁니다.', h('br'),
        '· 한 장 사진 분할: 물체가 조금이라도 걸친 칸을 고르세요. 아주 작게 걸친 칸은 골라도, 안 골라도 됩니다.', h('br'),
        '· 퍼즐: 알맞은 조각을 빈 자리로 끌어다 놓거나, 조각을 누른 뒤 빈 자리를 누르세요.', h('br'),
        '· 회전: 좌우 버튼으로 사진을 똑바로 세운 뒤 “확인”.', h('br'),
        `· 틀리면 남은 실수가 줄고 같은 문제를 다시 풉니다(${LIVES}번까지). 힌트는 한 번.`, h('br'), h('br'), '(아무 곳이나 누르면 닫힙니다)'])]);
      howEl.onclick = () => { howEl.remove(); howEl = null; };
    };

    /* ---------- 상태 ---------- */
    let si = -1, cur = null, busy = true, ended = false, hintUsed = false, lastWhole = 99, result = '';
    let sel = new Set(), tiles = [], cells = [], pz = null, rot = null, Fq = null;
    const lifeDraw = () => [...lifeEl.children].forEach((e, i) => { e.className = i < lives ? 'on' : 'off'; e.textContent = i < lives ? '♥' : '♡'; });
    const stepDraw = () => [...stepsEl.children].forEach((e, i) => { e.className = i < si ? 'ok' : i === si ? 'on' : ''; e.textContent = i < si ? '✓' : String(i + 1); });
    const setBtns = on => { bGo.disabled = bRe.disabled = !on || (cur && cur.type === 'D'); };

    /* 시계(남은 시간 · 막대) — 10초 이하 빨강 + 긴박음 */
    c.frame(() => {
      const rem = Math.max(0, (c.limit - c.elapsed()) / 1000), whole = Math.ceil(rem);
      tmEl.textContent = `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
      tmBar.firstChild.style.transform = `scaleX(${(rem / (c.limit / 1000)).toFixed(4)})`;
      const warn = rem <= 10; tmEl.classList.toggle('warn', warn); tmBar.classList.toggle('warn', warn);
      if (warn && whole < lastWhole && whole > 0 && !ended && state === 'PLAYING') { play('twarn'); if (whole === 10) talk('시간이 얼마 안 남았어요! 서둘러요!', 'sad'); }
      lastWhole = whole;
    });

    /* ---------- 단계 시작 ---------- */
    const scanFx = ok => { const s = el('div', 'cp-scan' + (ok ? ' ok' : '')); Q.append(s); setTimeout(() => s.remove(), 850); };
    const fxQ = cls => { Q.classList.remove('shake', 'redfx', 'greenfx'); void Q.offsetWidth; Q.classList.add(...cls); };
    const setAsk = (sm, html) => { ask.firstChild.textContent = sm; ask.lastChild.innerHTML = html; };
    const esc = s => String(s).replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[m]);
    async function enter(i) {
      si = i; cur = stages[i]; busy = true; setBtns(false); stepDraw();
      const pr = prepare(cur); let ldEl = null;
      const tld = setTimeout(() => { if (!ended) { c.pause(true); ldEl = overlay('cp-load', [el('div', null, [h('i'), h('b', null, '보안 서버 연결 중'), '인증 사진을 불러오고 있습니다…'])]); } }, 250);
      await pr; clearTimeout(tld); if (ldEl) ldEl.remove();
      if (ended || c.over) return;
      for (const s of stages.slice(i + 1)) prepare(s);          // 다음 문제는 뒤에서 미리 불러 둠
      cov.types.push(cur.type); cov.sets.push(cur.type + cur.si);
      const t = cur.type; Q.replaceChildren(); sel = new Set(); tiles = []; cells = []; pz = null; rot = null; Fq = null;
      vStep.textContent = `${i + 1} / 3 · ${DIFFN[cur.d]}`; vType.textContent = TYPE[t].name; subEl.textContent = `${i + 1}단계 · ${TYPE[t].name}`;
      if (t === 'A' || t === 'C') buildPick(); else if (t === 'B') buildSplit(); else if (t === 'D') buildPuzzle(); else if (t === 'E') buildRot(); else buildF();
      play('scan'); scanFx(false); bot.classList.add('scan'); setTimeout(() => bot.classList.remove('scan'), 900);
      setState('PLAYING'); c.pause(false); busy = false; setBtns(true);
    }
    function buildPick() {
      const t = cur.type, S2 = cur.set, cat = D[t].cats[S2.t];
      const order = shuf(S2.imgs.map((r, k) => k));
      tiles = order.map((k, j) => { const r = S2.imgs[k], b = h('button', { class: 'cp-t', type: 'button', 'aria-label': `사진 ${j + 1}` }); b.style.backgroundImage = `url("${imgUrl(t, r)}")`; b.style.animationDelay = (j * .045).toFixed(3) + 's'; b.onclick = () => toggle(j); return { b, ok: r[0] === S2.t }; });
      Q.append(el('div', 'cp-grid g3', tiles.map(x => x.b)));
      const nm = cat.n;
      if (t === 'A') { setAsk('아래 사진 9장 중에서', `<em>「${esc(nm)}」</em>${jo(nm, '이', '가')} 있는 사진을 모두 고르세요`); vCond.textContent = '해당하는 사진을 빠짐없이 선택'; }
      else { setAsk('아래 동물 사진 9장 중에서', `<em>「${esc(nm)}」</em> 사진을 모두 고르세요`); vCond.textContent = '해당 동물 사진만 모두 선택'; }
      vTg.textContent = nm; talk(t === 'A' ? `「${nm}」${jo(nm, '이', '가')} 보이는 사진을 모두 골라 주세요.` : `비슷한 동물도 있어요. 「${nm}」만 골라요!`);
    }
    function buildSplit() {
      const S2 = cur.set, wrap = el('div', 'cp-split'); wrap.style.backgroundImage = `url("${imgUrl('B', S2.f)}")`;
      for (let k = 0; k < 16; k++) { const b = h('button', { class: 'cp-c', type: 'button', 'aria-label': `칸 ${k + 1}` }); b.style.left = (k % 4) * 25 + '%'; b.style.top = Math.floor(k / 4) * 25 + '%'; b.style.width = b.style.height = '25%'; b.onclick = () => toggle(k); cells.push({ b, v: S2.cells[k] }); wrap.append(b); }
      tiles = cells; Q.append(wrap);
      setAsk('사진 한 장을 16칸으로 나눴습니다', `<em>「${esc(S2.tn)}」</em>${jo(S2.tn, '이', '가')} 보이는 칸을 모두 고르세요`);
      vTg.textContent = S2.tn; vCond.textContent = '물체가 걸친 칸 모두(아주 작게 걸친 칸은 자유)'; talk(`「${S2.tn}」${jo(S2.tn, '이', '가')} 걸친 칸을 모두 골라요. 가장자리도 잘 봐요!`);
    }
    function toggle(j) {
      if (busy || ended || c.over) return;
      const x = tiles[j]; if (!x) return;
      if (sel.has(j)) { sel.delete(j); x.b.classList.remove('sel'); play('deselect'); } else { sel.add(j); x.b.classList.add('sel'); play('select'); }
    }
    /* 퍼즐: 조각 모양(위 · 오른쪽 볼록, 왼쪽 오목)은 같고 내용만 다른 후보들 */
    function pieceShape(s, tb) {
      const o = tb, e = s, k = s * .2, r = s * .16;
      const P = [`M${o} ${o}`, `L${o + e * .38} ${o}`, `C${o + e * .38} ${o - k * .2} ${o + e * .5 - r} ${o - k} ${o + e * .5} ${o - k}`, `C${o + e * .5 + r} ${o - k} ${o + e * .62} ${o - k * .2} ${o + e * .62} ${o}`, `L${o + e} ${o}`,
        `L${o + e} ${o + e * .38}`, `C${o + e + k * .2} ${o + e * .38} ${o + e + k} ${o + e * .5 - r} ${o + e + k} ${o + e * .5}`, `C${o + e + k} ${o + e * .5 + r} ${o + e + k * .2} ${o + e * .62} ${o + e} ${o + e * .62}`, `L${o + e} ${o + e}`,
        `L${o} ${o + e}`, `L${o} ${o + e * .62}`, `C${o + k * .2} ${o + e * .62} ${o + k} ${o + e * .5 + r} ${o + k} ${o + e * .5}`, `C${o + k} ${o + e * .5 - r} ${o + k * .2} ${o + e * .38} ${o} ${o + e * .38}`, 'Z'];
      return `path('${P.join(' ')}')`;
    }
    function buildPuzzle() {
      const S2 = cur.set, IMG = 282, s = Math.round(IMG * S2.s), tb = Math.round(s * .22), B = s + tb * 2, url = imgUrl('D', S2.f);
      const n = [3, 4, 5][cur.d] || 4, pos = [S2.piece].concat(shuf(S2.wrong.slice()).slice(0, n - 1));
      const wrap = el('div', 'cp-pz'), im = el('div', 'cp-pzimg'); im.style.backgroundImage = `url("${url}")`;
      const hx = Math.round(S2.piece[0] * IMG), hy = Math.round(S2.piece[1] * IMG), clip = pieceShape(s, tb);
      const hole = el('div', 'cp-hole'), dP = clip.slice(6, -2); Object.assign(hole.style, { left: hx - tb + 'px', top: hy - tb + 'px', width: B + 'px', height: B + 'px' });
      hole.innerHTML = `<svg viewBox="0 0 ${B} ${B}" aria-hidden="true"><path class="f" d="${dP}"/><path class="l" d="${dP}"/></svg>`; im.append(hole);
      /* 조각 칸(세로 한 줄)에 n개가 모두 보이도록 간격을 줄임: 조각 상자 아래 · 왼쪽 여백(tb)은 비어 있어 겹쳐도 그림은 안 겹침 */
      const TRAY_H = 378 - 14, gapT = Math.max(-tb + 2, Math.min(8, Math.floor((TRAY_H - n * B) / (n - 1))));
      const tray = el('div', 'cp-tray'); tray.style.setProperty('--pg', gapT + 'px'); wrap.append(im, tray); Q.append(wrap);
      const order = shuf(pos.map((p, k) => k));
      const pcs = order.map((k, j) => {
        const p = pos[k], d = el('div', 'cp-pc'), i2 = h('i'); d.style.width = d.style.height = B + 'px'; i2.style.clipPath = clip; d.style.animationDelay = (j * .06) + 's';
        i2.style.backgroundImage = `url("${url}")`; i2.style.backgroundSize = `${IMG}px ${IMG}px`; i2.style.backgroundPosition = `${-(Math.round(p[0] * IMG) - tb)}px ${-(Math.round(p[1] * IMG) - tb)}px`; d.append(i2); tray.append(d);
        return { d, ok: k === 0 };
      });
      pz = { pcs, hole, im, wrap, tray, hx, hy, tb, B, pick: -1, done: false };
      tiles = pcs.map(p => ({ b: p.d, ok: p.ok }));
      const toLocal = (ev, base) => { const r = base.getBoundingClientRect(), k = r.width / base.offsetWidth || 1; return [(ev.clientX - r.left) / k, (ev.clientY - r.top) / k]; };
      pcs.forEach((p, j) => {
        let drag = null;
        p.d.addEventListener('pointerdown', ev => { if (busy || ended || pz.done || c.over) return; ev.preventDefault(); try { p.d.setPointerCapture(ev.pointerId); } catch (e) {} const [x, y] = toLocal(ev, wrap), r0 = p.d.getBoundingClientRect(), wr = wrap.getBoundingClientRect(), k = wr.width / wrap.offsetWidth || 1;
          drag = { x0: x, y0: y, ox: (r0.left - wr.left) / k, oy: (r0.top - wr.top) / k, moved: false }; });
        p.d.addEventListener('pointermove', ev => { if (!drag) return; const [x, y] = toLocal(ev, wrap), dx = x - drag.x0, dy = y - drag.y0;
          if (!drag.moved && Math.hypot(dx, dy) > 6) { drag.moved = true; cov.drags++; p.d.classList.add('drag'); p.d.style.position = 'absolute'; p.d.style.margin = '0'; wrap.append(p.d); play('pmove'); }
          if (drag.moved) { p.d.style.left = (drag.ox + dx) + 'px'; p.d.style.top = (drag.oy + dy) + 'px'; } });
        const up = ev => { if (!drag) return; const d0 = drag; drag = null; p.d.classList.remove('drag');
          if (!d0.moved) { tapPiece(j); return; }
          const L = parseFloat(p.d.style.left), Tp = parseFloat(p.d.style.top), hxW = im.offsetLeft + hx - tb, hyW = im.offsetTop + hy - tb;
          if (Math.hypot(L - hxW, Tp - hyW) <= 26) dropPiece(j); else returnPiece(j, false); };
        p.d.addEventListener('pointerup', up); p.d.addEventListener('pointercancel', up);
      });
      im.addEventListener('pointerdown', () => { if (pz.pick >= 0 && !busy && !ended && !pz.done) dropPiece(pz.pick); });
      setAsk('사진에서 한 조각이 빠졌습니다', '빈 자리에 꼭 맞는 <em>조각</em>을 끌어다 놓으세요');
      vTg.textContent = `${S2.name} · 조각 ${n}개 중 1개`; vCond.textContent = '빈 자리에 맞는 조각을 넣기(틀리면 조각이 돌아감)';
      talk('조각을 빈 자리로 끌어오세요. 눌러서 고른 뒤 빈 자리를 눌러도 돼요.');
    }
    function tapPiece(j) { if (busy || ended || pz.done) return; pz.pcs.forEach((p, k) => p.d.classList.toggle('pick', k === j && pz.pick !== j)); pz.pick = pz.pick === j ? -1 : j; play(pz.pick >= 0 ? 'select' : 'deselect'); }
    function placeAt(p, x, y) { p.d.style.position = 'absolute'; p.d.style.margin = '0'; if (p.d.parentNode !== pz.wrap) { const wr = pz.wrap.getBoundingClientRect(), r0 = p.d.getBoundingClientRect(), k = wr.width / pz.wrap.offsetWidth || 1; p.d.style.left = (r0.left - wr.left) / k + 'px'; p.d.style.top = (r0.top - wr.top) / k + 'px'; pz.wrap.append(p.d); void p.d.offsetWidth; }
      p.d.style.transition = 'left .2s ease-out, top .2s ease-out'; p.d.style.left = x + 'px'; p.d.style.top = y + 'px'; }
    function returnPiece(j, after) { const p = pz.pcs[j]; p.d.style.transition = ''; p.d.style.position = ''; p.d.style.margin = ''; p.d.style.left = p.d.style.top = ''; p.d.classList.remove('pick'); pz.tray.append(p.d); if (!after) play('pmove'); }
    function dropPiece(j) {
      if (busy || ended || pz.done) return; const p = pz.pcs[j]; pz.pick = -1; pz.pcs.forEach(q => q.d.classList.remove('pick'));
      placeAt(p, pz.im.offsetLeft + pz.hx - pz.tb, pz.im.offsetTop + pz.hy - pz.tb); play('psnap'); cov.snaps++; busy = true;
      setTimeout(() => {
        if (ended || c.over) return;
        if (p.ok) { pz.done = true; p.d.style.filter = 'none'; pz.hole.style.opacity = 0; busy = false; judge(true); }
        else { busy = false; judge(false); setTimeout(() => { if (!ended && !c.over) returnPiece(j, true); }, 380); }
      }, 230);
    }
    function buildRot() {
      const S2 = cur.set, step = cur.d === 0 ? 90 : 45, start = pickOne([90, 180, 270]);
      const disc = el('div', 'cp-disc'), im = h('i'); im.style.backgroundImage = `url("${imgUrl('E', S2.f)}")`; im.style.transform = `rotate(${start}deg)`; disc.append(im);
      const hintEl = el('div', 'cp-rhint', '');
      const mk = (txt, dir, lab) => h('button', { class: 'cp-rb', type: 'button', 'aria-label': lab, onclick: () => turn(dir) }, txt);
      Q.append(el('div', 'cp-rot', [disc, el('div', 'cp-rbtn', [mk('↺', -1, '왼쪽으로 돌리기'), mk('↻', 1, '오른쪽으로 돌리기')]), hintEl]));
      rot = { ang: start, start, step, im, hintEl };
      tiles = [];
      setAsk(`버튼 한 번에 ${step}°씩 돌아갑니다`, `<em>${esc(S2.n)}</em> 사진이 똑바로 서도록 돌리세요`);
      vTg.textContent = S2.n; vCond.textContent = '위아래가 바르게 서면 “확인”'; talk('사진이 똑바로 설 때까지 돌린 다음 확인을 눌러요.');
    }
    function turn(dir) { if (busy || ended || c.over || !rot) return; rot.ang += dir * rot.step; rot.im.style.transform = `rotate(${rot.ang}deg)`; play('rotate'); cov.rots++; rot.hintEl.textContent = ''; }
    function buildF() {
      /* 간이 인증(사진을 끝내 못 불러올 때만): 그림 아이콘 3×3 */
      const NM = { stapler: '스테이플러', mug: '머그컵', laptop: '노트북', umbrella: '우산', key: '열쇠', phone: '휴대폰', scissors: '가위', cal: '달력', folder: '서류철', tumbler: '텀블러', mouse: '마우스', pen: '펜', wallet: '지갑', glasses: '안경' };
      const ks = shuf(Object.keys(NM)), tg = ks[0], cnt = 2 + Math.floor(rnd() * 3), arr = shuf(Array.from({ length: 9 }, (_, i) => i < cnt ? tg : ks[1 + (i % 5)]));
      tiles = arr.map((kk, j) => { const b = h('button', { class: 'cp-t', type: 'button' }); b.style.background = '#e9e1d2'; try { b.innerHTML = pkIcon(kk, pickOne(PKC)); } catch (e) { b.textContent = NM[kk]; } b.onclick = () => toggle(j); return { b, ok: kk === tg }; });
      Q.append(el('div', 'cp-grid g3', tiles.map(x => x.b)));
      setAsk('사진 서버 연결이 불안정해 간이 인증으로 바뀌었습니다', `<em>「${NM[tg]}」</em>${jo(NM[tg], '이', '가')} 있는 칸을 모두 고르세요`);
      vTg.textContent = NM[tg]; vCond.textContent = '해당하는 칸을 모두 선택'; talk('사진 서버가 느려요. 간단한 인증으로 바꿨어요.');
    }

    /* ---------- 판정 ---------- */
    const isRight = () => {
      const t = cur.type;
      if (t === 'A' || t === 'C' || t === 'F') return tiles.every((x, j) => x.ok === sel.has(j));
      if (t === 'B') return cells.every((x, j) => x.v === 2 || (x.v === 1) === sel.has(j));
      if (t === 'E') return ((rot.ang % 360) + 360) % 360 === 0;
      return false;
    };
    function confirm() {
      if (busy || ended || c.over || !cur || cur.type === 'D') return;
      if ((cur.type === 'A' || cur.type === 'B' || cur.type === 'C' || cur.type === 'F') && !sel.size) { toast('하나 이상 골라 주세요.'); play('deselect'); return; }
      play('confirm'); judge(isRight());
    }
    function judge(ok) {
      if (ended) return; busy = true; setBtns(false);
      if (ok) {
        c.pause(true); play('correct'); scanFx(true); fxQ(['greenfx']); talk(si < 2 ? '확인 완료! 다음 단계로 갈게요.' : '모든 인증을 통과했어요!', 'happy');
        tiles.forEach((x, j) => { if (sel.has(j)) x.b.classList.add('good'); });
        progEl.firstChild.style.width = ((si + 1) / 3 * 100) + '%';
        if (si >= 2) { ended = true; result = 'win'; setState('SUCCESS'); [...stepsEl.children].forEach(e => { e.className = 'ok'; e.textContent = '✓'; });
          c.after(700, () => { play('success'); stopAmb(); overlay('cp-stamp', [el('div', null, [h('b', null, '인증 성공!'), h('small', null, '정상적인 지력상사 직원으로 확인되었습니다.')])]); });
          c.after(2100, () => c.win()); }
        else c.after(900, () => enter(si + 1));
        return;
      }
      cov.wrong++; play('wrong'); fxQ(['shake', 'redfx']);
      if (lives <= 0) {
        ended = true; result = 'fail'; setState('FAILED'); c.pause(true); talk('인증에 실패했어요…', 'sad');
        c.after(450, () => { play('fail'); stopAmb(); overlay('cp-stamp fail', [el('div', null, [h('b', null, '인증 실패'), h('small', null, '자동 프로그램(로봇)으로 의심됩니다.')])]); });
        c.after(1500, () => c.fail(`보안 인증 ${si + 1}단계(${TYPE[cur.type].name})에서 ${LIVES + 1}번 틀렸습니다.\n“자동 프로그램(로봇)으로 의심됩니다.”`));
        return;
      }
      lives--; lifeDraw();
      talk(lives ? '음… 다시 한번 살펴볼까요?' : '마지막 기회예요! 천천히 다시 봐요.', 'sad');
      toast(lives ? `아직 인증되지 않았습니다 · 남은 실수 ${lives}번` : '마지막 기회입니다 · 한 번 더 틀리면 실패', true);
      setTimeout(() => { if (!ended && !c.over) { busy = false; setBtns(true); } }, 450);
    }
    function reset() {
      if (busy || ended || c.over || !cur) return;
      if (cur.type === 'E') { if (rot.ang !== rot.start) { rot.ang = rot.start; rot.im.style.transform = `rotate(${rot.ang}deg)`; play('rotate'); talk('처음 각도로 되돌렸어요.'); } return; }
      sel.forEach(j => tiles[j] && tiles[j].b.classList.remove('sel')); sel.clear(); play('deselect'); talk('선택을 지웠어요. 다시 골라 주세요.');
    }
    function hint() {
      if (hintUsed || busy || ended || c.over || !cur) return; hintUsed = true; bHint.disabled = true; bHint.textContent = '힌트 사용함'; cov.hint++;
      const t = cur.type; play('scan');
      if (t === 'E') { const a = ((rot.ang % 360) + 360) % 360, n = Math.round((360 - a) / rot.step), m = Math.round(a / rot.step); rot.hintEl.textContent = n <= m ? `↻ 오른쪽으로 ${n}번 돌려 보세요` : `↺ 왼쪽으로 ${m}번 돌려 보세요`; talk('힌트: 돌리는 방향을 알려 드릴게요.'); return; }
      if (t === 'D') { const p = pz.pcs.find(q => q.ok); p.d.classList.add('hint'); pz.hole.classList.add('hint'); talk('반짝이는 조각을 살펴보세요!'); return; }
      const miss = tiles.map((x, j) => j).filter(j => (t === 'B' ? cells[j].v === 1 : tiles[j].ok) && !sel.has(j));
      const extra = tiles.map((x, j) => j).filter(j => (t === 'B' ? cells[j].v === 0 : !tiles[j].ok) && sel.has(j));
      if (miss.length) { tiles[pickOne(miss)].b.classList.add('hint'); talk('반짝이는 칸도 정답이에요!'); }
      else if (extra.length) { tiles[pickOne(extra)].b.classList.add('hint'); talk('반짝이는 칸은 빼야 해요!'); }
      else talk('지금 고른 대로 확인을 눌러도 돼요!');
    }
    /* 키보드: 1~9 사진 선택(3×3), Enter 확인, Backspace 다시 선택, ←/→ 회전 */
    c.on(window, 'keydown', e => {
      if (busy || ended || c.over || !cur || e.repeat) return;
      if (e.key === 'Enter') { e.preventDefault(); confirm(); }
      else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); reset(); }
      else if (cur.type === 'E' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); turn(e.key === 'ArrowLeft' ? -1 : 1); }
      else if (/^[1-9]$/.test(e.key) && (cur.type === 'A' || cur.type === 'C' || cur.type === 'F')) toggle(+e.key - 1);
    });

    /* ---------- 시작 ---------- */
    talk('안녕하세요! 지력상사 보안 인증을 도와드릴 JR-BOT이에요.');
    c.pause(true);
    c.after(60, () => { play('start'); enter(0); });

    /* ---------- 검사 훅 ---------- */
    window.__toegun = window.__toegun || {};
    window.__toegun.captcha = {
      info: () => ({ state, states: [...states], result, si, type: cur && cur.type, d: cur && cur.d, set: cur && cur.si, types: stages.map(s => s.type), sets: stages.map(s => s.type + s.si), lives, LIVES, hintUsed, busy, ended, sel: [...sel],
        rot: rot && { ang: rot.ang, step: rot.step }, pieces: pz && pz.pcs.length, remain: (c.limit - c.elapsed()) / 1000, limit: c.limit, urls: stages.map(urlsOf) }),
      answer: () => { if (!cur || state !== 'PLAYING') return null; const t = cur.type; if ((t === 'D' && !pz) || (t === 'E' && !rot)) return null;
        if (t === 'A' || t === 'C' || t === 'F') return tiles.map((x, j) => x.ok ? j : -1).filter(j => j >= 0);
        if (t === 'B') return { yes: cells.map((x, j) => x.v === 1 ? j : -1).filter(j => j >= 0), free: cells.map((x, j) => x.v === 2 ? j : -1).filter(j => j >= 0) };
        if (t === 'D') return pz.pcs.findIndex(p => p.ok);
        if (t === 'E') { const a = ((rot.ang % 360) + 360) % 360; return { ang: a, steps: Math.round((360 - a) / rot.step) % (360 / rot.step) }; } return null; },
      drop: j => dropPiece(j), turn, confirm, toggle, hint, reset
    };
    c.cleanup(() => {
      ended = true; stopAmb(); clearTimeout(moodT);
      const cv2 = window.__captchaCov = window.__captchaCov || { types: [], sets: [], snd: {}, results: [], states: [], hint: 0, wrong: 0, fallback: 0, loadFail: 0, drags: 0, snaps: 0, rots: 0 };
      const add2 = (a, b) => { for (const x of b) if (!a.includes(x)) a.push(x); };
      add2(cv2.types, cov.types); add2(cv2.sets, cov.sets); add2(cv2.states, states); for (const k in cov.snd) cv2.snd[k] = (cv2.snd[k] || 0) + cov.snd[k];
      for (const k of ['hint', 'wrong', 'fallback', 'loadFail', 'drags', 'snaps', 'rots']) cv2[k] += cov[k]; cv2.results.push(result || 'timeout');
      if (window.__toegun && window.__toegun.captcha) delete window.__toegun.captcha;
    });
  } });