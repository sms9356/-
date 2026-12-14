// 비주얼노벨 엔진 — 대본 해석, 연출, 지도, 저장.
'use strict';

const Game = (() => {
  const $ = s => document.querySelector(s);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const SAVE_KEY = 'jr-love-save-v1', ALBUM_KEY = 'jr-love-album-v1', OPT_KEY = 'jr-love-opt-v1';
  const SCENES = {};
  const POS = { left: 27, center: 50, right: 73, lefter: 15, righter: 85 };

  // ───────── 이미지 불러오기 (동시 6개, 실패하면 다시 시도, 한 번 받은 그림은 계속 보관) ─────────
  const IMG = (() => {
    const cache = new Map(), queue = []; let active = 0;
    const pump = () => { while (active < 6 && queue.length) { const job = queue.shift(); active++; job().then(() => { active--; pump(); }); } };
    function get(src, urgent) {
      let e = cache.get(src);
      if (e) { if (urgent && e.job) { const i = queue.indexOf(e.job); if (i > 0) { queue.splice(i, 1); queue.unshift(e.job); } } return e.p; }
      e = { img: null, job: null };
      e.p = new Promise(res => {
        e.job = () => new Promise(done => {
          let tries = 0;
          const go = () => {
            const im = new Image(); im.decoding = 'async';
            im.onload = () => { const fin = () => { e.img = im; res(true); done(); }; im.decode ? im.decode().then(fin, fin) : fin(); };
            im.onerror = () => { if (++tries < 4) setTimeout(go, 300 * tries); else { cache.delete(src); res(false); done(); } };
            im.src = src;
          };
          e.job = null; go();
        });
        if (urgent) queue.unshift(e.job); else queue.push(e.job);
      });
      cache.set(src, e); pump(); return e.p;
    }
    const all = (list, urgent) => Promise.all(list.map(s => get(s, urgent)));
    return { get, all };
  })();
  const standPath = (id, alt) => `img/ch/${id}/${alt ? 'a_' + alt : 'stand'}.webp`;
  const cutPath = (id, key) => (key && key.startsWith('f_') ? `img/ch/${id}/${key}.webp` : `img/ch/${id}/c_${key || 'cg'}.webp`);
  const cgPath = a => (a[0] === 'group' ? 'img/group.webp' : `img/ch/${a[0]}/c_${a[1] || 'cg'}.webp`);
  // 표정별 분위기: 큰 표정 컷 옆에 뜨는 표시와, 서 있는 그림의 몸짓
  const MOOD = { happy: '✨', joy: '✨', glad: '✨', proud: '⭐', wink: '⭐', surprise: '❗', flustered: '💦', shy: '💗', worry: '💧', tired: '💤', think: '💭' };
  // ───────── 블렌딩·감정·소품 ─────────
  // 머리 위치(전신 그림 높이의 %): [얼굴 중심 x, 머리 꼭대기, 눈높이, 턱, 머리 너비]
  const ANCH = { gpt: [-2.4, .5, 7.7, 11.5, 10.8], meru: [.2, .6, 9.4, 13, 13], singyu: [-.8, .4, 9.6, 13.2, 13], byeong: [0, .6, 9, 13.2, 14.5], itwo: [.2, .4, 9.4, 13.4, 12.5], quokka: [-.2, 3.2, 11, 15.2, 15], ramu: [-.5, 2.4, 11.6, 15.6, 15], mok: [.3, 1.6, 8.9, 13.6, 15.2], aryeon: [0, 2.2, 11.2, 16.2, 13], mona: [.2, 1.6, 11.2, 16.4, 18.3] };
  // 장소·시간대별 조명: [위에서 비추는 빛, 아래쪽 그림자, 공기 색]
  const LIGHT_T = { day: ['#fff1cf', '#5567a3', 'rgba(255,240,205,.10)'], eve: ['#ffb27a', '#5d3a78', 'rgba(255,146,92,.12)'], night: ['#a9c0ff', '#0f1638', 'rgba(36,54,130,.28)'] };
  const LIGHT_K = {
    server: { all: ['#c4f0ff', '#07183a', 'rgba(40,150,220,.20)'] }, bar: { all: ['#ffc680', '#35101f', 'rgba(255,150,70,.24)'] }, pub: { all: ['#ffd08f', '#48200f', 'rgba(255,170,80,.20)'] },
    hall: { night: ['#ffc8ef', '#24155a', 'rgba(255,110,200,.18)'] }, elevator: { all: ['#ffe8c2', '#4a3a55', 'rgba(255,220,170,.12)'] }, store: { night: ['#eef7ff', '#243556', 'rgba(200,230,255,.16)'] },
    chief: { day: ['#fff4dc', '#7a6a5a', 'rgba(255,236,200,.10)'], eve: ['#ffb07a', '#5b3f6a', 'rgba(255,150,95,.20)'], night: ['#ffd98a', '#0c1230', 'rgba(255,185,90,.18)'] },
    stairs: { day: ['#e6edf5', '#6b7482', 'rgba(150,165,185,.18)'], eve: ['#ffc98a', '#5a5068', 'rgba(255,175,110,.18)'], night: ['#6fe0a0', '#0a1026', 'rgba(40,150,110,.20)'] },
    copy: { day: ['#f6fbff', '#7f8ea6', 'rgba(215,230,255,.12)'], eve: ['#ffd0a0', '#6a5a78', 'rgba(255,190,130,.16)'], night: ['#fff3c4', '#141c40', 'rgba(60,80,150,.22)'] },
    busstop: { day: ['#eaf4ff', '#5d6370', 'rgba(170,195,225,.16)'], eve: ['#ff9f7a', '#4a3f6e', 'rgba(255,140,100,.20)'], night: ['#ffe9b0', '#101a40', 'rgba(60,90,170,.26)'] },
    pocha: { all: ['#ffb46b', '#3a1a22', 'rgba(255,150,60,.24)'], day: ['#ffd9a8', '#8a4a20', 'rgba(255,190,120,.16)'] },
    park: { day: ['#fffbe6', '#3f7a52', 'rgba(220,245,200,.12)'], eve: ['#ffb27a', '#4f4a70', 'rgba(255,146,92,.22)'], night: ['#dfe9ff', '#0c1a34', 'rgba(36,60,130,.26)'] },
  };
  const lightOf = (key, time) => { const k = LIGHT_K[key]; return (k && (k[time] || k.all)) || LIGHT_T[time] || LIGHT_T.day; };
  // 머리 주변에 직접 그리는 감정 연출: 종류 → 조각 개수
  const AURA = { blush: 2, gloom: 1, shine: 4, love: 4, nervous: 3, steam: 3, burst: 1 };
  const AURA_BY_EXPR = { flustered: 'blush', shy: 'blush', tired: 'gloom', proud: 'shine', joy: 'shine', worry: 'nervous', surprise: 'burst' };
  const OL = 'stroke="#2a2440" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  const WEAR = {
    partyhat: `<svg viewBox="0 0 100 112"><path d="M50 12 L16 100 Q50 110 84 100 Z" fill="#ff6f91" ${OL}/><path d="M39 40 L61 40 M31 62 L69 62 M24 82 L76 82" stroke="#f6c56b" stroke-width="7" stroke-linecap="round" fill="none"/><ellipse cx="50" cy="101" rx="35" ry="7" fill="#fff" ${OL}/><circle cx="50" cy="11" r="10" fill="#f6c56b" ${OL}/><path d="M44 30 L38 52" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/></svg>`,
    headband: `<svg viewBox="0 0 220 96"><path d="M178 46 Q204 52 212 80 L196 84 Q192 64 174 60 Z" fill="#fff" ${OL}/><path d="M174 48 Q186 70 180 92 L164 90 Q170 70 162 56 Z" fill="#fff" ${OL}/><path d="M6 44 Q100 8 194 44 L194 62 Q100 26 6 62 Z" fill="#fff" ${OL}/><circle cx="100" cy="31" r="9" fill="#ff5c7a"/><path d="M60 36 Q100 22 140 36" stroke="#1f3a6d" stroke-width="3" fill="none" opacity=".35"/></svg>`,
    medal: `<svg viewBox="0 0 100 150"><defs><linearGradient id="mdfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".2" stop-color="#fff" stop-opacity="1"/></linearGradient><mask id="mdmask"><rect x="-10" y="-10" width="120" height="170" fill="url(#mdfade)"/></mask></defs><g mask="url(#mdmask)"><path d="M20 0 L36 0 L58 92 L44 98 Z" fill="#3f6fd8" ${OL}/><path d="M80 0 L64 0 L42 92 L56 98 Z" fill="#ff6f91" ${OL}/></g><circle cx="50" cy="118" r="26" fill="#f6c56b" ${OL}/><circle cx="50" cy="118" r="17" fill="#ffe29a" stroke="#c98f2b" stroke-width="2"/><path d="M50 106 L53.5 114.5 L62.5 115 L55.5 121 L58 130 L50 125 L42 130 L44.5 121 L37.5 115 L46.5 114.5 Z" fill="#c98f2b"/><path d="M34 106 Q40 98 50 98" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/></svg>`,
    corsage: `<svg viewBox="0 0 100 110"><path d="M46 60 L34 104 L50 96 L56 108 L60 62 Z" fill="#f6c56b" ${OL}/><path d="M18 62 Q6 44 26 40 Q34 54 30 66 Z M82 62 Q94 44 74 40 Q66 54 70 66 Z" fill="#58b98a" ${OL}/><g fill="#ff8fab" ${OL}><circle cx="50" cy="22" r="15"/><circle cx="72" cy="38" r="15"/><circle cx="64" cy="62" r="15"/><circle cx="36" cy="62" r="15"/><circle cx="28" cy="38" r="15"/></g><circle cx="50" cy="44" r="12" fill="#ffe29a" ${OL}/></svg>`,
    towel: `<svg viewBox="0 0 200 196"><path d="M30 8 Q14 96 28 184 L70 184 Q60 96 78 30 Q54 26 30 8 Z" fill="#fff" ${OL}/><path d="M170 8 Q186 96 172 184 L130 184 Q140 96 122 30 Q146 26 170 8 Z" fill="#fff" ${OL}/><path d="M29 150 L69 150 M29 164 L69 164 M131 150 L171 150 M131 164 L171 164" stroke="#5aa8f0" stroke-width="6" fill="none"/></svg>`,
  };
  // 소품이 어울리는 곳: 운동 소품은 야유회 장소, 파티 소품은 파티 자리에서만
  const WEAR_AT = { towel: ['river', 'park'], headband: ['river', 'park'], medal: ['river', 'park'], partyhat: ['hall', 'pub'], corsage: ['hall', 'pub', 'rooftop'] };
  const wearOk = item => { const k = (curBg || '').split('/')[0]; return !!WEAR_AT[item] && WEAR_AT[item].includes(k); };
  const worn = {};
  let dress = null;   // 장면 전체 옷차림(@dress sport|party|casual). 그 옷 그림이 있는 인물만 갈아입는다
  const hasLook = (c, k) => !!k && (c.alts.includes(k) || c.outfits.includes(k));
  const MOOD_ACT = { surprise: 'jolt', flustered: 'jolt', worry: 'sink', tired: 'sink', think: 'nod', focus: 'nod' };
  const EMO = { heart: '♥', sweat: '💦', '!': '!', '?': '?', music: '♪', anger: '💢', sparkle: '✨', zzz: 'Zz', dots: '…', idea: '💡', flower: '🌸', shock: '⚡', tear: '💧', fire: '🔥' };
  let G = null, opt = { cps: 42, on: true, bgm: .5, sfx: .7 };
  let waiter = null, typing = false, skipType = false, auto = false, skip = false, ctrl = false;
  let sprites = {}, bgTop = 'A', ambient = null, curBg = null, logs = [], phoneOpen = false, busyModal = 0;

  // ───────── 대본 해석 ─────────
  function story(src) {
    let ops = null, choice = null, target = null;
    for (const raw of src.split('\n')) {
      const line = raw.trim();
      if (!line || line.startsWith('//')) continue;
      if (line.startsWith('# ')) { const [sid, ttl] = line.slice(2).split('|').map(x => x.trim()); ops = SCENES[sid] = []; if (ttl) ops.title = ttl; target = ops; choice = null; continue; }
      if (!ops) continue;
      if (line === '?end') { choice = null; target = ops; continue; }
      if (line[0] === '?') { choice = { op: 'choice', q: line.slice(1).trim(), opts: [] }; ops.push(choice); target = null; continue; }
      if (choice && line.startsWith('- ')) {
        const [t, eff = ''] = line.slice(2).split('|');
        const o = { text: t.trim(), eff: eff.split(',').map(s => s.trim()).filter(Boolean), ops: [] };
        choice.opts.push(o); target = o.ops; continue;
      }
      (target || ops).push(parseLine(line));
    }
  }
  function parseLine(line) {
    if (line[0] === '@') { const [cmd, ...a] = line.slice(1).split(/\s+/); return { op: cmd, a, rest: line.slice(cmd.length + 2).trim() }; }
    let m = line.match(/^\[(.+?)\]\s*:\s*(.*)$/);
    if (m) return { op: 'say', who: null, name: m[1], text: m[2] };
    m = line.match(/^([a-z]+)(?:\.([a-z0-9]+))?\s*:\s*(.*)$/);
    if (m && (CHARS[m[1]] || m[1] === 'me')) return { op: 'say', who: m[1], expr: m[2] || 'smile', text: m[3] };
    return { op: 'say', who: null, text: line.replace(/^[:>]\s*/, '') };
  }
  const fmt = t => t.replace(/\{name\}/g, G ? G.name : '신입');

  // ───────── 저장 ─────────
  const load = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 저장 불가 환경 */ } };
  const save = () => G && store(SAVE_KEY, G);
  function newState(name) {
    const z = () => Object.fromEntries(CHAR_IDS.map(id => [id, 0]));
    return { name, day: 0, phase: 'home0', slot: 0, aff: z(), ev: z(), talk: z(), items: {}, msg: {}, today: {}, flags: {}, home: { plant: 0 }, focus: null };
  }
  const album = () => { const a = load(ALBUM_KEY) || { ends: {} }; a.cgs = a.cgs || {}; a.ills = a.ills || {}; return a; };

  // ───────── 입력 ─────────
  function input() {
    SND.init();
    if (uiHidden()) { hideUi(false); return; }
    if (busyModal) return;
    if (typing) { skipType = true; return; }
    if (waiter) { const w = waiter; waiter = null; w(); }
  }
  const waitInput = () => new Promise(r => { waiter = r; });
  const fast = () => skip || ctrl;
  async function advance(len = 20) {
    if (fast()) { await sleep(40); return; }
    if (auto) { await Promise.race([waitInput(), sleep(1100 + len * 62)]); waiter = null; return; }
    await waitInput();
  }

  // ───────── 배경·효과 ─────────
  async function setBg(key, time = 'day', mode = 'fade') {
    const id = key + '/' + time;
    if (curBg !== id) {
      curBg = id;
      const pic = BG.img(key, time); if (pic) await IMG.get(pic, true);
      const next = bgTop === 'A' ? 'B' : 'A', a = $('#bg' + bgTop), b = $('#bg' + next);
      if (mode === 'dip') { $('#fade').classList.add('on'); await sleep(fast() ? 60 : 480); }
      b.innerHTML = BG.render(key, time);
      const w = $('#world'), L = lightOf(key, time); w.dataset.time = time; w.dataset.bg = key;
      for (const id in worn) { worn[id] = worn[id].filter(wearOk); const sp = sprites[id]; if (sp) sp.ovl.querySelectorAll('.wear').forEach(e => { if (!worn[id].includes(e.className.split('w-')[1])) e.remove(); }); }
      w.style.setProperty('--lk', L[0]); w.style.setProperty('--ls', L[1]); w.style.setProperty('--la', L[2]);
      b.className = 'bg on' + (mode === 'wipe' ? ' wipe' : '');
      b.style.zIndex = 1; a.style.zIndex = 0;
      if (mode === 'cut' || mode === 'dip') { a.className = 'bg'; } else setTimeout(() => { a.className = 'bg'; }, 820);
      bgTop = next;
      if (mode === 'dip') { $('#fade').classList.remove('on'); }
      if (!fast() && mode !== 'cut') await sleep(mode === 'dip' ? 380 : 520);
    }
    const amb = time === 'day' ? 'dust' : 'bokeh';
    if (ambient !== amb) { if (ambient) FX.off(ambient); ambient = amb; }
    FX.on(amb);
  }
  function fx(a) {
    const [name, arg] = a, st = $('#stage');
    const toggle = m => (arg === 'off' ? FX.off(m) : FX.on(m));
    switch (name) {
      case 'shake': $('#world').classList.remove('shake'); void $('#world').offsetWidth; $('#world').classList.add('shake'); SND.sfx('shock'); break;
      case 'flash': { const f = $('#flash'); f.className = arg === 'pink' ? 'pink' : ''; void f.offsetWidth; f.classList.add('go'); break; }
      case 'hearts': FX.burst(640, 300, 'heart', 26); SND.sfx('heart'); break;
      case 'sparkle': FX.burst(640, 280, 'star', 22); SND.sfx('pop'); break;
      case 'sakura': case 'rain': case 'bokeh': case 'dust': case 'firefly': case 'fireworks': case 'confetti': case 'leaves': case 'snow': case 'steam': toggle(name); break;
      case 'spot': $('#dim').className = arg === 'off' ? '' : 'on spot'; break;
      case 'focus': { const f = document.createElement('div'); f.className = 'focuslines'; st.appendChild(f); setTimeout(() => f.remove(), 760); SND.sfx('whoosh'); break; }
      case 'boom': FX.firework(300 + Math.random() * 680, 120 + Math.random() * 160); SND.sfx('boom'); break;
      case 'zoom': $('#world').classList.toggle('zoom', arg !== 'off'); break;
      case 'dark': $('#dim').className = arg === 'off' ? '' : (arg === 'red' ? 'on red' : 'on'); break;
      case 'clear': FX.clear(); ambient = null; $('#world').classList.remove('zoom'); $('#dim').className = ''; break;
    }
    return st;
  }

  // ───────── 스탠딩 ─────────
  const faceKey = (id, expr = 'smile') => {
    const have = CHARS[id].faces, chain = FACE_FALLBACK[expr] || [expr];
    return have.includes(expr) ? expr : (chain.find(e => have.includes(e)) || 'smile');
  };
  const facePath = (id, expr) => `img/ch/${id}/f_${faceKey(id, expr)}.webp`;
  // 옷차림에 따라 머리 모양이 달라지는 인물(data.js 의 bust)은 그 옷차림용 초상화 묶음 e_<표시>_<표정>.webp 를 쓴다
  const BUST9 = ['smile', 'happy', 'surprise', 'think', 'flustered', 'worry', 'tired', 'proud', 'wink'];
  const bustPath = (id, expr = 'smile', look) => {
    const tag = look && CHARS[id].bust && CHARS[id].bust[look];
    if (!tag) return `img/ch/${id}/e_${faceKey(id, expr)}.webp`;
    return `img/ch/${id}/e_${tag}_${BUST9.includes(expr) ? expr : ((FACE_FALLBACK[expr] || []).find(e => BUST9.includes(e)) || 'smile')}.webp`;
  };
  function show(id, pos = 'center', alt) {
    const c = CHARS[id]; if (!c) return;
    if (pos && !(pos in POS) && hasLook(c, pos)) { alt = pos; pos = sprites[id] ? null : 'center'; }
    let s = sprites[id];
    const look = hasLook(c, alt) ? alt : (c.outfits.includes(dress) ? dress : '');
    const src = standPath(id, look);
    if (!s) {
      const el = document.createElement('div');
      el.className = 'spr'; el.dataset.id = id;
      el.innerHTML = '<div class="in-wrap"><div class="body"><img alt=""><i class="lit"></i><div class="ovl"></div></div></div>';
      $('#sprites').appendChild(el);
      s = sprites[id] = { el, img: el.querySelector('img'), lit: el.querySelector('.lit'), ovl: el.querySelector('.ovl') };
    }
    if (s.src !== src) {
      s.src = src; const st = s;
      IMG.get(src, true).then(() => { if (st.src !== src || sprites[id] !== st) return; st.img.src = src; st.lit.style.webkitMaskImage = st.lit.style.maskImage = `url("${src}")`; requestAnimationFrame(() => st.el.classList.add('in')); });
    }
    s.el.classList.remove('out');
    const hpx = Math.round(900 * (170 + (c.h - 170) * .6) / 170 * (alt === 'sit' ? .86 : 1));
    s.el.style.height = hpx + 'px'; s.el.style.setProperty('--u', hpx / 100 + 'px');
    const A = OUTFIT_ANCH[id + '/' + look] || ANCH[id];
    ['cx', 'top', 'eye', 'chin', 'hw'].forEach((k, i) => s.el.style.setProperty('--' + k, A[i]));
    s.look = look; s.posed = hasLook(c, alt); s.alt = !!look && !OUTFIT_ANCH[id + '/' + look]; s.el.classList.toggle('alt', s.alt);
    (worn[id] || []).forEach(it => wear(id, it));
    if (pos) { s.pos = POS[pos] ?? 50; s.el.style.left = s.pos + '%'; }
  }
  function hide(id) {
    const ids = id === 'all' || !id ? Object.keys(sprites) : [id];
    for (const i of ids) { delete worn[i]; const s = sprites[i]; if (!s) continue; s.el.classList.add('out'); const el = s.el; setTimeout(() => el.remove(), 420); delete sprites[i]; }
  }
  function speaker(id) {
    for (const k in sprites) sprites[k].el.classList.toggle('speaking', k === id);
    if (id && sprites[id]) anim(id, 'hop');
  }
  function anim(id, cls) { const s = sprites[id]; if (!s) return; s.el.classList.remove('hop', 'nod', 'jolt', 'sink'); void s.el.offsetWidth; s.el.classList.add(cls); }
  function aura(id, type) {
    const s = sprites[id]; if (!s || s.alt || s.ovl.querySelector('.a-' + type)) return;
    const e = document.createElement('div'); e.className = 'aura a-' + type; e.innerHTML = '<i></i>'.repeat(AURA[type]);
    s.ovl.appendChild(e); setTimeout(() => e.remove(), type === 'burst' ? 950 : 2700);
    SND.sfx(type === 'love' ? 'heart' : 'pop');
    if (type === 'burst') anim(id, 'jolt'); else if (type === 'gloom' || type === 'nervous') anim(id, 'sink');
  }
  function wear(id, item) {
    const s = sprites[id];
    if (!item || item === 'off') { delete worn[id]; if (s) s.ovl.querySelectorAll('.wear').forEach(e => e.remove()); return; }
    if (!WEAR[item] || !CHARS[id] || !wearOk(item)) return;
    const list = worn[id] = worn[id] || []; if (!list.includes(item)) list.push(item);
    if (!s || s.ovl.querySelector('.w-' + item)) return;
    const d = document.createElement('div'); d.className = 'wear w-' + item; d.innerHTML = WEAR[item]; s.ovl.appendChild(d);
  }
  function emote(id, type) {
    const s = sprites[id]; if (!s) return;
    if (AURA[type]) { aura(id, type); return; }
    const e = document.createElement('div'); e.className = 'emote'; e.textContent = EMO[type] || type;
    s.el.appendChild(e); setTimeout(() => e.remove(), 1750);
    SND.sfx(type === 'heart' ? 'heart' : 'pop');
    if (type === 'heart') FX.burst(1280 * s.pos / 100, 250, 'heart', 10);
    if (['!', 'shock', 'anger'].includes(type)) anim(id, 'jolt');
    if (['sweat', 'tear', 'dots', 'zzz'].includes(type)) anim(id, 'sink');
  }

  // ───────── 대사 ─────────
  async function say(o) {
    const d = $('#dlg'), txt = $('#dlg-text'), text = fmt(o.text), c = CHARS[o.who];
    d.classList.remove('hidden', 'done');
    d.classList.toggle('narr', !o.who && !o.name);
    d.classList.toggle('face', !!c);
    let name = '';
    if (c) { name = c.name; d.style.setProperty('--who', c.color); const f = $('#dlg-face'); const im = f.querySelector('img'); const lk = sprites[o.who] ? sprites[o.who].look : dress, p = bustPath(o.who, o.expr, lk); f.classList.toggle('dressed', c.outfits.includes(lk)); if (f.dataset.src !== p) { f.dataset.src = p; IMG.get(p, true).then(() => { if (f.dataset.src !== p) return; im.src = p; f.classList.remove('pop'); void f.offsetWidth; f.classList.add('pop'); }); const md = $('#dlg-mood'); md.textContent = MOOD[o.expr] || ''; md.classList.remove('go'); void md.offsetWidth; if (md.textContent) md.classList.add('go'); } }
    else if (o.who === 'me') { name = G.name; d.style.setProperty('--who', '#ff6f91'); }
    else if (o.name) { name = o.name; d.style.setProperty('--who', '#5b6a8f'); }
    const nm = $('#dlg-name'); nm.textContent = name;
    if (c && G) { const h = hearts(G.aff[o.who]), i = document.createElement('i'); i.className = 'hp'; i.textContent = '♥'.repeat(h) + '♡'.repeat(5 - h); nm.appendChild(i); }
    txt.classList.toggle('th', text[0] === '(');
    speaker(c ? o.who : (o.who === 'me' ? null : undefined));
    if (c && sprites[o.who] && sprites[o.who].expr !== o.expr) { sprites[o.who].expr = o.expr; if (!fast()) { if (MOOD_ACT[o.expr]) anim(o.who, MOOD_ACT[o.expr]); if (AURA_BY_EXPR[o.expr]) aura(o.who, AURA_BY_EXPR[o.expr]); } }
    logs.push({ n: name, t: text }); if (logs.length > 160) logs.shift();
    typing = true; skipType = false;
    const step = 1000 / opt.cps;
    for (let i = 1; i <= text.length; i++) {
      if (skipType || fast()) break;
      txt.textContent = text.slice(0, i);
      if (i % 3 === 0) SND.sfx('tick');
      await sleep(/[.,!?…~]/.test(text[i - 1]) ? step * 3 : step);
    }
    txt.textContent = text; typing = false; d.classList.add('done');
    await advance(text.length);
    SND.sfx('click');
  }
  function toast(html, cls = '') { const t = document.createElement('div'); t.className = 'toast ' + cls; t.innerHTML = html; $('#toasts').appendChild(t); setTimeout(() => t.remove(), 2700); }
  function addAff(id, n) {
    if (!CHARS[id] || !n) return;
    G.aff[id] = Math.max(0, G.aff[id] + n); G.today[id] = (G.today[id] || 0) + n;
    toast(`<img src="${facePath(id, n > 0 ? 'happy' : 'worry')}"><span>${CHARS[id].name} <b>${n > 0 ? '♥ +' + n : '♡ ' + n}</b></span>`, n < 0 ? 'minus' : '');
    if (n > 0) { SND.sfx('heart'); const s = sprites[id]; FX.burst(s ? 1280 * s.pos / 100 : 640, 260, 'heart', 6 + n * 2); } else SND.sfx('down');
  }
  function addItem(k, n = 1) { if (!ITEMS[k]) return; G.items[k] = (G.items[k] || 0) + n; if (n > 0) { toast(`<span class="ico">${ITEMS[k].icon}</span><span>${ITEMS[k].name} <b>획득</b></span>`); SND.sfx('pop'); } }
  function applyEff(list) {
    for (const e of list) {
      let m = e.match(/^([a-z]+)([+-]\d+)$/);
      if (m) { addAff(m[1], parseInt(m[2], 10)); continue; }
      m = e.match(/^item:(\w+)$/); if (m) { addItem(m[1]); continue; }
      m = e.match(/^flag:(\w+)$/); if (m) G.flags[m[1]] = 1;
    }
  }
  async function choose(o) {
    skip = false; refreshHud();
    const box = $('#choices');
    box.style.zIndex = phoneOpen ? 47 : ''; box.classList.toggle('phone', phoneOpen);
    box.innerHTML = (o.q ? `<div class="q">${fmt(o.q)}</div>` : '<div class="q"></div>') + o.opts.map((p, i) => `<button data-i="${i}">${fmt(p.text)}</button>`).join('');
    box.classList.add('on'); $('#dlg').classList.remove('done');
    const i = await new Promise(r => { box.onclick = e => { const b = e.target.closest('button'); if (b) r(+b.dataset.i); }; choiceKey = r; });
    choiceKey = null; box.classList.remove('on'); box.innerHTML = ''; SND.sfx('choice');
    logs.push({ n: '▶ 선택', t: fmt(o.opts[i].text) });
    applyEff(o.opts[i].eff);
    await runOps(o.opts[i].ops);
  }
  let choiceKey = null;

  // ───────── 컷인 · CG · 카드 · 메신저 ─────────
  function cut(a) {
    const box = $('#cut');
    if (a[0] === 'off' || !a[0]) { const p = box.querySelector('.panel'); if (p) { p.classList.add('bye'); setTimeout(() => { box.innerHTML = ''; }, 340); } return; }
    const [id, key, side] = a, cap = a.slice(side === 'left' || side === 'right' ? 3 : 2).join(' ');
    const ps = Object.values(sprites).map(x => x.pos), auto = ps.some(x => x >= 60) && !ps.some(x => x <= 40);
    box.className = side === 'left' || (side !== 'right' && auto) ? 'left' : '';
    const src = cutPath(id, key);
    box.innerHTML = `<div class="panel"><div class="pic"><img src="${src}" alt=""></div><div class="cap">${fmt(cap || CHARS[id].name)}</div></div>`;
    SND.sfx('whoosh');
  }
  async function cg(a) {
    const box = $('#cg');
    if (a[0] === 'off' || !a[0]) { box.classList.remove('on'); await sleep(fast() ? 50 : 600); box.innerHTML = ''; return; }
    const src = cgPath(a);
    box.className = a[0] === 'group' ? 'wide' : '';
    box.innerHTML = `<div class="back" style="background-image:url(${src})"></div><div class="main"><img src="${src}" alt=""></div><div class="glow"></div>`;
    void box.offsetWidth; box.classList.add('on'); fx(['flash', 'pink']); SND.sfx('whoosh');
    await sleep(fast() ? 50 : 900);
  }
  // 컷신 일러스트: 화면 가득 그림 + 위아래 검은 띠 + 자막식 대사. 그림 파일이 아직 없으면 조용히 건너뛴다
  const illOn = name => CG_IMG.includes('ill_' + name) && !!STILLS[name];
  async function ill(a) {
    const box = $('#cg'), st = $('#stage');
    if (a[0] === 'off' || !a[0]) { if (!st.classList.contains('cine')) return; st.classList.remove('cine'); box.classList.remove('on'); await sleep(fast() ? 50 : 700); box.innerHTML = ''; box.className = ''; return; }
    const name = a[0]; if (!illOn(name)) return;
    const src = `img/cg/ill_${name}.webp`; await IMG.get(src, true);
    const al = album(), first = !al.ills[name]; al.ills[name] = 1; store(ALBUM_KEY, al);
    $('#dlg').classList.add('hidden');
    box.className = 'ill'; box.innerHTML = `<div class="pic" style="background-image:url(${src})"></div><div class="vig"></div><div class="bar t"></div><div class="bar b"></div><div class="ttl">🎬 ${fmt(STILLS[name].t)}</div>`;
    void box.offsetWidth; box.classList.add('on'); st.classList.add('cine'); SND.sfx('whoosh');
    await sleep(fast() ? 50 : 1500);
    if (first) toast('<span class="ico">🎬</span><span>컷신 <b>앨범</b>에 보관</span>');
  }
  // UI 숨기기: 그림만 보고 싶을 때 (H 키 · 마우스 오른쪽 · 👁 단추). 아무 입력이나 다시 누르면 돌아온다
  const uiHidden = () => $('#stage').classList.contains('hideui');
  function hideUi(on) { $('#stage').classList.toggle('hideui', on); }
  async function card(big, sub = '', mini = '', hold = 1700) {
    const c = $('#card');
    c.className = ''; c.innerHTML = `<div class="big">${fmt(big)}</div><div class="line"></div><div class="sub">${fmt(sub)}</div>${mini ? `<div class="mini">${fmt(mini)}</div>` : ''}`;
    void c.offsetWidth; c.classList.add('on'); SND.sfx('page');
    await Promise.race([sleep(fast() ? 300 : hold), waitInput()]); waiter = null;
    c.classList.add('bye'); await sleep(420); c.className = ''; c.innerHTML = '';
  }
  async function phone(a) {
    const p = $('#phone');
    if (a[0] === 'close') { p.classList.add('hidden'); p.innerHTML = ''; phoneOpen = false; return; }
    const id = a[1], c = CHARS[id];
    phoneOpen = true; $('#dlg').classList.add('hidden');
    p.innerHTML = `<div class="body"><div class="top"><img src="${facePath(id)}" alt=""><div>${c.name}<small>지력상사 메신저 · ${c.role}</small></div></div><div class="msgs"></div><div class="hint">화면을 누르면 다음 메시지</div></div>`;
    p.classList.remove('hidden'); SND.sfx('notify');
    await sleep(fast() ? 50 : 500);
  }
  async function msg(o) {
    const box = $('#phone .msgs'); if (!box) return;
    const who = o.a[0], text = fmt(o.rest.slice(who.length).trim()), me = who === 'me';
    if (!me && !fast()) { const t = document.createElement('div'); t.className = 'm typing'; t.textContent = '•••'; box.appendChild(t); box.scrollTop = box.scrollHeight; await sleep(520 + Math.min(700, text.length * 18)); t.remove(); }
    const m = document.createElement('div'); m.className = 'm' + (me ? ' me' : ''); m.textContent = text; box.appendChild(m); box.scrollTop = box.scrollHeight;
    SND.sfx(me ? 'pop' : 'notify'); logs.push({ n: (me ? G.name : CHARS[who].name) + ' (메신저)', t: text });
    await advance(text.length);
  }

  // ───────── 실행기 ─────────
  async function runOps(ops) { for (const o of ops) await exec(o); }
  function assetsOf(ops, out = new Set(), depth = 0, st = { d: dress }) {
    for (const o of ops) {
      const a = o.a || [], c = CHARS[a[0]];
      if (o.op === 'dress') { st.d = a[0] === 'off' ? null : a[0]; continue; }
      if (o.op === 'say' && CHARS[o.who]) out.add(bustPath(o.who, o.expr, st.d));
      else if (o.op === 'show' && c) out.add(standPath(a[0], [a[1], a[2]].find(x => hasLook(c, x)) || (c.outfits.includes(st.d) ? st.d : '')));
      else if (o.op === 'cut' && c) out.add(cutPath(a[0], a[1]));
      else if (o.op === 'bg' && BG.img(a[0], a[1])) out.add(BG.img(a[0], a[1]));
      else if (o.op === 'cg' && (c || a[0] === 'group')) out.add(cgPath(a));
      else if (o.op === 'ill' && illOn(a[0])) out.add(`img/cg/ill_${a[0]}.webp`);
      else if (o.op === 'phone' && CHARS[a[1]]) out.add(facePath(a[1]));
      else if (o.op === 'choice') o.opts.forEach(p => assetsOf(p.ops, out, depth, st));
      else if ((o.op === 'call' || o.op === 'pick') && depth < 3) { const subs = o.op === 'call' ? [a[0]] : CHAR_IDS.map(id => a[0] + '_' + id); for (const k of subs) if (SCENES[k]) assetsOf(SCENES[k], out, depth + 1, st); }
    }
    return out;
  }
  async function preload(list, limit = 2500) {
    const t = setTimeout(() => $('#loading').classList.add('on'), 400);
    await Promise.race([IMG.all(list, true), sleep(limit)]);
    clearTimeout(t); $('#loading').classList.remove('on');
  }
  async function run(id) { const ops = SCENES[id]; if (!ops) { console.error('장면 없음:', id); return; } await preload([...assetsOf(ops)]); await runOps(ops); }
  async function exec(o) {
    const a = o.a || [];
    switch (o.op) {
      case 'say': return say(o);
      case 'choice': return choose(o);
      case 'bg': return setBg(a[0], a[1], a[2]);
      case 'show': show(a[0], a[1], a[2]); return sleep(fast() ? 0 : 260);
      case 'hide': hide(a[0]); return sleep(fast() ? 0 : 200);
      case 'emo': emote(a[0], a[1]); return sleep(fast() ? 0 : 420);
      case 'act': anim(a[0], a[1]); return;
      case 'wear': wear(a[0], a[1]); return sleep(fast() ? 0 : 200);
      case 'hidden': return hidden(a[0], +a[1] || 0);
      case 'dress': dress = a[0] === 'off' ? null : a[0]; for (const id of Object.keys(sprites)) if (!sprites[id].posed) show(id, null); return;
      case 'fx': fx(a); return sleep(fast() ? 0 : 160);
      case 'cut': cut(a); return sleep(fast() ? 0 : 380);
      case 'cg': return cg(a);
      case 'ill': return ill(a);
      case 'bgm': SND.bgm(a[0]); return;
      case 'sfx': SND.sfx(a[0]); return;
      case 'aff': addAff(a[0], parseInt(a[1], 10)); return sleep(fast() ? 0 : 300);
      case 'item': addItem(a[0]); return;
      case 'wait': return sleep(fast() ? 30 : +a[0] || 400);
      case 'title': { const [b, s] = o.rest.split('|'); $('#dlg').classList.add('hidden'); return card(b.trim(), (s || '').trim()); }
      case 'phone': return phone(a);
      case 'msg': return msg(o);
      case 'pick': return pickScene(a[0], o.rest.slice(a[0].length).trim());
      case 'finale': return finale();
      case 'call': return run(a[0]);
      default: console.warn('모르는 명령:', o.op);
    }
  }
  function endScene() {
    dress = null; hide('all'); cut(['off']); $('#cg').classList.remove('on'); $('#cg').innerHTML = ''; $('#cg').className = ''; $('#stage').classList.remove('cine', 'hideui');
    FX.clear(true); ambient = null; $('#world').classList.remove('zoom'); $('#dim').className = ''; $('#dlg').classList.add('hidden');
    if (phoneOpen) phone(['close']);
  }
  async function fadeOut() { $('#fade').classList.add('on'); await sleep(fast() ? 80 : 520); }
  async function fadeIn() { $('#fade').classList.remove('on'); await sleep(fast() ? 0 : 300); }

  // ───────── 모달 ─────────
  function modal(html, wire, closable = true) {
    return new Promise(res => {
      busyModal++;
      const m = $('#modal'); m.classList.remove('hidden');
      m.innerHTML = `<div class="sheet">${closable ? '<button class="x" data-close>✕</button>' : ''}${html}</div>`;
      const done = v => { busyModal = Math.max(0, busyModal - 1); m.classList.add('hidden'); m.innerHTML = ''; m.onclick = null; modalClose = null; SND.sfx('click'); res(v); };
      modalClose = closable ? () => done(null) : null;
      m.onclick = e => { if (e.target.closest('[data-close]') || (closable && e.target === m)) done(null); };
      if (wire) wire(m, done);
    });
  }
  let modalClose = null;
  function pickChar(ids, title, sub, extra = '') {
    return modal(`<h3>${title}<small>${sub || ''}</small></h3><div class="scroll"><div class="pick">${ids.map(id => `<button data-id="${id}"><img src="${facePath(id)}" alt=""><b>${CHARS[id].name}</b>${CHARS[id].role}</button>`).join('')}</div></div>${extra}`,
      (m, done) => m.querySelectorAll('[data-id]').forEach(b => { b.onclick = () => done(b.dataset.id); }), false);
  }
  async function pickScene(prefix, title) {
    $('#dlg').classList.add('hidden');
    const id = await pickChar(CHAR_IDS, title || '누구 옆으로 갈까?', '함께한 사람과 조금 더 가까워집니다');
    await run(`${prefix}_${id}`);
    addAff(id, 4);
    hide('all');
  }
  const hearts = n => Math.min(5, Math.floor(n / (NEED.end / 5)));
  function nextHint(id) {
    const n = G.ev[id], a = G.aff[id];
    if (n >= 3) return a >= NEED.end ? '💌 창립기념일에 마음을 전할 수 있어요' : `고백까지 호감도 ${NEED.end - a} 더`;
    const [loc, sl] = ROUTE[id].ev[n], need = [0, NEED.ev2, NEED.ev3][n];
    return a >= need ? `다음 이야기: ${SLOT_NAMES[sl]} · ${LOCS[loc].name}` : `다음 이야기까지 호감도 ${need - a} 더 (대화·선물)`;
  }
  function noteHtml() {
    const inv = Object.entries(G.items).filter(([, n]) => n > 0).map(([k, n]) => `<span>${ITEMS[k].icon} ${ITEMS[k].name} ×${n}</span>`).join('') || '<span>가방이 비어 있어요</span>';
    return `<h3>📒 인사 수첩<small>${G.name} 사원의 비밀 메모 — 창립기념일까지 D-${TOTAL_DAYS - G.day}</small></h3><div class="scroll"><div class="note">${CHAR_IDS.map(id => { const c = CHARS[id], a = G.aff[id]; return `<div class="nc" style="--c:${c.color}"><img src="${facePath(id, a >= NEED.ev3 ? 'happy' : 'smile')}" alt=""><div class="inf"><div class="n">${c.name}<small>${c.role} · ${c.age}세</small></div><div class="tg">${c.tag}</div><div class="bar"><i style="width:${Math.min(100, a / NEED.end * 100)}%"></i></div><div class="st"><span>${nextHint(id)}</span><b>${'♥'.repeat(hearts(a))}${'♡'.repeat(5 - hearts(a))} ${a}</b></div></div></div>`; }).join('')}</div><div class="inv">🎁 가방: ${inv}</div></div>`;
  }
  const openNote = () => G && modal(noteHtml());
  const openLog = () => modal(`<h3>📜 대화 기록</h3><div class="scroll"><div class="log">${logs.map(l => `<div>${l.n ? `<b>${l.n}</b>` : ''}${l.t}</div>`).join('') || '<div>아직 기록이 없어요</div>'}</div></div>`, m => { const s = m.querySelector('.scroll'); s.scrollTop = s.scrollHeight; });
  function openSettings(inGame) {
    return modal(`<h3>⚙ 설정</h3><div class="set">
      <label>글자 속도 <input type="range" min="15" max="120" value="${opt.cps}" data-k="cps"></label>
      <label>배경음 <input type="range" min="0" max="100" value="${opt.bgm * 100}" data-k="bgm"></label>
      <label>효과음 <input type="range" min="0" max="100" value="${opt.sfx * 100}" data-k="sfx"></label>
      </div><div class="row">${inGame ? '<button class="btn sub" data-go="title">타이틀로</button>' : '<button class="btn sub" data-go="wipe">저장 지우기</button>'}<button class="btn" data-close>닫기</button></div>
      <p style="font-size:14px;opacity:.7">진행은 장면이 바뀔 때마다 자동으로 저장됩니다 · Space/Enter 다음 · Ctrl 누르고 있으면 빨리 넘기기</p>`,
      (m, done) => {
        m.querySelectorAll('input').forEach(i => { i.oninput = () => { const k = i.dataset.k; opt[k] = k === 'cps' ? +i.value : i.value / 100; if (k !== 'cps') SND.set(k, opt[k]); store(OPT_KEY, opt); }; });
        m.querySelectorAll('[data-go]').forEach(b => { b.onclick = () => { if (b.dataset.go === 'title') { save(); location.reload(); } else if (confirm('저장된 진행과 앨범을 모두 지울까요?')) { localStorage.removeItem(SAVE_KEY); localStorage.removeItem(ALBUM_KEY); location.reload(); } }; });
      });
  }
  function openAlbum() {
    const al = album(), n = Object.keys(al.ends).length, hk = Object.keys(HIDDEN), hn = hk.filter(k => al.cgs[k]).length;
    return modal(`<h3>💌 엔딩 앨범<small>${n} / ${CHAR_IDS.length + 1} 수집</small></h3><div class="scroll"><div class="album">${CHAR_IDS.map(id => `<div class="${al.ends[id] ? '' : 'lock'}"><img src="${facePath(id, 'happy')}" alt=""><b>${al.ends[id] ? CHARS[id].name : '???'}</b>${al.ends[id] ? '마음 결재 승인' : '아직 못 본 이야기'}</div>`).join('')}<div class="${al.ends.normal ? '' : 'lock'}"><img src="img/ch/gpt/f_proud.webp" alt=""><b>${al.ends.normal ? '정규직 전환' : '???'}</b>${al.ends.normal ? '모두의 동료 엔딩' : '아직 못 본 이야기'}</div></div>
      <h3 style="margin-top:18px">🎬 컷신<small>${Object.keys(STILLS).filter(k => al.ills[k]).length} / ${Object.keys(STILLS).length} · 이야기의 중요한 순간에 나옵니다</small></h3>
      <div class="album-hid ill">${Object.keys(STILLS).map(k => al.ills[k] && illOn(k) ? `<button data-ill="${k}" title="${STILLS[k].t}" style="background-image:url(img/cg/ill_${k}.webp)"><span>${STILLS[k].t}</span></button>` : '<button class="lock" disabled></button>').join('')}</div>
      <h3 style="margin-top:18px">📷 히든 컷<small>${hn} / ${hk.length} · 주말 나들이와 집에서 찾을 수 있어요</small></h3>
      <div class="album-hid">${hk.map(k => { const h = HIDDEN[k], on = al.cgs[k]; return on ? `<button data-hid="${k}" title="${CHARS[k] ? CHARS[k].name : '우리 집'}" style="background-image:url(${CG_IMG.includes(k) ? `img/cg/${k}.webp` : BG.img(h.bg, h.time, true) || ''})">${CHARS[k] && !CG_IMG.includes(k) ? `<img src="${facePath(k, 'happy')}" alt="">` : ''}</button>` : '<button class="lock" disabled></button>'; }).join('')}</div></div>`,
      (m, done) => { m.querySelectorAll('[data-ill]').forEach(b => { b.onclick = () => { const k = b.dataset.ill; m.querySelector('.sheet').innerHTML = `<button class="x" data-close>✕</button><h3>🎬 ${STILLS[k].t}<small>${STILLS[k].who ? CHARS[STILLS[k].who].name : '지력상사'}</small></h3><div class="album-view"><div class="hidcut full"><div class="pic" style="background-image:url(img/cg/ill_${k}.webp)"></div></div></div>`; }; }); m.querySelectorAll('[data-hid]').forEach(b => { b.onclick = () => { m.querySelector('.sheet').innerHTML = `<button class="x" data-close>✕</button><h3>📷 히든 컷<small>${CHARS[b.dataset.hid] ? CHARS[b.dataset.hid].name : '우리 집'}</small></h3><div class="album-view">${hiddenHtml(b.dataset.hid)}</div>`; }; }); });
  }
  function refreshHud() {
    const hb = $('#hud-btns');
    hb.querySelector('[data-act=auto]').classList.toggle('on', auto);
    hb.querySelector('[data-act=skip]').classList.toggle('on', skip);
    hb.querySelector('[data-act=sound]').textContent = opt.on ? '🔊' : '🔇';
    if (G) $('#hud-date').innerHTML = `${dayLabel(G)}<b>${{ s1: '퇴근 후', night: '밤', s0: '점심시간', home0: '아침', sat_home: '아침', sat0: '낮', sat1: '저녁', sat_night: '밤' }[G.phase] || '출근길'}</b>`;
    $('#hud').classList.toggle('off', !G);
  }

  // ───────── 하루의 흐름 ─────────
  const timeOf = () => (G.slot === 0 ? 'day' : 'eve');
  function placement(slot) {
    const out = {};
    for (const id of CHAR_IDS) {
      const n = G.ev[id], r = ROUTE[id], need = [0, NEED.ev2, NEED.ev3][n];
      const ready = n < 3 && G.aff[id] >= need && r.ev[n][1] === slot;
      const loc = ready ? r.ev[n][0] : r.idle[slot];
      (out[loc] = out[loc] || []).push({ id, ready, love: n >= 3 && G.aff[id] >= NEED.end });
    }
    return out;
  }
  function mapScreen() {
    return new Promise(res => {
      const slot = G.slot, pl = placement(slot), el = $('#screen-map'), time = timeOf();
      el.className = 'screen' + (slot ? ' eve' : '');
      const rows = FLOORS.map((f, fi) => {
        const locs = Object.entries(LOCS).filter(([, l]) => l.floor === f && l.slots.includes(slot));
        if (!locs.length) return '';
        return `<div class="floor" style="animation-delay:${fi * .06}s"><div class="lab">${f}</div>${locs.map(([k, l]) => { const who = pl[k] || []; return `<button class="loc${who.length ? '' : ' empty'}" data-loc="${k}"><div class="thumb">${BG.render(k, time, true)}</div><div class="veil"></div><div class="nm">${l.name}</div><div class="ds">${who.length ? l.desc : '지금은 아무도 없다'}</div><div class="who">${who.map(w => `<div class="chip${w.ready ? ' ev' : ''}"><img src="${facePath(w.id)}" alt="${CHARS[w.id].name}">${w.ready ? '<span class="bd">!</span>' : w.love ? '<span class="bd">♥</span>' : ''}</div>`).join('')}</div></button>`; }).join('')}</div>`;
      }).join('');
      el.innerHTML = `<h2>${slot ? '🌇 퇴근 후, 어디로 갈까?' : '🍱 점심시간, 어디로 갈까?'}<small>금색 ! 표시는 새 이야기가 기다리는 사람</small></h2><div class="floors">${rows}</div><div class="tip">창립기념일까지 D-${TOTAL_DAYS - G.day} · 📒 수첩에서 호감도와 다음 이야기 장소를 볼 수 있어요</div>`;
      el.onclick = async e => {
        const b = e.target.closest('.loc'); if (!b || b.classList.contains('empty') || busyModal) return;
        const who = pl[b.dataset.loc]; SND.sfx('choice');
        let id = who[0].id;
        if (who.length > 1) { id = await pickChar(who.map(w => w.id), LOCS[b.dataset.loc].name, '누구에게 말을 걸까?', '<div class="row"><button class="btn sub" data-close>다른 곳 보기</button></div>'); if (!id) return; }
        el.onclick = null; res({ loc: b.dataset.loc, id, ready: who.find(w => w.id === id).ready });
      };
    });
  }
  async function giftPrompt(id) {
    const have = Object.entries(G.items).filter(([, n]) => n > 0);
    if (!have.length) return;
    $('#dlg').classList.add('hidden');
    const k = await modal(`<h3>🎁 ${CHARS[id].name}에게 선물할까요?<small>좋아하는 것을 건네면 호감도가 크게 올라요</small></h3><div class="items">${have.map(([it, n]) => `<button data-it="${it}"><span class="ic">${ITEMS[it].icon}</span>${ITEMS[it].name}<small>×${n}</small></button>`).join('')}</div><div class="row"><button class="btn sub" data-close>다음에 줄게요</button></div>`,
      (m, done) => m.querySelectorAll('[data-it]').forEach(b => { b.onclick = () => done(b.dataset.it); }));
    if (!k) return;
    G.items[k]--;
    const c = CHARS[id], tier = c.love === k ? 'love' : c.like.includes(k) ? 'like' : 'ok';
    await say({ who: null, text: `${ITEMS[k].icon} ${ITEMS[k].name}을(를) 건넸다.` });
    if (tier === 'love') { emote(id, 'heart'); fx(['sparkle']); } else if (tier === 'like') emote(id, 'music');
    await say({ who: id, expr: tier === 'love' ? 'joy' : tier === 'like' ? 'happy' : 'smile', text: c.gift[tier] });
    addAff(id, tier === 'love' ? 6 : tier === 'like' ? 3 : 1);
    await sleep(500);
  }
  async function slotPhase() {
    refreshHud(); SND.bgm(G.slot ? 'night' : 'calm');
    $('#screen-map').classList.remove('hidden'); await fadeIn();
    const { loc, id, ready } = await mapScreen();
    await fadeOut(); $('#screen-map').classList.add('hidden'); $('#screen-map').innerHTML = '';
    if (ready) {
      const n = ++G.ev[id];
      await fadeIn();
      await card(`${CHARS[id].name} · ${['첫 번째', '두 번째', '세 번째'][n - 1]} 이야기`, SCENES[`${id}${n}`] && SCENES[`${id}${n}`].title || CHARS[id].tag, '', 1500);
      await run(`${id}${n}`);
      addAff(id, 4); focusBonus(id);
    } else {
      await setBg(loc, timeOf(), 'cut'); show(id, 'center'); await fadeIn();
      const k = (G.talk[id]++ % 3) + 1;
      await run(`${id}_t${k}`);
      addAff(id, 3); focusBonus(id);
    }
    await sleep(500);
    if (sprites[id]) await giftPrompt(id); else { await setBg(loc, timeOf(), 'cut'); show(id, 'center'); await giftPrompt(id); }
    await fadeOut(); endScene(); save();
  }
  async function morning() {
    refreshHud();
    if (G.day % 2 === 1) {
      const k = (G.day + 1) / 2;
      if (SCENES['rnd' + k]) { await fadeIn(); await run('rnd' + k); await fadeOut(); endScene(); }
      return;
    }
    await setBg('store', 'day', 'cut'); SND.bgm('fun'); await fadeIn();
    await say({ who: null, text: '출근길, 회사 앞 편의점. 오늘은 누구에게 줄 간식을 살까?' });
    const pool = Object.keys(ITEMS).sort(() => Math.random() - .5).slice(0, 3);
    $('#dlg').classList.add('hidden');
    const k = await modal(`<h3>🏪 오늘의 간식 고르기<small>하나만 살 수 있어요 · 만난 뒤에 선물할 수 있습니다</small></h3><div class="items">${pool.map(it => `<button data-it="${it}"><span class="ic">${ITEMS[it].icon}</span>${ITEMS[it].name}<small>${CHAR_IDS.filter(c => CHARS[c].love === it && G.flags['know_' + c]).map(c => CHARS[c].name + '의 최애').join('') || '누가 좋아할까?'}</small></button>`).join('')}</div>`,
      (m, done) => m.querySelectorAll('[data-it]').forEach(b => { b.onclick = () => done(b.dataset.it); }), false);
    addItem(k); await sleep(700); await fadeOut(); endScene();
  }
  async function night(sat) {
    refreshHud();
    const cand = CHAR_IDS.filter(id => G.ev[id] >= 1 && !G.msg[id] && SCENES[id + '_msg']).sort((a, b) => G.aff[b] - G.aff[a])[0];
    await homeHub('night', { msg: cand, sat, intro: [sat ? '토요일 밤. 신발을 벗으니 발이 먼저 「잘 놀았다」고 한다.' : G.day % 5 === 4 ? '금요일 밤. 집에 오니 행사장의 소리가 아직 귀에 남아 있다.' : any(['집에 돌아왔다. 구두를 벗자 하루가 어깨에서 내려간다.', '현관 불을 켰다. 「다녀왔습니다」는 오늘도 혼잣말이다.', '씻고 나오니 방이 조용하다. 자기 전에 할 일이 몇 가지 있다.'])] });
    const top = Object.entries(G.today).filter(([id, n]) => CHARS[id] && n > 0).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id, n]) => `${CHARS[id].name} ♥+${n}`).join(' · ');
    await fadeIn();
    await card(`${dayLabel(G)} 끝`, top || '오늘은 조용한 하루였다', '자동 저장되었습니다', 1900);
    await fadeOut();
    for (const id of CHAR_IDS) if (G.aff[id] >= 6) G.flags['know_' + id] = 1;
  }
  async function friday() {
    refreshHud();
    const w = Math.floor(G.day / 5) + 1;
    await fadeIn();
    await run(w === 1 ? 'fri1' : w === 2 ? 'fri2' : 'fin');
    await fadeOut(); endScene();
  }
  async function finale() {
    $('#dlg').classList.add('hidden');
    const ok = CHAR_IDS.filter(id => G.ev[id] >= 3 && G.aff[id] >= NEED.end);
    let id = null;
    if (ok.length) id = await pickChar(ok, '불꽃놀이가 시작되기 전에', '마음 결재를 올릴 사람을 골라 주세요', '<div class="row"><button class="btn sub" data-id="">아직은… 모두와 함께 본다</button></div>');
    hide('all');
    G.ended = id || 'normal';
    if (id) await run(id + '_end'); else await run('end_normal');
    const al = album(); al.ends[G.ended] = 1; store(ALBUM_KEY, al);
    await fadeOut(); endScene(); await endScreen(id);
  }
  async function endScreen(id) {
    const el = $('#screen-end'), al = album(), c = id && CHARS[id];
    el.innerHTML = `<div class="doc"><h2>${c ? '품 의 서' : '인 사 발 령'}</h2><table>
      <tr><td>제목</td><td>${c ? '마음 결재의 건' : '수습사원 정규직 전환의 건'}</td></tr>
      <tr><td>기안자</td><td>${G.name} (기획전략팀)</td></tr>
      <tr><td>${c ? '결재자' : '발령'}</td><td>${c ? `${c.name} (${c.role})` : '지력상사 정규직 사원'}</td></tr>
      <tr><td>내용</td><td>${c ? '퇴근 후의 시간을 앞으로도 함께하고자 함' : '열 명의 동료와 함께 더 오래 걸어가고자 함'}</td></tr></table><div class="seal">${c ? '승인' : '합격'}</div></div>
      <div class="row"><button class="btn" data-go="title">타이틀로</button><button class="btn sub" data-go="album">엔딩 앨범</button></div>
      <div class="count">엔딩 ${Object.keys(al.ends).length} / ${CHAR_IDS.length + 1} · 새 게임에서 다른 사람의 이야기도 만나 보세요</div>`;
    el.classList.remove('hidden'); $('#hud').classList.add('off'); SND.bgm('love'); FX.on('sakura'); await fadeIn(); setTimeout(() => SND.sfx('stamp'), 1000);
    localStorage.removeItem(SAVE_KEY);
    await new Promise(() => { el.onclick = e => { const b = e.target.closest('[data-go]'); if (!b) return; if (b.dataset.go === 'album') openAlbum(); else location.reload(); }; });
  }
  async function mainLoop() {
    for (;;) {
      if (G.phase === 'home0') { await homeHub('first', { scene: 'home_pro' }); G.phase = 'pro'; save(); }
      if (G.phase === 'pro') { refreshHud(); await fadeIn(); await run('pro'); await fadeOut(); endScene(); G.phase = 's0'; save(); }
      if (G.phase === 'morning') {
        refreshHud(); await fadeIn();
        await card(`${Math.floor(G.day / 5) + 1}주차 · ${DAY_NAMES[G.day % 5]}`, `창립기념일까지 D-${TOTAL_DAYS - G.day}`, G.day % 5 === 4 ? '오늘 저녁에는 회사 행사가 있습니다' : '점심시간과 퇴근 후, 하루 두 번 누군가를 만날 수 있어요');
        await fadeOut(); await morning(); G.phase = 's0'; save();
      }
      if (G.phase === 's0') { G.slot = 0; await slotPhase(); G.phase = 's1'; save(); }
      if (G.phase === 's1') { G.slot = 1; if (G.day % 5 === 4) await friday(); else await slotPhase(); G.phase = 'night'; save(); }
      if (G.phase === 'night') { await night(); if (G.day % 5 === 4 && G.day < TOTAL_DAYS - 1) { G.today = {}; G.phase = 'sat_home'; } else { G.day++; G.today = {}; G.phase = 'morning'; } save(); }
      if (G.phase === 'sat_home') { await fadeIn(); await card(`${weekNo() + 1}주차 · 토요일`, '오늘은 회사 밖으로', '낮과 저녁, 두 번 나들이를 갈 수 있어요', 1900); await fadeOut(); await homeHub('sat', { intro: ['토요일 아침. 알람 없이 눈이 떠졌다. 창밖이 평일보다 조용하다.'] }); G.phase = 'sat0'; save(); }
      if (G.phase === 'sat0') { G.slot = 0; await weekendSlot(); G.phase = 'sat1'; save(); }
      if (G.phase === 'sat1') { G.slot = 1; await weekendSlot(); G.phase = 'sat_night'; save(); }
      if (G.phase === 'sat_night') { await night(true); G.day++; G.today = {}; G.phase = 'morning'; save(); }
    }
  }


  // ───────── 집 ─────────
  // 방 그림 위 물건 자리(그림 가로·세로의 %). 누르면 homeAct 가 받는다
  const HOME_SPOTS = {
    door: { x: 7.4, y: 50, ic: '🚪', nm: '현관' }, bed: { x: 21, y: 72, ic: '🛏️', nm: '침대' }, phone: { x: 35.5, y: 57, ic: '📱', nm: '휴대폰' },
    plant: { x: 40.5, y: 34.5, ic: '🪴', nm: '화분' }, cal: { x: 45.3, y: 52.5, ic: '📅', nm: '달력' }, desk: { x: 56, y: 61, ic: '📒', nm: '수첩' },
    mirror: { x: 71, y: 52, ic: '🪞', nm: '거울' }, fridge: { x: 85.6, y: 73, ic: '🧊', nm: '냉장고' }, window: { x: 54.5, y: 21, ic: '🪟', nm: '창밖' },
  };
  const PLANT_SAY = ['(화분에 물을 줬다. 이사 올 때 엄마가 쥐여 준, 이름 모를 화분이다. 아직은 흙뿐이다.)', '(물을 줬다. 흙 사이로 연두색 점 하나가 보인다. …싹인가?)', '(싹이 손톱만큼 자랐다. 회사에서 버틴 날 수만큼 크는 것 같다.)',
    '(잎이 두 장이 됐다. 창 쪽으로 고개를 돌리고 있다.)', '(줄기 끝에 작은 봉오리가 맺혔다. 무슨 색 꽃일까.)', '(…꽃이 피었다! 하얀 꽃잎에 노란 꽃술. 아침 햇살에 꽃잎이 반쯤 비친다.)', '(꽃이 잘 버티고 있다. 물을 주고, 잎을 한 번 쓸어 줬다.)'];
  const weekNo = () => Math.floor(G.day / 5);
  const isSat = () => /^sat/.test(G.phase);
  const dayLabel = st => `${Math.floor(st.day / 5) + 1}주차 ${/^sat/.test(st.phase) ? '토요일' : DAY_NAMES[st.day % 5]}`;
  const narr = t => say({ who: null, text: t });
  const any = list => list[Math.floor(Math.random() * list.length)];
  // mode: 'first'(첫 출근 날 아침) · 'sat'(토요일 아침) · 'night'(밤). 침대(밤)나 현관(아침)을 누르면 끝난다
  async function homeHub(mode, o = {}) {
    const night = mode === 'night', done = {}, layer = $('#hot');
    G.home = G.home || { plant: 0 };
    refreshHud(); await setBg('home', night ? 'night' : 'day', 'cut'); SND.bgm(night ? 'night' : 'calm'); await fadeIn();
    if (o.scene && SCENES[o.scene]) await run(o.scene);
    for (const t of o.intro || []) await narr(t);
    for (;;) {
      $('#dlg').classList.add('hidden');
      layer.innerHTML = `<div class="tip">${night ? '🌙 방 안의 물건을 눌러 보세요 · <b>침대</b>를 누르면 하루가 끝납니다' : `☀️ 방 안의 물건을 눌러 보세요 · 준비가 끝나면 <b>현관</b>으로`}</div>` +
        Object.entries(HOME_SPOTS).filter(([k]) => k !== (night ? 'door' : 'bed')).map(([k, s]) => `<button data-k="${k}" class="${done[k] ? 'done' : ''}${k === 'bed' || k === 'door' ? ' go' : ''}" style="left:${s.x}%;top:${s.y}%"><i>${s.ic}</i><b>${k === 'bed' ? '잠자기' : k === 'door' ? (mode === 'first' ? '출근하기' : '외출하기') : s.nm}</b>${k === 'phone' && o.msg && !done.phone ? '<em>1</em>' : ''}</button>`).join('');
      layer.classList.add('on');
      const k = await new Promise(r => { layer.onclick = e => { const b = e.target.closest('[data-k]'); if (b && !busyModal) r(b.dataset.k); }; });
      layer.classList.remove('on'); layer.onclick = null; SND.sfx('choice');
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();   // 누른 단추에 초점이 남으면 스페이스로 대사가 안 넘어간다
      const end = await homeAct(k, mode, o, done); done[k] = 1;
      if (end) break;
    }
    layer.innerHTML = ''; await fadeOut(); endScene();
  }
  async function homeAct(k, mode, o, done) {
    const night = mode === 'night', h = G.home, w = weekNo(), wd = G.day % 5;
    if (k === 'door') { await narr(mode === 'first' ? '(구두를 신었다. 뒤꿈치가 조금 뻣뻣하다. 사원증은 오늘 받는다. 가자.)' : '(운동화 끈을 묶었다. 토요일이다. 오늘은 어디로든 갈 수 있다.)'); return true; }
    if (k === 'bed') {
      if (o.msg && !done.phone) { await narr('(휴대폰에 알림이 떠 있다. 확인하고 자자.)'); return false; }
      await narr(any(['(불을 끄고 누웠다. 이불에서 오늘 하루 냄새가 난다.)', '(알람을 맞추고 누웠다. 천장에 오늘 만난 얼굴들이 지나간다.)', '(누우니까 다리가 녹는다. 내일의 나에게 맡기자.)'])); return true;
    }
    if (k === 'phone') {
      if (night && o.msg && !done.phone) { G.msg[o.msg] = 1; await narr('사내 메신저 알림이 울렸다.'); await run(o.msg + '_msg'); await phone(['close']); return false; }
      if (mode === 'first') await narr('(알람을 껐다. 7시 정각. 배경 화면에는 어젯밤에 써 둔 「오늘부터 직장인」이 떠 있다.)');
      else if (mode === 'sat') {
        const tips = CHAR_IDS.filter(id => WEEKEND[id] && WEEKEND[id][w]).sort((a, b) => G.aff[b] - G.aff[a]).slice(0, 3);
        await narr('(사내 메신저의 상태 메시지를 훑어봤다.)');
        for (const id of tips) await narr(`${CHARS[id].name} — 「${WEEKEND_SAY[id][w]}」`);
        await narr('(…토요일 일정이 다들 훤히 보인다. 우연히 마주칠 수도 있겠다.)');
      } else await narr(done.phone ? '(새 알림은 없다.)' : any(['(새 알림은 없다. 사내 메신저 프로필 사진만 한 바퀴 구경했다.)', '(엄마한테 「밥은 먹고 다니니」가 와 있다. 「네」라고 보냈다.)']));
      return false;
    }
    if (k === 'plant') {
      if (done.plant) { await narr('(흙이 아직 촉촉하다. 물은 한 번이면 된다.)'); return false; }
      // 꽃은 아침 햇살에 핀다. 밤에는 봉오리에서 하루 더 기다린다(마지막 주에는 밤에도 핀다)
      if (h.plant === 5 && night && G.day < 11) { SND.sfx('pop'); await narr('(물을 줬다. 봉오리가 금방이라도 터질 것 같다. 아침 햇살을 받으면 필지도 모른다.)'); return false; }
      h.plant++; SND.sfx('pop'); await narr(h.plant === 6 && night ? '(…꽃이 피었다! 하얀 꽃잎에 노란 꽃술. 스탠드 불빛 아래에서도 환하다.)' : PLANT_SAY[Math.min(h.plant, PLANT_SAY.length) - 1]);
      if (h.plant === 6) { await hidden('flower'); await narr(night ? '(내일 아침 햇살에 다시 찍어야지. 누군가에게 보여 주고 싶다.)' : '(사진을 한 장 찍어 뒀다. 누군가에게 보여 주고 싶은 아침이다.)'); await cg(['off']); }
      return false;
    }
    if (k === 'cal') {
      const ev = ['신입 환영 회식', '한강 야유회', '창립기념일 파티'][w];
      await narr(`(탁상 달력. 오늘은 ${dayLabel(G)}. 창립기념일까지 D-${TOTAL_DAYS - G.day}.)`);
      await narr(isSat() || (night && wd === 4) ? (w < 2 ? '(월요일 칸에 「다시 출근」이라고 적혀 있다. 누가 적었지. 나다.)' : '(달력의 빨간 동그라미가 코앞이다.)') : `(이번 주 금요일 칸에는 「${ev}」${w < 2 ? ', 토요일 칸에는 「자유」' : ''}라고 적어 놨다.)`);
      return false;
    }
    if (k === 'desk') { $('#dlg').classList.add('hidden'); await openNote(); return false; }
    if (k === 'mirror') {
      if (!night) { await narr(mode === 'first' ? '(거울 앞에서 넥타이… 는 없고, 옷깃을 세 번 고쳤다. 정장이 아직 나보다 어른스럽다.)' : '(주말의 나는 평일보다 표정이 느슨하다. 나쁘지 않다.)'); return false; }
      if (done.mirror) { await narr('(인사 연습은 한 번이면 충분하다. 더 하면 이상한 사람이 된다.)'); return false; }
      $('#dlg').classList.add('hidden');
      const id = await pickChar(CHAR_IDS, '🪞 거울 앞에서 인사 연습', '내일 먼저 인사할 사람을 정하면, 그 사람과의 첫 대화가 조금 더 잘 풀립니다', '<div class="row"><button class="btn sub" data-close>오늘은 그냥 잔다</button></div>');
      if (!id) return false;
      G.focus = id; await narr(`(「안녕하세요, ${CHARS[id].name}${id === 'gpt' ? ' 지부장님' : ' 씨'}.」 …세 번 연습했다. 거울 속의 내가 고개를 끄덕였다.)`);
      return false;
    }
    if (k === 'window') {
      if (!night) { await narr(mode === 'first' ? '(창문을 열었다. 아침 공기가 차다. 저 멀리 유리 건물이 햇빛을 받아 반짝인다. …오늘부터 내 회사다.)' : '(창문을 열었다. 토요일의 골목은 평일보다 한 박자 느리다.)'); return false; }
      if (done.window) { await narr('(창밖은 그대로다. 불 켜진 창이 하나 줄었다.)'); return false; }
      await narr(any(['(창밖으로 낮은 지붕들과, 그 너머 회사 건물이 보인다.)', '(커튼을 걷었다. 밤공기에 어디선가 라면 냄새가 섞여 온다.)']));
      if (G.day >= 3 && !album().cgs.nightview) {
        await narr('(…아직 불이 켜진 층이 있다. 누가 남아 있는 걸까.)');
        await hidden('nightview'); await narr('(입사 전에는 그냥 건물이었는데, 이제는 창마다 아는 얼굴이 떠오른다.)'); await cg(['off']);
      }
      return false;
    }
    if (k === 'fridge') {
      if (night && !o.sat && G.day % 2 === 0 && h.fridge !== G.day) {
        h.fridge = G.day; const it = any(Object.keys(ITEMS));
        await narr(`(냉장고 문 칸에 ${ITEMS[it].name}이(가) 하나 있다. 내일 누군가에게 건네야겠다.)`); addItem(it); return false;
      }
      await narr(night ? '(냉장고에는 물과 김치, 그리고 다짐뿐이다. 내일은 편의점에 들르자.)' : '(냉장고에서 물을 꺼내 한 컵 마셨다. 정신이 든다.)'); return false;
    }
    return false;
  }
  function focusBonus(id) { if (G.focus !== id) return; G.focus = null; addAff(id, 2); toast('<span class="ico">🪞</span><span>인사 연습 효과 <b>+2</b></span>'); }

  // ───────── 주말 ─────────
  function weekendMap() {
    return new Promise(res => {
      const slot = G.slot, w = weekNo(), el = $('#screen-map'), time = slot ? 'eve' : 'day', pl = {};
      for (const id of CHAR_IDS) { const at = WEEKEND[id] && WEEKEND[id][w]; if (at && at[1] === slot) (pl[at[0]] = pl[at[0]] || []).push(id); }
      el.className = 'screen wk' + (slot ? ' eve' : '');
      const areas = [...new Set(Object.values(WLOCS).map(l => l.area))];
      const rows = areas.map((ar, fi) => `<div class="floor" style="animation-delay:${fi * .06}s"><div class="lab">${ar}</div>${Object.entries(WLOCS).filter(([, l]) => l.area === ar).map(([k, l]) => { const who = pl[k] || []; return `<button class="loc${who.length ? '' : ' empty'}" data-loc="${k}"><div class="thumb">${BG.render(k, time, true)}</div><div class="veil"></div><div class="nm">${l.name}</div><div class="ds">${who.length ? l.desc : '아는 얼굴이 안 보인다'}</div><div class="who">${who.map(id => `<div class="chip"><img src="${facePath(id)}" alt="${CHARS[id].name}"></div>`).join('')}</div></button>`; }).join('')}</div>`).join('');
      el.innerHTML = `<h2>${slot ? '🌆 토요일 저녁, 어디로 갈까?' : '🎈 토요일 낮, 어디로 갈까?'}<small>주말에는 회사 밖을 돌아다닙니다 · 사복 차림의 동료를 만날 수 있어요</small></h2><div class="floors">${rows}</div><div class="tip"><button class="btn sub" data-rest>🏠 이번에는 집에서 쉰다</button></div>`;
      el.onclick = async e => {
        if (busyModal) return;
        if (e.target.closest('[data-rest]')) { SND.sfx('choice'); el.onclick = null; return res(null); }
        const b = e.target.closest('.loc'); if (!b || b.classList.contains('empty')) return;
        const who = pl[b.dataset.loc]; SND.sfx('choice');
        let id = who[0];
        if (who.length > 1) { id = await pickChar(who, WLOCS[b.dataset.loc].name, '누구에게 말을 걸까?', '<div class="row"><button class="btn sub" data-close>다른 곳 보기</button></div>'); if (!id) return; }
        el.onclick = null; res({ loc: b.dataset.loc, id });
      };
    });
  }
  async function weekendSlot() {
    refreshHud(); SND.bgm(G.slot ? 'night' : 'fun');
    $('#screen-map').classList.remove('hidden'); await fadeIn();
    const go = await weekendMap();
    await fadeOut(); $('#screen-map').classList.add('hidden'); $('#screen-map').innerHTML = '';
    if (!go) {
      await setBg('home', G.slot ? 'night' : 'day', 'cut'); await fadeIn();
      const hm = G.home = G.home || { plant: 0 }; hm.rest = hm.restDay === G.day ? hm.rest + 1 : 1; hm.restDay = G.day;   // 오늘(G.today)은 사람별 호감 기록이라 여기에 두지 않는다
      await narr(G.slot ? '(저녁은 배달 떡볶이. 밀린 빨래를 개면서 예능을 봤다. 이것도 주말이다.)' : '(이불 속에서 정오를 맞았다. 평일의 나에게 주는 포상이다.)');
      if (G.slot === 1 && hm.rest === 2) { await hidden('rest'); await narr('(하루 종일 아무도 안 만났다. …그런데 월요일이 조금 기다려진다. 이상한 일이다.)'); await cg(['off']); }
    } else {
      const { loc, id } = go, n = weekNo() + 1, time = G.slot ? 'eve' : 'day';
      await fadeIn();
      await card(`토요일 · ${WLOCS[loc].name}`, SCENES[`${id}_w${n}`] && SCENES[`${id}_w${n}`].title || CHARS[id].name, '', 1400);
      dress = 'casual'; await run(`${id}_w${n}`);
      addAff(id, 5); focusBonus(id);
      await sleep(500);
      if (!sprites[id]) { await setBg(loc, time, 'cut'); show(id, 'center'); }
      await giftPrompt(id);
    }
    await fadeOut(); endScene(); save();
  }

  // ───────── 히든 컷 ─────────
  // 그림 파일(img/cg/<이름>.webp)이 있으면 그 일러스트를, 없으면 배경과 사복 그림을 겹친 사진 한 장을 보여 준다
  function hiddenHtml(name) {
    const h = HIDDEN[name]; if (!h) return '';
    if (CG_IMG.includes(name)) return `<div class="hidcut full"><div class="pic" style="background-image:url(img/cg/${name}.webp)"></div><div class="cap">${fmt(h.cap)}</div></div>`;
    const c = CHARS[name], src = BG.img(h.bg, h.time) || '';
    return `<div class="hidcut"><div class="blur" style="background-image:url(${src})"></div><div class="photo"><div class="pic" style="background-image:url(${src});background-position:${h.at || '50% 50%'}">${c ? `<img src="${standPath(name, c.outfits.includes('casual') ? 'casual' : '')}" alt="">` : ''}</div><div class="cap">${fmt(h.cap)}</div><div class="tape"></div></div></div>`;
  }
  async function hidden(name, min = 0) {
    if (!HIDDEN[name] || (CHARS[name] && G.aff[name] < min)) return;
    const al = album(); al.cgs = al.cgs || {}; const first = !al.cgs[name]; al.cgs[name] = 1; store(ALBUM_KEY, al);
    if (CG_IMG.includes(name)) await IMG.get(`img/cg/${name}.webp`, true);
    const box = $('#cg'); box.className = 'hid'; box.innerHTML = hiddenHtml(name);
    void box.offsetWidth; box.classList.add('on'); fx(['flash', 'pink']); SND.sfx('fanfare');
    await sleep(fast() ? 50 : 900);
    if (first) toast('<span class="ico">✨</span><span>히든 컷 발견 · <b>앨범</b>에 보관</span>');
  }

  // ───────── 타이틀 ─────────
  // 시작 화면에서 주인공 자리에 선 사람이 건네는 한마디
  const TITLE_SAY = {
    gpt: '오늘도 정시 퇴근, 같이 하시겠습니까?', meru: '후배님! 오늘 점심은 선배가 쏜다!', singyu: '영수증에는… 마음도 첨부해 주세요.',
    byeong: '돌려 말 안 해. 옥상으로 와.', itwo: '오늘 하루는 어땠어요? 들려줘요.', quokka: '껐다 켜 봐도… 두근거림은 안 꺼져요.',
    ramu: '꿀차 한 잔, 같이 하실래요?', mok: '오늘의 주인공은 바로 당신이에요!', aryeon: '거기 서 봐. …구도가 나쁘지 않네.', mona: '오, 오늘도 수고하셨어요…!',
  };
  let titleTimer = 0;
  function titleScreen() {
    const el = $('#screen-title'), sv = load(SAVE_KEY), al = album();
    const week = sv ? dayLabel(sv) : '';
    const deco = Array.from({ length: 14 }, (_, n) => `<i class="${n % 3 ? 'ht' : 'sp'}" style="left:${4 + (n * 37) % 92}%;animation-delay:${-(n * 1.7) % 9}s;animation-duration:${8 + (n * 5) % 7}s;font-size:${16 + (n * 11) % 22}px">${n % 3 ? '♥' : '✦'}</i>`).join('');
    el.innerHTML = `<div class="back">${BG.render('rooftop', 'eve')}</div><div class="veil"></div><div class="deco">${deco}</div>
      <div class="cast"><div class="slot s1"><img alt=""><img alt=""></div><div class="slot s0"><img alt=""><img alt=""></div></div>
      <div class="bubble"><p></p><div class="who"><b></b><small></small></div></div>
      <div class="logo"><div class="co">JIRYEOK TRADING CO. · 지력상사</div><h1><span>내 마음,</span><span><i>결재</i> 바랍니다</span></h1><div class="tagline">직장인 연애 시뮬레이션<em>수습 3주, 오늘은 누구와 퇴근하시겠습니까?</em></div><div class="stamp">결재<br>대기</div></div>
      <div class="menu">
        <button class="btn" data-go="${sv ? 'cont' : 'new'}"><span>${sv ? '📂' : '💌'}</span>${sv ? `이어하기<small>${week}</small>` : '새 게임<small>입사 첫날부터</small>'}</button>
        ${sv ? '<button class="btn sub" data-go="new"><span>💌</span>새 게임</button>' : ''}
        <button class="btn sub" data-go="album"><span>📖</span>엔딩 앨범<small>${Object.keys(al.ends).length} / ${CHAR_IDS.length + 1}</small></button>
        <button class="btn sub" data-go="set"><span>⚙️</span>설정</button></div>
      <div class="roster">${CHAR_IDS.map(id => `<button data-who="${id}" title="${CHARS[id].name}" style="--c:${CHARS[id].color}"><img src="${facePath(id, 'smile')}" alt="${CHARS[id].name}"></button>`).join('')}</div>
      <div class="ver">v1.1 · 지력상사 직원 10명 · 엔딩 11종</div>`;
    // 주인공 자리: 5초마다 다음 사람으로 넘어간다. 아래 얼굴을 누르면 그 사람이 나온다
    let cur = Math.floor(Math.random() * CHAR_IDS.length), turn = 0;
    const slots = [...el.querySelectorAll('.slot')].reverse(), bub = el.querySelector('.bubble');
    const feature = async i => {
      cur = (i + CHAR_IDS.length) % CHAR_IDS.length; const my = ++turn;
      const ids = [CHAR_IDS[cur], CHAR_IDS[(cur + 1) % CHAR_IDS.length]];
      await Promise.all(ids.map(id => IMG.get(standPath(id, ''), true)));
      if (my !== turn || !el.isConnected || el.classList.contains('hidden')) return;
      slots.forEach((sl, n) => {
        const c = CHARS[ids[n]], [a, b] = sl.querySelectorAll('img'), nx = a.classList.contains('on') ? b : a, old = nx === a ? b : a;
        nx.src = standPath(ids[n], ''); nx.style.height = Math.round((n ? 780 : 1000) * (170 + (c.h - 170) * .6) / 170) + 'px';
        old.classList.remove('on'); void nx.offsetWidth; nx.classList.add('on');
      });
      const c = CHARS[ids[0]];
      bub.style.setProperty('--c', c.color); bub.querySelector('p').textContent = TITLE_SAY[ids[0]] || '';
      bub.querySelector('b').textContent = c.name; const r0 = c.role.split(' · ')[0]; bub.querySelector('small').textContent = c.tag.includes(r0) ? c.tag : `${r0} · ${c.tag}`;
      bub.classList.remove('pop'); void bub.offsetWidth; bub.classList.add('pop');
      el.querySelectorAll('.roster button').forEach(b => b.classList.toggle('on', b.dataset.who === ids[0]));
    };
    const spin = () => { clearInterval(titleTimer); titleTimer = setInterval(() => feature(cur + 1), 5200); };
    feature(cur); spin();
    $('#stage').classList.add('on-title');
    el.classList.remove('hidden'); FX.on('sakura'); SND.bgm('love'); refreshHud();
    el.onclick = async e => {
      SND.init();
      const w = e.target.closest('[data-who]'); if (w && !busyModal) { SND.sfx('choice'); feature(CHAR_IDS.indexOf(w.dataset.who)); spin(); return; }
      const b = e.target.closest('[data-go]'); if (!b || b.disabled || busyModal) return;
      SND.sfx('choice');
      const go = b.dataset.go;
      if (go === 'album') return openAlbum();
      if (go === 'set') return openSettings(false);
      if (go === 'new') {
        if (sv && !confirm('저장된 진행이 있습니다. 처음부터 다시 시작할까요?')) return;
        const name = await modal(`<h3>신규 입사자 등록<small>지력상사 인사팀 · 사원증에 들어갈 이름을 알려 주세요</small></h3><div class="row"><input type="text" maxlength="6" value="김신입" id="nm"></div><div class="row"><button class="btn" id="ok">입사하기</button></div>`,
          (m, done) => { const i = m.querySelector('#nm'); i.focus(); i.select(); const go2 = () => done((i.value.trim() || '김신입').slice(0, 6)); m.querySelector('#ok').onclick = go2; i.onkeydown = ev => { ev.stopPropagation(); if (ev.key === 'Enter') go2(); }; });
        if (!name) return;
        G = newState(name);
      } else G = sv;
      el.onclick = null; clearInterval(titleTimer); await fadeOut(); el.classList.add('hidden'); el.innerHTML = ''; $('#stage').classList.remove('on-title'); FX.clear(true); logs = [];
      if (go === 'cont' && G.phase !== 'pro' && G.phase !== 'home0') { await fadeIn(); await card('이어하기', dayLabel(G), `${G.name} 사원, 다시 출근했습니다`, 1300); await fadeOut(); }
      mainLoop();
    };
  }

  function fit() {
    const s = Math.min(innerWidth / 1280, innerHeight / 720);
    $('#stage').style.transform = `scale(${s})`;
    $('#fit').style.setProperty('--s', s);
  }
  function boot() {
    Object.assign(opt, load(OPT_KEY) || {});
    SND.set('on', opt.on); SND.set('bgm', opt.bgm); SND.set('sfx', opt.sfx);
    FX.init($('#fx')); fit(); addEventListener('resize', fit);
    $('#stage').addEventListener('scroll', e => { e.target.scrollTop = 0; e.target.scrollLeft = 0; });
    IMG.all(['img/group.webp', ...CHAR_IDS.flatMap(id => [facePath(id), standPath(id), bustPath(id)])]).then(() => {
      for (const id of CHAR_IDS) { const c = CHARS[id]; IMG.all([...c.faces.flatMap(k => [`img/ch/${id}/e_${k}.webp`, `img/ch/${id}/f_${k}.webp`]), ...c.alts.map(k => standPath(id, k)), ...c.cuts.map(k => cutPath(id, k))]); }
    });
    $('#stage').addEventListener('click', e => { if (e.target.closest('#hud-btns, #choices, #modal, .screen, #phone .top, #lab, #hot')) { SND.init(); return; } input(); });
    $('#hud-btns').onclick = e => {
      const b = e.target.closest('button'); if (!b) return; SND.init(); SND.sfx('click');
      const act = b.dataset.act;
      if (act === 'note') openNote(); else if (act === 'log') openLog(); else if (act === 'menu') openSettings(true); else if (act === 'hide') hideUi(true);
      else if (act === 'auto') { auto = !auto; skip = false; if (auto) input(); }
      else if (act === 'skip') { skip = !skip; auto = false; if (skip) input(); }
      else if (act === 'sound') { opt.on = !opt.on; SND.set('on', opt.on); store(OPT_KEY, opt); }
      refreshHud();
    };
    addEventListener('keydown', e => {
      if (e.key === 'Control') { ctrl = true; input(); return; }
      if (e.key === 'Escape' && modalClose) { modalClose(); return; }
      if ((e.key === 'h' || e.key === 'H' || e.key === 'ㅗ') && G && !busyModal && !e.ctrlKey && e.target.tagName !== 'INPUT') { hideUi(!uiHidden()); return; }
      if (choiceKey && /^[1-9]$/.test(e.key)) { const b = document.querySelectorAll('#choices button')[+e.key - 1]; if (b) b.click(); return; }
      if (e.key === ' ' || e.key === 'Enter') { if (document.activeElement && document.activeElement.tagName === 'BUTTON') return; e.preventDefault(); input(); }
    });
    addEventListener('keyup', e => { if (e.key === 'Control') ctrl = false; });
    $('#stage').addEventListener('contextmenu', e => { if (!G || busyModal || e.target.closest('.screen, #modal')) return; e.preventDefault(); hideUi(!uiHidden()); });
    const q = new URLSearchParams(location.search), sc = q.get('scene');
    if (sc && SCENES[sc]) { G = load(SAVE_KEY) || newState(q.get('name') || '김신입'); refreshHud(); run(sc).then(() => { $('#dlg').classList.add('hidden'); }); return; }
    if (q.has('lab')) { G = newState('김신입'); refreshHud(); lab(); return; }
    titleScreen();
  }
  // ───────── 시안실: 장소·시간·인물·표정·감정·소품·효과를 직접 조합해 보는 화면 (주소 뒤에 ?lab) ─────────
  function lab() {
    const st = { bg: 'office', time: 'day', a: 'gpt', b: '', expr: 'smile', dress: '' };
    const el = document.createElement('div'); el.id = 'lab'; $('#stage').appendChild(el);
    const opt = (list, cur) => list.map(([v, t]) => `<option value="${v}"${v === cur ? ' selected' : ''}>${t}</option>`).join('');
    const chars = CHAR_IDS.map(id => [id, CHARS[id].name]);
    const sample = { smile: '오늘도 정시 퇴근, 가능하겠죠?', happy: '와, 진짜요? 너무 좋아요!', joy: '하하하! 이건 반칙이에요.', surprise: '어, 잠깐만요. 지금 뭐라고…', think: '음… 근거를 하나만 더 대 볼까요.', flustered: '그, 그건 결재 올린 적이 없는데요…', shy: '…그런 말은 예고하고 해 주세요.', worry: '괜찮을까요. 조금 걱정되는데.', tired: '커피가… 세 잔째예요…', proud: '보세요. 제가 된다고 했죠?', wink: '이건 우리 둘만 아는 걸로.', focus: '지금부터 30분만 집중하겠습니다.' };
    const paint = async () => {
      const faces = CHARS[st.a].faces; if (!faces.includes(st.expr)) st.expr = faces[0];
      el.innerHTML = `<b>🎨 시안실</b>
        <label>장소<select data-k="bg">${opt(BG.keys.map(k => [k, (LOCS[k] || WLOCS[k] || {}).name || k]), st.bg)}</select></label>
        <label>시간<select data-k="time">${opt([['day', '낮'], ['eve', '저녁'], ['night', '밤']], st.time)}</select></label>
        <label>인물<select data-k="a">${opt(chars, st.a)}</select></label>
        <label>옆 사람<select data-k="b">${opt([['', '없음'], ...chars.filter(c => c[0] !== st.a)], st.b)}</select></label>
        <label>옷차림<select data-k="dress">${opt([['', '근무복'], ['sport', '야유회 운동복'], ['party', '파티 옷'], ['casual', '사복']], st.dress)}</select></label>
        <label>표정<select data-k="expr">${opt(faces.map(f => [f, f]), st.expr)}</select></label>
        <div class="row"><span>감정</span>${[...Object.keys(AURA), 'heart', 'sweat', '!', '?', 'music', 'anger', 'idea', 'zzz'].map(k => `<button data-emo="${k}">${EMO[k] || k}</button>`).join('')}</div>
        <div class="row"><span>소품</span>${Object.keys(WEAR).map(k => `<button data-wear="${k}"${WEAR_AT[k].includes(st.bg) ? '' : ' disabled title="이 장소에는 어울리지 않아요"'}>${k}</button>`).join('')}<button data-wear="off">벗기</button></div>
        <div class="row"><span>효과</span>${['sakura', 'rain', 'snow', 'leaves', 'confetti', 'steam', 'firefly', 'fireworks', 'spot'].map(k => `<button data-fx="${k}">${k}</button>`).join('')}<button data-fx1="focus">focus</button><button data-fx1="hearts">hearts</button><button data-fx1="sparkle">sparkle</button><button data-fx1="clear">끄기</button></div>`;
      await setBg(st.bg, st.time, 'cut');
      for (const id of Object.keys(sprites)) if (id !== st.a && id !== st.b) hide(id);
      dress = st.dress || null;
      show(st.a, st.b ? 'left' : 'center'); if (st.b) show(st.b, 'right');
      const d = $('#dlg'), c = CHARS[st.a], f = $('#dlg-face'), p = bustPath(st.a, st.expr, st.dress);
      f.classList.toggle('dressed', c.outfits.includes(st.dress));
      d.classList.remove('hidden', 'narr'); d.classList.add('face', 'done'); d.style.setProperty('--who', c.color);
      $('#dlg-name').textContent = c.name; $('#dlg-text').textContent = sample[st.expr] || sample.smile;
      f.dataset.src = p; IMG.get(p, true).then(() => { if (f.dataset.src === p) f.querySelector('img').src = p; });
      const md = $('#dlg-mood'); md.textContent = MOOD[st.expr] || ''; md.classList.remove('go'); void md.offsetWidth; if (md.textContent) md.classList.add('go');
      speaker(st.a); if (AURA_BY_EXPR[st.expr]) aura(st.a, AURA_BY_EXPR[st.expr]);
    };
    el.onchange = e => { const k = e.target.dataset.k; if (!k) return; st[k] = e.target.value; paint(); };
    const fxOn = new Set();
    el.onclick = e => {
      const b = e.target.closest('button'); if (!b) return; SND.init();
      if (b.dataset.emo) emote(st.a, b.dataset.emo);
      else if (b.dataset.wear) wear(st.a, b.dataset.wear);
      else if (b.dataset.fx) { const k = b.dataset.fx, on = !fxOn.has(k); on ? fxOn.add(k) : fxOn.delete(k); fx([k, on ? '' : 'off']); b.classList.toggle('on', on); }
      else if (b.dataset.fx1) { fx([b.dataset.fx1]); if (b.dataset.fx1 === 'clear') { fxOn.clear(); fx(['spot', 'off']); el.querySelectorAll('button.on').forEach(x => x.classList.remove('on')); setBg(st.bg, st.time, 'cut'); } }
    };
    paint();
  }
  return { boot, story, _dbg: { SCENES, get G() { return G; }, set G(v) { G = v; }, run, setBg, show, save, mainLoop, endScene, emote, wear, fx, hide, dress: v => { dress = v || null; } } };
})();
const STORY = Game.story;
