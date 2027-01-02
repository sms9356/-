// 비주얼노벨 엔진 — 대본 해석, 연출, 지도, 저장.
'use strict';

const Game = (() => {
  const $ = s => document.querySelector(s);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const SAVE_KEY = 'jr-love-save-v2', ALBUM_KEY = 'jr-love-album-v1', OPT_KEY = 'jr-love-opt-v1';
  const SCENES = {};
  const POS = { left: 27, center: 50, right: 73, lefter: 15, righter: 85 };

  // ───────── 이미지 불러오기 (동시 6개, 실패하면 다시 시도, 한 번 받은 그림은 계속 보관) ─────────
  const IMG = (() => {
    const cache = new Map(), queue = []; let active = 0, onFail = null;   // onFail: 끝내 못 받은 그림을 알릴 곳(v7.2, IMG.watch)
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
            im.onerror = () => { if (++tries < 4) setTimeout(go, 300 * tries); else { cache.delete(src); res(false); done(); if (onFail) onFail(src); } };
            im.src = src;
          };
          e.job = null; go();
        });
        if (urgent) queue.unshift(e.job); else queue.push(e.job);
      });
      cache.set(src, e); pump(); return e.p;
    }
    const all = (list, urgent) => Promise.all(list.map(s => get(s, urgent)));
    // v7.2: 끝내 못 받은 그림은 뒤에서 더 기다렸다가 다시 받아 본다(2 · 4 · 8 · 16 · 30 · 30초 뒤). 받으면 true, 끝까지 못 받으면 false
    const waits = new Map();
    function later(src) {
      let w = waits.get(src); if (w) return w;
      w = new Promise(res => { let n = 0; const again = () => setTimeout(() => get(src, true).then(ok => { if (ok || ++n >= 6) { waits.delete(src); res(ok); } else again(); }), Math.min(30000, 2000 * 2 ** n)); again(); });
      waits.set(src, w); return w;
    }
    // 그림을 받아서 붙인다: 받으면 draw(), 못 받으면 miss() 를 하고, 그 그림을 아직 원하는 동안(want()) 뒤에서 계속 다시 받아 본다
    function put(src, want, draw, miss) { const go = ok => { if (!want()) return; if (ok) { draw(); return; } if (miss) miss(); later(src).then(go); }; get(src, true).then(go); }
    return { get, all, later, put, has: src => !!(cache.get(src) || {}).img, watch(f) { onFail = f; } };
  })();
  // v6.9: 그림 한 장이 늦게 와도 화면이 멈춘 듯 보이지 않게 한다. 1.2초 뒤 안내를 띄우고 7초가 지나면 기다리지 않고 이야기를 잇는다(그림은 뒤에서 계속 받는다)
  // v7.2: 장소 배경 · 컷신 · 앨범처럼 CSS 배경으로 그리는 그림은 못 받아도 브라우저가 알려 주지 않고, 다시 받지도 않는다.
  // 못 받은 그림이 뒤늦게 오면, 아직 그 그림을 쓰는 칸의 주소 끝에 #r 을 붙여 새로 그리게 한다(같은 주소를 다시 넣으면 실패한 그림을 그대로 쓴다)
  const bgUsers = src => (src ? [...document.querySelectorAll('[style*="background-image"]')].filter(el => el.style.backgroundImage.includes(src)) : []);
  const bgRedraw = src => { for (const el of bgUsers(src)) { const v = el.style.backgroundImage; if (!v.includes(src + '#r')) el.style.backgroundImage = v.replace(src, () => src + '#r'); } };
  const bgWait = new Map();   // 그림 주소 → 기다리는 동안 같은 그림을 또 청했는지
  function bgHeal(src) { if (!src) return; if (bgWait.has(src)) { bgWait.set(src, true); return; } bgWait.set(src, false); IMG.later(src).then(ok => { const again = bgWait.get(src); bgWait.delete(src); if (ok) bgRedraw(src); else if (again || bgUsers(src).length) bgHeal(src); }); }
  // 받기 전에 먼저 그려 두는 CSS 배경(엔딩 자막 · 흐르는 앨범): 받으면 그 칸을 다시 그리고(브라우저 쪽 받기만 실패했을 수 있다), 못 받으면 뒤에서 기다린다. 이미 받아 둔 그림이면 다시 그리지 않는다
  const bgNeed = (src, urgent) => { if (!src) return; const had = IMG.has(src), g = IMG.get(src, urgent); g.then(ok => { if (!ok) bgHeal(src); else if (!had) bgRedraw(src); }); };
  IMG.watch(src => setTimeout(() => { if (!bgWait.has(src) && bgUsers(src).length) bgHeal(src); }, 1500));   // 그 밖의 곳에서 끝내 못 받은 그림: 잠시 뒤에도 그 그림을 쓰는 칸이 있으면 다시 받아서 그린다. 이미 기다리는 줄이 있으면 그 줄이 끝날 때 쓰는 칸을 다시 본다
  let picWaits = 0;
  async function picWait(src, ms = 7000) {
    const st = document.querySelector('#stage'); let t1, t2; picWaits++;
    t1 = setTimeout(() => st.classList.add('picwait'), 1200);
    let late = false; const g = IMG.get(src, true); g.then(ok => { if (!ok) bgHeal(src); else if (late) bgRedraw(src); });   // 못 받았으면 뒤에서 다시 받아 그 그림을 쓰는 칸에 그린다(칸을 나중에 그려도 놓치지 않는다). 7초 넘게 걸려 먼저 그려 둔 뒤에 왔으면 그 칸을 다시 그린다(브라우저 쪽 받기는 그사이 실패했을 수 있다)
    const r = await Promise.race([g, new Promise(z => { t2 = setTimeout(() => z('late'), typeof ms === 'number' ? ms : 7000); })]); late = r === 'late';
    clearTimeout(t1); clearTimeout(t2); if (!--picWaits) st.classList.remove('picwait');
    return r;
  }
  // 이름표에 쓰는 팀명 · 직급 (role 예: '기획전략팀 사원 · 나의 사수', 지부장은 '지부장')
  const teamOf = c => c.team || (/팀/.test(c.role) ? c.role.split(' ')[0] : '지력상사');
  const rankOf = c => c.rank || (/팀/.test(c.role) ? c.role.split(' ')[1] : c.role.split(' ')[0]);
  const standPath = (id, alt) => { const l = alt || 'stand', k = id + '/' + l; return `img/ch/${id}/${typeof STAND4 !== 'undefined' && STAND4.includes(k) ? 'a_v4_' : typeof STAND3 !== 'undefined' && STAND3.includes(k) ? 'a_v3_' : typeof STAND2 !== 'undefined' && STAND2.includes(k) ? 'a_v2_' : alt ? 'a_' : ''}${l}.webp`; };
  // v6.5.1: 다시 그린 컷인은 새 파일(c_v2_<이름>)을 쓴다. 목록은 data_v65.js 의 CUT2, 원래 파일은 그대로 남아 있다
  const cutFile = (id, key) => (typeof CUT2 !== 'undefined' && CUT2[id] && CUT2[id].includes(key) ? 'v2_' + key : key);
  const cutPath = (id, key) => (key && key.startsWith('f_') ? `img/ch/${id}/${key}.webp` : `img/ch/${id}/c_${cutFile(id, key || 'cg')}.webp`);
  // v6.8: 다시 그린 배경 · 장면 그림은 새 파일(<이름>_v68.webp). 저장에는 예전 경로를 남기고 보여 줄 때만 바꾼다 (목록은 data_v68.js)
  const ap = p => (typeof art68 === 'function' ? art68(p) : p);
  const cgPath = a => (a[0] === 'group' ? 'img/group.webp' : `img/ch/${a[0]}/c_${cutFile(a[0], a[1] || 'cg')}.webp`);
  // 표정별 분위기: 큰 표정 컷 옆에 뜨는 표시와, 서 있는 그림의 몸짓
  const MOOD = { happy: '✨', joy: '✨', glad: '✨', proud: '⭐', wink: '⭐', surprise: '❗', flustered: '💦', shy: '💗', cry: '💧', tear: '💧', angry: '💢', pout: '💢', worry: '💧', tired: '💤', think: '💭' };
  // ───────── 블렌딩·감정·소품 ─────────
  // 머리 위치(전신 그림 높이의 %): [얼굴 중심 x, 머리 꼭대기, 눈높이, 턱, 머리 너비]
  const ANCH = { gpt: [-2.7, .4, 7.8, 11.6, 11], meru: [-.4, .6, 10, 13.8, 13.8], singyu: [-.6, .6, 10.4, 14.2, 13.8], byeong: [0, .5, 9.2, 13.6, 15.1], itwo: [1.2, .5, 10.5, 14.5, 14], quokka: [0, 3.4, 11.7, 16.1, 15.9], ramu: [-.9, 2.5, 12, 16.2, 15.6], mok: [.1, 1.4, 9, 13.9, 15.8], aryeon: [-.4, 1.3, 12.2, 15.9, 13], mona: [-1.2, .5, 10.8, 15.2, 16.5] };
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
  const AURA = { blush: 2, gloom: 1, shine: 4, love: 4, nervous: 3, steam: 3, burst: 1, tears: 4, rage: 1 };
  const AURA_BY_EXPR = { proud: 'shine', joy: 'shine', worry: 'nervous', surprise: 'burst', cry: 'tears', angry: 'rage' };   // v4.9 홍조·그늘은 얼굴 레이어(MOOD_LAYER)가 부드럽게 맡는다
  // v4.9 CG 표정 레이어: 대사의 표정에 맞춰 볼 홍조·얼굴빛·그늘·빛이 천천히 번지고 자세가 바뀐다(그림 파일은 그대로)
  const MOOD_LAYER = { cry: 'blue', tear: 'shy', angry: 'mad', pout: 'mad', flustered: 'shy', shy: 'shy', love: 'shy', happy: 'glad', joy: 'glad', glad: 'glad', proud: 'glad', wink: 'glad', smile: 'warm', surprise: 'surp', worry: 'blue', tired: 'blue', sad: 'blue', think: 'think', focus: 'think' };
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
  // v2.4: 코드로 그린 소품은 손그림 인물 위에서 오려 붙인 것처럼 보여서 끈다(파티·운동 옷 그림에 이미 그려져 있다).
  // 대본의 @wear 는 그대로 두어도 아무 일도 하지 않는다. 다시 켜려면 아래를 WEAR_AT 검사로 되돌린다.
  const wearOk = () => false;
  const worn = {};
  let dress = null;   // 장면 전체 옷차림(@dress sport|party|casual). 그 옷 그림이 있는 인물만 갈아입는다
  const hasLook = (c, k) => !!k && (c.alts.includes(k) || c.outfits.includes(k));
  const MOOD_ACT = { cry: 'sink', angry: 'jolt', pout: 'nod', surprise: 'jolt', flustered: 'jolt', worry: 'sink', tired: 'sink', think: 'nod', focus: 'nod' };
  const EMO = { heart: '♥', sweat: '💦', '!': '!', '?': '?', music: '♪', anger: '💢', sparkle: '✨', zzz: 'Zz', dots: '…', idea: '💡', flower: '🌸', shock: '⚡', tear: '💧', fire: '🔥' };
  let G = null, opt = { cps: 42, on: true, bgm: .5, sfx: .7, skipAll: false, fz: 0, dlgA: 100, autoS: 3, live: 1 };
  const AUTO_X = [0, 1.8, 1.35, 1, .75, .55];   // 자동 진행 속도 1~5단계 → 기다리는 시간 배수
  function applyOpt() { const st = $('#stage'); if (!st) return; st.style.setProperty('--dlg-a', Math.max(.4, Math.min(1, opt.dlgA / 100))); st.classList.toggle('fz1', +opt.fz === 1); st.classList.toggle('fz2', +opt.fz === 2); st.classList.toggle('lvoff', +opt.live === 0); if (typeof LoveVN !== 'undefined' && Game.vn) LoveVN.opt(st); }
  let waiter = null, typing = false, skipType = false, auto = false, skip = false, ctrl = false;
  let phoneGroup = false, sprites = {}, bgTop = 'A', ambient = null, curBg = null, logs = [], phoneOpen = false, busyModal = 0;

  // ───────── 대본 해석 ─────────
  function story(src) {
    let ops = null, choice = null, target = null; const ifs = [];
    for (const raw of src.split('\n')) {
      const line = raw.trim();
      if (!line || line.startsWith('//')) continue;
      if (line.startsWith('# ')) { const [sid, ttl] = line.slice(2).split('|').map(x => x.trim()); ops = SCENES[sid] = []; if (ttl) ops.title = ttl; target = ops; choice = null; ifs.length = 0; continue; }
      if (!ops) continue;
      if (line.startsWith('@if ')) { const io = { op: 'if', cond: line.slice(4).trim(), a: [], b: [] }; (target || ops).push(io); ifs.push([target, io]); target = io.a; continue; }
      if (line === '@else' && ifs.length) { target = ifs[ifs.length - 1][1].b; continue; }
      if (line === '@endif' && ifs.length) { target = ifs.pop()[0]; continue; }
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
  const fmt = t => t.replace(/\{name\}/g, G ? G.name : (s2Name || '신입'));

  // ───────── 저장 ─────────
  const load = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  let storeWarned = false;
  const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { if (!storeWarned && !document.hidden) { storeWarned = true; try { toast('<span class="ico">⚠</span><span>저장하지 못했어요. 브라우저 저장 공간이나 시크릿 모드를 확인하고, <b>설정 → 백업</b>을 받아 두세요</span>', 'minus'); } catch (x) { /* 화면이 아직 없음 */ } } return false; } };
  let SPECIAL = null;   // LOVE_V511_SP: 특별편 재생 중에는 본편 저장을 건드리지 않는다
  const save = () => { readFlush(); return G && !SPECIAL && store(SAVE_KEY, G); };
  function newState(name) {
    const z = () => Object.fromEntries(CHAR_IDS.map(id => [id, 0]));
    return { name, day: 0, phase: 'interview', slot: 0, aff: z(), ev: z(), talk: z(), items: {}, msg: {}, today: {}, flags: {}, home: { plant: 0 }, focus: null,
      money: MONEY.start, work: 0, goods: {}, hob: {}, sig: {}, met: {}, know: {}, texted: {}, diary: {}, promise: null, fresh: 0, appts: [], calKnown: Object.fromEntries(CAL_KNOWN0.map(d => [d, 1])), facts: {}, vars: {}, v71mv: 1 };
  }
  const album = () => { let a = load(ALBUM_KEY); if (!a || typeof a !== 'object' || Array.isArray(a)) a = {}; if (!a.ends || typeof a.ends !== 'object') a.ends = {}; a.cgs = a.cgs || {}; a.ills = a.ills || {}; return a; };
  // 읽은 대사(v2.9): 빨리 넘기기는 기본으로 한 번 읽은 대사만 넘기고, 처음 보는 대사에서 멈춘다(설정에서 「전부」로 바꿀 수 있음)
  const READ_KEY = 'jr-love-read-v1', READ = new Set((a => (Array.isArray(a) ? a : []))(load(READ_KEY)));
  let readDirty = 0;
  const readKey = o => { const t = (o.who || o.name || '') + '|' + o.text; let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h.toString(36); };
  const readFlush = () => { if (readDirty) { readDirty = 0; store(READ_KEY, [...READ]); } };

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
    if (auto) { await Promise.race([waitInput(), sleep((1100 + len * 62) * (AUTO_X[opt.autoS] || 1))]); waiter = null; while (busyModal || uiHidden()) await sleep(200); return; }
    await waitInput();
  }

  // ───────── 배경·효과 ─────────
  async function setBg(key, time = 'day', mode = 'fade') {
    const id = key + '/' + time;
    if (curBg !== id) {
      curBg = id;
      const pic = BG.img(key, time); if (pic) await picWait(pic, true);
      const next = bgTop === 'A' ? 'B' : 'A', a = $('#bg' + bgTop), b = $('#bg' + next);
      if (mode === 'dip') { $('#fade').classList.add('on'); await sleep(fast() ? 60 : 480); }
      b.innerHTML = typeof LoveLive !== 'undefined' ? LoveLive.wrap(BG.render(key, time), key) : BG.render(key, time);   // v6.3 살아 있는 배경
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
    // 날씨: 바깥 장소에서는 비가 내리고 벚꽃잎이 날린다
    const wxa = G && OUTDOOR.includes(key) ? { r: 'rain', p: 'sakura' }[wxOf()] || null : null;
    if (wxAmb !== wxa) { if (wxAmb) FX.off(wxAmb); wxAmb = wxa; if (wxa) FX.on(wxa); }
    $('#world').dataset.wx = G && OUTDOOR.includes(key) ? wxOf() : '';
    // v3.2 장소 소리·장소 입자: 비 오는 날 바깥(집 창가·정류장 포함)은 빗소리가 우선
    const rainy = G && wxOf() === 'r' && (OUTDOOR.includes(key) || key === 'home' || key === 'busstop');
    SND.amb(rainy ? 'rain' : (PLACE_AMB[key] && (PLACE_AMB[key][time] || PLACE_AMB[key].all)) || null);
    const pa = PLACE_FX[key] ? (PLACE_FX[key][time] || PLACE_FX[key].all || null) : null;
    if (plAmb !== pa) { if (plAmb) FX.off(plAmb); plAmb = pa; if (pa) FX.on(pa); }
    if (typeof LoveVN !== 'undefined') LoveVN.place(key, time);   // v7.1 장소 자막
  }
  let wxAmb = null, plAmb = null;
  const OFFICE_AMB = { day: 'office', eve: 'office' };
  const PLACE_AMB = { office: OFFICE_AMB, meeting: OFFICE_AMB, copy: OFFICE_AMB, pantry: OFFICE_AMB, chief: OFFICE_AMB, lobby: OFFICE_AMB, server: { all: 'office' }, studio: OFFICE_AMB,
    cafe: { all: 'cafe' }, bakery: { all: 'cafe' }, bookstore: { day: 'cafe' }, boardcafe: { all: 'cafe' }, cafeteria: { all: 'cafe' }, bar: { all: 'cafe' }, pub: { all: 'cafe' }, pocha: { all: 'cafe' }, market: { all: 'cafe' },
    park: { night: 'night', eve: 'night' }, rooftop: { night: 'night' }, river: { all: 'water' }, coast: { all: 'water' }, aquarium: { all: 'water' },
    street: { all: 'street' }, downtown: { all: 'street' }, busstop: { all: 'street' } };
  const PLACE_FX = { aquarium: { all: 'bubbles' }, karaoke: { all: 'notes' }, rooftop: { night: 'stars' }, river: { night: 'stars' }, park: { night: 'stars' }, coast: { night: 'stars' } };
  // v5.0 5월 여름 배경(spark·sriver)은 원래 공원·강변과 같은 빛·환경음·효과를 쓴다
  for (const [k2, k1] of [['spark', 'park'], ['sriver', 'river'], ['samuse', 'amuse'], ['smarket', 'market'], ['srain', 'street'], ['greenhouse', 'flower'], ['hydrangea', 'coast'], ['rose', 'park'], ['barley', 'park'], ['star', 'park'], ['flea', 'market'], ['ferry', 'river'], ['hanok', 'bookstore'], ['record', 'bookstore'], ['pottery', 'studio']]) { if (LIGHT_K[k1]) LIGHT_K[k2] = LIGHT_K[k1]; if (PLACE_AMB[k1]) PLACE_AMB[k2] = PLACE_AMB[k1]; if (PLACE_FX[k1]) PLACE_FX[k2] = PLACE_FX[k1]; }
  const wxOf = (d = G ? G.day : 0) => (d < 0 ? 's' : WEATHER_DAYS[d] || 's');
  function fx(a) {
    const [name, arg] = a, st = $('#stage');
    const toggle = m => (arg === 'off' ? FX.off(m) : FX.on(m));
    switch (name) {
      case 'shake': $('#world').classList.remove('shake'); void $('#world').offsetWidth; $('#world').classList.add('shake'); SND.sfx('shock'); break;
      case 'flash': { const f = $('#flash'); f.className = arg === 'pink' ? 'pink' : ''; void f.offsetWidth; f.classList.add('go'); if (arg !== 'pink') SND.sfx('shutter'); break; }
      case 'hearts': FX.burst(640, 300, 'heart', 26); SND.sfx('heart'); break;
      case 'sparkle': FX.burst(640, 280, 'star', 22); SND.sfx('sparkle'); break;
      case 'blush': $('#world').classList.toggle('blush', arg !== 'off'); if (arg !== 'off') SND.sfx('heartbeat'); break;   // v3.2 두근두근 분홍 테두리
      case 'shutter': { const f = $('#flash'); f.className = ''; void f.offsetWidth; f.classList.add('go'); SND.sfx('shutter'); break; }
      case 'bubbles': case 'notes': case 'stars': toggle(name); break;
      case 'sakura': case 'rain': case 'bokeh': case 'dust': case 'firefly': case 'fireworks': case 'confetti': case 'leaves': case 'snow': case 'steam': toggle(name); break;
      case 'spot': $('#dim').className = arg === 'off' ? '' : 'on spot'; break;
      case 'focus': { const f = document.createElement('div'); f.className = 'focuslines'; st.appendChild(f); setTimeout(() => f.remove(), 760); SND.sfx('whoosh'); break; }
      case 'boom': FX.firework(300 + Math.random() * 680, 120 + Math.random() * 160); SND.sfx('boom'); break;
      case 'zoom': $('#world').classList.toggle('zoom', arg !== 'off'); break;
      case 'dark': $('#dim').className = arg === 'off' ? '' : (arg === 'red' ? 'on red' : 'on'); break;
      case 'clear': FX.clear(); ambient = null; wxAmb = null; plAmb = null; $('#world').classList.remove('zoom', 'blush'); $('#dim').className = ''; break;
    }
    return st;
  }

  // ───────── 스탠딩 ─────────
  const faceKey = (id, expr = 'smile') => {
    const have = CHARS[id].faces, chain = FACE_FALLBACK[expr] || [expr];
    return have.includes(expr) ? expr : (chain.find(e => have.includes(e)) || 'smile');
  };
  // v5.0: 손 모양 등을 바로잡은 그림은 원본을 지우지 않고 새 파일로 바꿔 쓴다(CG_FIX: 이름 → 새 파일 이름)
  const cgFile = n => (typeof CG_FIX !== 'undefined' && CG_FIX[n]) || n;
  // v6.5: 새로 그린 기본 얼굴이 있으면 v2_<표정> 을 쓴다(data_v65.js 의 FACE2). 원래 파일은 그대로 남아 있다
  const faceFile = (id, expr = 'smile') => {
    const F = typeof FACE2 !== 'undefined' && FACE2.on ? FACE2 : null;
    if (F && F.ids.includes(id)) return 'v2_' + ((FACE_FALLBACK[expr] || [expr]).find(e => F.faces.includes(e) && !(F.not && F.not[id] || []).includes(e)) || 'smile');
    const k = faceKey(id, expr);
    return F && F.only[id] && F.only[id].includes(k) ? 'v2_' + k : k;
  };
  const facePath = (id, expr) => ap(`img/ch/${id}/f_${faceFile(id, expr)}.webp`);
  // 옷차림에 따라 머리 모양이 달라지는 인물(data.js 의 bust)은 그 옷차림용 초상화 묶음 e_<표시>_<표정>.webp 를 쓴다
  const bustMore = (id, tag, expr) => typeof BUST_MORE !== 'undefined' && !!(BUST_MORE[id + '/' + tag] || []).includes(expr);   // v6.6 옷차림 묶음에 나중에 더한 표정
  const BUST9 = ['smile', 'happy', 'surprise', 'think', 'flustered', 'worry', 'tired', 'proud', 'wink'];
  const bustPath = (id, expr = 'smile', look) => {
    const tag = look && CHARS[id].bust && CHARS[id].bust[look];
    if (!tag) return ap(`img/ch/${id}/e_${faceFile(id, expr)}.webp`);
    return ap(`img/ch/${id}/e_${tag}_${BUST9.includes(expr) || bustMore(id, tag, expr) ? expr : ((FACE_FALLBACK[expr] || []).find(e => BUST9.includes(e)) || 'smile')}.webp`);
  };
  // v4.9 옷장: 데이트·사복 차림이면 그날·그 장소에 맞는 옷을 고른다(같은 날 같은 분위기의 장소면 같은 옷)
  function wardrobe(id, base) {
    const W = typeof WARDROBE !== 'undefined' && WARDROBE[id] && WARDROBE[id][base]; if (!W || !W.length) return base;
    const [key, time] = String(curBg || '').split('/');
    const cat = WARDROBE_ACT.includes(key) ? 'act' : (time === 'night' || WARDROBE_NIGHT.includes(key)) ? 'night' : 'day';
    const pool = [base, ...W.filter(([, t]) => t.split(' ').includes(cat)).map(([k]) => k)];
    let h = 7; for (const ch of id + base + cat + ((G && G.day) || 0)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return pool[h % pool.length];
  }
  // v5.0 5월(정규직) 여름옷: 사무실 차림이면 여름 출근복(sm1), 사복(casual)이면 여름 나들이옷(sm2). 파티복 등 다른 차림은 그대로
  let s2Hair = false;
  function summerLook(id) {
    if (!s2Mode || typeof SUMMER_LOOK === 'undefined' || !SUMMER_LOOK[id]) return undefined;
    if (s2Hair && HAIR.ids.includes(id)) return HAIR.look;   // v6.4 산책 날의 새 머리
    if (!dress) return SUMMER_LOOK[id][0];
    if (dress === 'casual') return SUMMER_LOOK[id][1];
    return undefined;
  }
  // LOVE_V52 5월 장면: 제목이 떠 있는 동안 전신 그림을 미리 받아 둔다
  const standReady = id => { const c = CHARS[id]; return c ? IMG.get(standPath(id, summerLook(id) ?? (c.outfits.includes(dress) ? wardrobe(id, dress) : '')), true) : Promise.resolve(); };
  function show(id, pos = 'center', alt) {
    const c = CHARS[id]; if (!c) return;
    if (pos && !(pos in POS) && hasLook(c, pos)) { alt = pos; pos = sprites[id] ? null : 'center'; }
    let s = sprites[id];
    const look = hasLook(c, alt) ? alt : (summerLook(id) ?? (c.outfits.includes(dress) ? wardrobe(id, dress) : ''));
    const src = standPath(id, look);
    if (!s) {
      const el = document.createElement('div');
      el.className = 'spr'; el.dataset.id = id;
      // 같은 그림 두 장: 아래(lo)는 고정, 위(hi)는 허리를 축으로 숨쉬고 흔들린다(경계는 hi 의 흐린 아랫단이 덮는다)
      el.innerHTML = '<div class="in-wrap"><div class="body"><img class="lo" alt=""><img class="hi" alt=""><div class="mood"><b><img class="fx" alt=""><img class="fx" alt=""><i class="fl"></i><i class="ck"></i><i class="ck r"></i><i class="sh"></i><i class="gl"></i></b></div><i class="lit"></i><div class="ovl"></div></div></div>';
      $('#sprites').appendChild(el);
      s = sprites[id] = { el, img: el.querySelector('img.hi'), img2: el.querySelector('img.lo'), lit: el.querySelector('.lit'), ovl: el.querySelector('.ovl') };
      s.img.style.animationDuration = (3.3 + Math.random() * 1.4).toFixed(2) + 's'; s.img.style.animationDelay = -(Math.random() * 3).toFixed(2) + 's';
      s.mood = el.querySelector('.mood'); s.mood.style.animationDuration = s.img.style.animationDuration; s.mood.style.animationDelay = s.img.style.animationDelay;   // 얼굴 레이어가 머리와 같이 흔들리게   // 여러 명이 똑같이 숨 쉬지 않게
    }
    if (s.src !== src) {
      const swap = !!s.src; s.src = src; const st = s;
      const rq = st.rq = (st.rq || 0) + 1; IMG.put(src, () => st.rq === rq && st.src === src && sprites[id] === st, () => { st.img.src = st.img2.src = src; st.lit.style.webkitMaskImage = st.lit.style.maskImage = `url("${src}")`; requestAnimationFrame(() => st.el.classList.add('in')); if (swap) { st.el.classList.remove('swap'); void st.el.offsetWidth; st.el.classList.add('swap'); } });
    }
    s.el.classList.remove('out');
    const hpx = Math.round(900 * (170 + (c.h - 170) * .6) / 170 * (alt === 'sit' ? .74 : 1) * (typeof LOOK_H !== 'undefined' && LOOK_H[id + '/' + look] || 1));
    s.el.style.height = hpx + 'px'; s.el.style.setProperty('--u', hpx / 100 + 'px');
    const A = OUTFIT_ANCH[id + '/' + look] || ANCH[id];
    ['cx', 'top', 'eye', 'chin', 'hw'].forEach((k, i) => s.el.style.setProperty('--' + k, A[i]));
    s.look = look; s.posed = hasLook(c, alt); s.alt = !!look && !OUTFIT_ANCH[id + '/' + look]; s.el.classList.toggle('alt', s.alt);
    if (s.expr) { s.fxKey = ''; faceFx(id, s.expr); }
    (worn[id] || []).forEach(it => wear(id, it));
    if (pos) { s.pos = POS[pos] ?? 50; s.el.style.left = s.pos + '%'; }
  }
  function hide(id) {
    const ids = id === 'all' || !id ? Object.keys(sprites) : [id];
    for (const i of ids) { delete worn[i]; const s = sprites[i]; if (!s) continue; s.el.classList.add('out'); const el = s.el; setTimeout(() => el.remove(), 420); delete sprites[i]; }
  }
  function speaker(id) {
    for (const k in sprites) { sprites[k].el.classList.toggle('speaking', k === id); sprites[k].el.classList.toggle('talk', k === id && !fast()); }
    if (id && sprites[id]) anim(id, 'hop');
  }
  // v4.9 표정 얼굴 조각: 같은 인물의 표정 그림에서 얼굴만 오린 조각(x_<표정>.webp)을 그 옷의 얼굴 기준점에 맞춰 겹친다
  const FACEX_OF = { cry: 'worry', tear: 'happy', angry: 'think', pout: 'think', happy: 'happy', joy: 'happy', glad: 'happy', proud: 'happy', wink: 'happy', flustered: 'flustered', shy: 'flustered', love: 'flustered', surprise: 'surprise', worry: 'worry', sad: 'worry', tired: 'worry', think: 'think', focus: 'think' };
  function faceFx(id, expr) {
    const s = sprites[id]; if (!s || !s.mood) return;
    const hr = typeof HAIR !== 'undefined' && s.look === HAIR.look;   // v6.4 새 머리는 앞머리가 달라 전용 조각(x_hr1_<표정>.webp)만 쓴다
    const f2 = typeof FACEX2 !== 'undefined' && FACEX2[id] && FACEX2[id].looks.includes(s.look || 'stand') ? FACEX2[id] : null;   // v6.7 얼굴까지 다시 그린 옷은 새 조각(x_v2_<표정>.webp)
    const reg = f2 ? f2.reg : hr ? HAIR.facex && HAIR.facex[id] : typeof FACEX !== 'undefined' && FACEX[id], key = f2 && f2.reg[expr] ? expr : FACEX_OF[expr];
    // 얼굴 각도가 같은 그림(기본·외출복·옷장 옷)에만 붙인다. 손짓·앉은 자세 등 따로 그린 포즈는 제외
    const okLook = f2 || hr || !s.look || ['casual', 'coat', 'date', 'party', 'sport', 'sm1', 'sm2'].includes(s.look) || (typeof WARDROBE !== 'undefined' && WARDROBE[id] && Object.values(WARDROBE[id]).some(l => l.some(([k]) => k === s.look)));
    const box = reg && key && okLook && !s.alt && (f2 || !(typeof FACEX_SKIP !== 'undefined' && FACEX_SKIP.includes(id + '/' + (s.look || 'stand')))) ? reg[key] : null;
    const [a, b] = s.mood.querySelectorAll('img.fx'), cur = a.classList.contains('on') ? a : b.classList.contains('on') ? b : null;
    if (!box) { a.classList.remove('on'); b.classList.remove('on'); s.el.classList.remove('fxon'); s.fxKey = ''; return; }
    const nx = cur === a ? b : a, src = ap(`img/ch/${id}/x_${f2 ? 'v2_' : hr ? HAIR.look + '_' : ''}${key}.webp`);
    if (s.fxKey === src && cur) return; s.fxKey = src;   // 파일 이름으로 비교해 늦게 받은 예전 옷의 조각이 새 옷에 붙지 않게 한다
    const rq = s.fxRq = (s.fxRq || 0) + 1;
    IMG.put(src, () => sprites[id] === s && s.fxKey === src && s.fxRq === rq, () => {
      const cur = a.classList.contains('on') ? a : b.classList.contains('on') ? b : null, nx = cur === a ? b : a;   // 붙일 칸은 그림이 온 지금 고른다(늦게 온 조각이 두 칸에 다 켜지지 않게)
      nx.src = src; nx.style.setProperty('--dx', box[0]); nx.style.setProperty('--dy', box[1]); nx.style.setProperty('--pw', box[2]);
      nx.classList.add('on'); if (cur) cur.classList.remove('on'); s.el.classList.add('fxon');
    }, () => { a.classList.remove('on'); b.classList.remove('on'); s.el.classList.remove('fxon'); });   // 못 받은 동안에는 앞 표정 조각을 떼고 기본 얼굴로 둔다(깨진 조각 · 지난 표정이 남지 않게)
  }
  function mood(id, expr) {
    const s = sprites[id]; if (!s) return; const m = MOOD_LAYER[expr] || '';
    faceFx(id, expr);
    if (s.el.dataset.mood === m) return; s.el.dataset.mood = m;
    if (m === 'shy' && !fast()) SND.sfx('heartbeat');
  }
  function anim(id, cls) { const s = sprites[id]; if (!s) return; s.el.classList.remove('hop', 'nod', 'jolt', 'sink'); void s.el.offsetWidth; s.el.classList.add(cls); }
  function aura(id, type) {
    const s = sprites[id]; if (!s || s.alt || s.ovl.querySelector('.a-' + type)) return;
    const e = document.createElement('div'); e.className = 'aura a-' + type; e.innerHTML = '<i></i>'.repeat(AURA[type]);
    s.ovl.appendChild(e); setTimeout(() => e.remove(), type === 'burst' ? 950 : type === 'tears' ? 3850 : 2700);
    SND.sfx(type === 'love' ? 'heart' : 'pop');
    if (type === 'burst' || type === 'rage') anim(id, 'jolt'); else if (type === 'gloom' || type === 'nervous' || type === 'tears') anim(id, 'sink');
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
  // 대사가 대사창을 넘치면 글자를 한두 단계 줄인다(글자 크기 설정이 클 때 긴 대사 대비)
  function fitText(d, txt, text) {
    txt.classList.remove('long', 'long2'); txt.textContent = text;
    const cs = getComputedStyle(d), room = d.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) + 4;
    if (txt.scrollHeight > room) { txt.classList.add('long'); if (txt.scrollHeight > room) txt.classList.add('long2'); }
    txt.textContent = '';
  }
  const KEY_SFX = [[/찰칵/, 'shutter'], [/똑똑/, 'knock'], [/딩동|띵동/, 'ding'], [/짝짝/, 'applause'], [/건배|짠!/, 'clink'], [/두근/, 'heartbeat'], [/딸랑/, 'chime'], [/한숨/, 'sigh'], [/지이잉|위이잉|진동이 울/, 'vibrate']];
  async function say(o) {
    const d = $('#dlg'), txt = $('#dlg-text'), text = fmt(addrize(o.text, o.who)), c = CHARS[o.who];
    if (c && G && G.met && !G.met[o.who]) { G.met[o.who] = 1; if (G.phase !== 'interview') toast(`<img src="${facePath(o.who)}"><span>📒 수첩에 <b>${c.name}</b> 추가</span>`); }
    const rk = readKey(o), wasRead = READ.has(rk);
    if (!wasRead) { READ.add(rk); if (++readDirty > 30) readFlush(); }
    if (skip && !wasRead && !opt.skipAll) { skip = false; refreshHud(); toast('<span class="ico">⏸</span><span>처음 보는 대사라 <b>빨리 넘기기</b>를 멈췄어요</span>'); }
    d.classList.toggle('seen', wasRead);
    if (!fast()) { const ks = KEY_SFX.find(([re]) => re.test(text)); if (ks) SND.sfx(ks[1]); }   // v3.2 대사 속 소리 표현에 맞는 효과음
    d.classList.remove('hidden', 'done');
    d.classList.toggle('narr', !o.who && !o.name);
    d.classList.toggle('face', !!c);
    let name = '';
    if (c) { name = c.name; d.style.setProperty('--who', c.color); const f = $('#dlg-face'); const im = f.querySelector('img'); const lk = sprites[o.who] ? sprites[o.who].look : dress, p = bustPath(o.who, o.expr, lk); f.classList.toggle('dressed', c.outfits.includes(lk)); if (f.dataset.src !== p) { f.dataset.src = p; const rq = f.rq = (f.rq || 0) + 1; IMG.put(p, () => f.rq === rq && f.dataset.src === p, () => { const same = im.dataset.who === o.who; if (same && im.src && !fast()) { const old = im.cloneNode(); old.className = 'old'; f.appendChild(old); setTimeout(() => old.remove(), 420); } im.src = p; im.dataset.who = o.who; if (!same) { f.classList.remove('pop'); void f.offsetWidth; f.classList.add('pop'); } else { im.classList.remove('xin'); void im.offsetWidth; im.classList.add('xin'); } }, () => { im.removeAttribute('src'); im.dataset.who = ''; }); const md = $('#dlg-mood'); md.textContent = MOOD[o.expr] || ''; md.classList.remove('go'); void md.offsetWidth; if (md.textContent) md.classList.add('go'); } }
    else if (o.who === 'me') { name = G ? G.name : (s2Name || '신입'); d.style.setProperty('--who', '#ff6f91'); }
    else if (o.name) { name = o.name; d.style.setProperty('--who', '#5b6a8f'); }
    // 이름표: 위에 호감도 하트, 아래에 이름과 팀명 · 직급
    const nm = $('#dlg-name'); nm.textContent = '';
    if (name) {
      if (c && G && !s2Mode && !SPECIAL) { const h = hearts(G.aff[o.who]), i = document.createElement('i'); i.className = 'hp'; i.innerHTML = '<s>♥</s>'.repeat(h) + '<u>♥</u>'.repeat(5 - h); nm.appendChild(i); }
      const b = document.createElement('b'); b.textContent = name; nm.appendChild(b);
      const tr = c ? teamOf(c) + ' · ' + rankOf(c) : o.who === 'me' ? (s2Mode || SPECIAL === 'ex' || (SPECIAL === 'month' && G.regular) ? (s2Team || '기획전략팀') + ' · 사원' : '기획전략팀 · 수습사원') : '';
      if (tr) { const sm = document.createElement('small'); sm.textContent = tr; nm.appendChild(sm); }
    }
    txt.classList.toggle('th', text[0] === '(');
    speaker(c ? o.who : (o.who === 'me' ? null : undefined));
    if (c && sprites[o.who] && sprites[o.who].expr !== o.expr) { sprites[o.who].expr = o.expr; mood(o.who, o.expr); if (!fast()) { if (MOOD_ACT[o.expr]) anim(o.who, MOOD_ACT[o.expr]); if (AURA_BY_EXPR[o.expr]) aura(o.who, AURA_BY_EXPR[o.expr]); } }
    logs.push({ n: name, t: text, w: o.who, e: o.expr }); if (logs.length > 160) logs.shift();
    fitText(d, txt, text);
    typing = true; skipType = false;
    const step = 1000 / opt.cps;
    for (let i = 1; i <= text.length; i++) {
      if (skipType || fast()) break;
      txt.textContent = text.slice(0, i);
      if (i % 3 === 0) { if (typeof LoveVN !== 'undefined') LoveVN.tick(o.who); else SND.sfx('tick'); }
      await sleep(/[.,!?…~]/.test(text[i - 1]) ? step * 3 : step);
    }
    txt.textContent = text; typing = false; d.classList.add('done'); if (typeof LoveVN !== 'undefined') LoveVN.lined(o, txt, text);
    for (const k in sprites) sprites[k].el.classList.remove('talk');   // 말이 끝나면 들썩임도 멈춘다
    await advance(text.length);
    SND.sfx('click');
  }
  function toast(html, cls = '') { const t = document.createElement('div'); t.className = 'toast ' + cls; t.innerHTML = html; $('#toasts').appendChild(t); setTimeout(() => t.remove(), 2700); }
  // ── 호칭 변화(v2.9.2): 호감도가 ADDR_AT 을 넘으면 그 사람이 나를 부르는 말이 바뀐다(한 번 바뀌면 되돌아가지 않음) ──
  const hasBat = w => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c < 11172 && c % 28 !== 0; };
  const givenName = () => { const n = G.name; return /^[가-힣]{3,4}$/.test(n) ? n.slice(1) : n; };
  const JOSA = [['이에요', '예요'], ['이어서', '여서'], ['이었', '였'], ['이니까', '니까'], ['이랑', '랑'], ['이야', '야'], ['이라', '라'], ['이지', '지'], ['이', '가'], ['은', '는'], ['을', '를'], ['과', '와']];
  const JOSA_RE = JOSA.flat().sort((a, b) => b.length - a.length).join('|');
  const addrOf = (id, tier) => { const r = ADDR[id] && ADDR[id][0]; if (!r) return ''; const g = givenName(); return fmt(r[tier].replace('{given}', g).replace('{ya}', hasBat(g) ? '아' : '야')); };
  function addrize(t, id) {
    if (!G || !ADDR[id]) return t;
    const tier = G.ended === id ? 2 : ((G.addr || {})[id] || 0); if (!tier) return t;
    const g = givenName();
    for (const r of ADDR[id]) {
      const to = fmt(r[tier].replace('{given}', g).replace('{ya}', hasBat(g) ? '아' : '야'));
      if (r[3] === 'voc') { if (to !== r[0]) t = t.replace(/(^|[\s…「,(])신입(?=[.,])/g, (m, p) => p + to); continue; }
      if (to === fmt(r[0])) continue;
      const esc = r[0].replace(/[{}]/g, '\\$&');
      t = t.replace(new RegExp(esc + '(' + JOSA_RE + ')?', 'g'), (m, j) => { if (!j) return to; const pr = JOSA.find(x => x.includes(j)); return to + (hasBat(to) ? pr[0] : pr[1]); });
    }
    return t;
  }
  function addrCheck(id) {
    if (!ADDR[id]) return;
    G.addr = G.addr || {};
    const now = G.aff[id] >= ADDR_AT[1] ? 2 : G.aff[id] >= ADDR_AT[0] ? 1 : 0, was = G.addr[id] || 0;
    if (now <= was) return;
    G.addr[id] = now;
    const msg = ADDR_SAY[id][now - 1]; if (!msg) return;
    setTimeout(() => toast(`<img src="${facePath(id, 'happy')}"><span>💬 ${CHARS[id].name}: ${msg.replace('{a}', '<b>' + addrOf(id, now) + '</b>')}</span>`, 'addr'), 700);
  }
  // ── 업적(v2.9.2): 앨범에 남는다. 상황이 바뀔 때마다 확인하고, 처음 달성하면 알림 ──
  function achCheck() {
    if (typeof ACH === 'undefined' || SPECIAL === 'replay') return;
    const al = album(); al.ach = al.ach || {}; let got = 0;
    for (const a of ACH) { if (al.ach[a.k]) continue; let ok = false; try { ok = a.ok(G, al); } catch (e) { ok = false; }
      if (ok) { al.ach[a.k] = new Date().toISOString().slice(0, 10); got++; setTimeout(() => { toast(`<span class="ico">${a.ic}</span><span>🏆 업적 달성 · <b>${a.t}</b></span>`, 'ach'); SND.sfx('fanfare'); }, 900 + got * 700); } }
    if (got) store(ALBUM_KEY, al);
  }
  const cntUp = k => { G.cnt = G.cnt || {}; G.cnt[k] = (G.cnt[k] || 0) + 1; };
  // 낱말 뒤 조사를 받침에 맞게: withJ('메루 씨', '이랑') → '메루 씨랑'
  const withJ = (w, j) => { const pr = JOSA.find(x => x.includes(j)); return pr ? w + (hasBat(w) ? pr[0] : pr[1]) : w + j; };
  // 가로로 긴 줄(톡 칩 · 스토리)을 마우스 휠로 옆으로 넘긴다
  const sideWheel = el => { if (el) el.addEventListener('wheel', e => { if (el.scrollWidth <= el.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; const x = el.scrollLeft; el.scrollLeft += e.deltaY; if (el.scrollLeft !== x) e.preventDefault(); }, { passive: false }); };
  const putWord = (t, token, w) => t.replace(new RegExp(token.replace(/[{}]/g, '\\$&') + '(' + JOSA_RE + ')?', 'g'), (m, j) => (j ? withJ(w, j) : w));
  // ── 질투 이벤트(v2.9.3): id 와 이야기한 뒤, 나를 꽤 좋아하는 다른 동료(b)가 그 장면을 본다 ──
  // 고르기: 셋이 함께 / b를 따라간다 / id 곁에 남는다. 결과는 다음에 b를 만났을 때 한마디로 돌아온다
  async function jealousy(id) {
    if (typeof JEAL === 'undefined' || !JEAL[id] || G.today._jeal || G.day < 4 || (G.jealDay !== undefined && G.day - G.jealDay < 3) || G.aff[id] < 20 || Math.random() > JEAL_P) return null;
    G.jeal = G.jeal || {};
    const cand = CHAR_IDS.filter(b => b !== id && JEAL[b] && !away(b) && G.aff[b] >= JEAL_NEED && !G.jeal[b + '>' + id]).sort((x, y) => G.aff[y] - G.aff[x]);
    if (!cand.length) return null;
    const b = cand[0], A = JNAME[id], B = JNAME[b], J = JEAL[b], JA = JEAL[id];
    G.today._jeal = 1; G.jealDay = G.day; cntUp('jeal');
    const line = (who, l, other) => sayLine(who, other ? putWord(l, '{other}', other) : l);
    show(id, 'left'); await sleep(250);
    await narr(pickVar('jealin', JEAL_IN));
    show(b, 'right'); await sleep(350); emote(b, '!'); SND.sfx('shock');
    await line(b, pickVar('jsee.' + b, J.see), A);
    emote(id, 'sweat'); await line(id, JA.caught);
    emote(b, 'anger');
    const c = await ask(`${CHARS[b].name}의 표정이 미묘하다. 어떻게 할까?`, [`🤝 「${B}도 같이 가요!」`, `🏃 ${CHARS[b].name} 쪽으로 간다`, `🙇 「지금은 ${withJ(A, '이랑')} 이야기 중이라서요」`]);
    G.jeal[b + '>' + id] = c + 1; (G.jealAfter = G.jealAfter || {})[b] = c;
    if (c === 0) {
      await say({ who: 'me', text: `${B}도 같이 가요! 셋이면 더 재밌잖아요.` });
      await line(b, J.both); emote(b, 'music'); emote(id, 'music'); fx(['sparkle']);
      addAff(b, 2); addAff(id, 1); cntUp('jealBoth');
      await narr('(셋이 나란히 걸었다. 어색함은 몇 걸음 만에 웃음소리에 묻혔다.)');
    } else if (c === 1) {
      await say({ who: 'me', text: `${withJ(A, '이랑')}은 다음에 마저 얘기해요. 잠깐만요, ${B}!` });
      await line(id, JA.left); emote(id, 'tear'); hide(id); await sleep(300);
      show(b, 'center'); await line(b, J.won); emote(b, 'heart'); fx(['hearts']);
      addAff(b, 5); addAff(id, -3);
    } else {
      await say({ who: 'me', text: `미안해요, ${B}. 지금은 ${withJ(A, '이랑')} 이야기하던 중이라서요.` });
      await line(b, J.sulk); emote(b, 'dots'); hide(b); await sleep(300);
      show(id, 'center'); await line(id, JA.kept); emote(id, 'heart');
      addAff(id, 4); addAff(b, -3);
    }
    return c === 1 ? b : id;
  }
  // 질투 다음에 그 사람을 처음 만나면, 지난 일을 한마디 꺼낸다
  async function jealousyAfter(id) {
    const a = (G.jealAfter || {})[id]; if (a === undefined || !JEAL[id]) return;
    delete G.jealAfter[id];
    await sayLine(id, JEAL[id].after[a]); emote(id, a === 2 ? 'dots' : 'heart'); if (a === 2) addAff(id, 1);
  }
  // ── 수습 중간 면담(v2.9.5, 대본의 @mid): 이투가 지금까지를 짚어 주고, 남은 2주 목표를 정한다. 목표는 수습 평가 날 지부장이 확인한다 ──
  const MID_NAME = { work: '일로 인정받기', people: '모두와 가까워지기', heart: '한 사람에게 마음 전하기' };
  async function midReview() {
    if (typeof MID_GOAL === 'undefined') return;
    const hob = Object.keys(G.hob || {}).length, proj = (G.work + hob * 2) * (TOTAL_DAYS - 1) / Math.max(1, G.day);
    await sayLine('itwo', MID_PACE[proj >= GRADE.S ? 'S' : proj >= GRADE.A ? 'A' : 'B']);
    await sayLine('itwo', MID_HOB[hob >= 4 ? 0 : 1].replace('{n}', hob));
    const low = CHAR_IDS.filter(id => id !== 'itwo' && G.aff[id] < 15).sort((a, b) => G.aff[a] - G.aff[b])[0];
    if (low) await sayLine('itwo', putWord(MID_HINT, '{who}', JNAME[low]));
    const top = CHAR_IDS.slice().sort((a, b) => G.aff[b] - G.aff[a])[0];
    if (G.aff[top] >= 15) {
      const mine = top === 'itwo', opts = mine ? MID_SEEN_ME_ANS : MID_SEEN_ANS;
      emote('itwo', mine ? 'blush' : 'idea');
      await sayLine('itwo', mine ? MID_SEEN_ME : putWord(MID_SEEN, '{who}', JNAME[top]));
      const c = await ask('뭐라고 대답할까?', opts.map(o => `「${o[0]}」`));
      await say({ who: 'me', text: opts[c][0] }); await sayLine('itwo', opts[c][1]); addAff('itwo', opts[c][2]);
    }
    await sayLine('itwo', 'smile|마지막으로, 남은 2주 목표를 하나 정해 볼까요? 평가 날 지부장님이 이 기록을 보세요.');
    const ks = Object.keys(MID_GOAL), k = ks[await ask('남은 2주, 내 목표는?', ks.map(x => MID_GOAL[x][0]))];
    await say({ who: 'me', text: MID_GOAL[k][0].replace(/^\S+ 「|」$/g, '') });
    await sayLine('itwo', MID_GOAL[k][1]);
    G.mid = { goal: k, w: G.work };
    toast(`<span class="ico">📝</span><span>남은 2주 목표 · <b>${MID_NAME[k]}</b> (달력에 표시)</span>`); SND.sfx('stamp');
  }
  const midKept = () => { const m = G.mid; if (!m) return false;
    if (m.goal === 'work') return G.work - m.w >= MID_KEEP.work;
    if (m.goal === 'people') return CHAR_IDS.filter(id => G.aff[id] >= 30).length >= MID_KEEP.people;
    return CHAR_IDS.some(id => G.aff[id] >= MID_KEEP.heart); };
  const midNow = () => { const m = G.mid; if (!m) return '';
    return m.goal === 'work' ? `업무 +${G.work - m.w} / +${MID_KEEP.work}` : m.goal === 'people' ? `호감도 30 이상 ${CHAR_IDS.filter(id => G.aff[id] >= 30).length} / ${MID_KEEP.people}명` : `가장 가까운 사람 ${Math.min(MID_KEEP.heart, Math.max(...CHAR_IDS.map(id => G.aff[id])))} / ${MID_KEEP.heart}`; };
  // ── 사내 익명 게시판 「지력 대나무숲」 소문(v2.9.5): 누군가와 꽤 가까워진 어느 아침, 둘 이야기가 게시판에 올라온다(한 달에 한 번) ──
  function rumorBoard([title, body], cmts, when = '오늘 07:12') {
    const cm = cmts || RUMOR_CMT.slice().sort(() => Math.random() - .5).slice(0, 3 + Math.floor(Math.random() * 2));
    return modal(`<div class="board"><div class="bh">🎋 지력 대나무숲 <small>사내 익명 게시판 · ${when} · 익명</small></div><h4>${fmt(title)}</h4><p>${fmt(body)}</p>
      <div class="bm">👁 ${(cmts ? 1500 : 312) + Math.floor(Math.random() * 200)} · ♥ ${40 + Math.floor(Math.random() * 60)} · 💬 ${cm.length}</div><ul>${cm.map((t, i) => `<li><b>익명${i * 3 + 2}</b>${t}</li>`).join('')}</ul></div>
      <div class="row"><button class="btn" data-close>휴대폰 내려놓기</button></div>`, null, false);
  }
  async function rumor() {
    if (typeof RUMOR === 'undefined' || G.flags.rumor || G.day < RUMOR_DAYS[0] || G.day > RUMOR_DAYS[1] || isWk() || Math.random() > RUMOR_P) return;
    const id = CHAR_IDS.filter(i => RUMOR[i] && G.aff[i] >= RUMOR_NEED).sort((a, b) => G.aff[b] - G.aff[a])[0];
    if (!id) return;
    G.flags.rumor = id; G.today._ev = 1; cntUp('rumor');
    const R = RUMOR[id], [tw, tl] = RUMOR_TELL.find(t => t[0] !== id);
    SND.bgm('calm'); await setBg('office', 'day', 'cut'); await fadeIn();
    await narr('(출근하자마자 사무실 공기가 이상하다. 다들 휴대폰을 보다가, 나와 눈이 마주치면 화면을 엎는다.)');
    show(tw, 'center'); await sleep(200); emote(tw, '!'); SND.sfx('shock');
    await sayLine(tw, tl);
    hide(tw); $('#dlg').classList.add('hidden'); SND.sfx('notify');
    await rumorBoard(R.post);
    await narr('(…얼굴이 뜨거워졌다. 그때, 하필이면—)');
    show(id, 'center'); await sleep(300); emote(id, 'sweat');
    await sayLine(id, R.react);
    const said = ['소문은 소문일 뿐이에요. 신경 쓰지 마세요.', '…소문이 사실이면, 안 되나요?', '글쓴이부터 같이 찾아봐요.'];
    const c = await ask(`${withJ(CHARS[id].name, '이')} 내 대답을 기다린다. 뭐라고 할까?`, ['🙅 「' + said[0] + '」', '💗 「' + said[1] + '」', '🔍 「' + said[2] + '」']);
    await say({ who: 'me', text: said[c] });
    await sayLine(id, [R.deny, R.yes, R.hunt][c]);
    if (c === 1) { emote(id, 'heart'); fx(['hearts']); SND.sfx('heart'); addAff(id, 6); }
    else if (c === 2) { emote(id, 'music'); addAff(id, 3); }
    else { emote(id, 'dots'); addAff(id, -1); }
    G.rumorPick = c;
    await sleep(300); hide(id); await narr(RUMOR_END[c]);
    await fadeOut(); endScene();
  }
  // 소문의 주인공과 엔딩을 맞으면, 그날 밤 대나무숲에 후기 글이 올라온다(v2.9.6)
  async function rumorAfter(id) {
    await setBg('home', 'night', 'cut'); await fadeIn();
    await narr('(그날 밤. 집에 돌아와 휴대폰을 켜자, 사내 게시판 알림이 99개를 넘어 있었다.)');
    $('#dlg').classList.add('hidden'); SND.sfx('notify');
    await rumorBoard(RUMOR_AFTER.post.map(t => putWord(t, '{team}', id === 'gpt' ? '지부장실' : teamOf(CHARS[id]))), RUMOR_AFTER.cmt, '오늘 23:41');
    await narr(RUMOR_AFTER.end[G.rumorPick === 1 ? 1 : 0]);
    await fadeOut(); endScene();
  }
  // ── 아픈 날(v3.0): 아침에 연차 소식 → 하루 종일 없음 → 퇴근길에 죽 · 메시지 · 그냥 두기 → 다음 날 첫 만남에 한마디 ──
  async function sickStart() {
    if (typeof SICK === 'undefined' || G.sick || G.today._ev || G.day < SICK_DAYS[0] || G.day > SICK_DAYS[1] || WD(G.day) > 3 || CAL[G.day] || Math.random() > SICK_P) return;
    const id = CHAR_IDS.filter(i => SICK[i] && G.aff[i] >= SICK_NEED).sort((a, b) => G.aff[b] - G.aff[a])[0]; if (!id) return;
    G.sick = { id, day: G.day, how: -1 }; G.today._ev = 1;
    const [tw, tl] = SICK_TELL.find(t => t[0] !== id);
    SND.bgm('calm'); await setBg('office', 'day', 'cut'); await fadeIn();
    await narr(`(아침 9시. ${CHARS[id].name} 자리가 비어 있다. 모니터도 꺼져 있다.)`);
    show(tw, 'center'); await sleep(200); await sayLine(tw, putWord(tl, '{who}', JNAME[id]));
    for (const a of G.appts) if (a.id === id && a.day === G.day && !a.off) { a.off = 1; toast(`<span class="ico">🤒</span><span>${withJ(CHARS[id].name, '과')}의 약속은 <b>다음으로</b></span>`); }
    hide(tw); await narr('(빈 의자가 유난히 커 보인다. 오늘은 하루 종일 마주칠 일이 없겠다.)');
    await fadeOut(); endScene();
  }
  async function sickEve() {
    const id = G.sick.id, nm = CHARS[id].name, cost = 8000;
    SND.bgm('sad'); await setBg('street', 'eve', 'cut'); await fadeIn();
    await narr(`(퇴근길. 오늘 하루, ${nm} 자리는 끝내 비어 있었다.)`);
    const opts = [...(G.money >= cost ? [['p', `🍲 죽이랑 감기약을 문 앞으로 배달시킨다 (${won(cost)})`]] : []), ['t', '💬 「푹 쉬세요. 내일 봐요」 메시지만 보낸다'], ['n', '괜히 부담 줄까 봐 그냥 둔다']];
    const k = opts[await ask(`${nm}에게 뭔가 해 줄까?`, opts.map(o => o[1]))][0];
    if (k === 'p') {
      addMoney(-cost); await narr('(죽집 앱으로 전복죽과 감기약, 이온 음료를 주문했다. 요청 사항: 「문 앞에 두고 벨 한 번만 눌러 주세요」.)');
      await narr('(40분 뒤, 휴대폰이 울렸다.)');
      await phone(['open', id]);
      for (const line of SICK[id].porridge.split('\n')) await msg({ a: [id], rest: id + ' ' + line });
      await msg({ a: ['me'], rest: 'me 따뜻할 때 드세요. 내일은 안 아프기예요.' });
      await phone(['close']); addAff(id, 6); cntUp('porridge'); G.sick.how = 0;
    } else if (k === 't') {
      await phone(['open', id]); await msg({ a: ['me'], rest: 'me 많이 아파요? 푹 쉬세요. 내일 봐요.' });
      for (const line of SICK[id].text.split('\n')) await msg({ a: [id], rest: id + ' ' + line });
      await phone(['close']); addAff(id, 2); G.sick.how = 1;
    } else { await narr('(휴대폰을 꺼냈다가 다시 넣었다. …괜찮겠지.)'); G.sick.how = 2; }
    achCheck(); await fadeOut(); endScene();
  }
  async function sickAfter(id) {
    const sk = G.sick; if (typeof SICK === 'undefined' || !sk || sk.id !== id || sk.day >= G.day || sk.after) return;
    sk.after = 1; const h = sk.how < 0 ? 2 : sk.how;
    await sayLine(id, SICK[id].back[h]); emote(id, h === 2 ? 'sweat' : 'heart'); if (h === 0) addAff(id, 1);
  }
  // ── 「누가 남긴 쪽지?」(v3.1): 아침 책상 위 이름 없는 포스트잇 → 단서 두 개로 후보 넷 중 주인을 맞힌다 ──
  function noteHtml2(N) {
    return `<div class="pnote${N.g ? ' green' : ''}">${N.t.split('\n').map(l => `<p>${l}</p>`).join('')}</div><ul class="clue">${N.c.map(c => `<li>🔎 ${c}</li>`).join('')}</ul>`;
  }
  async function postit() {
    if (typeof NOTE === 'undefined' || G.today._ev || G.day < NOTE_DAYS[0] || G.day > NOTE_DAYS[1] || WD(G.day) < 1 || WD(G.day) > 4 || (CAL[G.day] && CAL[G.day].am && !/^int/.test(CAL[G.day].am))) return;
    const done = G.notes || []; if (done.length >= NOTE_MAX || (done.length && G.day - done[done.length - 1].day < 4) || Math.random() > NOTE_P) return;
    const pool = CHAR_IDS.filter(i => NOTE[i] && G.aff[i] >= NOTE_NEED && !away(i) && !done.some(n => n.id === i)); if (!pool.length) return;
    const w = pool[Math.floor(Math.random() * pool.length)], N = NOTE[w];
    const shuf = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
    const others = CHAR_IDS.filter(i => i !== w && !away(i)), met = shuf(others.filter(i => G.aff[i] >= 5)), rest = shuf(others.filter(i => G.aff[i] < 5));
    const cands = shuf([w, ...[...met, ...rest].slice(0, 3)]);
    G.today._ev = 1; G.notes = [...done, { id: w, day: G.day, ok: 0 }];
    { const al = album(); (al.notes = al.notes || {})[w] = 1; store(ALBUM_KEY, al); }
    SND.bgm('calm'); await setBg('office', 'day', 'cut'); await fadeIn();
    await narr('(출근해서 자리에 앉으니, 모니터 한가운데에 포스트잇 한 장이 붙어 있다. 이름은 없다.)');
    $('#dlg').classList.add('hidden');
    await modal(`<h3>📝 누가 남긴 쪽지일까?<small>모니터에 붙어 있던 포스트잇</small></h3>${noteHtml2(N)}<div class="row"><button class="btn" data-close>범인을 찾아보자</button></div>`);
    const g = await pickChar(cands, '쪽지의 주인은?', '한 번만 고를 수 있어요', `<div class="pnote-re"><span>「${N.t.replace('\n', ' ')}」</span>${N.c.map(c => `<em>🔎 ${c}</em>`).join('')}</div>`);
    await narr(`(점심 무렵, ${CHARS[g].name}에게 슬쩍 포스트잇을 보여 주었다.)`);
    show(g, 'center'); await sleep(200);
    if (g === w) {
      emote(w, 'heart'); await sayLine(w, N.hit); addAff(w, 4); cntUp('noteHit'); G.notes[G.notes.length - 1].ok = 1; SND.sfx('heart');
      const nm = CHARS[w].name, r = await ask('답장 쪽지를 써 볼까?', ['📝 「덕분에 힘났어요. 고마워요」', '📝 「다음엔 이름도 써 주세요 :)」', '웃으면서 넘어간다']);
      if (r === 0) { addAff(w, 2); await narr(`(퇴근 전에 ${nm}의 모니터에 몰래 붙여 두었다. 다음 날 아침, 내 쪽지는 ${nm}의 모니터 한가운데로 자리를 옮겨 있었다.)`); }
      else if (r === 1) { addAff(w, 2); emote(w, 'sweat'); await narr(`(${nm}${hasBat(nm) ? '은' : '는'} 쪽지를 읽더니 귀가 빨개진 채 모니터 뒤로 숨었다.)`); }
      await narr('(받은 포스트잇은 내 수첩 맨 앞장에 붙여 두었다.)');
    } else {
      emote(g, '?'); await sayLine(g, NOTE[g].miss); hide(g);
      await narr(`(오후, ${CHARS[w].name} 자리를 지나다가 같은 ${N.g ? '연두색' : '노란'} 포스트잇 묶음을 봤다. 맨 위 장에 내 이름을 쓰다 지운 자국이 있었다.)`);
      await narr(`(…${CHARS[w].name}${hasBat(CHARS[w].name) ? '이었' : '였'}구나. 모르는 척해 두기로 했다.)`); addAff(w, 1);
    }
    achCheck(); await fadeOut(); endScene();
  }
  // ── 「지력 위클리」 창간호(v2.9.9, 대본 @weekly): 이번 회차의 기록으로 기사를 채운 사내 소식지. 한 번 만들면 G.weekly 에 남아 휴대폰에서 다시 본다 ──
  function weeklyBuild() {
    const top = CHAR_IDS.slice().sort((a, b) => G.aff[b] - G.aff[a])[0];
    const ph = (G.reel || []).filter(r => /ill_/.test(r[0]) && !/ill_news/.test(r[0])), pick = ph.length > 3 ? [ph[0], ph[Math.floor(ph.length / 2)], ph[ph.length - 1]] : ph;
    return { name: G.name, work: G.work, met: CHAR_IDS.filter(id => G.aff[id] >= 10).length, hob: Object.keys(G.hob || {}).filter(id => HOBBY[id]),
      photos: pick, rumor: G.flags.rumor && RUMOR[G.flags.rumor] ? RUMOR[G.flags.rumor].post[0] : '', snack: !!(G.cnt || {}).snack, mom: !!G.flags.mom,
      bday: Object.entries(BIRTHDAY).map(([d, id]) => [+d, id]), quote: G.aff[top] >= 10 ? top : '', bits: WEEKLY_BITS.slice().sort(() => Math.random() - .5).slice(0, 2), notes: (G.notes || []).length };
  }
  function weeklyHtml(w) {
    const art = (h, b, cls = '') => `<article class="${cls}"><h5>${h}</h5>${b}</article>`;
    return `<div class="weekly"><header><small>지력상사 사내 소식지 · 제1호 · 4월 26일 월요일</small><h2>지력 위클리</h2><div class="ed">편집 · 기획전략팀 수습사원 ${w.name}</div></header>
      <div class="lead"><h4>창립 20주년, 우리가 보낸 4월</h4><p>벚꽃 피크닉부터 볼링 대회, 로비 플리마켓까지. 한 달 사이 지력상사에는 행사도, 웃음도, 소문도 많았다. 이번 창간호는 그 4월의 기록이다.</p></div>
      <div class="cols">
      ${art('🌱 이달의 신입', `<p>기획전략팀 <b>${w.name}</b> 수습사원. 입사 한 달 만에 ${w.met ? `동료 <b>${w.met}명</b>과 가까워졌고,` : '아직 낯을 가리는 중이지만,'} 업무 점수 <b>${w.work}점</b>을 쌓았다. 이번 호의 편집장이기도 하다.</p>`)}
      ${w.quote ? art('🎤 동료가 본 편집장', `<p class="q">「${WEEKLY_Q[w.quote]}」</p><p class="by">— ${CHARS[w.quote].role.split(' · ')[0]} ${CHARS[w.quote].name}</p>`) : ''}
      ${w.photos.length ? art('📸 4월의 장면', `<div class="ph">${w.photos.map(p => `<figure><img src="${ap(p[0])}" alt=""><figcaption>4/${p[1] + 1} ${p[2]}</figcaption></figure>`).join('')}</div>`, 'wide') : ''}
      ${art('🔍 사원 탐구 — 퇴근 후의 동료들', w.hob.length ? `<ul>${w.hob.map(id => `<li><b>${CHARS[id].name}</b> ${HOBBY[id].h}</li>`).join('')}</ul>` : '<p>취재 중… 퇴근 후의 동료들을 아직 만나지 못했다. 다음 호에 계속.</p>')}
      ${w.rumor ? art('🎋 대나무숲 이달의 인기글', `<p>「${w.rumor}」 — 조회 수가 직원 수의 세 배를 넘겼다. 편집부는 이 글에 대해 <b>논평하지 않기로</b> 했다.</p>`) : ''}
      ${w.snack ? art('🍰 미담', `<p>첫 월급으로 팀 전체에 마카롱을 돌린 수습사원이 있다. 편집부는 이 사람이 누구인지 <b>밝히지 않기로</b> 했다. (편집장 요청)</p>`) : w.mom ? art('💐 미담', '<p>첫 월급으로 부모님께 꽃을 보낸 수습사원이 있다는 제보. 화장실에서 눈가를 닦는 모습이 목격되었다.</p>') : ''}
      ${art('🎂 4월의 생일', `<p>${w.bday.map(([d, id]) => `${CHARS[id].name} (4/${d + 1})`).join(' · ')}<br><small>생일 축하는 미리미리. 운영팀 목츄리 제공.</small></p>`)}
      ${art('📌 단신', (w.notes ? `<p>기획전략팀 수습사원의 모니터에 주인 없는 포스트잇이 ${w.notes > 1 ? '두 번이나 ' : ''}붙었다는 제보. 총무팀은 「포스트잇은 비품이니 아껴 써 달라」고만 전했다.</p>` : '') + w.bits.slice(0, w.notes ? 1 : 2).map(b => `<p>${b}</p>`).join(''))}
      </div></div>`;
  }
  async function weekly() {
    if (typeof WEEKLY_Q === 'undefined') return;
    if (!G.weekly) G.weekly = weeklyBuild();
    $('#dlg').classList.add('hidden'); SND.sfx('page');
    await modal(`<div class="scroll">${weeklyHtml(G.weekly)}</div><div class="row"><button class="btn" data-close>소식지 덮기</button></div>`, null, false);
    achCheck();
  }
  // ── 첫 월급날(v2.9.8): 급여 명세서를 보고, 이번 달 용돈을 어디에 쓸지 고른다 ──
  async function payday() {
    G.flags.pay = 1; await setBg('home', 'day', 'cut'); await fadeIn();
    SND.sfx('notify'); await narr('(아침 7시 58분. 머리맡 휴대폰이 짧게 울렸다. 「입금 · 지력상사」.)');
    $('#dlg').classList.add('hidden');
    const slip = PAY_SLIP.map(x => x[0] === '야근 수당' ? [x[0], (G.ot || 0) * 45000] : x), net = slip.reduce((a, x) => a + x[1], 0);
    const auto = PAY_AUTO.map((x, i) => i === PAY_AUTO.length - 1 ? [x[0], net - PAY_AUTO.slice(0, -1).reduce((a, y) => a + y[1], 0) - PAY_POCKET] : x);
    const wn = v => `${v < 0 ? '−' : ''}${Math.abs(v).toLocaleString()}원`;
    await modal(`<h3>💳 4월 급여 명세서<small>지력상사 · 기획전략팀 수습사원 ${G.name}</small></h3><div class="slip"><table>${slip.map(([k, v]) => `<tr><td>${k}${k === '야근 수당' ? ` <small>(${G.ot || 0}회)</small>` : ''}</td><td class="${v < 0 ? 'minus' : ''}">${wn(v)}</td></tr>`).join('')}<tr class="sum"><td>실수령액</td><td>${wn(net)}</td></tr></table>
      <div class="auto"><b>🔁 자동 이체</b>${auto.map(([k, v]) => `<span>${k} <i>${wn(v)}</i></span>`).join('')}</div><p class="pocket">남은 돈 중 <b>${wn(PAY_POCKET)}</b>을 이번 달 용돈으로 지갑에 넣었다</p></div><div class="row"><button class="btn" data-close>확인</button></div>`, null, false);
    addMoney(PAY_POCKET); achCheck();
    await narr('(첫 월급. 통장에 찍힌 숫자보다 「지력상사」라는 입금자명이 더 실감 난다.)');
    const c = await ask('이번 달 용돈, 어디에 먼저 써 볼까?', PAY_USE.map(u => u[0] + (u[1] ? ` (${won(u[1])})` : '')));
    const u = PAY_USE[c]; if (u[1]) addMoney(-u[1]);
    if (c === 0) {
      await narr(u[2]); await fadeOut(); await setBg('pantry', 'day', 'cut'); await fadeIn();
      await narr('(출근하자마자 탕비실 테이블에 상자를 올려 두었다. 「첫 월급 기념 · 기획전략팀 수습」 포스트잇과 함께.)');
      const who = Object.keys(PAY_SNACK).sort((a, b) => G.aff[b] - G.aff[a]).slice(0, 2);
      show(who[0], 'left'); show(who[1], 'right'); await sleep(250);
      for (const id of who) { emote(id, 'heart'); await sayLine(id, PAY_SNACK[id]); addAff(id, 3); }
      for (const id of CHAR_IDS) if (!who.includes(id)) G.aff[id] = Math.min(NEED.end, G.aff[id] + 1);
      toast('<span class="ico">🍰</span><span>팀 모두의 호감도 <b>+1</b></span>'); cntUp('snack');
    } else if (c === 1) {
      await narr(u[2]); await narr('(점심 무렵 답장이 왔다.)');
      for (const t of PAY_MOM) await narr(t);
      await narr('(…회사 화장실에서 잠깐 눈가를 닦았다. 첫 월급은 이런 맛이구나.)'); G.flags.mom = 1;
    } else if (c === 2) {
      const ids = CHAR_IDS.filter(id => G.aff[id] > 0 || G.met[id]);
      $('#dlg').classList.add('hidden');
      const id = await pickChar(ids.length ? ids : CHAR_IDS, '💌 누구에게 줄까?', '첫 월급으로 산 작은 선물 · 호감도가 크게 오릅니다');
      const to = id || ids[0] || 'mok';
      await fadeOut(); await setBg('office', 'day', 'cut'); await fadeIn();
      await narr('(출근하자마자, 포장한 작은 상자를 책상 위에 살짝 올려 두었다.)');
      show(to, 'center'); await sleep(250); emote(to, '!');
      await sayLine(to, PAY_GIFT[to]); emote(to, 'heart'); fx(['hearts']); addAff(to, 6);
    } else await narr(u[2]);
    await fadeOut(); endScene();
  }
  // ── 마음 결재 서류(v2.9.7): 창립기념일 전날 밤에 쓰고(letterWrite), 고백 엔딩에서 건네 도장을 받는다(대본 @letter → letterGive) ──
  function docHtml(L, to, form) {
    const radio = (name, list, cur) => list.map((t, i) => `<label class="opt"><input type="radio" name="${name}" value="${i}"${i === cur ? ' checked' : ''}><span>${t}</span></label>`).join('');
    const photos = form ? (G.reel || []).slice(-8).reverse() : [], nm = (L && L.name) || G.name;
    return `<div class="apdoc"><div class="dtop"><b>결 재 서 류</b><table><tr><th>기안</th><th>결재</th></tr><tr><td><i class="sg">${nm}</i></td><td class="stampbox">${to ? (L && L.ok ? `<span class="stamp"><b>승인</b><small>${CHARS[to].name}</small></span>` : '') : '<small>내일 밤<br>직접 전달</small>'}</td></tr></table></div>
      <dl><dt>문서 번호</dt><dd>지력-0430-♥-001</dd><dt>기안자</dt><dd>기획전략팀 수습사원 ${nm}</dd><dt>수신</dt><dd>${to ? `<b>${CHARS[to].name}</b> (${CHARS[to].role})` : '<span class="blank">(비워 둠 · 내일 정하기)</span>'}</dd>
      <dt>제목</dt><dd><b>마음 결재 요청의 건</b></dd>
      <dt>사유</dt><dd>${form ? radio('r', LETTER_R, 1) : LETTER_R[L.r]}</dd>
      <dt>기간</dt><dd>${form ? radio('p', LETTER_P, 0) : LETTER_P[L.p]}</dd>
      <dt>첨부</dt><dd>${form ? `<select id="ld-a"><option value="">없음</option>${photos.map(p => `<option value="${p[0]}|${p[2]}">📷 ${p[2]} (4월 ${p[1] + 1}일)</option>`).join('')}</select>` : L.a ? `<span class="att"><img src="${ap(L.a.split('|')[0])}" alt="">사진 1매 · ${L.a.split('|')[1]}</span>` : '없음'}</dd></dl>
      <p class="foot">위와 같이 마음의 결재를 요청합니다.</p></div>`;
  }
  async function letterWrite() {
    await setBg('home', 'night', 'cut'); await fadeIn();
    await narr('(불을 끄려다 책상 위에 눈이 갔다. 리허설 때 남은 빈 결재 서류 한 장.)');
    await narr('(…내일이 창립기념일이다. 말로 하기 어려운 건, 이 회사에서는 서류로 올린다.)');
    if (await ask('마음 결재 서류를 써 볼까?', ['✍ 써 본다', '오늘은 그냥 잔다']) === 1) { await narr('(서류를 서랍에 넣었다. 내일의 나에게 맡기자.)'); await fadeOut(); endScene(); return; }
    $('#dlg').classList.add('hidden');
    const L = await modal(`<h3>✍ 마음 결재 서류<small>수신인은 비워 두세요. 내일 밤, 건넬 사람이 정해지면 그때 채워집니다</small></h3><div class="scroll">${docHtml(null, null, true)}</div><div class="row"><button class="btn" data-sign>✍ 서명하고 접어 두기</button></div>`,
      (m, done) => { m.querySelector('[data-sign]').onclick = () => done({ r: +(m.querySelector('input[name=r]:checked') || { value: 1 }).value, p: +(m.querySelector('input[name=p]:checked') || { value: 0 }).value, a: m.querySelector('#ld-a').value }); }, false);
    G.letter = L; SND.sfx('page');
    await narr('(서류를 반으로 접어 내일 입을 재킷 안주머니에 넣었다. 심장이 서류보다 먼저 결재를 기다리고 있다.)');
    await fadeOut(); endScene();
  }
  async function letterGive(id) {
    const L = G && G.letter; if (!L || typeof LETTER_OK === 'undefined') return;
    if (!sprites[id]) { show(id, 'center'); await sleep(250); }
    await narr('(…아, 그리고. 안주머니에서 접어 둔 종이 한 장을 꺼냈다. 어젯밤에 쓴 서류다.)');
    await say({ who: 'me', text: '이것도… 결재 부탁드려요. 정식으로요.' });
    emote(id, '!'); $('#dlg').classList.add('hidden');
    await modal(`<h3>📨 마음 결재 요청의 건</h3><div class="scroll">${docHtml(L, id, false)}</div><div class="row"><button class="btn" data-ok>✋ ${CHARS[id].name}에게 건넨다</button></div>`, (m, done) => {
      const b = m.querySelector('[data-ok]');
      b.onclick = () => {
        if (b.dataset.st) return done(1);
        b.dataset.st = 1; const box = m.querySelector('.stampbox');
        box.innerHTML = `<span class="stamp"><b>승인</b><small>${CHARS[id].name}</small></span>`; SND.sfx('stamp'); FX.burst && FX.burst(640, 300);
        b.textContent = '💗 결재 완료';
      };
    }, false);
    G.letterOk = id;
    { const al = album(); (al.letters = al.letters || {})[id] = { r: L.r, p: L.p, a: L.a, name: G.name, ok: 1, at: new Date().toISOString().slice(0, 10) }; store(ALBUM_KEY, al); }
    achCheck();
    await sayLine(id, LETTER_OK[id].replace('{r}', LETTER_R[L.r]).replace('{p}', LETTER_P[L.p]));
    emote(id, 'love'); fx(['hearts']);
  }
  // ── 휴대폰 사진첩(v2.9.3): 이번 4월에 본 컷·히든 컷·단체 사진을 날짜별로 모아 본다 ──
  function openGallery() {
    if (!G) return;
    const list = (G.reel || []).map((r, i) => ({ src: ap(r[0]), day: r[1], t: r[2], i }));
    const days = [...new Set(list.map(r => r.day))].sort((a, b) => (b ?? -1) - (a ?? -1));
    const dl = d => (d == null ? '날짜 모름' : `4월 ${d + 1}일 ${DAY_NAMES[WD(d)]}`);
    const grid = () => list.length ? days.map(d => `<div class="gday">${dl(d)}</div><div class="ggrid">${list.filter(r => r.day === d).reverse().map(r => `<button data-g="${r.i}" style="background-image:url(${r.src})" title="${fmt(r.t || '')}"></button>`).join('')}</div>`).join('') : '<div class="gnone">📷<br>아직 사진이 없어요<br><small>이야기 속 특별한 순간이 여기에 모여요</small></div>';
    const head = `<div class="gtop"><b>📷 사진첩</b><small>이번 4월 · ${list.length}장</small></div>`;
    return modal(`<div class="gal">${head}<div class="gscroll">${grid()}</div></div>`, (m, done) => {
      const sheet = m.querySelector('.sheet'); sheet.classList.add('galsheet');
      const view = i => {
        const r = list[i]; if (!r) return;
        sheet.innerHTML = `<button class="x" data-close>✕</button><div class="gal gview">${head}<div class="gpic" style="background-image:url(${r.src})"></div><div class="gcap"><b>${fmt(r.t || '')}</b><span>${dl(r.day)}</span></div><div class="gnav"><button class="btn sub" data-gv="${i - 1}"${i > 0 ? '' : ' disabled'}>◀ 이전</button><button class="btn sub" data-back>목록</button><button class="btn sub" data-gv="${i + 1}"${i < list.length - 1 ? '' : ' disabled'}>다음 ▶</button></div></div>`;
        sheet.querySelectorAll('[data-gv]').forEach(b => { b.onclick = () => view(+b.dataset.gv); });
        sheet.querySelector('[data-back]').onclick = () => { sheet.innerHTML = `<button class="x" data-close>✕</button><div class="gal">${head}<div class="gscroll">${grid()}</div></div>`; wire(); };
      };
      const wire = () => sheet.querySelectorAll('[data-g]').forEach(b => { b.onclick = () => view(+b.dataset.g); });
      wire();
    });
  }
  function secretCheck(id) {
    if (typeof SECRET === 'undefined' || !SECRET[id] || G.aff[id] < NOTE_LV.secret || (G.sec = G.sec || {})[id]) return;
    G.sec[id] = 1; const al = album(); (al.secret = al.secret || {})[id] = 1; store(ALBUM_KEY, al);
    setTimeout(() => toast(`<span class="ico">📷</span><span>${CHARS[id].name}의 <b>시크릿 사진</b>이 수첩에 열렸어요</span>`), 900);
  }
  const secretView = id => modal(`<h3>📷 ${SECRET[id].t}<small>${CHARS[id].name} · 시크릿 사진</small></h3><div class="secph"><img src="${ap(`img/cg/sec_${id}.webp`)}" alt=""></div><p class="seccap">${fmt(SECRET[id].c)}</p><div class="row"><button class="btn" data-close>닫기</button></div>`);
  // ── v5.0 R2 「관계 결재」: 연애감정(G.aff)·우정(fr)·업무신뢰(tr)을 따로 센다.
  //    관계 방향은 4월 15일부터 수첩에서 정하고(미정·연애 희망·친구·직장관계 / 지피티는 친구·직장관계만),
  //    연애는 마지막 날 상대가 마음을 받아 주는 장면(<id>_end)에서만 확정된다. 기존 G.aff·G.ev·앨범은 건드리지 않는다.
  const REL_LABEL = { undecided: '미정', romance: '연애', friendship: '친구', workplace: '직장관계', team: '자기 성장' };
  const REL_ICON = { undecided: '🧭', romance: '💗', friendship: '🤝', workplace: '💼', team: '🌱' };
  const REL_WORK_BG = ['office', 'meeting', 'copy', 'server', 'chief', 'studio', 'lobby', 'hall', 'elevator', 'cafeteria', 'pantry'];
  const REL_NEED = { fr: 20, tr: 20, work: 8 }, REL_DIR_DAY = 14;
  let relSkip = 0, s2Mode = false, s2Name = null, s2Team = null;   // s2Team: v6.1 5월에 고른 부서
  const relTypesOf = id => id === 'gpt' ? ['friendship', 'workplace'] : ['romance', 'friendship', 'workplace'];
  function relState() {
    const r = G.relationshipR2 || (G.relationshipR2 = { type: 'undecided', characterId: null, meters: {}, confirmedBySceneId: null, agreed: false, locked: false, relationshipRevision: 0, log: [] });
    r.meters = r.meters || {}; r.log = r.log || []; return r;
  }
  const relM = id => (G && G.relationshipR2 && G.relationshipR2.meters[id]) || { fr: 0, tr: 0 };
  // 업무 시간(평일 낮)·회사 안에서 가까워지면 업무신뢰, 퇴근 후·주말·바깥이면 우정. 연애 이야기 장면·데이트는 어느 쪽에도 넣지 않는다
  function relMeter(id, n) {
    if (!G || n <= 0 || relSkip || G.phase === 'interview' || dress === 'date' || romcgKey) return;
    const k = !isWk() && G.slot < 2 && REL_WORK_BG.includes(String(curBg || '').split('/')[0]) ? 'tr' : 'fr';
    const r = relState(), m = r.meters[id] = r.meters[id] || { fr: 0, tr: 0 }; m[k] += n;
  }
  function relRow(id) {
    if (!G || G.day < REL_DIR_DAY) return G && G.day >= 7 ? '<div class="relrow lk">🧭 관계 방향 — 4월 15일부터 정할 수 있어요</div>' : '';
    const r = relState(), t = r.characterId === id ? r.type : 'undecided', m = relM(id);
    return `<button type="button" class="relrow${t !== 'undecided' ? ' set' : ''}" data-rel="${id}"><b>${REL_ICON[t]} 관계 방향: ${t === 'romance' ? '연애 희망' : REL_LABEL[t]}</b><span>${id === 'gpt' ? '' : `💗 연애감정 ${G.aff[id]} · `}🤝 우정 ${m.fr} · 💼 업무신뢰 ${m.tr}</span></button>`;
  }
  async function relDirPick(id) {
    const r = relState(), c = CHARS[id], cur = r.characterId === id ? r.type : 'undecided';
    if (r.locked) { toast('<span class="ico">🔒</span><span>이번 회차의 관계는 이미 <b>결재</b>됐어요</span>'); return; }
    const desc = { romance: '연애 감정을 키워 가는 방향이에요. 연애는 마지막 날 상대가 마음을 받아 줄 때만 확정돼요.', friendship: '퇴근 후 취미와 모임을 함께하는 친구로 가까워져요. 연애 성공·실패로 평가하지 않아요.', workplace: '업무 속에서 서로를 믿는 동료·멘토로 가까워져요. 사적인 만남을 강요하지 않아요.' };
    const val = { romance: `💗 연애감정 ${G.aff[id]}`, friendship: `🤝 우정 ${relM(id).fr}`, workplace: `💼 업무신뢰 ${relM(id).tr}` };
    const pick = await modal(`<h3>🧭 ${c.name} — 관계 방향<small>한 회차의 메인 관계는 한 사람 · 한 가지예요. 다른 동료와의 업무·친구 교류는 그대로 할 수 있어요</small></h3>
      <div class="reldir">${relTypesOf(id).map(k => `<button type="button" class="rd-${k}${cur === k ? ' on' : ''}" data-t="${k}"><b>${REL_ICON[k]} ${k === 'romance' ? '연애 희망' : REL_LABEL[k]}</b><small>${desc[k]}</small><em>${val[k]}</em></button>`).join('')}
      <button type="button" class="rd-undecided${cur === 'undecided' ? ' on' : ''}" data-t="undecided"><b>🧭 아직 정하지 않음</b><small>마지막 날까지 열어 둡니다.</small></button></div>`,
      (m, done) => m.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => done(b.dataset.t); }));
    if (!pick || pick === cur) return;
    if (pick !== 'undecided' && r.characterId && r.characterId !== id && r.type !== 'undecided'
      && !confirm(`지금 메인 관계는 ${CHARS[r.characterId].name} · ${r.type === 'romance' ? '연애 희망' : REL_LABEL[r.type]}이에요.\n이 방향을 내려놓고 ${c.name} 쪽으로 바꿀까요? (지난 기록과 앨범은 그대로 남아요)`)) return;
    if (r.characterId && r.type !== 'undecided' && (pick === 'undecided' ? r.characterId === id : true)) r.log.push({ day: G.day, characterId: r.characterId, type: r.type, ev: 'release' });
    if (pick === 'undecided') { if (r.characterId === id) { r.characterId = null; r.type = 'undecided'; } }
    else { r.characterId = id; r.type = pick; r.log.push({ day: G.day, characterId: id, type: pick, ev: 'set' }); }
    r.agreed = false; r.confirmedBySceneId = null; r.relationshipRevision++; save();
    toast(`<img src="${facePath(id)}"><span>관계 방향 <b>${pick === 'undecided' ? '미정' : pick === 'romance' ? '연애 희망' : REL_LABEL[pick]}</b></span>`);
  }
  function addAff(id, n) {
    if (!CHARS[id] || !n || SPECIAL === 'replay') return;
    G.aff[id] = Math.max(0, G.aff[id] + n); G.today[id] = (G.today[id] || 0) + n; relMeter(id, n);
    addrCheck(id); secretCheck(id); achCheck();
    toast(`<img src="${facePath(id, n > 0 ? 'happy' : 'worry')}"><span>${CHARS[id].name} <b>${n > 0 ? '♥ +' + n : '♡ ' + n}</b></span>`, n < 0 ? 'minus' : '');
    if (n > 0) { SND.sfx('heart'); const s = sprites[id]; FX.burst(s ? 1280 * s.pos / 100 : 640, 260, 'heart', 6 + n * 2); } else SND.sfx('down');
  }
  function addItem(k, n = 1) { if (!ITEMS[k] || SPECIAL === 'replay') return; G.items[k] = (G.items[k] || 0) + n; if (n > 0) { toast(`<span class="ico">${ITEMS[k].icon}</span><span>${ITEMS[k].name} <b>획득</b></span>`); SND.sfx('pop'); } }
  function applyEff(list) {
    for (const e of list) {
      let m = e.match(/^([a-z]+)([+-]\d+)$/);
      if (m) { addAff(m[1], parseInt(m[2], 10)); continue; }
      m = e.match(/^item:(\w+)$/); if (m) { addItem(m[1]); continue; }
      m = e.match(/^flag:(\w+)$/); if (m) { G.flags[m[1]] = 1; continue; }
      m = e.match(/^tr:(dil|warm|wit)([+-]\d+)$/); if (m && SPECIAL !== 'replay') addTr(m[1], parseInt(m[2], 10), true);
    }
  }
  async function choose(o) {
    skip = false; refreshHud();
    const box = $('#choices');
    box.style.zIndex = phoneOpen ? 47 : ''; box.classList.toggle('phone', phoneOpen);
    const opts = SPECIAL === 'replay' ? o.opts : o.opts.filter(needOk), badge = p => { const n = needOf(p); return n && typeof STYLE !== 'undefined' ? `<em class="nd" style="--c:${STYLE[n[0]].color}">${STYLE[n[0]].ic} ${STYLE[n[0]].name}</em>` : ''; };
    box.innerHTML = (o.q ? `<div class="q">${fmt(o.q)}</div>` : '<div class="q"></div>') + opts.map((p, i) => `<button data-i="${i}" class="${needOf(p) ? 'need' : ''}${typeof LoveVN !== 'undefined' && LoveVN.optSeen(p) ? ' was' : ''}">${badge(p)}${fmt(p.text)}</button>`).join('');
    box.classList.add('on'); $('#dlg').classList.remove('done');
    const i = await new Promise(r => { box.onclick = e => { const b = e.target.closest('button'); if (b) r(+b.dataset.i); }; choiceKey = r; });
    choiceKey = null; box.classList.remove('on'); box.innerHTML = ''; SND.sfx('choice');
    logs.push({ n: '▶ 선택', t: fmt(opts[i].text) }); if (typeof LoveVN !== 'undefined') LoveVN.optMark(opts[i]);
    applyEff(opts[i].eff);
    await runOps(opts[i].ops);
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
    if (a[0] === 'group') reelAdd(src, '열한 명의 단체 사진');
    box.className = a[0] === 'group' ? 'wide' : '';
    box.innerHTML = `<div class="back" style="background-image:url(${ap(src)})"></div><div class="main"><img src="${ap(src)}" alt=""></div><div class="glow"></div>`;
    void box.offsetWidth; box.classList.add('on'); fx(['flash', 'pink']); SND.sfx('whoosh');
    await sleep(fast() ? 50 : 900);
  }
  // 컷신 일러스트: 화면 가득 그림 + 위아래 검은 띠 + 자막식 대사. 그림 파일이 아직 없으면 조용히 건너뛴다
  const illOn = name => CG_IMG.includes('ill_' + name) && !!STILLS[name];
  // 이번 회차에 본 컷을 본 순서대로 모아 둔다 → 엔딩 뒤 「4월의 앨범」(albumReel)이 이 순서로 흘려 보낸다
  function reelAdd(src, t) { if (!G || !G.aff || SPECIAL === 'replay') return; G.reel = G.reel || []; if (!G.reel.some(r => r[0] === src)) G.reel.push([src, G.day, t]); }
  // v4.5: @ill <이름> [움직임] [효과] — 움직임 zoom·pan·rise·breathe, 효과는 그림 위에 뜨는 입자(그림이 내려가면 같이 꺼짐)
  const ILL_MOVE = ['zoom', 'pan', 'rise', 'breathe'];
  const ILL_FX = { petal: 'sakura', bokeh: 'bokeh', firefly: 'firefly', dust: 'dust', notes: 'notes', stars: 'stars', rain: 'rain', snow: 'snow', steam: 'steam', leaves: 'leaves' };
  let illFx = null;
  const calmMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function illFxOff() { if (illFx) FX.off(illFx); illFx = null; $('#stage').classList.remove('illfx'); }
  async function ill(a) {
    const box = $('#cg'), st = $('#stage');
    if ((a[0] === 'off' || !a[0]) && romcgKey) return;
    if (a[0] === 'off' || !a[0]) { illFxOff(); if (!st.classList.contains('cine')) return; st.classList.remove('cine'); box.classList.remove('on'); await sleep(fast() ? 50 : 700); box.innerHTML = ''; box.className = ''; return; }
    if (romcgKey) return;   // v4.6 로맨스 CG가 떠 있으면 그 장면의 일러스트는 건너뛴다(@romcg off 가 정리)
    const name = a[0]; if (!illOn(name)) return;
    const src = ap(`img/cg/ill_${name}.webp`); if (name.startsWith('af_') && ($('#cg .pic') || { style: {} }).style.backgroundImage?.includes(src)) return;   // 히든 장면: 이미 떠 있는 그림이면 그대로
    await picWait(src, true);
    const al = album(), first = !al.ills[name]; al.ills[name] = 1; store(ALBUM_KEY, al);
    reelAdd(`img/cg/ill_${name}.webp`, STILLS[name].t); achCheck();
    $('#dlg').classList.add('hidden');
    const mv = ILL_MOVE.includes(a[1]) ? a[1] : '', fx = ILL_FX[a[2]] || ILL_FX[a[1]] || null;
    box.className = 'ill' + (STILLS[name].hd ? ' hd' : mv ? ' mv-' + mv : ''); box.innerHTML = `<div class="pic" style="background-image:url(${src})"></div>${mv ? '<div class="shine"></div>' : ''}<div class="vig"></div><div class="bar t"></div><div class="bar b"></div><div class="ttl">🎬 ${fmt(STILLS[name].t)}</div>`;
    illFxOff();
    if (fx && !calmMotion() && !FX.has(fx)) { illFx = fx; FX.on(fx); st.classList.add('illfx'); }
    void box.offsetWidth; box.classList.add('on'); st.classList.add('cine'); SND.sfx('whoosh');
    await sleep(fast() ? 50 : 1500);
    if (first) toast('<span class="ico">🎬</span><span>컷신 <b>앨범</b>에 보관</span>');
  }
  // v6.0 @kiss <그림>: 키스 연출. 마주 보던 그림(a) → 눈을 감고 다가오는 그림(b) → 내 눈꺼풀이 감김 → 어둠 속 온기 → 주인공과 둘이 함께 있는 그림(c, 1인칭 예외). c가 없으면 다시 a
  // 그림이 아직 없으면 눈꺼풀 연출만 나온다. 움직임 줄이기 설정이면 눈꺼풀·확대 없이 그림만 바뀐다
  async function kissAnim(host, a, b, quick, c, under) {
    const w = ms => sleep(quick ? 30 : ms), calm = calmMotion(), el = document.createElement('div');
    el.className = 'kissfx' + (calm ? ' calm' : '');
    el.innerHTML = (b ? `<div class="k ka" style="background-image:url(${a})"></div><div class="k kb" style="background-image:url(${b})"></div>` : '') + (b && c ? `<div class="kc" style="background-image:url(${c})"></div>` : '') + '<div class="kg"></div><i class="lid"></i><div class="kw"></div>';
    host.appendChild(el); void el.offsetWidth; el.classList.add('on'); SND.sfx('heartbeat');
    await w(900); el.classList.add('near'); await w(1500); SND.sfx('heartbeat'); await w(1500);
    el.classList.add('half'); await w(900); el.classList.remove('half'); await w(500);
    el.classList.add('shut'); SND.sfx('heartbeat'); await w(1300); el.classList.add('warm'); if (!quick) SND.sfx('sparkle'); await w(2100);
    if (b && c) { el.classList.add('pair'); await w(200); }   // 어두운 동안 두 사람 그림으로 바꿔 둔다
    el.classList.add('back'); el.classList.remove('shut', 'near'); await w(1500); el.classList.remove('warm'); await w(700);
    if (b && c) { SND.sfx('heartbeat'); await w(2600); }
    if (under) await under();
    el.classList.add('bye'); await w(700); el.remove();
  }
  async function kiss(name) {
    const st = $('#stage'), pair = name.replace(/_b$/, '_a'), two = name.replace(/_b$/, '_c'), raw = k => `img/cg/ill_${k}.webp`, src = k => ap(raw(k)), on = illOn(pair) && (illOn(name) || illOn(two)), near = illOn(name) ? name : pair, both = on && illOn(two);   // 눈 감은 그림이 없으면 마주 보는 그림을 이어 쓴다
    $('#dlg').classList.add('hidden');
    if (on) { await Promise.all([picWait(src(near), true), picWait(src(pair), true)]); if (near === name) { const al = album(); al.ills[name] = 1; store(ALBUM_KEY, al); reelAdd(raw(name), STILLS[name].t); } }
    if (both) { await picWait(src(two), true); const al = album(); al.ills[two] = 1; store(ALBUM_KEY, al); reelAdd(raw(two), STILLS[two].t); }
    // 두 사람 그림은 다음 @ill 이 나올 때까지 그대로 깔려 있다
    await kissAnim(st, src(pair), on && src(near), fast(), both && src(two), both && (async () => { const p = $('#cg .pic'), t = $('#cg .ttl'); if (p) p.style.backgroundImage = `url(${src(two)})`; if (t) t.textContent = '🎬 ' + STILLS[two].t; }));
  }
  // 히든 장면이 열리는 조건: 연애 결말을 맞은 그 사람과 주말 데이트를 했거나, 약속한 데이트를 지켰다
  const afterOn = id => typeof AFTER !== 'undefined' && !!AFTER[id] && !!SCENES['after_' + id] && !!G && (!!G.flags['date_' + id] || Object.keys((G.romanceV1 && G.romanceV1.receipts) || {}).some(k => k.includes('date_' + id + '_')));
  async function romEnd(id) {   // 엔딩 대본의 「한 달 뒤」 그림 앞에 그날 밤 장면을 끼운다. 대본 파일은 그대로 둔다
    const ops = SCENES[id + '_end'], i = ops.findIndex(o => o.op === 'ill' && (o.a || [])[0] === `end_${id}_b`);
    if (i < 0 || !afterOn(id)) return run(id + '_end');
    await preload([...assetsOf(ops)]); await runOps(ops.slice(0, i));
    await fadeOut(); hide('all'); FX.off('fireworks'); await fadeIn();
    await run('after_' + id);
    const al = album(); al.after = al.after || {}; al.after[id] = al.after[id] || stamp(); store(ALBUM_KEY, al);
    await fadeOut(); hide('all'); await fadeIn(); await runOps(ops.slice(i));
  }
  function afterAlbum(al) {
    if (typeof AFTER === 'undefined') return '';
    const x = al.after || {}, ks = Object.keys(AFTER);
    return `<h3 style="margin-top:18px">🌙 히든 · 파티가 끝난 뒤<small>${ks.filter(k => x[k]).length} / ${ks.length} · 주말 데이트를 한 사람과 연애 엔딩을 맞으면 열려요</small></h3><div class="reelbtns afters">${ks.map(k => x[k] ? `<button type="button" data-after="${k}"><img src="${facePath(k, 'flustered')}" alt=""><span><b>${AFTER[k].t}</b><small>${CHARS[k].name} · ${AFTER[k].at} · ▶ 다시 보기</small></span></button>` : `<button type="button" class="lock" disabled><span class="lk">🔒</span><span><b>???</b><small>${CHARS[k].name}</small></span></button>`).join('')}</div>`;
  }
  async function afterView(id) {   // 앨범 다시 보기: 그림과 눈꺼풀 연출만
    const st = $('#stage'), a = ap(`img/cg/ill_af_${id}_a.webp`), b = illOn(`af_${id}_b`) ? ap(`img/cg/ill_af_${id}_b.webp`) : a, c = ap(`img/cg/ill_af_${id}_c.webp`), on = illOn(`af_${id}_a`), both = on && illOn(`af_${id}_c`);
    if (both) await picWait(c, true);
    if (on) await Promise.all([picWait(a, true), picWait(b, true)]);
    const v = document.createElement('div'); v.className = 'afterview'; st.appendChild(v); await kissAnim(v, a, on && b, false, both && c); v.remove();
  }
  // v4.6: @romcg <키> [움직임] [효과] — 승인·등록된 로맨스 CG만(LoveRomanceCG.resolve). 파일이 없거나 못 읽으면 조용히 건너뛰고 원래 배경·스탠딩으로 진행
  let romcgKey = null, sceneGen = 0;
  const romcgSrc = k => typeof LoveRomanceCG === 'undefined' ? null : LoveRomanceCG.resolve(k);
  // LOVE_V511_S2CG 5월 우선 CG(1인칭, 아래 30%는 대사 자리). 원본은 src_sheets/cg_s2/, 게임용은 img/cg/<파일>.webp 새 파일
  const S2_CG = {
    s2_common_01: ['cg_s2_common_01', '새 사원증의 첫날'], s2_common_05: ['cg_s2_common_05', '첫 담당 프로젝트'],
    s2_common_20: ['cg_s2_common_20', '지력상사 협업의 날'], s2_common_31: ['cg_s2_common_31', '5월의 마지막 결재'],
    s2_gpt_29: ['cg_s2_gpt_29', '다음 세대의 선배'], s2_gpt__friendship_29: ['cg_s2_gpt_friendship_29', '다음 모임'],
    s2_mok_29: ['cg_s2_mok_29', '다음 큐는 우리 둘'], s2_mok__friendship_29: ['cg_s2_mok_friendship_29', '가벼운 약속'],
    s2_mok__workplace_29: ['cg_s2_mok_workplace_29', '최종 회고']
  };
  // v5.7 수습 놀이(@mini): 여름 놀이판을 같이 쓴다. 결과는 별 수만큼 업무 점수와 앨범 intern 칸에
  async function internPlay(key) {
    const p = typeof INTERN_PLAY !== 'undefined' && INTERN_PLAY[key]; if (!p || typeof LoveSummer === 'undefined' || !LoveSummer.board) return;
    $('#dlg').classList.add('hidden');
    const r = await LoveSummer.board(p, { modal }); if (!r) return;
    const al = album(); al.intern = al.intern || {}; const first = !al.intern[key]; al.intern[key] = Math.max(al.intern[key] || 0, r.star); store(ALBUM_KEY, al);
    if (r.star >= 3) fx(['sparkle']);
    await narr(r.text); addWork(r.star);
    toast(`<span class="ico">${p.ic}</span><span>수습 배지 <b>${p.name}</b> ${'★'.repeat(r.star)}${'☆'.repeat(3 - r.star)}${first ? '' : ' · 이미 있어요'}</span>`);
  }
  const internAlbum = al => typeof INTERN_PLAY === 'undefined' ? '' : `<h3 style="margin-top:18px">🎖 수습 배지<small>${Object.keys(INTERN_PLAY).filter(k => (al.intern || {})[k]).length} / ${Object.keys(INTERN_PLAY).length} · 4월의 짧은 놀이에서 모아요</small></h3><div class="achs">${Object.entries(INTERN_PLAY).map(([k, p]) => { const v = (al.intern || {})[k]; return `<div class="${v ? 'on' : ''}"><i>${v ? p.ic : '🔒'}</i><b>${v ? p.name : '???'}</b><span>${v ? '★'.repeat(v) + '☆'.repeat(3 - v) : '아직 못 해 본 놀이'}</span></div>`; }).join('')}</div>`;
  async function s2cg(id) {
    if (!id) return romcg(['off']);
    const c = S2_CG[id] || (typeof LoveSummer !== 'undefined' && LoveSummer.cg(id)); if (!c) return false;
    const box = $('#cg'), st = $('#stage'), src0 = 'img/cg/' + c[0] + '.webp', src = ap(src0), gen = sceneGen;
    const got = await picWait(src); if (!got || gen !== sceneGen) return false;
    const al = album(); al.s2cg = al.s2cg || {}; const first = !al.s2cg[id]; al.s2cg[id] = 1; store(ALBUM_KEY, al);
    if (got === 'late') return false;   // 그림이 너무 늦으면 앨범에만 남기고 이야기를 잇는다
    reelAdd(src0, c[1]); romcgKey = 's2:' + id;
    $('#dlg').classList.add('hidden');
    box.className = 'ill romcg ' + (c[3] ? 'hd' : 'mv-breathe'); box.innerHTML = `<div class="pic" style="background-image:url(${src})"></div><div class="shine"></div><div class="vig"></div><div class="bar t"></div><div class="bar b"></div><div class="ttl">📷 ${fmt(c[1])}</div>`;
    illFxOff(); if (c[2] && !calmMotion()) { if (!FX.has(c[2])) { illFx = c[2]; FX.on(c[2]); } st.classList.add('illfx'); }   // LOVE_V55 비 · 반딧불이 등이 그림 위에서 움직인다
    void box.offsetWidth; box.classList.add('on'); st.classList.add('cine'); SND.sfx('whoosh');
    await sleep(fast() ? 50 : 1500);
    if (first) toast(`<span class="ico">📷</span><span>${/^s3/.test(id) ? 6 : 5}월 CG <b>앨범</b>에 보관</span>`);
    return true;
  }
  async function romcg(a) {
    const box = $('#cg'), st = $('#stage');
    if (a[0] === 'off' || !a[0]) { if (!romcgKey) return; romcgKey = null; illFxOff(); st.classList.remove('cine'); box.classList.remove('on'); await sleep(fast() ? 50 : 700); if (!romcgKey) { box.innerHTML = ''; box.className = ''; } return; }
    const key = a[0], src0 = romcgSrc(key), src = ap(src0); if (!src) return;
    const gen = sceneGen, got = await picWait(src); if (!got || gen !== sceneGen) return;
    const al = album(); al.romcg = al.romcg || {}; const first = !al.romcg[key]; al.romcg[key] = 1; store(ALBUM_KEY, al);
    if (got === 'late') return;
    reelAdd(src0, LoveRomanceCG.title(key)); romcgKey = key;
    $('#dlg').classList.add('hidden');
    const mv = ILL_MOVE.includes(a[1]) ? a[1] : '', fx = ILL_FX[a[2]] || ILL_FX[a[1]] || null;
    box.className = 'ill romcg' + (mv ? ' mv-' + mv : ''); box.innerHTML = `<div class="pic" style="background-image:url(${src})"></div>${mv ? '<div class="shine"></div>' : ''}<div class="vig"></div><div class="bar t"></div><div class="bar b"></div><div class="ttl">💗 ${fmt(LoveRomanceCG.title(key))}</div>`;
    illFxOff(); if (fx && !calmMotion() && !FX.has(fx)) { illFx = fx; FX.on(fx); st.classList.add('illfx'); }
    void box.offsetWidth; box.classList.add('on'); st.classList.add('cine'); SND.sfx('whoosh');
    await sleep(fast() ? 50 : 1500);
    if (first) toast('<span class="ico">💗</span><span>로맨스 CG <b>앨범</b>에 보관</span>');
  }
  // UI 숨기기: 그림만 보고 싶을 때 (H 키 · 마우스 오른쪽 · 👁 단추). 아무 입력이나 다시 누르면 돌아온다
  const uiHidden = () => $('#stage').classList.contains('hideui');
  function hideUi(on) { $('#stage').classList.toggle('hideui', on); }
  async function card(big, sub = '', mini = '', hold = 1700) {
    const c = $('#card');
    c.className = $('#fade').classList.contains('on') ? 'top' : ''; c.innerHTML = `<div class="big">${fmt(big)}</div><div class="line"></div><div class="sub">${fmt(sub)}</div>${mini ? `<div class="mini">${fmt(mini)}</div>` : ''}`;
    void c.offsetWidth; c.classList.add('on'); SND.sfx('page');
    await Promise.race([sleep(fast() ? 300 : hold), waitInput()]); waiter = null;
    c.classList.add('bye'); await sleep(420); c.className = ''; c.innerHTML = '';
  }
  async function phone(a) {
    const p = $('#phone');
    if (a[0] === 'close') { p.classList.add('hidden'); p.innerHTML = ''; phoneOpen = false; return; }
    const grp = a[0] === 'group', id = grp ? a[1] : a[1], c = CHARS[id];
    phoneOpen = true; phoneGroup = grp; $('#dlg').classList.add('hidden');
    const head = grp ? `<div class="gf">${a.slice(1).map(x => `<img src="${facePath(x)}" alt="">`).join('')}</div><div>단체 대화방<small>${a.slice(1).map(x => CHARS[x].name).join(' · ')} · 나</small></div>` : `<img src="${facePath(id)}" alt=""><div>${c.name}<small>지력상사 메신저 · ${c.role}</small></div>`;
    p.innerHTML = `<div class="body"><div class="top">${head}</div><div class="msgs"></div><div class="hint">화면을 누르면 다음 메시지</div></div>`;
    p.classList.remove('hidden'); SND.sfx('vibrate');
    await sleep(fast() ? 50 : 500);
  }
  async function msg(o) {
    const box = $('#phone .msgs'); if (!box) return;
    const who = o.a[0], text = fmt(addrize(o.rest.slice(who.length).trim(), who)), me = who === 'me';
    if (!me && !fast()) { const t = document.createElement('div'); t.className = 'm typing'; t.textContent = '•••'; box.appendChild(t); box.scrollTop = box.scrollHeight; await sleep(520 + Math.min(700, text.length * 18)); t.remove(); }
    const m = document.createElement('div'); m.className = 'm' + (me ? ' me' : ''); m.textContent = text;
    if (phoneGroup && !me) { const n = document.createElement('small'); n.textContent = CHARS[who].name; m.prepend(n); } box.appendChild(m); box.scrollTop = box.scrollHeight;
    SND.sfx(me ? 'pop' : 'msg'); logs.push({ n: (me ? G.name : CHARS[who].name) + ' (메신저)', t: text });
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
      else if (o.op === 'cg' && (c || a[0] === 'group')) out.add(ap(cgPath(a)));
      else if ((o.op === 'ill' || o.op === 'kiss') && illOn(a[0])) out.add(ap(`img/cg/ill_${a[0]}.webp`));
      else if (o.op === 'romcg' && romcgSrc(a[0])) out.add(ap(romcgSrc(a[0])));
      else if (o.op === 'phone' && CHARS[a[1]]) out.add(facePath(a[1]));
      else if (o.op === 'choice') o.opts.forEach(p => assetsOf(p.ops, out, depth, st));
      else if (o.op === 'if') { assetsOf(o.a, out, depth, st); assetsOf(o.b, out, depth, st); }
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
    if (SPECIAL === 'replay' && LoveHub.skip(o)) return;   // v7.1
    switch (o.op) {
      case 'say': return say(o);
      case 'choice': return choose(o);
      case 'if': return runOps((SPECIAL === 'replay' ? LoveHub.branch(o, cond(o.cond)) : cond(o.cond)) ? o.a : o.b);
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
      case 'kiss': return kiss(a[0]);
      case 'romcg': return romcg(a);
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
      case 'grade': return grade();
      case 'mid': return midReview();
      case 'letter': return letterGive(a[0]);
      case 'weekly': return weekly();
      case 'mini': return internPlay(a[0]);
      case 'ring': ring(a); return sleep(fast() ? 0 : 320);
      case 'mailview': return mailView(a[0]);
      case 'idcard': return idCardGet();
      case 'tour': return guideApp(true);
      case 'work': addWork(parseInt(a[0], 10) || 1); return sleep(fast() ? 0 : 300);
      case 'money': addMoney(parseInt(a[0], 10) || 0); return sleep(fast() ? 0 : 300);
      case 'radio': return LoveRadio.op(a, o.rest);
      case 'chat': return LoveRadio.chat(o.rest);
      default: console.warn('모르는 명령:', o.op);
    }
  }
  function endScene() {
    romcgKey = null; sceneGen++; if (typeof LoveSummer !== 'undefined') LoveSummer.clear();
    if (typeof LoveRadio !== 'undefined') LoveRadio.off(true);
    dress = null; wxAmb = null; plAmb = null; illFxOff(); hide('all'); cut(['off']); $('#cg').classList.remove('on'); $('#cg').innerHTML = ''; $('#cg').className = ''; $('#stage').classList.remove('cine', 'hideui');
    FX.clear(true); ambient = null; $('#world').classList.remove('zoom', 'lvcome', 'lvnear'); $('#dim').className = ''; $('#dlg').classList.add('hidden');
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
      m.classList.toggle('zoomable', !!m.querySelector('.set, .help, .bak, .slots, .album, .note, .log, .log2, .look, .rom-box') || (!!m.querySelector('.s2gal') && !$('#s2:not(.hidden)')));   // v5.8 휴대폰에서 글씨를 키울 창
      const done = v => { busyModal = Math.max(0, busyModal - 1); m.classList.add('hidden'); m.innerHTML = ''; m.onclick = null; modalClose = null; SND.sfx('click'); res(v); };
      modalClose = closable ? () => done(null) : null;
      m.onclick = e => { if (e.target.closest('[data-close]') || (closable && e.target === m)) done(null); };
      if (wire) wire(m, done);
    });
  }
  let modalClose = null;
  function pickChar(ids, title, sub, extra = '') {
    return modal(`<h3>${title}<small>${sub || ''}</small></h3><div class="scroll"><div class="pick${ids.length < 5 ? ' few' : ''}">${ids.map(id => `<button data-id="${id}"><img src="${facePath(id)}" alt=""><b>${CHARS[id].name}</b>${CHARS[id].role}</button>`).join('')}</div></div>${extra}`,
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
    if (a >= need && G.day < EV_DAY[n]) return `다음 이야기: 4월 ${EV_DAY[n] + 1}일부터 · 평일 ${SLOT_NAMES[sl]} · ${placeName(loc)}`;
    return a >= need ? `다음 이야기: 평일 ${SLOT_NAMES[sl]} · ${placeName(loc)}` : `다음 이야기까지 호감도 ${need - a} 더 (대화·선물)`;
  }
  const metOf = id => !!(G.met[id] || G.talk[id] || G.aff[id] > 0);
  // 수첩 카드(v3.1): 만나야 나타나고, 호감도 NOTE_LV 에 따라 칸이 하나씩 열린다
  function noteCard(id) {
    const react = id => Object.keys(ACTS).filter(k => (k + '.' + id) in G.know).map(k => `<i class="${G.know[k + '.' + id] === 2 ? 'lk' : G.know[k + '.' + id] < 0 ? 'dk' : ''}">${ACTS[k].split(' ')[1]}</i>`).join('');
    const c = CHARS[id], a = G.aff[id], h = HOBBY[id], L = typeof NOTE_LV === 'undefined' ? {} : NOTE_LV;
    if (!metOf(id)) return `<div class="nc lockc"><div class="sil">?</div><div class="inf"><div class="n">???<small>아직 만나지 않은 동료</small></div><div class="tg">회사 어딘가에서 마주치면 수첩에 적혀요</div></div></div>`;
    const open = k => !(k in L) || a >= L[k], lk = k => `<i class="lk">🔒 호감도 ${L[k]}</i>`;
    const itemN = k => ITEMS[k] ? `${ITEMS[k].icon} ${ITEMS[k].name}` : k;
    const bd = Object.entries(BIRTHDAY).find(([, v]) => v === id), bday = bd ? `4월 ${+bd[0] + 1}일` : (typeof BDAY_ETC !== 'undefined' && BDAY_ETC[id]) || '';
    const hob = G.hob[id] ? '🎨 ' + h.h : G.mem && G.mem.hob[id] ? `🎨 <s class="mem">📝 ${h.h}</s> — 지난 회차 메모 · 퇴근 후 ${placeName(h.main)}에서 다시 확인` : open('hobby') ? `🎨 ${h.h} <small>— 들은 이야기 · 퇴근 후 ${placeName(h.main)}에서 직접 보면 취재 완료</small>` : `🎨 취미: ??? — 퇴근 후 ${placeName(h.main)}에서 마주치면 알 수 있을지도`;
    const row = (ic, t, k, v) => `<span><em>${ic} ${t}</em>${open(k) ? v : lk(k)}</span>`;
    const lvl = typeof CHAT_AT === 'undefined' ? 0 : chatLv(id), memo = typeof NOTE_MEMO !== 'undefined' && NOTE_MEMO[id] ? NOTE_MEMO[id][lvl] : '';
    return `<div class="nc" style="--c:${c.color}"><img src="${facePath(id, a >= NEED.ev3 ? 'happy' : 'smile')}" alt=""><div class="inf"><div class="n">${c.name}<small>${c.role}${open('age') ? ` · ${c.age}세` : ''}</small>${ADDR[id] ? `<em class="addr" title="나를 부르는 말 — 호감도 ${ADDR_AT[0]}, ${ADDR_AT[1]}에서 바뀌어요">💬 「${addrOf(id, (G.addr || {})[id] || 0)}」</em>` : ''}</div>
      <div class="tg">💭 ${c.tag}</div>
      <div class="pf">${row('📝', '소개', 'profile', c.profile)}${row('💗', '좋아하는 것', 'like', c.like.map(itemN).join(' · '))}${row('🎂', '생일', 'bday', bday)}${row('⭐', '최애', 'love', itemN(c.love))}</div>
      <div class="tg">${hob}</div>
      <div class="bar"><i style="width:${Math.min(100, a / NEED.end * 100)}%"></i></div><div class="st"><span>${nextHint(id)}</span><b>${'♥'.repeat(hearts(a))}${'♡'.repeat(5 - hearts(a))} ${a >= NEED.end ? 'MAX' : a}</b></div>
      ${react(id) ? `<div class="rc">반응 ${react(id)}</div>` : ''}<div class="fc">${FACTS[id].map((f, i) => ((G.facts || {})[id] || []).includes(i) ? `<i>${f}</i>` : memFact(id, i) ? `<i class="mem" title="지난 회차 메모">📝 ${f}</i>` : '<i class="lk">🔒 ???</i>').join('')}</div>
      ${memo ? `<div class="memo">✏️ ${memo}</div>` : ''}${relRow(id)}
      ${typeof SECRET !== 'undefined' && SECRET[id] ? (a >= L.secret ? `<button class="sec" data-sec="${id}">📷 시크릿 사진 「${SECRET[id].t}」</button>` : '<div class="seclk">📷 시크릿 사진 🔒 호감도 MAX</div>') : ''}</div></div>`;
  }
  function noteHtml() {
    const inv = Object.entries(G.items).filter(([, n]) => n > 0).map(([k, n]) => `<span>${ITEMS[k].icon} ${ITEMS[k].name} ×${n}</span>`).join('') + Object.entries(G.goods).filter(([, n]) => n > 0).map(([k, n]) => `<span>${GOODS[k].icon} ${GOODS[k].name} ×${n}</span>`).join('') || '<span>가방이 비어 있어요</span>';
    const sc = G.work + Object.keys(G.hob).length * 2, gr = sc >= GRADE.S ? 'S' : sc >= GRADE.A ? 'A' : 'B';
    return `<h3>📒 인사 수첩<small>${G.name} 사원의 비밀 메모 — 창립기념일까지 D-${TOTAL_DAYS - 1 - G.day}</small></h3>
      <div class="notetop"><span>💰 ${won(G.money)}</span><span>📈 업무 ${G.work}</span><span>🤝 만난 동료 ${CHAR_IDS.filter(metOf).length} / ${CHAR_IDS.length}</span><span>📰 취재(취미 알아낸 사람) ${Object.keys(G.hob).length} / ${CHAR_IDS.length}</span><span>수습 평가 예상 <b>${gr}</b></span>${apptsFrom(G.day).slice(0, 2).map(a => `<span>🤝 ${a.day === G.day ? '오늘' : `${a.day + 1}일`} ${a.kind === 'lunch' ? '점심' : '약속'}: ${CHARS[a.id].name}</span>`).join('')}</div>
      <div class="scroll"><div class="note">${[...CHAR_IDS.filter(metOf), ...CHAR_IDS.filter(i => !metOf(i))].map(noteCard).join('')}</div><div class="inv">🎁 가방: ${inv}</div></div>`;
  }
  const openNote = () => G && modal(noteHtml().replace('<div class="notetop">', (romanceBridge() ? '<button type="button" class="romance-entry-button" data-romance-panel>♥ 마음 수첩</button>' : '') + '<div class="notetop">'), (m, done) => {
    m.querySelectorAll('[data-sec]').forEach(b => { b.onclick = async () => { done(); await secretView(b.dataset.sec); openNote(); }; });
    m.querySelectorAll('[data-rel]').forEach(b => { b.onclick = async () => { done(); await relDirPick(b.dataset.rel); openNote(); }; });
    const b = m.querySelector('[data-romance-panel]');
    if (b) b.onclick = async () => { done(); await romanceBridge().openNotes(); openNote(); };
  });
  const openLog = () => typeof LoveVN !== 'undefined' ? LoveVN.log(logs) : modal(`<h3>📜 대화 기록</h3><div class="scroll"><div class="log">${logs.map(l => `<div>${l.n ? `<b>${l.n}</b>` : ''}${l.t}</div>`).join('') || '<div>아직 기록이 없어요</div>'}</div></div>`, m => { const s = m.querySelector('.scroll'); s.scrollTop = s.scrollHeight; });
  // 전체 화면(v2.9.4): 설정 단추 · F 키
  function toggleFs() { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => { if (matchMedia('(pointer: coarse)').matches && screen.orientation && screen.orientation.lock) return screen.orientation.lock('landscape'); }).catch(() => {}); } catch (e) { /* 지원 안 함 */ } }
  // 백업 · 복원(v2.9.4): 저장·슬롯·앨범·업적·읽은 대사를 글자 코드 하나로 묶어 옮긴다(브라우저 저장소가 지워져도 되살릴 수 있게)
  const BAK_KEYS = () => [SAVE_KEY, ALBUM_KEY, READ_KEY, OPT_KEY, ...['eve', 'mid', 1, 2, 3].map(SLOT_KEY)];
  const b64e = t => { const u = new TextEncoder().encode(t); let r = ''; for (let i = 0; i < u.length; i += 8192) r += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(r); };
  const b64d = t => new TextDecoder().decode(Uint8Array.from(atob(t), ch => ch.charCodeAt(0)));
  // v5.8: 5월 · 6월 · 휴대폰 · 번외 기록도 같은 코드에 담는다. 옛 코드에는 그 칸이 없으므로, 코드에 없는 5월 · 6월 · 번외 기록은 지우지 않고 그대로 둔다
  const BAK_EXTRA = { 'jr-love-s2-v2': '5월', 'jr-love-s2-v1': '이전 시즌 2', 'jr-love-v55-sidecar-v1': '휴대폰 · 6월', 'jr-love-chief-month-v1': '지부장의 한 달', 'jr-love-gpt-special-v1': '지부장님도 퇴근하겠습니다', 'jr-love-dept-v1': '5월 부서', 'jr-love-walk-v1': '5월 산책', 'jr-love-hair-v1': '산책 새 머리' };
  function bakWhat(d) {
    const out = [], sv = d[SAVE_KEY] && JSON.parse(d[SAVE_KEY]); if (sv) out.push('4월 진행(' + dayLabel(sv) + ')');
    const n = ['eve', 'mid', 1, 2, 3].filter(k => d[SLOT_KEY(k)]).length; if (n) out.push('저장 슬롯 ' + n + '개');
    const al = d[ALBUM_KEY] && JSON.parse(d[ALBUM_KEY]); if (al) out.push('앨범(엔딩 ' + Object.keys(al.ends || {}).length + ')');
    for (const k in BAK_EXTRA) if (d[k]) out.push(BAK_EXTRA[k]);
    return out;
  }
  // 코드 → 저장 값. 읽을 수 없거나 모르는 내용이면 아무것도 바꾸지 않도록 먼저 모두 검사한다
  function bakParse(code) {
    const t = String(code).trim().replace(/\s+/g, ''); if (!t.startsWith('JRLOVE1:')) throw new Error('prefix');
    const d = JSON.parse(b64d(t.slice(8))), ok = [...BAK_KEYS(), ...Object.keys(BAK_EXTRA)], out = {};
    if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Error('shape');
    for (const [k, v] of Object.entries(d)) if (ok.includes(k)) { if (typeof v !== 'string') throw new Error('value'); JSON.parse(v); out[k] = v; }
    if (!Object.keys(out).length) throw new Error('empty');
    const fake = k => ({ getItem: x => (x === k ? out[k] : null) });
    if (out['jr-love-s2-v2'] && typeof LoveSeason2R2 !== 'undefined') LoveSeason2R2.read(fake('jr-love-s2-v2'));
    if (out['jr-love-v55-sidecar-v1'] && typeof LoveLifeCore !== 'undefined') LoveLifeCore.read(fake('jr-love-v55-sidecar-v1'));
    if (out['jr-love-dept-v1'] && typeof LoveDept !== 'undefined') LoveDept.check(JSON.parse(out['jr-love-dept-v1']));
    if (out['jr-love-walk-v1'] && typeof LoveWalk !== 'undefined') LoveWalk.check(JSON.parse(out['jr-love-walk-v1']));
    if (out['jr-love-chief-month-v1'] && typeof LoveChiefCore !== 'undefined') LoveChiefCore.check(JSON.parse(out['jr-love-chief-month-v1']));
    return out;
  }
  function bakRestore(out) {   // 도중에 실패하면 원래대로 되돌린다
    const keys = [...BAK_KEYS(), ...Object.keys(BAK_EXTRA)], old = keys.map(k => [k, localStorage.getItem(k)]);
    try { for (const k of BAK_KEYS()) if (!(k in out)) localStorage.removeItem(k); for (const k in out) localStorage.setItem(k, out[k]); }
    catch (e) { for (const [k] of old) localStorage.removeItem(k); for (const [k, v] of old) if (v !== null) localStorage.setItem(k, v); throw e; }
  }
  function bakCode() { const data = {}; for (const k of [...BAK_KEYS(), ...Object.keys(BAK_EXTRA)]) { const v = localStorage.getItem(k); if (v) data[k] = v; } return { data, code: 'JRLOVE1:' + b64e(JSON.stringify(data)) }; }
  function openBackup() {
    readFlush(); if (G) save();
    let code = '', what = []; try { const c = bakCode(); code = c.code; what = bakWhat(c.data); } catch (e) { /* 아래 안내 */ }
    const file = (name, text) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
    const day = new Date().toISOString().slice(0, 10);
    return modal(`<h3>📦 백업 · 복원<small>4월 · 5월 · 6월 · 앨범 · 번외 기록을 코드 하나로 옮겨요</small></h3>
      <div class="scroll"><div class="bak"><p class="bk-what">${what.length ? '담긴 기록: ' + what.join(' · ') : '아직 담을 기록이 없어요'}</p><label>내 백업 코드 <small>(${Math.ceil(code.length / 1024)}KB)</small></label><textarea readonly id="bk-out">${code}</textarea>
      <div class="row"><button class="btn" data-bk="file">💾 파일로 받기</button><button class="btn sub" data-bk="copy">📋 복사하기</button></div>
      <label>백업 되살리기 <small>(파일을 고르거나 코드를 붙여 넣으세요)</small></label><textarea id="bk-in" placeholder="JRLOVE1: 로 시작하는 코드를 붙여 넣으세요"></textarea>
      <div class="row"><label class="btn sub bk-file">📂 파일 고르기<input type="file" accept=".txt,text/plain" hidden></label><button class="btn sub" data-bk="load">↩ 복원하기</button></div><p class="msg" id="bk-msg"></p></div></div>`, (m) => {
      const msg = t => { m.querySelector('#bk-msg').textContent = t; };
      m.querySelector('[data-bk=copy]').onclick = async () => { const ta = m.querySelector('#bk-out'); try { await navigator.clipboard.writeText(code); msg('복사했어요. 메모장 등에 붙여 넣어 보관하세요.'); } catch (e) { ta.select(); document.execCommand('copy'); msg('복사했어요.'); } };
      m.querySelector('[data-bk=file]').onclick = () => { file(`jiryeok-love-backup-${day}.txt`, code); msg('파일로 받았어요.'); };
      m.querySelector('.bk-file input').onchange = async e => { const f = e.target.files[0]; if (!f) return; m.querySelector('#bk-in').value = (await f.text()).trim(); msg('파일을 읽었어요. 「복원하기」를 누르면 확인한 뒤 바꿔요.'); };
      m.querySelector('[data-bk=load]').onclick = () => {
        const t = m.querySelector('#bk-in').value.trim(); let d;
        if (!t.startsWith('JRLOVE1:')) { msg('코드가 올바르지 않아요. JRLOVE1: 로 시작해야 해요.'); return; }
        try { d = bakParse(t); } catch (e) { msg('코드를 읽지 못했어요. 끝까지 다 붙여 넣었는지 확인해 주세요. 바뀐 것은 없어요.'); return; }
        const keep = Object.keys(BAK_EXTRA).filter(k => !d[k] && localStorage.getItem(k)).map(k => BAK_EXTRA[k]);
        if (!confirm('이 백업으로 바꿀까요?\n담긴 기록: ' + bakWhat(d).join(' · ') + (keep.length ? '\n백업에 없어서 그대로 두는 기록: ' + keep.join(' · ') : '') + '\n지금 기록은 파일로 먼저 받아 둘게요.')) return;
        file(`jiryeok-love-before-restore-${day}.txt`, code);
        try { bakRestore(d); } catch (e) { msg('저장 공간이 부족해 복원하지 못했어요. 원래 기록으로 되돌렸어요.'); return; }
        setTimeout(() => location.reload(), 900);
      };
    });
  }
  // 수습 안내서(v2.9.9): 늘어난 규칙을 한 화면에 정리
  function openHelp() {
    const sec = (ic, t, list) => `<section><h4>${ic} ${t}</h4><ul>${list.map(x => `<li>${x}</li>`).join('')}</ul></section>`;
    return modal(`<h3>📖 수습 안내서<small>지력상사 인사팀 발행 · 4월 수습부터 6월 장마까지</small></h3><div class="scroll"><div class="help">
      ${sec('🗓️', '하루의 흐름', ['평일: 출근 전 30분 → 오전 업무 → 점심 → 퇴근 전 → 퇴근 후 → 밤(집)', '주말: 오전 · 오후 · 저녁 세 번 나들이', '4월 30일 창립기념일 밤에 엔딩을 맞아요'])}
      ${sec('🌧', '배드 엔딩', ['아직 가깝지 않은 사람에게 서둘러 고백하면 거절당할 수 있어요', '업무를 계속 비우거나, 야근을 너무 자주 하거나, 약속을 자꾸 어기거나, 아무와도 가까워지지 않으면 다른 결말을 맞아요. 그 전에 꼭 경고가 나와요', '배드 엔딩을 봐도 저장은 지워지지 않아요. 결말 화면의 「↩」 단추로 되돌아가 다시 고를 수 있어요', '연애를 하지 않는다고 배드 엔딩이 되지는 않아요'])}
      ${sec('💗', '호감도와 엔딩', [`하트 1개 = 호감도 ${NEED.end / 5}`, `인물마다 이야기 3편: 호감도 ${NEED.ev2} 이상(4월 ${EV_DAY[1] + 1}일부터), ${NEED.ev3} 이상(4월 ${EV_DAY[2] + 1}일부터)에 다음 편이 열려요. 지도에 <b>!</b> 표시`, `이야기 3편을 다 보고 호감도 ${NEED.end}(하트 5개)가 되면 창립기념일 밤에 마음을 전할 수 있어요`, `호감도 ${DATE_NEED} 이상이면 주말에 데이트 신청이 와요`, '📒 수첩에는 만난 동료만 적혀요. 가까워질수록 소개 · 좋아하는 것 · 생일 · 최애 · 취미가 하나씩 열리고, 호감도 MAX면 📷 시크릿 사진이 열려요', '💬 수다 떨기는 호감도에 따라 대화 내용과 말투가 달라져요'])}
      ${sec('🤝', '약속 · 메시지 · 선물', [`휴대폰 메시지로 점심·퇴근 후·주말 약속을 잡아요 (하루 최대 ${APPT_MAX}개). 어기면 호감도가 내려가요`, '수첩에 적힌 좋아하는 것을 선물하면 크게 올라요. 생일엔 두 배', '퇴근 후 동료의 취미 장소에서 마주치면 취미를 알게 돼요'])}
      ${sec('♥', '마음 수첩 · 마음 앨범 (v4.5)', ['호감도가 쌓이면 만난 뒤 「조금 더 이야기한다」로 인물마다 감정 이야기 3편이 이어져요. 고른 답은 다음 이야기에서 기억돼요', '「다음 만남을 약속한다」로 인물마다 데이트 2편을 미리 잡을 수 있어요 (저녁 6시, 6일 안의 비어 있는 날). 📒 수첩 → ♥ 마음 수첩에서 날짜를 바꾸거나 취소해도 호감도는 줄지 않아요', '약속 전날 밤에는 그 사람이 개인톡으로 「내일 6시, ○○」 확인 메시지를 보내요. 약속한 날 저녁에는 「약속 장소로 간다 · 다른 날짜로 변경한다 · 오늘은 만나지 않는다」를 고를 수 있어요', '비 오는 날 · 퇴근길 · 마지막 주 같은 순간에는 공통 이야기 8편이 인물마다 다른 말투로 열려요', '엔딩을 본 인물은 🖼️ 앨범 → ♥ 마음 앨범에서 그 인물 시점 이야기 2편과 후일담 2편을 볼 수 있어요. 다시 보기는 호감도와 일정을 바꾸지 않아요', '감정 이야기 두 편을 함께한 뒤에는 그 사람의 성격이나 일 때문에 마음이 엇갈리는 날(갈등)이 오고, 다음 날 이후 화해 이야기가 이어져요. 어떤 답도 호감도를 깎지 않아요. 화해한 날 밤에는 톡이 한 통 와요', '♥ 마음 수첩의 「함께 쌓아 온 것」은 점수가 아니라 지금까지 고른 방식(들어 주기 · 거리 존중 · 솔직한 대화 …)의 기록이에요', '집에서 🧊 냉장고를 누르면 가진 간식 · 물건, 배송 중인 택배, 최근에 산 것을 볼 수 있어요'])}
      ${sec('📈', '수습 평가', [`평가 점수 = 업무 점수 + 알게 된 취미 × 2 (S ${GRADE.S} · A ${GRADE.A} 이상)`, '아침 일찍 출근 · 내 자리 업무 · 야근으로 업무 점수가 올라요', '4월 15일 중간 면담에서 정한 목표는 평가 날 지부장님이 확인해요'])}
      ${sec('🎋', '사내 생활', ['🎵 장소와 시간마다 배경음과 주변 소리(사무실 · 카페 · 빗소리 · 밤 풀벌레 · 물결 · 거리)가 달라요. ⚙ 설정에서 배경음과 효과음 크기를 따로 맞출 수 있어요', '⚡ 평일 점심·퇴근 전에는 돌발 상황(${SUDDEN.length}가지)이 가끔 끼어들어요', '누군가와 이야기할 때, 나를 좋아하는 다른 동료가 질투할 때가 있어요', '꽤 가까워지면 사내 익명 게시판에 소문이 날 수도…', '가까운 동료가 몸살로 쉬는 날엔, 퇴근길에 챙겨 줄 수 있어요', '아침 책상에 이름 없는 포스트잇이 붙어 있으면, 단서를 보고 주인을 맞혀 보세요', '💬 밤마다 「지력상사 수다방」 단톡방에 새 대화가 올라와요. 대화가 실시간으로 이어지고, 가끔 약속 제안도 와요', '💻 집 책상 위 노트북으로 지력그램(스토리) · 오늘 일정 · 이메일 · 단톡방을 볼 수 있어요', '🏋️ 새 장소: 헬스장 · 미술관 · 꽃집', '💌 가까워지면 동료가 밤에 먼저 개인톡을 보내요. 사진이 올 때도, 약속을 잡자고 할 때도 있어요', '🛍️ 노트북 「지력몰」에서 선물을 주문하면 다음 날 아침 도착 · 🃏 「짝 맞추기」는 하루 한 번 기분 전환', '📢 메신저 맨 위 「사내 공지」방: 공지 확인 · 가끔 퀴즈 이벤트(상품권)', '📱 휴대폰 홈 화면과 💻 노트북은 같은 앱 · 같은 기록이에요. 메신저 「연락처」 탭에서 상태 메시지와 프로필을 볼 수 있어요', '📸 지력그램 「👤 내 계정」에서 사진첩 사진으로 하루 한 번 글을 올려요. 다음 날 아침 동료 댓글 · ♥ 답글로 호감 +1', '🪪 점심 지도 아래의 「구내식당」(식권) · 「밖에서 먹기」, 오후 3시의 업무 고르기, 4월 13일 당일 출장이 생겼어요. 휴대폰 「사원증」 앱에서 식단표와 사내 안내도를 볼 수 있어요', '🔀 고른 선택지는 「나의 스타일」(성실 · 다정 · 재치)로 쌓이고, 점수가 높으면 그 스타일만 고를 수 있는 선택지가 생겨요. 오후 3시에 가끔 이어지는 「견적서 사건」은 앞에서 고른 대로 장면이 달라지고, 동료들은 날씨 · 요일 · 어제 있었던 일에 맞춰 다른 인사를 해요. 「사원증」 앱 → 나의 스타일', '🍀 휴대폰 · 노트북의 「데일리」 앱: 오늘의 운세(행운의 동료를 만나면 ♥+1) · 주간 미션(보상) · 동네 스탬프 북(가 본 곳 수만큼 보상)', '🎉 동네 축제 기간엔 그 장소에 동료가 자주 나와요. 만나면 「함께 즐기기」로 호감이 더 올라요 (달력 · 지도에 표시)', '⛰️ 새 야외 장소: 뒷산 둘레길 · 도심 캠핑장(주말) · 강변 자전거길 · 야시장', '📅 달력에서 날짜를 누르면 그날의 일정이 모두 보여요. 평일 퇴근 후 「내 일정」(공부 · 헬스 · 부업 · 안부 전화)을 등록하고, 메모를 남기고, 약속도 바로 신청할 수 있어요', '💬 화면 위 톡 버튼으로 언제든 메신저를 열고, 동료에게 먼저 톡을 보낼 수 있어요(직접 입력 · 빠른 답장 · 이모티콘). 낮에 먼저 온 톡에 바로 답하면 더 좋아해요', '🎽 4월 15일 사내 공지에서 동호회(러닝 · 보드게임 · 사진 · 그림)에 가입할 수 있어요. 매주 정해진 요일, 퇴근 지도에서 「동호회 모임」', '🔔 휴대폰 홈과 노트북에 같은 알림이 모여요 · 아주 가까워지면 세 번째 개인톡이 와요', '💰 돈 버는 법: 💼 부업(하루 한 번 오탈자 찾기) · 🏷️ 중고 장터(물건 팔기) · 🏅 업무 ' + BONUS_STEP + '점마다 성과급 · 🃏 짝 맞추기 상금 · 📢 퀴즈 상품권', '4월 23일은 첫 월급날 · 4월 26일엔 내가 만든 「지력 위클리」 창간호', '창립기념일 전날 밤, 마음 결재 서류를 써 둘 수 있어요'])}
      ${sec('🌿', '4월이 끝난 뒤', ['4월 엔딩을 본 사람과의 관계로 타이틀의 「5월 이야기」가 열려요. 하루에 한 장면씩, 고르는 즉시 저장돼요', '5월을 완주한 회차에서 6월 이야기가 이어져요', '🏕️ 5월 21일은 단체 야유회, 🏊 6월 26일은 여름 여행이에요. 한 번에 세 사람을 만나고, 못 만난 사람은 앨범의 「다시 가기」로 만날 수 있어요', '🖼 5월 · 6월 앨범의 잠긴 그림에는 언제 볼 수 있는지 적혀 있어요', '🎬 「번외 특별편」은 지부장의 눈으로 보는 이야기예요. 언제든 시작할 수 있고 본편에 영향이 없어요'])}
      ${sec('🎙', '보이는 라디오 · 감상실', ['평일 점심에 가끔 「보이는 지력 라디오」가 열려요. 진행자는 방송마다 바뀌고, 나는 채팅을 올리는 막내 작가예요. 방송을 들어도 점심시간은 그대로 남아요', '타이틀의 「감상실」에서 본 장면 다시 보기 · 영상 · 음악 · 인물 도감 · 용어 사전을 볼 수 있어요. 다시 보기는 저장과 호감도를 바꾸지 않아요', '감상실의 「이야기 지도」는 4월 · 5월 · 6월로 나뉘어요. 다시 볼 때는 다른 답도 마음껏 골라 볼 수 있고, 전에 고른 답에는 대부분 「골라 본 말」이 붙어요', '이야기 지도의 「처음 보기」는 이미 지나간 날에 새로 생긴 장면이에요. 보고 나면 본 장면으로 남아요', '대사에서 밑줄 친 말을 누르면 뜻이 나와요. ⚙ 설정 → 🎨 화면 꾸미기에서 대사창 모양 · 글꼴 · 말소리를 바꿀 수 있어요'])}
      ${sec('⌨️', '조작', ['Space · Enter · 클릭: 다음 대사 / 숫자 1~9: 선택지', 'Ctrl 누르고 있기: 빨리 넘기기 / H 또는 우클릭: 대화창 숨기기 / F: 전체 화면', '휴대폰: 화면 위 단추로 자동 · 스킵 · 기록 · 숨기기 (5월 · 6월 · 번외에서도 똑같이 쓸 수 있어요)', '진행은 장면마다 자동 저장 · 설정의 「백업 · 복원」 하나로 4월부터 6월, 번외 기록까지 모두 옮길 수 있어요'])}
      <p class="fic">등장인물의 이야기와 대사는 모두 이 게임을 위해 지은 거예요.</p></div></div><div class="row"><button class="btn" data-close>닫기</button></div>`);
  }
  function openSettings(inGame) {
    return modal(`<h3>⚙ 설정</h3><div class="set">
      <label>글자 속도 <input type="range" min="15" max="120" value="${opt.cps}" data-k="cps"></label>
      <label>배경음 <input type="range" min="0" max="100" value="${opt.bgm * 100}" data-k="bgm"></label>
      <label>효과음 <input type="range" min="0" max="100" value="${opt.sfx * 100}" data-k="sfx"></label>
      <label class="ck">글자 크기 <select data-o="fz">${['보통', '크게', '아주 크게'].map((t, i) => `<option value="${i}"${+opt.fz === i ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      <label>대사창 불투명도 <input type="range" min="40" max="100" value="${opt.dlgA}" data-o="dlgA"></label>
      <label>자동 진행 속도 <input type="range" min="1" max="5" step="1" value="${opt.autoS}" data-o="autoS"></label>
      <label class="ck">배경 움직임 <select data-o="live">${[[1, '켜기'], [0, '끄기 (느린 PC)']].map(([v, t]) => `<option value="${v}"${+opt.live === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      <label class="ck wide">빨리 넘기기 <select data-k="skipAll"><option value="0"${opt.skipAll ? '' : ' selected'}>읽은 대사만 (처음 보는 대사에서 멈춤)</option><option value="1"${opt.skipAll ? ' selected' : ''}>전부</option></select></label>
      </div><div class="row">${inGame === 'play' ? '<button class="btn sub" data-go="leave">' + (SPECIAL === 'replay' ? '↩ 감상실로' : '🏠 타이틀로') + '</button>' : inGame ? '<button class="btn sub" data-go="slots">💾 저장 · 불러오기</button><button class="btn sub" data-go="title">타이틀로</button>' : '<button class="btn sub" data-go="wipe">저장 지우기</button>'}<button class="btn" data-close>닫기</button></div>
      <div class="row"><button class="btn sub" data-go="fs">⛶ 전체 화면${document.fullscreenElement ? ' 끄기' : ''}</button><button class="btn sub" data-go="bak">📦 백업 · 복원</button><button class="btn sub" data-go="help">📖 수습 안내서</button>${typeof LoveVN !== 'undefined' ? '<button class="btn sub" data-go="look">🎨 화면 꾸미기</button>' : ''}</div>
      <p style="font-size:14px;opacity:.7">진행은 장면이 바뀔 때마다 자동으로 저장됩니다 · Space/Enter 다음 · Ctrl 누르고 있으면 빨리 넘기기 · F 전체 화면</p>`,
      (m, done) => {
        m.querySelectorAll('[data-o]').forEach(i => { i[i.tagName === 'SELECT' ? 'onchange' : 'oninput'] = () => { opt[i.dataset.o] = +i.value; applyOpt(); store(OPT_KEY, opt); }; });
        m.querySelectorAll('input[data-k]').forEach(i => { i.oninput = () => { const k = i.dataset.k; opt[k] = k === 'cps' ? +i.value : i.value / 100; if (k !== 'cps') SND.set(k, opt[k]); store(OPT_KEY, opt); }; });
        m.querySelectorAll('select[data-k]').forEach(i => { i.onchange = () => { opt[i.dataset.k] = i.value === '1'; store(OPT_KEY, opt); }; });
        m.querySelectorAll('[data-go]').forEach(b => { b.onclick = () => { if (b.dataset.go === 'look') { done(); LoveVN.look(); } else if (b.dataset.go === 'fs') { toggleFs(); done(); } else if (b.dataset.go === 'help') { done(); openHelp(); } else if (b.dataset.go === 'bak') { done(); openBackup(); } else if (b.dataset.go === 'slots') { done(); openSlots(true); } else if (b.dataset.go === 'leave') { if (confirm(SPECIAL === 'replay' ? '다시 보기를 그만두고 감상실로 돌아갈까요?' : '타이틀로 나갈까요? 지금 보던 장면은 다음에 처음부터 다시 나와요. 이미 끝낸 날은 저장돼 있어요.')) { readFlush(); location.reload(); } } else if (b.dataset.go === 'title') { save(); location.reload(); } else if (confirm('4월 진행 · 저장 슬롯 · 앨범(엔딩 · 그림 · 여행 기록) · 읽은 대사를 모두 지울까요?\n5월 · 6월 진행과 번외 특별편 기록은 지우지 않아요. 되돌릴 수 없으니 먼저 「백업 · 복원」에서 백업해 두세요.')) { localStorage.removeItem(SAVE_KEY); localStorage.removeItem(ALBUM_KEY); localStorage.removeItem(READ_KEY); ['eve', 1, 2, 3].forEach(n => localStorage.removeItem(SLOT_KEY(n))); location.reload(); } }; });
      });
  }
  // v4.7 엔딩 앨범 「또 다른 마무리」: 잠긴 칸은 제목을 숨긴다(스포일러 없음). 기존 엔딩 수(n / 11)에는 넣지 않는다
  function xendAlbum(al) {
    const ids = CHAR_IDS.filter(id => SCENES['xend_friend_' + id] && SCENES['xend_wait_' + id]); if (!ids.length) return '';
    const x = al.xends || {}, keys = ids.flatMap(id => ['friend_' + id, 'wait_' + id]), got = keys.filter(k => x[k]).length;
    return `<h3 style="margin-top:18px">🌿 또 다른 마무리<small>${got} / ${keys.length} · 「모두의 동료」 뒤, 가장 가까운 사람에게 건네는 말 · 엔딩 수에는 들어가지 않아요</small></h3><div class="reelbtns xends">${keys.map(k => { const id = k.split('_')[1], on = x[k];
      return on ? `<button type="button" class="xend" disabled><img src="${facePath(id, 'happy')}" alt=""><span><b>${SCENES['xend_' + k].title}</b><small>${CHARS[id].name} · ${k.startsWith('friend') ? '우정' : '천천히'}</small></span></button>` : `<button type="button" class="xend lock" disabled aria-label="잠긴 마무리"><span class="lk">🔒</span><span><b>???</b><small>${k.startsWith('friend') ? '우정' : '천천히'}</small></span></button>`; }).join('')}</div>`;
  }
  // v5.0 관계 엔딩(친구·직장관계 19종) — 기존 엔딩 수(ends)와 따로 센다
  function relAlbum(al) {
    const keys = CHAR_IDS.flatMap(id => ['friendship', 'workplace'].filter(t => SCENES[`r2end_${id}_${t}`]).map(t => [id, t])); if (!keys.length) return '';
    const got = al.relationshipEnds || {}, rid = (id, t) => id + '__' + t, n = keys.filter(([id, t]) => got[rid(id, t)]).length;
    const s2 = typeof LoveS2UI !== 'undefined' ? LoveS2UI.albumInfo() : null;
    return `<h3 style="margin-top:18px">🤝 관계 엔딩<small>${n} / ${keys.length} · 친구 · 직장관계로 맺은 4월의 결말</small></h3><div class="reelbtns xends">${keys.map(([id, t]) => got[rid(id, t)] ? `<button type="button" class="xend" disabled><img src="${facePath(id, 'happy')}" alt=""><span><b>${SCENES[`r2end_${id}_${t}`].title}</b><small>${CHARS[id].name} · ${REL_ICON[t]} ${REL_LABEL[t]}</small></span></button>` : `<button type="button" class="xend lock" disabled aria-label="잠긴 관계 엔딩"><span class="lk">🔒</span><span><b>???</b><small>${REL_ICON[t]} ${REL_LABEL[t]}</small></span></button>`).join('')}</div>
      ${s2 ? `<div class="row"><button type="button" class="btn sub" data-s2album>🖼 5월 · 6월 앨범 · 5월 엔딩 ${s2.got} / ${s2.total}</button></div>` : ''}`;
  }
  // v5.8 수집 현황: 흩어져 있는 모으기를 한눈에. 읽기만 한다
  function collectRows(al) {
    const cnt = o => Object.keys(o || {}).length, rows = [];
    rows.push(['💌', '4월 엔딩', cnt(al.ends), CHAR_IDS.length + 1, '이야기 3편을 다 보고 호감도 100이면 창립기념일 밤에']);
    const rel = CHAR_IDS.flatMap(id => ['friendship', 'workplace'].filter(t => SCENES[`r2end_${id}_${t}`]).map(t => id + '__' + t));
    if (rel.length) rows.push(['🤝', '관계 엔딩', rel.filter(k => (al.relationshipEnds || {})[k]).length, rel.length, '수첩의 「관계 방향」을 우정이나 업무로 정하고 4월 30일까지']);
    if (typeof AFTER !== 'undefined') rows.push(['🌙', '파티가 끝난 뒤', Object.keys(AFTER).filter(k => (al.after || {})[k]).length, Object.keys(AFTER).length, '주말 데이트를 한 사람과 연애 엔딩을 맞으면']);
    if (typeof BAD !== 'undefined') rows.push(['🌧', '배드 엔딩', Object.keys(BAD).filter(k => (al.bads || {})[k]).length, Object.keys(BAD).length, '엔딩 앨범의 잠긴 칸에 조건이 적혀 있어요']);
    const st = Object.keys(STILLS); rows.push(['🎬', '4월 컷신', st.filter(k => al.ills[k]).length, st.length, '인물 이야기 · 행사 · 돌발 상황 속에서']);
    const hk = Object.keys(HIDDEN); rows.push(['📷', '히든 컷', hk.filter(k => al.cgs[k]).length, hk.length, '주말 나들이와 집에서']);
    const s2 = typeof LoveS2UI !== 'undefined' ? LoveS2UI.albumInfo() : null; if (s2) rows.push(['🌿', '5월 엔딩', s2.got, s2.total, '같은 사람도 관계와 고른 답에 따라 결말이 달라요']);
    const cg = S2API.s2cgInfo(); if (cg.length) rows.push(['🖼', '5월 · 6월 그림', cg.filter(c => c.on).length, cg.length, '5월 · 6월 앨범의 잠긴 칸에 날짜가 적혀 있어요']);
    const tr = al.trip || {}, tn = ['outing', 'pool'].reduce((n, k) => n + cnt((tr[k] || {}).who), 0); if (typeof LoveTrip !== 'undefined') rows.push(['🏕️', '야유회 · 여름 여행', tn, CHAR_IDS.length * 2, '한 번 다녀온 뒤 「다시 가기」로 못 만난 사람에게']);
    if (typeof LoveDept !== 'undefined') rows.push(['🏢', '5월 부서 결말', LoveDept.got(al), LoveDept.total(), '아홉 부서마다 꼼꼼 · 과감 · 함께, 세 가지 결말이 있어요']);
    if (typeof LoveWalk !== 'undefined') rows.push(['🗺️', '5월 산책 지도', LoveWalk.got(al), LoveWalk.total(), '퇴근길에 하루 한 곳 · 장소마다 네 사람을 만날 수 있어요']);
    const ch = typeof LoveChief !== 'undefined' ? LoveChief.info() : null; if (ch) rows.push(['📋', '지부장의 한 달', ch.s ? cnt(ch.s.ends) : 0, 12, '한 사람과 7번, 모두와 고르게, 또는 혼자 쉬기']);
    rows.push(['🏆', '업적', ACH.filter(a => (al.ach || {})[a.k]).length, ACH.length, '아래 업적 칸에 조건이 있어요']);
    return rows;
  }
  function collectHtml(al) {
    const rows = collectRows(al), g = rows.reduce((n, r) => n + r[2], 0), t = rows.reduce((n, r) => n + r[3], 0);
    return `<h3 class="clt">📊 수집 현황<small>전체 ${g} / ${t} · ${Math.floor(g / t * 100)}%</small></h3><div class="collect">${rows.map(([ic, n, a, b, h]) => `<section class="${a >= b ? 'full' : ''}"><b>${ic} ${n}<em>${a} / ${b}</em></b><i><u style="width:${Math.min(100, a / b * 100)}%"></u></i><small>${a >= b ? '모두 모았어요!' : h}</small></section>`).join('')}</div>`;
  }
  function openAlbum() {
    const al = album(), n = Object.keys(al.ends).length, hk = Object.keys(HIDDEN), hn = hk.filter(k => al.cgs[k]).length;
    const ach = al.ach || {}, an = ACH.filter(a => ach[a.k]).length;
    return modal(`<h3>💌 엔딩 앨범<small>${n} / ${CHAR_IDS.length + 1} 수집 · 🏆 업적 ${an} / ${ACH.length}</small></h3>${romanceBridge() ? '<button type="button" class="romance-entry-button" data-romance-archive>♥ 마음 앨범</button>' : ''}<div class="scroll">${collectHtml(al)}<div class="album">${CHAR_IDS.map(id => `<div class="${al.ends[id] ? '' : 'lock'}"><img src="${facePath(id, 'happy')}" alt=""><b>${al.ends[id] ? CHARS[id].name : '???'}</b>${al.ends[id] ? '마음 결재 승인' : '아직 못 본 이야기'}</div>`).join('')}<div class="${al.ends.normal ? '' : 'lock'}"><img src="img/ch/gpt/f_proud.webp" alt=""><b>${al.ends.normal ? '정규직 전환' : '???'}</b>${al.ends.normal ? '모두의 동료 엔딩' : '아직 못 본 이야기'}</div></div>
      ${xendAlbum(al)}${relAlbum(al)}${afterAlbum(al)}${badAlbum(al)}
      <h3 style="margin-top:18px">🎵 주제가<small>누르면 지금 흐르는 음악이 바뀌어요</small></h3><div class="songs"><button data-song="op">▶ 오프닝 「오늘은 누구와」</button><button data-song="ed"${n ? '' : ' disabled title="엔딩을 한 번 보면 열려요"'}>▶ 엔딩 「사진 한 장만 더」${n ? '' : ' 🔒'}</button></div>
      ${internAlbum(al)}
      <h3 style="margin-top:18px">🏆 업적<small>${an} / ${ACH.length} · 회차를 넘어 남아요</small></h3>
      <div class="achs">${ACH.map(a => `<div class="${ach[a.k] ? 'on' : ''}"><i>${a.ic}</i><b>${a.t}</b><span>${a.d}</span>${ach[a.k] ? `<small>${ach[a.k]} 달성</small>` : ''}</div>`).join('')}</div>
      ${Object.keys(al.reels || {}).length ? `<h3 style="margin-top:18px">🎞 4월의 앨범 다시 보기<small>엔딩마다 그 회차에 본 장면이 흘러갑니다</small></h3><div class="reelbtns">${Object.entries(al.reels).map(([k, r]) => `<button data-reel="${k}"><img src="${CHARS[k] ? facePath(k, 'happy') : 'img/ch/gpt/f_proud.webp'}" alt=""><b>${CHARS[k] ? CHARS[k].name + ' 엔딩' : '정규직 엔딩'}</b><small>${r.name} 사원 · 사진 ${r.list.length}장</small></button>`).join('')}</div>` : ''}
      ${Object.keys(al.letters || {}).length ? `<h3 style="margin-top:18px">🗂️ 결재 서류함<small>승인받은 마음 결재 서류 ${Object.keys(al.letters).length}장</small></h3><div class="reelbtns">${Object.entries(al.letters).map(([k, l]) => `<button data-letter="${k}"><img src="${facePath(k, 'happy')}" alt=""><b>${CHARS[k].name}</b><small>${l.at} 승인</small></button>`).join('')}</div>` : ''}
      ${typeof NOTE !== 'undefined' && Object.keys(al.notes || {}).length ? `<h3 style="margin-top:18px">📝 포스트잇 보드<small>받은 쪽지 ${Object.keys(al.notes).length} / ${CHAR_IDS.length} · 회차를 넘어 모여요</small></h3><div class="pboard">${CHAR_IDS.map(k => al.notes[k] ? `<div class="pnote mini${NOTE[k].g ? ' green' : ''}">${NOTE[k].t.replace('\n', '<br>')}<b>— ${CHARS[k].name}</b></div>` : '<div class="pnote mini lock">?</div>').join('')}</div>` : ''}
      ${typeof SECRET !== 'undefined' && Object.keys(al.secret || {}).length ? `<h3 style="margin-top:18px">📷 시크릿 사진<small>${Object.keys(al.secret).length} / ${CHAR_IDS.length} · 호감도 MAX에서 열려요</small></h3><div class="album-hid ill">${CHAR_IDS.map(k => al.secret[k] ? `<button data-sec="${k}" title="${SECRET[k].t}" style="background-image:url(${ap(`img/cg/sec_${k}.webp`)})"><span>${SECRET[k].t}</span></button>` : '<button class="lock" disabled></button>').join('')}</div>` : ''}
      <h3 style="margin-top:18px">🎬 컷신<small>${Object.keys(STILLS).filter(k => al.ills[k]).length} / ${Object.keys(STILLS).length} · 이야기의 중요한 순간에 나옵니다</small></h3>
      <div class="album-hid ill">${Object.keys(STILLS).map(k => al.ills[k] && illOn(k) ? `<button data-ill="${k}" title="${STILLS[k].t}" style="background-image:url(${ap(`img/cg/ill_${k}.webp`)})"><span>${STILLS[k].t}</span></button>` : '<button class="lock" disabled></button>').join('')}</div>
      <h3 style="margin-top:18px">📷 히든 컷<small>${hn} / ${hk.length} · 주말 나들이와 집에서 찾을 수 있어요</small></h3>
      <div class="album-hid">${hk.map(k => { const h = HIDDEN[k], on = al.cgs[k]; return on ? `<button data-hid="${k}" title="${CHARS[k] ? CHARS[k].name : '우리 집'}" style="background-image:url(${CG_IMG.includes(k) ? ap(`img/cg/${k}.webp`) : BG.img(h.bg, h.time, true) || ''})">${CHARS[k] && !CG_IMG.includes(k) ? `<img src="${facePath(k, 'happy')}" alt="">` : ''}</button>` : '<button class="lock" disabled></button>'; }).join('')}</div></div>`,
      (m, done) => { const rb = m.querySelector('[data-romance-archive]'); if(rb) rb.onclick = async () => { done(); await romanceBridge().openArchive(); openAlbum(); }; const sb = m.querySelector('[data-s2album]'); if (sb) sb.onclick = async () => { done(); await LoveS2UI.gallery(); openAlbum(); }; m.querySelectorAll('[data-after]').forEach(b => { b.onclick = async () => { const k = b.dataset.after; done(); await afterView(k); openAlbum(); }; }); m.querySelectorAll('[data-song]').forEach(b => { b.onclick = () => { SND.init(); SND.bgm(b.dataset.song); m.querySelectorAll('[data-song]').forEach(x => x.classList.toggle('on', x === b)); }; }); m.querySelectorAll('[data-sec]').forEach(b => { b.onclick = async () => { done(); await secretView(b.dataset.sec); openAlbum(); }; }); m.querySelectorAll('[data-letter]').forEach(b => { b.onclick = async () => { const k = b.dataset.letter; done(); await modal(`<h3>📨 마음 결재 요청의 건</h3><div class="scroll">${docHtml(al.letters[k], k, false)}</div>`); openAlbum(); }; }); m.querySelectorAll('[data-reel]').forEach(b => { b.onclick = async () => { const k = b.dataset.reel, r = al.reels[k]; done(); await fadeOut(); await albumReel(CHARS[k] ? k : null, r.list, r.name); await fadeIn(); }; }); m.querySelectorAll('[data-ill]').forEach(b => { b.onclick = () => { const k = b.dataset.ill; m.querySelector('.sheet').innerHTML = `<button class="x" data-close>✕</button><h3>🎬 ${STILLS[k].t}<small>${STILLS[k].who ? CHARS[STILLS[k].who].name : '지력상사'}</small></h3><div class="album-view"><div class="hidcut full"><div class="pic" style="background-image:url(${ap(`img/cg/ill_${k}.webp`)})"></div></div></div>`; }; }); m.querySelectorAll('[data-hid]').forEach(b => { b.onclick = () => { m.querySelector('.sheet').innerHTML = `<button class="x" data-close>✕</button><h3>📷 히든 컷<small>${CHARS[b.dataset.hid] ? CHARS[b.dataset.hid].name : '우리 집'}</small></h3><div class="album-view">${hiddenHtml(b.dataset.hid)}</div>`; }; }); });
  }
  const hudPrev = {};
  // v5.8 조작줄: 5월 · 6월 · 번외에서는 4월 전용 칸(날짜 · 돈 · 달력 · 수첩 · 사진 · 톡)을 빼고 기록 · 자동 · 스킵 · 숨기기 · 소리 · 메뉴만 보인다
  const onPlaybar = () => s2Mode || !!SPECIAL;
  function playbar() { const on = onPlaybar(); $('#stage').classList.toggle('playbar', on); $('#hud').classList.toggle('off', !on && (!G || G.phase === 'interview')); }
  function refreshHud() {
    const hb = $('#hud-btns');
    hb.querySelector('[data-act=auto]').classList.toggle('on', auto);
    hb.querySelector('[data-act=skip]').classList.toggle('on', skip); if (typeof LoveVN !== 'undefined') LoveVN.hud(auto, skip);
    hb.querySelector('[data-act=sound]').classList.toggle('mute', !opt.on);
    { const tb = hb.querySelector('[data-act=talk]'); if (tb) { let k = 0; try { k = G ? gcUnread() + dmUnread() + tkUnread() : 0; } catch (e) { k = 0; } tb.querySelector('.bd').textContent = k ? (k > 9 ? '9+' : k) : ''; tb.classList.toggle('has', !!k); tb.classList.toggle('gone', !G || G.phase === 'interview'); } }
    if (G) {
      const cur = phaseIdx();
      const SL_IC = { 아침: '☀', 오전: '☀', 점심: '🍱', 오후: '🌤', '퇴근 전': '💼', '퇴근 후': '🌆', 저녁: '🌆', 밤: '🌙' };
      const dl = TOTAL_DAYS - 1 - G.day, wd = WD(G.day);
      $('#hud-date').innerHTML = `<div class="cal${wd >= 5 ? ' wk' : ''}"><small>APR</small><b>${G.day + 1}</b></div><div class="inf"><div class="tp"><span class="wd">${DAY_NAMES[wd]}</span><span class="dd${dl <= 3 ? ' hot' : ''}">창립기념일 D-${dl}</span>${clockOf(cur) ? `<span class="clk">🕘 ${clockOf(cur)}</span>` : ''}<span class="wx" title="오늘 날씨: ${WEATHER[wxOf()].name}">${WEATHER[wxOf()].ic}</span></div><div class="sl">${slotsOf().map((t, i) => `<i class="${i === cur ? 'on' : i < cur ? 'past' : ''}"><em>${SL_IC[t] || '•'}</em>${t}${i === cur && SLOT_HOUR[t] ? `<small>${SLOT_HOUR[t]}</small>` : ''}</i>`).join('')}</div></div>`;
      const bump = (k, v) => { const ch = hudPrev[k] !== undefined && hudPrev[k] !== v; hudPrev[k] = v; return ch ? ' bump' : ''; };
      $('#hud-stat').innerHTML = `<span class="mn${bump('m', G.money)}"><em>₩</em>${G.money.toLocaleString('ko-KR')}</span><span class="wk${bump('w', G.work)}"><em>▲</em>업무 ${G.work}</span>`;
      const top = CHAR_IDS.filter(id => G.met && G.met[id]).sort((a, b) => G.aff[b] - G.aff[a]).slice(0, 3), nt = lapNew();
      $('#hud-bond').innerHTML = top.length ? `${top.map(id => { const p = Math.max(0, Math.min(100, G.aff[id] / NEED.end * 100)); return `<span class="bf${bump('a' + id, G.aff[id])}" title="${CHARS[id].name} · 호감도 ${G.aff[id]}" style="--p:${p}%"><img src="${facePath(id)}" alt=""><i>${hearts(G.aff[id]) || ''}</i></span>`; }).join('')}${nt ? `<span class="nt" title="읽지 않은 알림 (지력그램 · 단톡방 · 메일)">🔔<b>${cap99(nt)}</b></span>` : ''}<em class="pg" style="--g:${Math.round(G.day / (TOTAL_DAYS - 1) * 100)}%"><small>수습 ${G.day + 1}/${TOTAL_DAYS}일</small></em>` : '';
    }
    playbar();
  }

  // ───────── 하루의 흐름 (4월 한 달) ─────────
  // 평일: 아침 → 점심 → 퇴근 전 → 퇴근 후 → 밤 / 주말: 오전 → 오후 → 저녁 → 밤
  const isWk = (d = G.day) => WD(d) >= 5;
  const slotsOf = () => (isWk() ? ['오전', '오후', '저녁', '밤'] : ['아침', '점심', '퇴근 전', '퇴근 후', '밤']);
  // 시간대별 시각: 평일 아침 9시 · 낮 12시 · 퇴근 전 5시 · 퇴근 후 6시 · 밤 10시 / 주말 오전 10시 · 오후 2시 · 저녁 6시 · 밤 10시
  const SLOT_HOUR = { 아침: '9시', 점심: '12시', '퇴근 전': '5시', '퇴근 후': '6시', 오전: '10시', 오후: '2시', 저녁: '6시', 밤: '10시' };
  const SLOT_CLOCK = { 아침: '오전 9:00', 점심: '낮 12:00', '퇴근 전': '오후 5:00', '퇴근 후': '오후 6:00', 오전: '오전 10:00', 오후: '오후 2:00', 저녁: '저녁 6:00', 밤: '밤 10:00' };
  const clockOf = i => SLOT_CLOCK[slotsOf()[i]] || '';
  const PHASE_AT = { interview: 0, home0: 0, pro: 0, morning: 0, amwork: 0, lunch: 1, pm: 2, eve: 3, wk_home: 0, w0: 0, w1: 1, w2: 2 };
  const phaseIdx = () => (G.phase === 'night' ? slotsOf().length - 1 : PHASE_AT[G.phase] || 0);
  const placeName = k => (LOCS[k] || ELOCS[k] || WLOCS[k] || { name: k }).name;
  const timeOf = () => (isWk() ? ['day', 'day', 'eve'][G.slot] : ['day', 'eve'][G.slot] || 'eve');
  const won = n => n.toLocaleString('ko-KR') + '원';
  const sayLine = (id, line) => { const [e, t] = line.split('|'); return say({ who: id, expr: t ? e : 'smile', text: t || e }); };
  const evNeed = n => [0, NEED.ev2, NEED.ev3][n];
  const readyAt = (id, slot) => { const n = G.ev[id]; if (n >= 3 || G.aff[id] < evNeed(n) || G.day < EV_DAY[n] || isWk()) return null; const [loc, sl] = ROUTE[id].ev[n]; return sl === slot ? loc : null; };
  function addWork(n) { G.work += n; toast(`<span class="ico">📈</span><span>업무 <b>+${n}</b></span>`); SND.sfx('pop'); }
  function addMoney(n) { G.money += n; toast(`<span class="ico">💰</span><span>${n > 0 ? '+' : ''}${won(n)}</span>`, n < 0 ? 'minus' : ''); refreshHud(); }
  const nextWorkday = d => { let x = d + 1; while (x < TOTAL_DAYS && WD(x) >= 5) x++; return x; };

  // 선택지 화면(대본의 ? 선택지와 같은 모양). 고른 번호를 돌려준다
  async function ask(q, texts, was) {   // was(v7.2): 다시 보기에서 「골라 본 말」로 표시할 번호
    skip = false; refreshHud();
    const box = $('#choices');
    box.style.zIndex = phoneOpen ? 47 : ''; box.classList.toggle('phone', phoneOpen);
    box.innerHTML = `<div class="q">${fmt(q || '')}</div>` + texts.map((t, i) => `<button data-i="${i}"${was && was.includes(i) ? ' class="was"' : ''}>${fmt(t)}</button>`).join('');
    box.classList.add('on'); $('#dlg').classList.remove('done');
    const i = await new Promise(r => { box.onclick = e => { const b = e.target.closest('button'); if (b) r(+b.dataset.i); }; choiceKey = r; });
    choiceKey = null; box.classList.remove('on'); box.innerHTML = ''; SND.sfx('choice');
    logs.push({ n: '▶ 선택', t: fmt(texts[i]) });
    return i;
  }

  // ── 지도 화면(회사 · 회사 밖 공통) ──
  const chip = (id, bd, cls = '') => `<div class="chip${cls ? ' ' + cls : ''}"><img src="${facePath(id)}" alt="${CHARS[id].name}">${bd ? `<span class="bd">${bd}</span>` : ''}</div>`;
  function mapView({ title, sub, groups, time, cls = '', acts = [], tip = '' }) {
    return new Promise(res => {
      const el = $('#screen-map');
      el.className = 'screen ' + cls;
      const rows = groups.map(([lab, locs], fi) => `<div class="floor" style="animation-delay:${fi * .06}s"><div class="lab">${lab}</div>${locs.map(l => `<button class="loc${l.empty ? ' empty' : ''}" data-loc="${l.k}"><div class="thumb">${BG.render(l.k, l.time || time, true)}</div><div class="veil"></div><div class="nm">${l.name}</div><div class="ds">${l.desc}</div><div class="who">${l.chips.join('')}</div></button>`).join('')}</div>`).join('');
      el.innerHTML = `<h2>${title}<small>${sub}</small></h2><div class="floors">${rows}</div><div class="tip">${acts.map(([k, t]) => `<button class="btn sub" data-act="${k}">${t}</button>`).join('')}<span>${tip}</span></div>`;
      el.onclick = e => {
        if (busyModal) return;
        const a = e.target.closest('[data-act]'); if (a) { SND.sfx('choice'); el.onclick = null; return res({ act: a.dataset.act }); }
        const b = e.target.closest('.loc'); if (!b) return;
        SND.sfx('choice'); el.onclick = null; res({ loc: b.dataset.loc });
      };
    });
  }
  async function showMap(opts) {
    $('#screen-map').classList.remove('hidden'); await fadeIn();
    const r = await mapView(opts);
    await fadeOut(); $('#screen-map').classList.add('hidden'); $('#screen-map').innerHTML = '';
    return r;
  }

  // ── 회사 (점심 · 퇴근 전) ──
  const away = id => !!(G && G.sick && G.sick.day === G.day && G.sick.id === id);   // 아픈 날(v3.0): 그날은 회사·밖 어디에도 없다
  function placement(slot) {
    const out = {};
    for (const id of CHAR_IDS) {
      if (away(id)) continue;
      const ev = readyAt(id, slot), pr = slot === 0 && apptOf(id, 'lunch');
      const loc = ev || (pr ? 'cafe' : idleOf(id, slot));
      (out[loc] = out[loc] || []).push({ id, ready: !!ev, promise: !ev && pr || null, love: G.ev[id] >= 3 && G.aff[id] >= NEED.end });
    }
    return out;
  }
  const OFFICE_SOLO = { office: 1, meeting: 1, copy: 1, chief: 1, server: 1, studio: 1 };
  // 평소 자리는 날마다 조금씩 바뀐다(절반은 늘 있던 곳, 나머지는 다른 후보) — 같은 곳에서 같은 사람만 마주치지 않도록
  function idleOf(id, slot) {
    const alt = IDLE_ALT[id] && IDLE_ALT[id][slot]; if (!alt) return ROUTE[id].idle[slot];
    let h = (G.day + 1) * 7919 + slot * 131; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 100003;
    const r = h % 100; return r < 50 ? alt[0] : alt[1 + (r % (alt.length - 1))];
  }
  async function slotPhase() {
    refreshHud(); SND.bgm(G.slot ? 'night' : 'office'); gcPing(); setTimeout(() => { if (G && !busyModal) tkLive(); }, 1600);
    const lev = G.slot === 0 && CAL[G.day] && CAL[G.day].lunch;   // 점심 행사(v2.8): 지도 대신 행사 장면
    if (lev && SCENES[lev] && !G.flags['lev' + G.day]) { G.flags['lev' + G.day] = 1; await fadeIn(); await run(lev); await fadeOut(); endScene(); save(); return; }
    if (typeof CAF_MENU !== 'undefined') LOCS.cafeteria.desc = '오늘의 메뉴는 ' + cafMenu(G.day);
    if (G.slot === 1 && G.day > 0 && !G.today._pt) { G.today._pt = 1; if (arcDue()) await arcRun(); else await pmTask(); save(); }
    await moodScene('day');   // v6.6 처음 보는 얼굴(낮)
    if (typeof LoveRadio !== 'undefined') await LoveRadio.lunch();   // v7.1 보이는 라디오
    if (G.slot || !G.today._radio) { await sudden(); if (!G.today._sud) await approach(G.slot ? 'office' : 'pantry'); }   // 방송한 점심에는 다른 일이 겹치지 않는다
    if (G.slot === 0) await apptClash('lunch', '점심 약속이 겹쳤다! 누구와 점심을 먹을까?');
    const pl = placement(G.slot), time = timeOf();
    const groups = FLOORS.map(f => [f, Object.entries(LOCS).filter(([, l]) => l.floor === f && l.slots.includes(G.slot)).map(([k, l]) => {
      const who = pl[k] || [];
      return { k, name: l.name, desc: who.length ? l.desc : OFFICE_SOLO[k] ? '아무도 없다 · 혼자 업무 정리 (업무 +1)' : '아무도 없다 · 혼자 숨 돌리기', empty: !who.length,
        chips: who.map(w => chip(w.id, w.ready ? '!' : w.promise ? '약속' : w.love ? '♥' : '', w.ready ? 'ev' : w.promise ? 'pr' : '')) };
    })]).filter(g => g[1].length);
    const r = await showMap({ title: G.slot ? '🏢 퇴근 30분 전, 어디로 갈까?' : '🍱 점심시간, 어디로 갈까?', sub: '금색 ! 는 새 이야기 · 빈 곳에 가면 혼자 시간을 보낸다', groups, time, cls: G.slot ? 'eve' : '',
      acts: lunchActs(), tip: `${WEATHER[wxOf()].ic} ${WEATHER[wxOf()].name} · 창립기념일까지 D-${TOTAL_DAYS - 1 - G.day}` });
    if (r.act === 'caf') await cafLunch();
    else if (r.act === 'picnic') await outLunch();
    else {
      const who = pl[r.loc] || [];
      if (!who.length) await solo(r.loc, time, false);
      else {
        let id = who[0].id;
        if (who.length > 1) { if (!who.some(w => w.ready || w.promise)) await banter(who.map(w => w.id), r.loc, time); await setBg(r.loc, time, 'cut'); await fadeIn(); id = await pickChar(who.map(w => w.id), LOCS[r.loc].name, '누구에게 말을 걸까?'); await fadeOut(); }
        const w = who.find(x => x.id === id);
        await meet({ id, loc: r.loc, time, kind: w.ready ? 'ev' : '', promise: w.promise });
      }
    }
    await fadeOut(); endScene(); save();
  }

  // ── 약속(v2.7): 점심 약속(lunch) · 주말 약속(wk). 같은 날 같은 시간에 둘 이상이면 그날 하나를 고른다 ──
  const apptOf = (id, kind) => (G.appts || []).find(a => a.id === id && (a.kind === kind || (kind === 'wk' && a.kind === 'out')) && a.day === G.day && !a.kept && !a.off) || null;
  const apptsFrom = d => (G.appts || []).filter(a => a.day >= d && !a.off && CHARS[a.id]).sort((x, y) => x.day - y.day);
  async function apptClash(kind, q) {
    const list = (G.appts || []).filter(a => (a.kind === kind || (kind === 'wk' && a.kind === 'out')) && a.day === G.day && a.slot === G.slot && !a.kept && !a.off);
    if (list.length < 2) return;
    await setBg(kind === 'lunch' ? 'office' : isWk() ? 'home' : 'street', isWk() ? 'day' : 'eve', 'cut'); await fadeIn();
    SND.sfx('notify'); await narr(`(휴대폰 달력에 약속이 ${list.length}개 겹쳐 있다. 몸은 하나다.)`);
    const i = await ask(q, list.map(a => `🤝 ${CHARS[a.id].name} — ${a.kind === 'lunch' ? '로비 카페 점심' : (ELOCS[a.loc] || { name: a.loc }).name}`));
    for (const a of list) if (a !== list[i]) { a.off = 1; toast(`<span class="ico">🙏</span><span>${CHARS[a.id].name}에게 약속을 <b>미뤘다</b></span>`, 'minus'); addAff(a.id, -1); }
    await narr(`(${list.filter(a => a !== list[i]).map(a => CHARS[a.id].name).join(', ')}에게 「정말 미안해요, 다음에 꼭!」 메시지를 보냈다.)`);
    await fadeOut(); endScene();
  }

  // ── 오전 9시 업무 시간(v2.7): 업무 시작 전 아침 이야기 → 사내 지도 ──
  const BRIEFS = ['brief1', 'brief2', 'brief3', 'brief4', 'brief5', 'brief6', 'brief7', 'brief8'];
  async function amWork() {
    refreshHud();
    if (!G.today._am && !G.today._rumor) { G.today._rumor = 1; await rumor(); await sickStart(); await postit(); }
    SND.bgm(wxOf() === 'r' ? 'rain' : 'morning');
    if (!G.today._am) {
      G.brief = (G.brief || 0) + 1; const k = BRIEFS[(G.brief - 1) % BRIEFS.length];
      if (SCENES[k]) { await setBg('office', 'day', 'cut'); await fadeIn(); await narr(any(WX_SAY[wxOf()])); await run(k); await fadeOut(); endScene(); }
      // 사흘 안에 아직 모르는 일정이 있으면 아침 회의 끝에 누군가 알려 준다
      const soon = Object.keys(CAL_TELL).map(Number).find(d => d > G.day && d <= G.day + 3 && !(G.calKnown || {})[d]);
      if (soon !== undefined) { const who = CAL_TELL[soon][0]; await setBg('office', 'day', 'cut'); show(who, 'center'); await fadeIn(); await narr('(회의가 끝나고 자리로 돌아가려는데—)'); await tellCal(who, 1, true); await fadeOut(); endScene(); }
    }
    await tripGift();
    await approach('office');
    const pl = {}; for (const id of CHAR_IDS) if (!away(id)) (pl[AM_IDLE[id]] = pl[AM_IDLE[id]] || []).push(id);
    const groups = FLOORS.filter(f => f !== '밖').map(f => [f, Object.entries(LOCS).filter(([k, l]) => l.floor === f && k !== 'cafeteria').map(([k, l]) => {
      const who = pl[k] || [];
      return { k, name: l.name, desc: who.length ? l.desc : OFFICE_SOLO[k] ? '아무도 없다 · 혼자 업무 정리 (업무 +1)' : '아무도 없다 · 혼자 숨 돌리기', empty: !who.length, chips: who.map(id => chip(id, '')) };
    })]).filter(g => g[1].length);
    const r = await showMap({ title: '☀️ 오전 9시, 업무 시작! 어디부터 갈까?', sub: '오전에도 동료를 찾아갈 수 있어요 · 빈 곳에서는 혼자 일을 정리한다', groups, time: 'day',
      acts: [['desk', '💻 내 자리에서 업무에 집중 (업무 +2)']], tip: `${WEATHER[wxOf()].ic} 오늘 날씨: ${WEATHER[wxOf()].name}` });
    if (r.act === 'desk') {
      await setBg('office', 'day', 'cut'); await fadeIn();
      await narr(any(['(메일함 정리, 거래처 회신, 엑셀 표 두 장. 오전이 순식간에 지나갔다.)', '(모니터에 포스트잇을 붙여 가며 할 일을 하나씩 지웠다. 줄 긋는 맛이 있다.)', '(전화 세 통, 회신 다섯 통. 점심시간 종이 반갑다.)']));
      SND.sfx('type'); addWork(2);
    } else {
      const who = pl[r.loc] || [];
      if (!who.length) await solo(r.loc, 'day', false);
      else {
        let id = who[0];
        if (who.length > 1) { await banter(who, r.loc, 'day'); await setBg(r.loc, 'day', 'cut'); await fadeIn(); id = await pickChar(who, LOCS[r.loc].name, '누구에게 말을 걸까?'); await fadeOut(); }
        await meet({ id, loc: r.loc, time: 'day', kind: '' });
      }
    }
    await fadeOut(); endScene(); save();
  }

  // ── 야근(v2.7): 퇴근 후 6시에 고른다. 남아 있는 동료가 있다 ──
  async function overtime() {
    G.ot = (G.ot || 0) + 1; G.otDay = G.day; addTr('dil');
    await setBg('office', 'night', 'cut'); SND.bgm('overtime'); await fadeIn();
    const crew = G.ot === 1 ? ['singyu', 'gpt', 'quokka'] : [...OT_CREW].sort(() => Math.random() - .5).slice(0, Math.random() < .5 ? 1 : 2);
    if (G.ot === 1 && illOn('ot')) { await ill(['ot']); await narr('(오후 6시 반. 불이 반쯤 꺼진 사무실에 아직 몇 사람이 남아 있다. 키보드 소리, 계산기 소리, 컵라면 뚜껑 덮는 소리.)'); await ill(['off']); }
    else await narr(any(['(퇴근 시간이 지난 사무실. 모니터 불빛 몇 개가 아직 켜져 있다.)', '(창밖이 어두워졌다. 사무실에 남은 건 나와 키보드 소리, 그리고 몇 사람.)']));
    const pos = crew.length === 3 ? ['left', 'center', 'right'] : crew.length === 2 ? ['left', 'right'] : ['center'];
    crew.forEach((id, i) => show(id, pos[i])); await sleep(200);
    for (const id of crew) await sayLine(id, pickVar('ot.' + id, [...OT_SAY[id], ...(OT_SAY2[id] || [])]));
    const id = crew.length > 1 ? crew[await ask('누구에게 말을 걸까?', crew.map(c => `💬 ${CHARS[c].name}`))] : crew[0];
    const i = await ask(`${CHARS[id].name}에게 뭐라고 할까?`, OT_ACT.map(a => a[0])), [, t, line] = OT_ACT[i];
    if (t) { await sayLine(id, (OT_REACT[id] || [])[i] || line); emote(id, t === 2 ? 'heart' : 'music'); addAff(id, t === 2 ? 3 : 2); if (i === 1) addWork(1); }
    else { await narr('(각자 모니터를 보며 조용히 일했다. 같은 공간에서 각자 일하는 것도 묘하게 든든하다.)'); addWork(1); }
    SND.sfx('stamp'); await narr('(밤 9시 반. 마지막 저장 버튼을 눌렀다. 「다들 수고하셨습니다!」)');
    addWork(2); addMoney(MONEY.overtime);
    await badOtWarn(id);
  }

  // ── 회사 밖 (퇴근 후 · 주말) ──
  // 그 사람이 그곳에 나타날 확률(%). 하트가 많을수록 조금 더 자주 마주친다
  // ═════════ v4.0: 동네 축제 ═════════
  const festOn = (loc, d = G.day) => (typeof FEST !== 'undefined' && FEST.find(f => f.loc === loc && d >= f.d[0] && d <= f.d[1])) || null;
  const festsOf = d => (typeof FEST !== 'undefined' ? FEST.filter(f => d >= f.d[0] && d <= f.d[1]) : []);
  async function festMeet(id, loc) {
    const f = festOn(loc); if (!f || !f.say[id]) return;
    await sayLine(id, f.say[id]);
    const k = await ask(f.ic + ' ' + f.name + ' · 어떻게 할까?', [f.act + ' (♥ +' + FEST_AFF + ')', '💬 구경은 나중에, 이야기부터']);
    if (k === 0) { SND.sfx('heart'); await narr(f.actN); emote(id, 'heart'); addAff(id, FEST_AFF); (G.fest = G.fest || {})[f.k] = 1; cntUp('fest'); achCheck(); }
  }
  async function festSolo(loc) {
    const f = festOn(loc); if (!f) return;
    SND.sfx('fanfare'); toast('<span class="ico">' + f.ic + '</span><span>동네 축제 <b>' + f.name + '</b></span>');
    await narr(f.solo); (G.fest = G.fest || {})[f.k] = 1; effOf('fresh'); achCheck();
  }
  function chance(id, loc) {
    const h = HOBBY[id]; let p = h.at[loc] || 0;
    if (festOn(loc) && G.met && G.met[id]) p = Math.max(p, FEST_P) + FEST_ADD;   // 축제 날엔 그곳에 사람이 몰린다
    if (isWk()) { const wk = HOBBY_WK[id] || {}; p = loc in wk ? wk[loc] : Math.round(p * .5); if ((WEEKEND[id] || []).some(w => w[0] === loc)) p += 22; }
    else if (isFri() && p && BUL_LOCS.includes(loc)) p += 15;
    if (isWk() && festOn(loc) && G.met && G.met[id]) p = Math.max(p, FEST_P) + FEST_ADD;   // 불금: 한잔하는 곳·노래방에 사람이 몰린다
    if (p) { const wx = wxOf(); if (wx === 'r') p = OUTDOOR.includes(loc) ? p * .45 : p * 1.25; else if (wx === 'p' && ['park', 'river', 'street'].includes(loc)) p *= 1.25; }   // 날씨
    return p ? Math.min(90, Math.round(p + hearts(G.aff[id]) * 3)) : 0;
  }
  function outside(slot) {
    const wk = isWk(), out = {};
    for (const [k, l] of Object.entries(ELOCS)) if (wk ? l.wk.includes(slot) : l.eve) out[k] = [];
    for (const id of CHAR_IDS) {
      if (away(id)) continue;
      let fx0 = null;
      if (!wk) { const ev = readyAt(id, 2); if (ev && out[ev]) fx0 = { loc: ev, kind: 'ev' }; }
      else {
        const w = WK_IDX(G.day), sc = (w === 1 || w === 2) && WEEKEND[id] && WEEKEND[id][w - 1];
        if (WD(G.day) === 5 && sc && !G.flags['w_' + id + w] && [1, 2][sc[1]] === slot && out[sc[0]]) fx0 = { loc: sc[0], kind: 'wk', n: w };
      }
      const ap = apptOf(id, 'wk');
      if (!fx0 && ap && ap.slot === slot && out[ap.loc]) { out[ap.loc].push({ id, p: 100, kind: '', appt: ap }); continue; }
      if (fx0) { out[fx0.loc].push({ id, p: 100, kind: fx0.kind, n: fx0.n }); continue; }
      for (const k of Object.keys(out)) { const p = chance(id, k); if (p) out[k].push({ id, p }); }
    }
    return out;
  }
  // ── 사내 동호회(v3.7) ──
  const clubOk = () => typeof CLUB !== 'undefined' && G.club && CLUB[G.club] && !isWk() && WD(G.day) === CLUB[G.club].wd && G.clubDay !== G.day && !(CAL[G.day] && CAL[G.day].eve);
  async function clubMeet() {
    const c = CLUB[G.club], i = Math.min(G.clubN || 0, c.intro.length - 1), pos = c.mem.length === 3 ? ['left', 'center', 'right'] : ['left', 'right'];
    dress = 'coat'; await setBg(c.loc, c.time, 'cut'); await fadeIn();
    c.mem.forEach((id, j) => { show(id, pos[j]); if (G.met) G.met[id] = 1; });
    SND.sfx('chime'); await narr(c.intro[i]);
    for (const id of c.mem) await sayLine(id, c.say[id][i]);
    const [q, opts] = c.q[i], k = await ask(q, opts.map(o => o[0])), id = opts[k][1];
    await sayLine(id, c.re[id]); emote(id, 'heart');
    addAff(id, 3); c.mem.filter(x => x !== id).forEach(x => addAff(x, 1));
    await narr(c.outro);
    G.clubN = (G.clubN || 0) + 1; G.clubDay = G.day; cntUp('club'); achCheck();
    hide('all');
  }
  async function outsideSlot(second) {
    const slot = G.slot, wk = isWk();
    if (!second && await romanceBridge()?.beforeOutside(slot)) { await fadeOut(); endScene(); return; }
    if (!second) await apptClash('wk', '약속이 겹쳤다! 누구를 만나러 갈까?');
    const data = outside(slot);
    if (second) for (const k of Object.keys(data)) { data[k] = data[k].filter(w => !w.appt && !w.kind && !G.today['_seen' + w.id]).map(w => ({ ...w, p: Math.round(w.p * .7) })); }
    const tOf = k => (second ? 'night' : wk ? ['day', 'day', 'eve'][slot] : ELOCS[k].time);
    refreshHud(); SND.bgm(wxOf() === 'r' ? 'rain' : wk ? (slot === 2 ? 'night' : 'weekend') : 'night');
    const areas = [...new Set(Object.values(ELOCS).map(l => l.area))];
    const groups = areas.map(ar => [ar, Object.keys(data).filter(k => ELOCS[k].area === ar).map(k => {
      const who = data[k].sort((a, b) => b.p - a.p);
      return { k, name: ELOCS[k].name, time: tOf(k), desc: (festOn(k) ? '🎉 ' + festOn(k).name + ' · ' : '') + (who.length ? ELOCS[k].desc : '아는 얼굴은 없을 것 같다 · ' + ELOCS[k].desc), empty: !who.length,
        chips: who.slice(0, 4).map(w => chip(w.id, w.kind ? '!' : w.appt ? '약속' : w.p + '%', w.kind ? 'ev' : w.appt ? 'pr' : 'pc')) };
    })]).filter(g => g[1].length);
    const nm = ['오전 10시', '오후 2시', '저녁 6시'][slot];
    const r = wk && !second ? await townMap({ slot, data, tOf }) : second ? await showMap({ title: '🌙 밤 8시, 한 군데만 더 들러 볼까?', sub: '2차 · 얼굴 옆 숫자는 마주칠 확률 (밤이라 조금 낮아요)', groups, cls: 'wk eve', acts: [['home', '🏠 이제 집으로']], tip: `${WEATHER[wxOf()].ic} ${WEATHER[wxOf()].name} · 오늘 이미 만난 사람은 없어요` }) : await showMap({ title: wk ? `${['☀️', '🌤', '🌆'][slot]} ${DAY_NAMES[WD(G.day)]} ${nm}, 어디로 갈까?` : (WD(G.day) === 4 ? '🔥 불금! 퇴근 후 6시, 어디로 갈까?' : '🌇 퇴근 후 6시, 어디로 갈까?'),
      sub: '얼굴 옆 숫자는 그곳에서 마주칠 확률 · 아무도 없어도 갈 수 있어요', groups, cls: 'wk' + (!wk || slot === 2 ? ' eve' : ''),
      acts: [...(!second && planOk() ? [['plan', PLAN[planOf(G.day).k].ic + ' 예정: ' + PLAN[planOf(G.day).k].name + ' (' + PLAN[planOf(G.day).k].d + ')']] : []), ...(!second && clubOk() ? [['club', CLUB[G.club].ic + ' ' + CLUB[G.club].name + ' 모임 (회원 모두 호감 ↑)']] : []), ...(wk ? [] : [['ot', '🖥 야근한다 (업무 +3 · 수당 5,000원)']]), ['home', wk ? '🏠 집에서 보낸다' : '🏠 곧장 집으로']], tip: `${WEATHER[wxOf()].ic} ${WEATHER[wxOf()].name}` + (wk ? ' · 주말에는 사복 차림의 동료를 만날 수 있어요' : '') });
    if (r.act === 'home') await homeRest();
    else if (r.act === 'ot') { if (await badOtStop()) await homeRest(); else await overtime(); }
    else if (r.act === 'club') await clubMeet();
    else if (r.act === 'plan') await planRun();
    else {
      const loc = r.loc, time = tOf(loc), here = data[loc].filter(w => w.kind || w.appt || Math.random() * 100 < w.p);
      dress = wk ? 'casual' : 'coat';   // 평일 퇴근 후는 봄 외투, 주말은 사복
      if (!here.length) await solo(loc, time, true);
      else {
        let id = here[0].id;
        if (here.length > 1) { if (!here.some(w => w.kind || w.appt)) await banter(here.map(w => w.id), loc, time); await setBg(loc, time, 'cut'); await fadeIn(); await narr(`(${ELOCS[loc].name}에 아는 얼굴이 ${here.length}명이나 있다.)`); id = await pickChar(here.map(w => w.id), ELOCS[loc].name, '누구에게 말을 걸까?'); await fadeOut(); }
        const w = here.find(x => x.id === id);
        G.today['_seen' + id] = 1;
        await meet({ id, loc, time, kind: w.kind || '', n: w.n, out: true, promise: w.appt || null });
        if (loc === 'store') { await narr('(나온 김에 계산대 앞 진열대도 둘러봤다.)'); await shop(); }
      }
      // 2차(v2.8): 평일 퇴근 후 · 주말 저녁에 한 군데 더
      if (!second && (!wk || slot === 2) && !G.today._second) {
        await fadeOut(); endScene(); await setBg('street', 'night', 'cut'); await fadeIn();
        await narr(pickVar('2nd', SECOND_SAY));
        if (await ask('어떻게 할까?', ['🌙 한 군데 더 들른다', '🏠 오늘은 이만 집으로']) === 0) { G.today._second = 1; await fadeOut(); endScene(); return outsideSlot(true); }
      }
    }
    await fadeOut(); endScene(); save();
  }
  // ── 주말 동네 지도(v2.4): 누가 어디 있는지는 보여 주지 않는다. 가 보면 확률로 마주친다 ──
  const TOWN = {
    park: [15, 47, '🌸'], bakery: [29, 37, '🥐'], bookstore: [37, 23, '📚'], downtown: [48, 36, '🛍️'], cinema: [60, 21, '🎬'], karaoke: [70, 33, '🎤'],
    amuse: [86, 22, '🎡'], pcbang: [57, 50, '🎮'], batting: [75, 51, '⚾'], store: [40, 55, '🏪'], pocha: [26, 63, '🏮'], bar: [47, 66, '🎹'],
    river: [63, 75, '🌉'], aquarium: [71, 62, '🐠'], street: [36, 44, '🚶'],
    bowling: [84, 43, '🎳'], boardcafe: [24, 25, '🎲'], market: [11, 30, '🧺'],
    gym: [90, 60, '🏋️'], gallery: [17, 77, '🖼️'], flower: [14, 61, '💐'],
    hike: [5, 42, '⛰️'], bike: [83, 77, '🚲'], camp: [72, 89, '🏕️'], nightmkt: [56, 86, '🍢'],
  };
  function townSvg() {
    const tree = (x, y, r, c) => `<circle cx="${x}" cy="${y + r * .5}" r="${r}" fill="#000" opacity=".08"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x - r * .3}" cy="${y - r * .3}" r="${r * .45}" fill="#fff" opacity=".18"/>`;
    let trees = ''; const T = [[70, 250, 26], [120, 300, 22], [60, 360, 24], [150, 380, 20], [210, 290, 18], [100, 440, 22], [180, 450, 19], [240, 370, 16], [40, 470, 18], [250, 470, 15]];
    T.forEach(([x, y, r], i) => { trees += tree(x, y, r, i % 3 === 0 ? '#f5b7c8' : i % 3 === 1 ? '#7cc06c' : '#62ad5a'); });
    let rt = ''; for (let i = 0; i < 26; i++) { const x = 700 + i * 23, y = 610 - Math.sin(i * .5) * 6; rt += tree(x, y - 40, 9, i % 2 ? '#7cc06c' : '#f5b7c8'); }
    const bld = (x, y, w, h, c, r = '#e46f6f') => `<rect x="${x + 4}" y="${y + 6}" width="${w}" height="${h}" rx="5" fill="#000" opacity=".1"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${c}"/><rect x="${x}" y="${y}" width="${w}" height="${Math.min(12, h * .3)}" rx="5" fill="${r}"/>` +
      Array.from({ length: Math.floor((h - 16) / 14) }, (_, j) => Array.from({ length: Math.floor((w - 8) / 13) }, (_, k) => `<rect class="win" x="${x + 6 + k * 13}" y="${y + 16 + j * 14}" width="7" height="8" rx="1.5" fill="#cfe6ff"/>`).join('')).join('');
    const B = [[430, 170, 70, 80, '#fff4e0', '#f08a5d'], [510, 190, 60, 60, '#ffe7ee', '#ff8fab'], [580, 160, 66, 90, '#eaf3ff', '#5b8fd8'], [420, 270, 56, 56, '#f4ecff', '#9b7be0'], [560, 280, 54, 50, '#fffbe6', '#e3b341'],
      [330, 120, 60, 70, '#eef7ea', '#6bb26a'], [700, 120, 70, 66, '#fff0e6', '#e57c4b'], [780, 200, 60, 58, '#f0f4ff', '#6a7fd8'], [640, 330, 70, 60, '#fff2f6', '#d8607f'], [900, 330, 66, 60, '#eef9f4', '#3fa98a'],
      [290, 400, 60, 50, '#fff6ea', '#c9773b'], [520, 420, 64, 54, '#f3f0ff', '#7b6fd0'], [820, 410, 56, 50, '#fffbe9', '#d9a62a'], [980, 200, 54, 50, '#ffeef0', '#e0607a']];
    const wheel = `<g transform="translate(1100 130)"><circle r="78" fill="none" stroke="#ff8fab" stroke-width="6"/><circle r="70" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/>${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, x = Math.cos(a) * 78, y = Math.sin(a) * 78; return `<line x1="0" y1="0" x2="${x}" y2="${y}" stroke="#ffc1d1" stroke-width="2"/><rect x="${x - 8}" y="${y - 6}" width="16" height="13" rx="4" fill="${['#ffd56b', '#7fb2ff', '#8fd18a', '#ff9db5'][i % 4]}"/>`; }).join('')}<circle r="10" fill="#ff6f91"/><path d="M-40 110 L0 0 L40 110" stroke="#c97b93" stroke-width="7" fill="none"/></g>
      <g transform="translate(1000 230)"><path d="M0 40 L30 0 L60 40 Z" fill="#ff9db5"/><path d="M30 0 L45 40 L15 40 Z" fill="#fff" opacity=".5"/><rect x="2" y="40" width="56" height="26" fill="#fff4f7"/><path d="M60 40 L90 6 L120 40 Z" fill="#7fb2ff"/><rect x="62" y="40" width="56" height="26" fill="#f2f7ff"/></g>`;
    const aqua = `<g transform="translate(925 408) scale(.75)"><ellipse cx="20" cy="70" rx="95" ry="16" fill="#000" opacity=".08"/><path d="M-70 64 Q20 -40 110 64 Z" fill="#8fd0f5"/><path d="M-70 64 Q20 -40 110 64" fill="none" stroke="#fff" stroke-width="4" opacity=".6"/><path d="M-40 60 Q20 -10 80 60" fill="none" stroke="#5fb4e6" stroke-width="3"/><path d="M-6 36 q14 -12 28 0 q-14 12 -28 0 z M22 36 l9 -7 v14 z" fill="#ff9d5c"/></g>`;
    return `<svg viewBox="0 0 1280 720" preserveAspectRatio="none" class="townart">
      <defs><linearGradient id="tw-land" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6efd8"/><stop offset="1" stop-color="#efe4c6"/></linearGradient>
      <linearGradient id="tw-river" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6fb8ea"/><stop offset=".5" stop-color="#8ccdf3"/><stop offset="1" stop-color="#6ab3e6"/></linearGradient>
      <pattern id="tw-dot" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="#d9caa3" opacity=".6"/></pattern></defs>
      <rect width="1280" height="720" fill="url(#tw-land)"/><rect width="1280" height="720" fill="url(#tw-dot)"/>
      <path d="M-20 150 Q60 120 200 170 Q300 210 300 330 Q300 470 200 520 Q80 560 -20 520 Z" fill="#bfe3a4"/><path d="M-20 150 Q60 120 200 170 Q300 210 300 330 Q300 470 200 520 Q80 560 -20 520" fill="none" stroke="#9fcf86" stroke-width="5" stroke-dasharray="2 10" stroke-linecap="round"/>
      <path d="M40 330 Q140 300 260 360" stroke="#f4e9c8" stroke-width="10" fill="none" stroke-linecap="round"/><ellipse cx="150" cy="340" rx="44" ry="20" fill="#9ed2ef"/>
      <path d="M-20 560 Q300 520 640 590 T1300 560 L1300 720 L-20 720 Z" fill="#cfe9b4"/>
      <path d="M-20 615 Q320 575 640 640 T1300 610 L1300 700 Q980 740 640 700 T-20 690 Z" fill="url(#tw-river)"/>
      <g stroke="#fff" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round" class="waves"><path d="M80 640 q20 -8 40 0"/><path d="M300 625 q20 -8 40 0"/><path d="M520 660 q20 -8 40 0"/><path d="M860 650 q20 -8 40 0"/><path d="M1080 640 q20 -8 40 0"/><path d="M200 675 q20 -8 40 0"/><path d="M980 680 q20 -8 40 0"/></g>
      <g><rect x="780" y="588" width="34" height="132" fill="#e8dcc0"/><rect x="776" y="586" width="42" height="8" fill="#c9b88f"/><path d="M780 610 h34 M780 640 h34 M780 670 h34" stroke="#fff" stroke-width="3" opacity=".5"/></g>
      ${rt}
      <g stroke="#fff" stroke-linecap="round" fill="none"><path d="M300 330 H1280" stroke-width="16"/><path d="M480 60 V600" stroke-width="16"/><path d="M860 40 V600" stroke-width="14"/><path d="M300 520 Q560 470 860 520 T1280 500" stroke-width="12"/><path d="M200 90 Q420 60 700 90 T1280 80" stroke-width="10"/></g>
      <g stroke="#e7dbb9" stroke-linecap="round" fill="none" stroke-width="2" stroke-dasharray="10 12"><path d="M300 330 H1280"/><path d="M480 60 V600"/><path d="M860 40 V600"/></g>
      ${B.map(b => bld(...b)).join('')}${trees}${wheel}${aqua}
      <g class="clouds"><g opacity=".85"><ellipse cx="180" cy="70" rx="60" ry="20" fill="#fff"/><ellipse cx="220" cy="58" rx="40" ry="22" fill="#fff"/></g><g opacity=".75"><ellipse cx="760" cy="50" rx="70" ry="18" fill="#fff"/><ellipse cx="800" cy="40" rx="40" ry="18" fill="#fff"/></g></g>
    </svg>`;
  }
  function townMap({ slot, data, tOf }) {
    return new Promise(async res => {
      const el = $('#screen-map'), nm = ['오전 10시', '오후 2시', '저녁 6시'][slot], tcls = ['am', 'pm', 'ev'][slot];
      el.className = 'screen town ' + tcls; el.classList.remove('hidden');
      const locs = Object.keys(data).filter(k => TOWN[k]);
      const lucky = k => data[k].some(w => w.kind);   // 토요일 나들이 장면이 있는 곳: 누구인지는 숨기고 반짝임만
      el.innerHTML = `<div class="map">${townSvg()}<div class="tint"></div>${locs.map((k, i) => `<button class="pin${lucky(k) ? ' lucky' : ''}${festOn(k) ? ' fest' : ''}" data-loc="${k}" style="left:${TOWN[k][0]}%;top:${TOWN[k][1]}%;animation-delay:${.15 + i * .04}s"><i><span>${TOWN[k][2]}</span></i><b>${ELOCS[k].name}</b>${festOn(k) ? `<em class="fst">${festOn(k).ic} 축제</em>` : ''}</button>`).join('')}</div>
        <div class="head"><h2>${['☀️', '🌤', '🌆'][slot]} ${DAY_NAMES[WD(G.day)]} ${nm}, 어디로 나가 볼까?</h2><p>누가 어디 있는지는 가 봐야 알아요 · 좋아하는 곳에서 자주 마주칩니다</p></div>
        <div class="card hidden"><div class="th"></div><div class="tx"><b></b><small></small><p></p></div><button class="btn go">🚶 여기로 간다</button></div>
        <button class="btn sub home">🏠 집에서 보낸다</button>`;
      await fadeIn();
      const card = el.querySelector('.card'); let sel = null;
      const pick = k => {
        sel = k; el.querySelectorAll('.pin').forEach(p => p.classList.toggle('on', p.dataset.loc === k));
        card.classList.remove('hidden'); card.querySelector('.th').innerHTML = BG.render(k, tOf(k), true);
        card.querySelector('b').textContent = ELOCS[k].name; card.querySelector('small').textContent = `${ELOCS[k].area} · ${nm}`;
        const fans = CHAR_IDS.filter(id => G.hob[id] && (HOBBY_WK[id] || {})[k] >= 20).map(id => CHARS[id].name);   // 수첩에 취미를 적은 사람만 힌트로
        card.querySelector('p').textContent = (festOn(k) ? '🎉 ' + festOn(k).name + ' — ' + festOn(k).desc + ' · ' : '') + (lucky(k) ? '✨ 왠지 좋은 일이 생길 것 같은 곳 · ' : '') + ELOCS[k].desc + (fans.length ? ` · 📒 이곳을 좋아하는 사람: ${fans.join(', ')}` : '');
        card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
      };
      el.onclick = e => {
        if (busyModal) return;
        if (e.target.closest('.home')) { SND.sfx('choice'); el.onclick = null; return done({ act: 'home' }); }
        if (e.target.closest('.go') && sel) { SND.sfx('choice'); el.onclick = null; return done({ loc: sel }); }
        const p = e.target.closest('.pin'); if (!p) return;
        SND.sfx('pop'); if (sel === p.dataset.loc && e.detail > 1) { el.onclick = null; return done({ loc: sel }); }
        pick(p.dataset.loc);
      };
      async function done(r) { await fadeOut(); el.classList.add('hidden'); el.innerHTML = ''; el.className = 'screen hidden'; res(r); }
    });
  }
  const WK_HI = {
    gpt: 'surprise|{name} 사원. …주말에 직원을 만나면 뭐라고 인사해야 하는지, 아직도 모르겠군요. 좋은 주말입니다.', meru: 'joy|어, 후배님?! 주말에 보니까 더 반갑다! 사복 잘 어울려요!',
    singyu: 'smile|주말에 마주칠 확률을 계산해 본 적이 있는데… 생각보다 높았네요.', byeong: 'smile|어, 신입. 주말에도 보네. 이쯤 되면 우연 아니지?',
    itwo: 'happy|어머, {name} 씨. 오늘은 면담 아니니까 편하게 인사해요. 안녕!', quokka: 'surprise|으앗, {name} 님! 현실 세계에서 만나다니… 아니 회사도 현실이지만요!',
    ramu: 'joy|{name} 씨다! 주말에 만나면 행운이래요. 방금 제가 지어낸 말이에요!', mok: 'joy|꺄, 주말 우연! 사진 한 장 찍어요, 기념으로!',
    aryeon: 'think|…주말에도 보네. 따라온 거 아니지? …아니면 됐어.', mona: 'flustered|아, 안녕하세요…! 주말에 회사 분을 만나니까… 심장이 두 배로 뛰어요…',
  };

  // ── 만남 ──
  // kind: 'ev' = 이야기 장면, 'wk' = 토요일 나들이 장면, '' = 평소 만남(대화 + 상호작용)
  async function meet(o) {
    const { id, loc, time } = o, c = CHARS[id]; let gid = id;
    if (o.out && ELOCS[loc]) (G.visit = G.visit || {})[loc] = 1;
    if (o.kind === 'ev') {
      const n = ++G.ev[id]; await fadeIn();
      await card(`${c.name} · ${['첫 번째', '두 번째', '세 번째'][n - 1]} 이야기`, SCENES[`${id}${n}`] && SCENES[`${id}${n}`].title || c.tag, '', 1500);
      dress = null; relSkip++; try { await run(`${id}${n}`); addAff(id, 4); } finally { relSkip--; }   // 이야기 장면은 대본이 정한 옷차림으로 · v5.0 연애감정에만
    } else if (o.kind === 'wk') {
      G.flags['w_' + id + o.n] = 1; await fadeIn();
      await card(`${DAY_NAMES[WD(G.day)]} · ${placeName(loc)}`, SCENES[`${id}_w${o.n}`] && SCENES[`${id}_w${o.n}`].title || c.name, '', 1400);
      dress = 'casual'; await run(`${id}_w${o.n}`); addAff(id, 5);
    } else if (o.out && HOBBY[id].main === loc && !G.hob[id] && SCENES[id + '_h']) {
      G.hob[id] = 1; await setBg(loc, time, 'cut'); await fadeIn();
      await card(`${c.name}의 퇴근 후`, SCENES[id + '_h'].title || HOBBY[id].h, '알게 된 취미는 📒 수첩에 적힙니다', 1500);
      await run(id + '_h'); addAff(id, 5);
      toast(`<span class="ico">📒</span><span>${c.name}의 취미 <b>수첩에 기록</b></span>`);
    } else {
      await setBg(loc, time, 'cut'); show(id, 'center', poseFor(id, loc));
      if (o.out && !(wxOf() === 'r' && OUTDOOR.includes(loc)) && PLACE_BGM[loc]) SND.bgm(PLACE_BGM[loc]);   // v3.2 그 장소에 어울리는 곡
      await fadeIn();
      const pk = o.out && PLACE_ILL[id + '.' + loc], seen = G.ills = G.ills || {}; let greeted = false;
      if (pk && illOn(pk[0]) && (!seen[pk[0]] || Math.random() < .35)) {   // 그 장소다운 모습: 처음엔 꼭, 그다음엔 가끔
        seen[pk[0]] = 1; await ill([pk[0]]); await sayLine(id, pk[1]); await ill(['off']); addAff(id, 1); greeted = true;
      }
      if (o.promise) { o.promise.kept = 1; cntUp('kept'); await narr(`(약속대로 ${c.name}${id === 'gpt' ? ' 지부장님이' : ' 씨가'} 먼저 와 있었다.)`); addAff(id, 2); }
      const h = HOBBY[id];
      if (o.out && !greeted && await placeTalk(id, loc)) greeted = true;
      if (o.out && !greeted) await sayLine(id, loc === h.main && G.hob[id] ? pickVar('again.' + id, h.again) : h.say[loc] && Math.random() < .6 ? h.say[loc] : pickVar('outhi.' + id, isWk() ? [WK_HI[id], ...OUT_HI[id]] : OUT_HI[id]));
      else if (!o.out && G.talk[id] < 3) await run(`${id}_t${(G.talk[id]++ % 3) + 1}`);
      else if (!o.out && await ctxSay(id, o)) G.talk[id]++;   // v4.3 평소 인사 대신 지금 상황에 맞는 말
      else { G.talk[id]++; const lv = chatLv(id); await sayLine(id, pickVar('greet.' + id + lv, typeof GREET_T === 'undefined' || lv === 1 ? GREET[id] : lv ? [...GREET_T[id][1], ...GREET[id].slice(0, 2)] : GREET_T[id][0])); }
      await ctxSay(id, o, true);   // 꼭 할 말(출장 · 선물 · 야근 · 오랜만)은 어디서든 덧붙인다
      if (o.out) { (G.visit = G.visit || {})[loc] = 1; await festMeet(id, loc); }
      if (BIRTHDAY[G.day] === id) await birthdayTalk(id);
      await jealousyAfter(id);
      await sickAfter(id);
      await tellCal(id, .4);
      addAff(id, 2 + styleBonus(id)); fortHit(id, o.out ? loc : null);
      await interact(id);
      const jw = await jealousy(id);
      if (jw) gid = jw;
      else if (o.out) await together(id, loc);
      else if (Math.random() < .3) await inviteMaybe(id);
    }
    metMark(id); focusBonus(id); freshBonus(id);
    await sleep(400);
    if (!sprites[gid]) { await setBg(loc, time, 'cut'); hide('all'); show(gid, 'center'); }
    await giftPrompt(gid);
    if (gid === id) await romanceBridge()?.afterMeet(o);
  }
  // 포즈 그림이 있는 사람은 장소에 맞는 자세로 선다
  const POSE_AT = { singyu: { cafe: ['cafe'], office: ['open', 'cross'], meeting: ['cross'] }, byeong: { office: ['laptop', 'phone'], cafe: ['coffee'], rooftop: ['phone', 'cross'], store: ['hold'], copy: ['hold'], lobby: ['phone'] },
    gpt: { chief: ['doc', 'watch'], office: ['doc'], meeting: ['doc'], lobby: ['watch'], cafeteria: ['watch'] },
    meru: { office: ['idea'], meeting: ['idea'], cafe: ['coffee'], pantry: ['coffee'], rooftop: ['coffee', 'idea'] },
    itwo: { pantry: ['tea'], cafe: ['tea'], office: ['wave'], lobby: ['wave'], rooftop: ['tea'] },
    quokka: { server: ['laptop', 'phone'], office: ['laptop'], meeting: ['laptop'], stairs: ['phone'], rooftop: ['phone'] },
    ramu: { lobby: ['phone', 'wave'], office: ['phone'], cafe: ['wave'], cafeteria: ['wave'] },
    mok: { office: ['clip'], meeting: ['clip', 'cheer'], cafeteria: ['cheer'], lobby: ['cheer', 'clip'], rooftop: ['cheer'] },
    aryeon: { studio: ['tablet', 'cross'], office: ['tablet'], meeting: ['cross'], rooftop: ['cross'] },
    mona: { pantry: ['tray', 'postit'], office: ['postit'], copy: ['postit'], cafe: ['tray'] } };
  // 주말(사복)에는 사복 자세: 장소별 목록, 없으면 '_'(어디서나 어울리는 자세)
  const WK_POSE_AT = {
    gpt: { river: ['run', 'stretch'], park: ['run', 'stretch'], batting: ['stretch'] },
    meru: { downtown: ['wphone', 'wwave'], park: ['wphone'], amuse: ['wphone', 'wwave'], aquarium: ['wphone'], _: ['wwave'] },
    singyu: { bar: ['wsheet'], bookstore: ['wsheet'], _: ['wwave'] },
    byeong: { batting: ['wbat'], _: ['wcan'] },
    itwo: { park: ['wtea', 'wbook'], bookstore: ['wbook'], river: ['wtea'], bakery: ['wtea'], _: ['wtea'] },
    quokka: { pcbang: ['wgame'], store: ['wbag'], downtown: ['wbag'], _: ['wgame'] },
    ramu: { bakery: ['wbread'], _: ['wwave'] },
    mok: { karaoke: ['wmic'], _: ['wcamera'] },
    aryeon: { river: ['wsketch'], park: ['wsketch'], bookstore: ['wbook'], _: ['wsketch'] },
    mona: { park: ['wplant'], _: ['wbag'] },
  };
  // 평일 퇴근 후(외투)라도 운동하러 나온 사람은 운동복 자세
  const OUT_POSE_AT = { gpt: { river: ['run', 'stretch'], park: ['run'] } };
  const poseFor = (id, loc) => {
    if (dress === 'coat') { const l = OUT_POSE_AT[id] && OUT_POSE_AT[id][loc]; return l && Math.random() < .8 ? any(l) : undefined; }
    if (dress === 'casual') { const m = WK_POSE_AT[id], l = m && (m[loc] || m._); return l && Math.random() < .8 ? any(l) : undefined; }
    if (isWk() || dress) return undefined; const l = POSE_AT[id] && POSE_AT[id][loc]; return l && Math.random() < .75 ? any(l) : undefined; };
  // v2.6: 한 번 만나면 대화 기회 최대 3번(같은 행동은 한 번만). 두 번째부터는 호감도가 조금 덜 오른다
  const TALK_TURNS = 4;
  // ── 수다 떨기(v3.1): 호감도 단계(CHAT_AT)마다 다른 말투의 여러 줄 대화 + 마지막에 내 대답 고르기 ──
  const chatLv = id => typeof CHAT_AT === 'undefined' ? 1 : G.aff[id] >= CHAT_AT[1] ? 2 : G.aff[id] >= CHAT_AT[0] ? 1 : 0;
  async function chat(id) {
    const lv = chatLv(id), U = G.chat = G.chat || {}, used = U[id] = U[id] || [], key = (l, j) => l * 10 + j;
    let pick = null;
    for (let l = lv; l >= 0 && pick === null; l--) { const j = CHAT[id][l].findIndex((_, x) => !used.includes(key(l, x))); if (j >= 0) pick = key(l, j); }
    if (pick === null) { pick = CHAT[id][lv].map((_, x) => key(lv, x)).sort((a, b) => used.indexOf(a) - used.indexOf(b))[0]; used.splice(used.indexOf(pick), 1); }
    used.push(pick);
    const C = CHAT[id][Math.floor(pick / 10)][pick % 10];
    for (const ln of C.l) { if (ln.startsWith('me|')) await say({ who: 'me', text: ln.slice(3) }); else await sayLine(id, ln); }
    const q = C.q.slice().sort(() => Math.random() - .5), i = await ask(`${CHARS[id].name}에게 뭐라고 할까?`, q.map(o => o[0]));
    await say({ who: 'me', text: q[i][0].replace(/^「|」$/g, '') });
    await sayLine(id, q[i][1]); emote(id, q[i][2] >= 2 ? 'heart' : 'music');
    return q[i][2];
  }
  async function interact(id) {
    const keys = Object.keys(ACTS), G0 = G.know = G.know || {}, used = new Set();
    for (let turn = 0; turn < TALK_TURNS; turn++) {
      const left = keys.filter(k => !used.has(k)); if (!left.length) break;
      const mark = k => (k + '.' + id in G0 ? (G0[k + '.' + id] === 2 ? ' 💗' : G0[k + '.' + id] < 0 ? ' 💧' : '') : '');
      const q = turn ? `${withJ(CHARS[id].name, '과')} 조금 더 이야기할까? (남은 기회 ${TALK_TURNS - turn}번)` : `${CHARS[id].name}에게 무엇을 해 볼까? (대화 기회 ${TALK_TURNS}번)`;
      const i = await ask(q, [...left.map(k => ACTS[k] + mark(k)), turn ? '👋 이만 인사하고 간다' : '👋 가볍게 인사만 하고 간다']);
      if (i >= left.length) { await narr(turn ? '(「다음에 또 얘기해요」 손을 흔들고 돌아섰다.)' : '(가볍게 눈인사를 하고 돌아섰다.)'); return; }
      if (left[i] === 'talk' && typeof CHAT !== 'undefined' && CHAT[id]) {
        used.add('talk'); G0['talk.' + id] = 2; const a = await chat(id); addAff(id, turn ? a - 1 : a + 1); continue;
      }
      const k = left[i], [tier, line0] = INTER[id][k], line = pickVar('in.' + k + '.' + id, [line0, ...((INTER2[id] || {})[k] || [])]);
      used.add(k); G0[k + '.' + id] = tier;
      await sayLine(id, line);
      if (tier === 2) emote(id, 'heart'); else if (tier < 0) emote(id, 'sweat');
      addAff(id, tier === 2 ? (turn ? 1 : 3) : tier === 1 ? (turn ? 0 : 1) : -2);
      if (tier < 0 && turn < TALK_TURNS - 1) { await narr('(분위기가 살짝 어색해졌다. 오늘은 여기까지 하는 게 좋겠다.)'); return; }
      if (!turn && DEEP[id]) await deepTalk(id, k);
    }
  }
  // ── 장소 대화(v3.2): 밖에서 마주치면 그 장소다운 짧은 대화 + 내 대답. 그룹마다 한 번씩 ──
  async function placeTalk(id, loc) {
    if (typeof PLACE_TALK === 'undefined') return false;
    const g = PLACE_GROUP[loc], T = g && PLACE_TALK[id] && PLACE_TALK[id][g]; if (!T) return false;
    const seen = G.ptalk = G.ptalk || {}, k = id + '.' + g;
    if (seen[k] || Math.random() > PLACE_TALK_P) return false;
    seen[k] = 1; cntUp('ptalk');
    for (const ln of T.l) { const [w, ...r] = ln.split('|'); if (w === 'me') await say({ who: 'me', text: r.join('|') }); else await sayLine(id, ln); }
    const opts = T.q.map((q, i) => [q, i]).sort(() => Math.random() - .5);
    const i = await ask('뭐라고 대답할까?', opts.map(([q]) => q[0]));
    const [q] = opts[i];
    await say({ who: 'me', text: q[0].replace(/^「|」$/g, '') });
    await sayLine(id, q[1]);
    if (q[2] >= 3) { emote(id, 'heart'); SND.sfx('heart'); }
    addAff(id, q[2]);
    return true;
  }
  // 이어지는 대화: 상대(INTER) → 나 → 상대 → 나 → 상대 → 나
  async function deepTalk(id, act) {
    const D = DEEP[id], G0 = G.know, nm = CHARS[id].name, mark = key => (key in G0 ? (G0[key] === 2 ? ' 💗' : G0[key] < 0 ? ' 💧' : '') : '');
    const react = async (tier, line, aff) => { await sayLine(id, line); if (tier === 2) emote(id, 'heart'); else if (tier < 0) emote(id, 'sweat'); addAff(id, aff[tier] || 0); };
    // 나 ① 맞장구·되묻기·농담
    const st = Object.keys(DEEP_STYLE), me = DEEP_ME[act] || DEEP_ME.talk;
    const i1 = await ask(`${nm}에게 뭐라고 대답할까?`, st.map(s => `${DEEP_STYLE[s]} — 「${me[s]}」${mark('re.' + s + '.' + id)}`));
    await say({ who: 'me', text: me[st[i1]] });
    const [t1, l1] = D.re[st[i1]]; G0['re.' + st[i1] + '.' + id] = t1;
    await react(t1, l1, { 2: 1, '-1': -1 });
    // 상대 ② 화제 → 나 ②
    const G1 = G.deep = G.deep || {}, n = (G1[id] = (G1[id] || 0) + 1) - 1, [tq, opts] = D.topics[n % D.topics.length], tk = 't' + (n % D.topics.length);
    await sayLine(id, tq);
    const i2 = await ask(`${nm}의 이야기에 뭐라고 할까?`, opts.map((o, j) => `「${o[0]}」${mark(tk + '.' + j + '.' + id)}`));
    const [ml, t2, l2] = opts[i2]; G0[tk + '.' + i2 + '.' + id] = t2;
    await say({ who: 'me', text: ml });
    await react(t2, l2, { 2: 2, 1: 1, '-1': -1 });
    if (t2 === 2) unlockFact(id);
    // 상대 ③ 마무리 → 나 ③
    await sayLine(id, pickVar('bye.' + id, [D.bye, ...(DEEP_BYE2[id] || [])]));
    const i3 = await ask('마지막으로 한마디', DEEP_BYE.map(b => b[0]));
    await say({ who: 'me', text: DEEP_BYE[i3][1] });
    if (i3 < 2) emote(id, 'music');
  }
  // ───────── v2.8 ─────────
  // 숨은 일정: 알게 되면 달력에 적힌다
  const calKnown = d => !!(G.calKnown && G.calKnown[d]) || d <= G.day;
  function revealCal(d) {
    G.calKnown = G.calKnown || {}; if (G.calKnown[d]) return false;
    G.calKnown[d] = 1; const c = CAL[d], b = BIRTHDAY[d];
    if (b) unlockFact(b, 0, true);
    SND.sfx('pop'); toast(`<span class="ico">📅</span><span>달력에 <b>${d + 1}일 ${c && c.cal ? c.cal : b ? CHARS[b].name + ' 생일' : '일정'}</b> 추가</span>`);
    return true;
  }
  // 이 사람이 알려 줄 수 있는, 아직 모르는 가까운 일정(7일 안). p = 꺼낼 확률. force = 알려 주는 사람이 아니어도 대신 전한다
  async function tellCal(id, p = 1, force = false) {
    if (Math.random() > p) return false;
    const days = Object.keys(CAL_TELL).map(Number).filter(d => d > G.day && d <= G.day + 7 && !(G.calKnown || {})[d]).sort((a, b) => a - b);
    const mine = days.find(d => CAL_TELL[d][0] === id), d = mine !== undefined ? mine : force ? days[0] : undefined;
    if (d === undefined) return false;
    const [who, line] = CAL_TELL[d];
    if (who === id) await sayLine(id, line);
    else { const c = CAL[d], b = BIRTHDAY[d]; await sayLine(id, `smile|참, 들었어요? ${d + 1}일에 ${c && c.cal ? c.cal + ' 있대요' : b ? CHARS[b].name + ' 씨 생일이래요' : '뭔가 있대요'}. 달력에 적어 둬요.`); }
    revealCal(d); return true;
  }
  // 인물 수첩: 알게 된 것
  function unlockFact(id, i, quiet) {
    const F = FACTS[id]; if (!F) return false;
    const have = (G.facts = G.facts || {})[id] = G.facts[id] || [];
    if (i === undefined) { const left = F.map((_, j) => j).filter(j => !have.includes(j) && j > 0); if (!left.length) return false; i = left[0]; }
    if (have.includes(i)) return false;
    have.push(i);
    if (i === 0) { const d = +Object.keys(BIRTHDAY).find(k => BIRTHDAY[k] === id); if (d >= 0 && !(G.calKnown || {})[d]) { G.calKnown[d] = 1; toast(`<span class="ico">🎂</span><span>달력에 <b>${CHARS[id].name} 생일</b> 추가</span>`); } }
    if (!quiet) toast(`<span class="ico">📒</span><span>${CHARS[id].name}: <b>${F[i].split(' — ')[0]}</b></span>`);
    return true;
  }
  // 생일: 처음 만나면 축하 장면(생일을 알고 있으면 먼저 축하할 수 있다)
  async function birthdayTalk(id) {
    const k = 'bd_' + id; if (G.flags[k]) return; G.flags[k] = 1;
    const knew = ((G.facts || {})[id] || []).includes(0) || memFact(id, 0);
    if (knew) {
      if (await ask('오늘은 ' + CHARS[id].name + '의 생일이다.', ['🎂 「생일 축하해요!」', '🤫 모르는 척한다']) === 0) {
        await say({ who: 'me', text: '생일 축하해요! 오늘인 거 알고 있었어요.' });
        const bi = illOn('bday_' + id) ? 'bday_' + id : illOn('bday') ? 'bday' : null;
        if (bi) {
          await ill([bi]); await narr('(탕비실 테이블 위, 미리 부탁해 둔 작은 케이크에 촛불이 켜졌다.)');
          await sayLine(id, BDAY_SAY[id][0]); await sayLine(id, BDAY_SAY[id][1]); await ill(['off']);
          emote(id, 'heart'); fx(['sparkle']);
        } else { await sayLine(id, BDAY_SAY[id][0]); emote(id, 'heart'); fx(['sparkle']); await sayLine(id, BDAY_SAY[id][1]); }
        cntUp('bday'); addAff(id, 6);
        toast('<span class="ico">🎁</span><span>오늘 선물하면 효과 <b>두 배</b></span>');
      } else await narr('(…케이크는 다른 사람들이 챙기겠지. 그래도 마음 한쪽이 조금 찔린다.)');
    } else await narr(`(${CHARS[id].name}의 책상에 작은 선물 상자가 몇 개 놓여 있다. …오늘 무슨 날인가?)`);
  }
  // 먼저 말 걸어오기: 회사에서 하루 한 번쯤, 아는 사이인 동료가 다가온다
  async function approach(loc) {
    if (G.today._appr || G.day < 1 || Math.random() > .38) return false;
    const pool = CHAR_IDS.filter(id => (G.met[id] || G.talk[id] || G.aff[id] > 0) && APPROACH[id] && !away(id));
    if (!pool.length) return false;
    const id = pool.sort((a, b) => (G.aff[b] + Math.random() * 12) - (G.aff[a] + Math.random() * 12))[0];
    G.today._appr = 1;
    const A = G.appr = G.appr || {}, n = A[id] = (A[id] || 0) + 1, [open, opts, fact] = APPROACH[id][(n - 1) % APPROACH[id].length];
    await setBg(loc, timeOf(), 'cut'); show(id, 'center'); await fadeIn();
    SND.sfx('pop'); await narr(pickVar('apn', [`(${withJ(CHARS[id].name, '이')} 먼저 다가와 말을 걸었다.)`, '(누군가 어깨를 톡톡 두드린다.)', `(「${G.name} 씨!」 ${withJ(CHARS[id].name, '이')} 손을 흔들며 다가온다.)`]));
    await sayLine(id, open);
    const i = await ask(`${CHARS[id].name}에게 뭐라고 대답할까?`, opts.map(o => `「${o[0]}」`)), [me, tier, re] = opts[i];
    await say({ who: 'me', text: me }); await sayLine(id, re);
    if (tier === 2) emote(id, 'heart'); else if (tier < 0) emote(id, 'sweat');
    addAff(id, tier === 2 ? 3 : tier === 1 ? 1 : tier < 0 ? -1 : 0); G.met[id] = 1;
    if (tier >= 1 && n <= APPROACH[id].length && fact !== undefined) unlockFact(id, fact);
    await tellCal(id, .5);
    if (tier === 2) await inviteMaybe(id);
    await sleep(300); await fadeOut(); endScene();
    return true;
  }
  // 동료끼리의 대화: 한곳에 둘 이상 있으면 먼저 둘이 나누는 이야기를 듣는다
  async function banter(ids, loc, time) {
    if (ids.length < 2) return;
    const [a, b] = [...ids].sort(() => Math.random() - .5).slice(0, 2), key = BANTER[a + '.' + b] ? a + '.' + b : BANTER[b + '.' + a] ? b + '.' + a : null;
    await setBg(loc, time, 'cut'); show(a, 'left'); show(b, 'right'); await fadeIn();
    const H = G.bts = G.bts || {}, again = key && !key.includes('gpt') && (H[key] || 0) >= BANTER[key].length && Math.random() < .6;   // v7.1 다 들은 짝은 짧은 잡담(CHAT_ANY)도 섞는다
    if (key && !again) { H[key] = (H[key] || 0) + 1; for (const [w, l] of pickVar('bt.' + key, BANTER[key])) await sayLine(w, l); }
    else {
      const to = x => CHARS[x].name + (x === 'gpt' ? ' 지부장' : '');
      await sayLine(a, pickVar('ca.' + a, CHAT_ANY[a]).replace('{to}', to(b)).replace(/ 지부장 씨/, ' 지부장님'));
      await sayLine(b, pickVar('ra.' + b, RESP_ANY[b]));
    }
    await narr(pickVar('btn', ['(두 사람이 이쪽을 돌아본다.)', '(이야기가 끝나자 둘 다 나를 본다.)', '(「아, 왔어요?」 두 사람이 동시에 손을 흔든다.)']));
    await fadeOut(); endScene();
  }
  // 상대가 먼저 약속을 제안한다(하트 2개 이상, 가끔)
  async function inviteMaybe(id) {
    if (hearts(G.aff[id]) < 2 || Math.random() > .35) return;
    const d = G.day + 1; if (d >= TOTAL_DAYS - 1 || WD(d) >= 5 || (CAL[d] && CAL[d].eve)) return;
    if (G.appts.some(a => a.id === id && a.day === d && !a.off) || apptCount(d) >= APPT_MAX) return;
    const loc = Object.entries(HOBBY[id].at).filter(([l]) => ELOCS[l] && ELOCS[l].eve).sort((x, y) => y[1] - x[1])[0]; if (!loc) return;
    await sayLine(id, INVITE[id].replace('{place}', ELOCS[loc[0]].name));
    if (await ask('어떻게 할까?', [`🤝 「좋아요! 내일 6시에 ${ELOCS[loc[0]].name}에서요」`, '🙏 「내일은 좀 어려워요」']) === 0) {
      addAppt({ kind: 'out', id, day: d, slot: 2, loc: loc[0] }); emote(id, 'music'); addAff(id, 1);
    } else await sayLine(id, 'smile|그래요, 다음에 또 물어볼게요.');
  }
  const apptCount = d => (G.appts || []).filter(a => a.day === d && !a.off).length;
  function addAppt(a) {
    const clash = G.appts.find(x => x.day === a.day && x.slot === a.slot && !x.off && x.id !== a.id && (x.kind === 'lunch') === (a.kind === 'lunch'));
    G.appts.push(a); SND.sfx('heart');
    toast(`<span class="ico">📅</span><span>${withJ(CHARS[a.id].name, '과')} ${a.day + 1}일 ${apptLabel(a)} <b>약속</b></span>`);
    if (clash) toast(`<span class="ico">⚠️</span><span>${withJ(CHARS[clash.id].name, '과')}의 약속과 <b>겹친다</b> · 그날 고르기</span>`, 'minus');
  }
  const apptLabel = a => a.kind === 'lunch' ? '점심' : WD(a.day) >= 5 ? ['오전 10시', '오후 2시', '저녁 6시'][a.slot] : '퇴근 후 6시';
  // 함께 하기: 회사 밖에서 만나면 그곳에서 같이 할 수 있는 것
  async function together(id, loc) {
    const t = TOGETHER[loc]; if (!t || G.money < t[1]) return;
    if (await ask(`${withJ(CHARS[id].name, '과')} 여기서 같이 뭔가 해 볼까?`, [t[0], '👋 오늘은 여기서 헤어진다']) !== 0) return;
    if (t[1]) addMoney(-t[1]);
    SND.sfx('coin'); await narr(t[2]); await sayLine(id, TOGETHER_SAY[id]); emote(id, 'heart'); addAff(id, 3);
    if (Math.random() < .5) unlockFact(id);
  }
  function freshBonus(id) { if (!G.fresh || G.fresh !== G.day) return; G.fresh = 0; addAff(id, 1); toast('<span class="ico">🌿</span><span>기분 전환 효과 <b>+1</b></span>'); }
  // 혼자 보내는 시간
  // 혼자 보내는 시간. 회사 밖에서는 그곳 사람(가게 주인·알바생…)과 이야기하거나 뭔가를 사고, 가끔 작은 일이 생긴다
  const PLACE_BGM = { bar: 'jazz', pub: 'jazz', karaoke: 'party', amuse: 'fun', pcbang: 'fun', batting: 'fun', bowling: 'fun', downtown: 'weekend', pocha: 'night', river: 'walk', coast: 'walk', cinema: 'cinema', aquarium: 'love', park: 'walk', bookstore: 'cafe', bakery: 'cafe', cafe: 'cafe', boardcafe: 'cafe', market: 'weekend', store: 'calm', street: 'night', home: 'home', gym: 'fun', gallery: 'cafe', flower: 'walk', hike: 'walk', bike: 'walk', camp: 'night', nightmkt: 'weekend' };
  function effOf(eff) {
    if (eff === 'fresh') { G.fresh = G.day + 1; toast('<span class="ico">🌿</span><span>기분 전환 · 다음 만남 <b>♥+1</b></span>'); }
    else if (eff === 'work') addWork(1);
    else if (/^money:/.test(eff)) addMoney(+eff.slice(6));
    else if (ITEMS[eff]) addItem(eff);
  }
  async function solo(loc, time, out) {
    await setBg(loc, time, 'cut'); await fadeIn();
    if (!out) {
      if (loc === 'store') { await narr('(편의점. 오늘은 아는 얼굴이 없다. 대신 진열대가 또 바뀌어 있다.)'); await shop(); return; }
      if (OFFICE_SOLO[loc]) { await narr(pickVar('osw', [`(${placeName(loc)}에는 아무도 없다. 조용한 김에 밀린 일을 정리했다.)`, ...OFFICE_SOLO2.work])); addWork(1); }
      else await narr(pickVar('osr', [`(${placeName(loc)}에서 혼자 숨을 돌렸다. 창밖 구름이 천천히 지나간다.)`, ...OFFICE_SOLO2.rest]));
      return;
    }
    const L = LOCALS[loc];
    SND.bgm(PLACE_BGM[loc] || 'night');
    await narr(wxOf() === 'r' && OUTDOOR.includes(loc) ? `(빗소리 속의 ${placeName(loc)}. 아는 얼굴은 없다. 우산 끝에서 빗방울이 떨어진다.)` : pickVar('solo.' + loc, [SOLO[loc], ...(SOLO2[loc] || [])]) || '(혼자만의 시간을 보냈다.)');
    (G.visit = G.visit || {})[loc] = 1; fortHit(null, loc); await festSolo(loc); achCheck();
    if (!L) return;
    // 가끔 생기는 작은 일
    if (L.ev.length && Math.random() < .3) {
      const [t, eff, il] = any(L.ev);
      if (il && illOn(il)) { await ill([il]); await narr(t); await ill(['off']); } else { SND.sfx('pop'); await narr(t); }
      effOf(eff);
    }
    const lt = G.locTalk = G.locTalk || {}, done = new Set();
    for (let n = 0; n < 3; n++) {
      const opts = [];
      if (!done.has('talk') && L.talk.length) opts.push(['talk', `💬 ${withJ(L.npc, '과')} 이야기한다`]);
      if (loc === 'store' && !done.has('shop')) opts.push(['shop', '🛒 진열대를 둘러본다']);
      if (!done.has('buy')) L.buy.forEach((b, i) => { if (G.money >= b[1]) opts.push(['buy' + i, b[0]]); });
      if (loc === 'downtown' && !done.has('gacha') && G.money >= MONEY.gacha) opts.push(['gacha', `🎰 캡슐 뽑기 (${won(MONEY.gacha)})`]);
      if (!opts.length) break;
      opts.push(['x', n ? '🚶 이만 돌아간다' : '🚶 잠깐 둘러보고 돌아간다']);
      const k = opts[await ask(n ? '조금 더 있다 갈까?' : `${L.ic} ${placeName(loc)} · 무엇을 할까?`, opts.map(o => o[1]))][0];
      if (k === 'x') break;
      if (k === 'talk') {
        done.add('talk'); const i = lt[loc] = (lt[loc] || 0) + 1;
        const m = L.talk[(i - 1) % L.talk.length].match(/^(.+?): 「(.*)」$/); await say({ who: null, name: m ? m[1] : L.npc, text: m ? m[2] : L.talk[(i - 1) % L.talk.length] });
        if (i === 3) { SND.sfx('fanfare'); toast(`<span class="ico">${L.ic}</span><span>${L.npc}의 <b>단골</b>이 되었다</span>`); effOf('fresh'); }
        else if (i > 3 && Math.random() < .35) { await say({ who: null, name: m ? m[1] : L.npc, text: '단골이니까 이건 서비스!' }); effOf(L.buy.length ? 'fresh' : 'money:1000'); }
      } else if (k === 'shop') { done.add('shop'); await shop(); }
      else if (k === 'gacha') { done.add('gacha'); addMoney(-MONEY.gacha); const it = any(Object.keys(ITEMS)); SND.sfx('fanfare'); await narr(`(데구루루… 캡슐 안에서 ${withJ(ITEMS[it].name, '이')} 나왔다!)`); addItem(it); }
      else { done.add('buy'); const b = L.buy[+k.slice(3)]; addMoney(-b[1]); SND.sfx('coin'); await narr(b[3]); effOf(b[2]); }
    }
  }
  // 집으로 곧장 가거나 주말에 집에서 보낼 때
  async function homeRest() {
    const wk = isWk(), t = wk ? ['day', 'day', 'night'][G.slot] : 'night';
    await setBg('home', t, 'cut'); SND.bgm(wxOf() === 'r' ? 'rain' : 'home'); await fadeIn();
    const hm = G.home;
    const i = await ask(wk ? '집에서 무엇을 할까?' : '일찍 들어왔다. 저녁에 무엇을 할까?', ['📚 자격증 공부 (업무 +2)', '🍳 냉장고 털어 간식 만들기', '🛌 푹 쉬기 (내일 첫 만남 ♥+1)', '🎮 게임 한 판']);
    if (i === 0) { await narr('(책상에 앉아 무역 실무 문제집을 풀었다. 「신용장」이라는 단어가 이제 덜 무섭다.)'); addWork(2); }
    else if (i === 1) { const it = any(['honeybread', 'macaron', 'herbtea', 'yujatea']); await narr(`(남은 재료로 ${withJ(ITEMS[it].name, '을')} 만들었다. 모양은 서툴러도 마음은 들어갔다.)`); addItem(it); }
    else if (i === 2) { await narr(wk ? '(아무것도 안 하기로 했다. 창으로 들어오는 볕이 이불 위를 천천히 지나간다.)' : '(씻고 일찍 누웠다. 몸이 하루치 피로를 천천히 내려놓는다.)'); G.fresh = G.day + (wk && G.slot < 2 ? 0 : 1); toast('<span class="ico">🌿</span><span>푹 쉬었다 · 다음 만남 <b>♥+1</b></span>'); }
    else {
      if (G.hob.quokka) { await narr('(게임에 접속하자마자 길드 초대가 왔다. 보낸 사람: 「고양이귀마스터」.)'); await sayLine('quokka', 'joy|{name} 님 접속하셨다! 파티 자리 비워 놨어요, 힐러 부탁드려요!'); addAff('quokka', 2); }
      else await narr('(한 판만 하려던 게임이 세 판이 됐다. 이긴 판만 기억하기로 했다.)');
    }
    if (wk) { hm.rest = hm.restDay === G.day ? hm.rest + 1 : 1; hm.restDay = G.day; if (G.slot === 2 && hm.rest >= 2) { await hidden('rest'); await narr('(하루 종일 집에 있었다. …그런데 월요일이 조금 기다려진다. 이상한 일이다.)'); await cg(['off']); } }
  }

  // ── 편의점 ──
  // 날마다 들어오는 간식 여섯 가지(날짜로 정해져서 다시 열어도 같다)
  function stockOf(d) { let s = (d + 7) * 9301 + 49297; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280); return Object.keys(ITEMS).map(k => [k, r()]).sort((a, b) => a[1] - b[1]).slice(0, 6).map(a => a[0]); }
  async function shop() {
    $('#dlg').classList.add('hidden');
    for (;;) {
      const list = [...stockOf(G.day).map(k => [k, ITEMS[k], CHAR_IDS.filter(c => CHARS[c].love === k && G.flags['know_' + c]).map(c => CHARS[c].name + '의 최애').join(' ') || '누가 좋아할까?']), ...Object.entries(GOODS).map(([k, g]) => [k, g, g.desc])];
      const k = await modal(`<h3>🏪 회사 앞 24시 편의점<small>지갑 <b class="won">${won(G.money)}</b> · 오늘 들어온 물건 (날마다 바뀝니다)</small></h3><div class="items shop">${list.map(([k, it, d]) => { const own = GOODS[k] ? (G.goods[k] || 0) : (G.items[k] || 0); return `<button data-it="${k}"${G.money < it.p ? ' disabled' : ''}><span class="ic">${it.icon}</span>${it.name}<small>${d}</small><span class="pr">${won(it.p)}</span>${own ? `<em>${own}</em>` : ''}</button>`; }).join('')}</div><div class="row"><button class="btn sub" data-close>계산 끝</button></div>`,
        (m, done) => m.querySelectorAll('[data-it]').forEach(b => { b.onclick = () => done(b.dataset.it); }));
      if (!k) break;
      const it = ITEMS[k] || GOODS[k]; if (G.money < it.p) continue;
      G.money -= it.p; SND.sfx('coin'); buyLog(k, 'store', it.p);
      if (k === 'capsule') { const got = any(Object.keys(ITEMS)); toast(`<span class="ico">🎰</span><span>캡슐에서 ${ITEMS[got].name}!</span>`); addItem(got); }
      else if (GOODS[k]) { G.goods[k] = (G.goods[k] || 0) + 1; toast(`<span class="ico">${it.icon}</span><span>${it.name} <b>구입</b></span>`); }
      else addItem(k);
      refreshHud();
    }
  }

  // ── 아침 ──
  async function morning() {
    refreshHud(); SND.bgm('calm'); shipCheck();
    if (G.day === (typeof PAYDAY === 'undefined' ? -1 : PAYDAY) && !G.flags.pay) await payday();
    await setBg('home', 'day', 'cut'); await fadeIn();   // 집에서 나서기 전에 고른다
    const k = await modal(`<h3>☀️ 아침 8시 반, 출근 전 30분 · 어디에 들를까?<small>지갑 ${won(G.money)} · 얼굴 옆 숫자는 마주칠 확률</small></h3><div class="items am">${Object.entries(AM_SPOTS).map(([k, s]) => `<button data-it="${k}"><span class="ic">${s.ic}</span>${s.name}<small>${s.desc}</small><span class="faces">${Object.entries(s.who).map(([id, p]) => `<i><img src="${facePath(id)}" alt="">${Math.min(90, p + hearts(G.aff[id]) * 3)}%</i>`).join('')}</span></button>`).join('')}</div>`,
      (m, done) => m.querySelectorAll('[data-it]').forEach(b => { b.onclick = () => done(b.dataset.it); }), false);
    const sp = AM_SPOTS[k], bg = { store: 'store', cafe: 'cafe', office: 'office', park: 'park' }[k];
    await fadeOut(); await setBg(bg, 'day', 'cut'); await fadeIn();
    if (k === 'store') { SND.sfx('door'); await narr('(출근길 편의점. 문 열리는 종소리가 오늘따라 경쾌하다.)'); await shop(); }
    else {
      if (k === 'cafe') { if (G.money >= MONEY.cafe) { await narr('(로비 카페에서 모닝커피를 한 잔 샀다. 사원증 할인 10%.)'); addMoney(-MONEY.cafe); } else await narr('(지갑이 가볍다. 커피 향만 맡고 가기로 했다.)'); }
      if (k === 'office') { await narr('(8시 10분. 불 꺼진 사무실에 첫 번째로 불을 켰다.)'); addWork(2); }
      if (k === 'park') await narr('(회사 앞 공원을 한 바퀴. 벚꽃이 출근길보다 먼저 와 있다.)');
      const hit = Object.entries(sp.who).sort(() => Math.random() - .5).find(([id, p]) => Math.random() * 100 < p + hearts(G.aff[id]) * 3);
      if (hit) {
        const id = hit[0]; show(id, 'center'); await sleep(200);
        await sayLine(id, pickVar('am.' + id + k, [AM_SAY[id + '.' + k], ...(AM_SAY2[id + '.' + k] || [])]));
        if (k === 'cafe' && G.money >= MONEY.cafe && await ask(`${CHARS[id].name}에게도 커피를 한 잔 살까?`, [`☕ 한 잔 더 산다 (${won(MONEY.cafe)})`, '인사만 한다']) === 0) { addMoney(-MONEY.cafe); emote(id, 'heart'); addAff(id, 4); }
        else addAff(id, 2);
        focusBonus(id); freshBonus(id);
      } else await narr(any(['(아는 얼굴은 없었다. 대신 조용한 아침을 얻었다.)', '(오늘은 아무도 마주치지 않았다. 이것도 나쁘지 않다.)']));
    }
    await sleep(300); await fadeOut(); endScene();
    const ev = CAL[G.day] && CAL[G.day].am;
    if (ev && SCENES[ev]) { G.today._am = 1; await fadeIn(); await run(ev); await fadeOut(); endScene(); }
  }

  // ── 돌발 상황: 평일 점심·퇴근 전에 가끔 끼어든다(하루 한 번, 같은 일은 한 번만) ──
  const SUDDEN = ['sud1', 'sud2', 'sud3', 'sud4', 'sud5', 'sud6', 'sud7', 'sud8', 'sud9', 'sud10', 'sud11', 'sud12', 'sud13', 'sud14', 'sud15', 'sud16', 'sud17', 'sud18', 'sud19', 'sud20', 'sud21', 'sud22', 'sud23', 'sud24', 'sud25', 'sud26', 'sud27', 'sud28', 'sud29', 'sud30', 'sud31', 'sud32', 'sud33'];
  async function sudden() {
    if (G.today._sud || G.day < 2 || (CAL[G.day] && CAL[G.day].am && !/^int/.test(CAL[G.day].am)) || Math.random() > .4) return;
    const left = SUDDEN.filter(k => !G.flags[k] && SCENES[k] && (k !== 'sud9' || wxOf() === 'r')); if (!left.length) return;
    const k = any(left); G.flags[k] = 1; G.today._sud = 1;
    await fadeIn(); await run(k); await fadeOut(); endScene();
  }

  // ── v6.6 처음 보는 얼굴: 조금 가까워진 사람의 우는 · 화난 순간(한 사람에 한 편, 이틀에 한 번까지). 나온 날에는 돌발 상황이 겹치지 않는다 ──
  function moodPick(when) {
    if (typeof MOOD66 === 'undefined' || !G || s2Mode || isWk() || G.today._sud || G.today._mood) return null;
    const R = MOOD_RULE, d = G.day, c = CAL[d] || {}, noon = when === 'day' && G.slot === 0;
    if (d < R.from || d > R.to || (Number.isInteger(G.moodDay) && d - G.moodDay < R.gap) || c.eve || (noon && c.am && !/^int/.test(c.am)) || (when === 'day' && G.arc && G.arc.day === d) || (G.sick && G.sick.day === d)) return null;
    // 가장 가까운 사람의 장면이 먼저다. 그 사람이 저녁 장면이면 낮에는 다른 사람으로 때우지 않고 저녁을 기다린다
    const id = CHAR_IDS.filter(id => MOOD66[id] && SCENES['mood_' + id] && !G.flags['mood_' + id] && !away(id) && G.aff[id] >= R.aff && !(MOOD66[id].dry && 'rc'.includes(wxOf())) && (when === 'day' || MOOD66[id].when === when)).sort((a, b) => G.aff[b] - G.aff[a])[0];
    return id && MOOD66[id].when === when ? id : null;
  }
  async function moodScene(when) {
    const id = moodPick(when); if (!id) return false;
    dress = null; await fadeIn(); await run('mood_' + id);
    G.flags['mood_' + id] = 1; G.moodDay = G.day; G.today._mood = 1; if (when === 'day') G.today._sud = 1;   // 끝까지 본 뒤에 적는다(중간에 저장해도 다시 볼 수 있게)
    await fadeOut(); endScene(); if (when === 'day') SND.bgm(G.slot ? 'night' : 'office'); save(); return true;
  }

  // ── 퇴근 후 ──
  async function evening() {
    refreshHud();
    if (G.sick && G.sick.day === G.day && G.sick.how < 0) await sickEve();
    const ev = CAL[G.day] && CAL[G.day].eve;
    if (ev === 'fin' && badIdle()) return badEnd('fail');   // v6.0 수습 연장
    if (ev && SCENES[ev]) { await fadeIn(); await run(ev); await fadeOut(); endScene(); return; }
    if (isFri() && await bulgeum()) return;
    await moodScene('eve');   // v6.6 처음 보는 얼굴(퇴근 직후)
    if (wxOf() === 'r' && !G.flags['rain' + G.day] && illOn('rain')) {   // 비 오는 날 퇴근길(그날 처음 한 번)
      G.flags['rain' + G.day] = 1; SND.bgm('rain'); await fadeIn(); await ill(['rain']);
      await narr(any(['(오후 6시. 회사 문을 나서자 빗소리가 먼저 인사한다. 우산을 펴는 소리가 여기저기서 들린다.)', '(퇴근길에 비가 온다. 젖은 아스팔트에 간판 불빛이 번진다. 오늘은 어디로 갈까.)']));
      await ill(['off']); await fadeOut(); endScene();
    }
    await outsideSlot();
  }
  // ── 불금: 행사 없는 금요일 저녁 6시, 단톡방에 번개가 뜬다(첫 번째 불금 bul1, 두 번째부터 bul2) ──
  const isFri = (d = G.day) => WD(d) === 4 && !(CAL[d] && CAL[d].eve);
  const BUL_LOCS = ['pocha', 'bar', 'karaoke', 'downtown', 'street', 'pcbang', 'batting'];
  async function bulgeum() {
    if (G.flags['bulday' + G.day]) return false;
    G.flags['bulday' + G.day] = 1;
    const k = G.flags.bul1 ? 'bul2' : 'bul1';
    if (!SCENES[k] || G.flags[k]) return false;
    await setBg('office', 'night', 'cut'); await fadeIn(); SND.bgm('fun');
    await narr('(금요일 오후 6시. 퇴근 도장 찍는 소리가 오늘따라 경쾌하다. 사무실 공기가 다르다. 불금이다.)');
    SND.sfx('notify');
    await narr(k === 'bul1' ? '(단톡방 알림 — 「🔥 불금 번개! 회사 앞 포장마차 7시, 신입 환영 겸!」 목츄리 씨가 올렸다.)' : '(단톡방 알림 — 「🔥 불금 번개 2탄! 포장마차 → 노래방 코스, 막차 전 해산!」 벌써 ♥가 여섯 개 달렸다.)');
    const go = await ask('불금 번개에 갈까?', ['🔥 간다! 불금은 못 참지', '🗺 오늘은 다른 데 갈래']) === 0;
    await fadeOut(); endScene();
    if (!go) { toast('<span class="ico">🔥</span><span>불금 · 포장마차·바·노래방에서 <b>더 자주</b> 마주친다</span>'); return false; }
    G.flags[k] = 1;
    await fadeIn(); await run(k); await fadeOut(); endScene();
    return true;
  }

  // ── 밤: 집 · 전화와 메시지 · 하루 정산 ──
  function signals() {
    G.sig = G.sig || {};
    const msgs = [];
    const first = CHAR_IDS.filter(id => G.ev[id] >= 1 && !G.msg[id] && SCENES[id + '_msg']).sort((a, b) => G.aff[b] - G.aff[a])[0];
    if (first) msgs.push({ first, scene: first + '_msg', who: first });
    const ok = SIGNALS.filter(s => !G.sig[s.k] && SCENES[s.scene] && s.ok(G));
    const m2 = ok.find(s => s.kind === 'msg'); if (m2) msgs.push(m2);
    return { call: ok.find(s => s.kind === 'call'), msgs };
  }
  async function night() {
    romanceBridge()?.expireNight(); // optional dates never incur a legacy missed-appointment penalty
    refreshHud(); achCheck();
    for (const a of G.appts.filter(a => a.day === G.day && !a.kept && !a.off)) { toast(`<span class="ico">⌛</span><span>${withJ(CHARS[a.id].name, '과')}의 ${a.kind === 'lunch' ? '점심 ' : ''}약속을 <b>못 지켰다</b></span>`, 'minus'); addAff(a.id, -3); (G.miss = G.miss || []).push([G.day, a.id]); badNew.miss = 1; }
    G.appts = G.appts.filter(a => a.day > G.day);
    const wd = WD(G.day), sig = signals();
    romanceBridge()?.remindTomorrow(); romanceBridge()?.followUps();   // v4.5 내일 데이트 약속 확인 메시지
    msg45();   // v4.5 오늘 로맨스 장면을 함께한 사람의 짧은 밤 톡
    await momCall();
    await homeHub('night', { sig, intro: [isWk() ? `${DAY_NAMES[wd]} 밤. 신발을 벗으니 발이 먼저 「잘 놀았다」고 한다.` : CAL[G.day] && CAL[G.day].eve ? '집에 오니 행사장의 소리가 아직 귀에 남아 있다.' : any(['집에 돌아왔다. 구두를 벗자 하루가 어깨에서 내려간다.', '현관 불을 켰다. 「다녀왔습니다」는 오늘도 혼잣말이다.', '씻고 나오니 방이 조용하다. 자기 전에 할 일이 몇 가지 있다.']), ...(isFri() ? ['(밤 11시. 불금은 짧고, 다행히 주말은 길다.)'] : []), ...(CAL[G.day + 1] && WK_EVE[CAL[G.day + 1].wk] ? [WK_EVE[CAL[G.day + 1].wk]] : [])] });
    if (G.day === TOTAL_DAYS - 2 && typeof LETTER_OK !== 'undefined' && !G.letter && CHAR_IDS.some(id => G.aff[id] >= LETTER_NEED)) await letterWrite();
    await badNight();
    if (!isWk()) { G.money += MONEY.daily; }
    if (typeof BONUS_STEP !== 'undefined') { const lv = Math.floor(G.work / BONUS_STEP), was = G.bonusLv || 0; if (lv > was) { G.bonusLv = lv; G.money += (lv - was) * BONUS_PAY; cntUp('bonus'); setTimeout(() => toast('<span class="ico">🏅</span><span>업무 성과 <b>성과급 +' + won((lv - was) * BONUS_PAY) + '</b> · 업무 ' + G.work + '점 돌파</span>'), 300); } }
    const top = Object.entries(G.today).filter(([id, n]) => CHARS[id] && n > 0).sort((a, b) => b[1] - a[1]);
    G.diary[G.day] = top.length ? top[0][0] : '';
    await fadeIn();
    await card(`${dayLabel(G)} 끝`, top.slice(0, 3).map(([id, n]) => `${CHARS[id].name} ♥+${n}`).join(' · ') || '오늘은 조용한 하루였다', `${isWk() ? '' : `💰 수습 수당 +${won(MONEY.daily)} · `}📈 업무 ${G.work} · 자동 저장되었습니다`, 1900);
    await fadeOut();
    for (const id of CHAR_IDS) if (G.aff[id] >= 6) G.flags['know_' + id] = 1;
  }
  // 전화 화면(걸려 온 전화 · 내가 건 전화). 통화 중에는 대사 창으로 이야기한다
  let callTimer = 0;
  function callUi(id, st) {
    let el = $('#call');
    if (!st) { clearInterval(callTimer); if (el) { el.classList.add('bye'); setTimeout(() => el.remove(), 380); } return; }
    if (!el) { el = document.createElement('div'); el.id = 'call'; $('#stage').appendChild(el); }
    el.className = st; const c = CHARS[id];
    el.innerHTML = `<div class="ph" style="--c:${c.color}"><img src="${facePath(id)}" alt=""><b>${c.name}</b><small>${st === 'ring' ? '전화가 왔습니다…' : '통화 중 <span>00:00</span>'}</small></div>`;
    clearInterval(callTimer);
    if (st === 'on') { let t = 0; callTimer = setInterval(() => { t++; const s = el.querySelector('span'); if (s) s.textContent = `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; }, 1000); }
    SND.sfx(st === 'ring' ? 'ring' : 'pop');
  }
  async function incomingCall(s) {
    G.sig[s.k] = 1; const id = s.who;
    callUi(id, 'ring'); await narr(`(휴대폰이 울린다. 화면에 「${CHARS[id].name}」.)`);
    if (await ask('전화를 받을까?', ['📞 받는다', '🔕 오늘은 못 받은 척한다']) === 1) { callUi(id, null); await narr('(진동이 멈췄다. …내일 뭐라고 하지.)'); addAff(id, -1); return; }
    callUi(id, 'on'); await run(s.scene); callUi(id, null); await narr('(통화가 끝났다. 귀가 조금 뜨겁다.)');
  }
  const contacts = () => CHAR_IDS.filter(id => G.met[id] || G.talk[id] || G.ev[id]);
  // v4.5 대사 후보 「메시지」: 그날 로맨스 장면(감정·데이트·사이드·공통)을 함께한 사람이 밤에 한 통. 회차에 사람마다 한 번, 하루 최대 한 통
  function msg45() {
    if (typeof MSG45 === 'undefined' || !G || !G.romanceV1) return null;
    const r = Object.values(G.romanceV1.receipts || {}).filter(x => x && x.day === G.day && MSG45[x.who] && !G.flags['msg45_' + x.who] && contacts().includes(x.who)).sort((a, b) => (b.seq || 0) - (a.seq || 0))[0];
    if (!r) return null; const id = r.who; G.flags['msg45_' + id] = 1;
    tkPush(id, id, MSG45[id]); tkState(id).unread++; pushBanner(id, MSG45[id]); SND.sfx('msg'); refreshHud(); return id;
  }
  // ── 지력그램(v3.3): 사내 SNS. 만난 동료의 글만, 올린 날짜가 지나야 보인다. ♡ 좋아요(+1) · 💬 댓글(글마다 한 번) ──
  function gramPosts() { return CHAR_IDS.filter(id => GRAM[id] && G.met && G.met[id]).flatMap(id => GRAM[id].map((p, i) => ({ ...p, id, k: id + i }))).filter(p => p.d <= G.day).sort((a, b) => b.d - a.d); }
  const gramNew = () => (typeof GRAM === 'undefined' || !G ? 0 : gramPosts().filter(p => !(G.gram && G.gram.seen[p.k])).length);
  // v3.5: 새 디자인 — 좋아요 수 · 동료 댓글 · 사진 두 번 누르면 좋아요 · 이름을 누르면 프로필(소개 · 게시물 격자)
  const hsh = t => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  function gramOc(p) {
    if (p.oc) return p.oc;
    if (typeof GRAM_OC === 'undefined') return [];
    const h = hsh(p.k), others = CHAR_IDS.filter(x => x !== p.id && GRAM_OC[x]);
    const a = others[h % others.length], b = others[(h >>> 5) % others.length], out = [[a, GRAM_OC[a][h % 3]]];
    if (b !== a && h % 3) out.push([b, GRAM_OC[b][(h >>> 9) % 3]]);
    return out;
  }
  const gramLikes = (p, S) => 6 + hsh(p.k) % 23 + (S.like[p.k] ? 1 : 0);
  // v3.9.2: 게시물 카드 — 그라데이션 액자 · 프로필 링 · ••• · ♡ 💬 ✈ · 🔖
  const GI = {
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 7 4.5c2.1 0 3.8 1.2 5 3 1.2-1.8 2.9-3 5-3 3.6 0 5.6 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>',
    cm: '<svg viewBox="0 0 24 24"><path d="M12 3.5a8.5 8.5 0 0 0-7.4 12.7L3.5 20.5l4.4-1.1A8.5 8.5 0 1 0 12 3.5z"/></svg>',
    send: '<svg viewBox="0 0 24 24"><path d="M21.5 3 2.8 9.6l7.6 3.4L21.5 3zm0 0-7.4 18-3.7-8"/></svg>',
    save: '<svg viewBox="0 0 24 24"><path d="M5.5 3.5h13v17.5L12 15.2l-6.5 5.8z"/></svg>',
  };
  function gramPostHtml(p, S) {
    const c = CHARS[p.id], ci = S.cm[p.k], [bk, bt] = (p.bg || '/').split('/'), ago = G.day - p.d, sv = (S.save || {})[p.k];
    return '<article class="gp gp2' + (S.seen[p.k] ? '' : ' new') + '" id="gp-' + p.k + '"><header class="gh"><button class="av" data-pf="' + p.id + '"><img src="' + facePath(p.id) + '" alt=""></button><span><b data-pf="' + p.id + '">' + c.name + '</b><small>' + c.role.split(' · ')[0] + (S.seen[p.k] ? '' : ' · <em class="nw">새 글</em>') + '</small></span><time>' + (ago ? ago + '일 전' : '오늘') + '</time><button class="gmore" data-pf="' + p.id + '" title="프로필 보기">•••</button></header>' +
      '<div class="gi' + (p.img ? ' ph' : '') + '" data-dbl="' + p.k + '" style="background-image:url(' + (p.img ? snsImg(p.img) : BG.img(bk, bt, true)) + ')"><span class="stk">' + p.st + '</span><i class="burst">♥</i></div>' +
      '<div class="ga"><button data-like="' + p.k + '" class="lk' + (S.like[p.k] ? ' on' : '') + '" title="좋아요">' + GI.heart + '</button><button data-cm="' + p.k + '"' + (ci != null ? ' disabled' : '') + ' title="' + (ci != null ? '댓글 달았어요' : '댓글 달기') + '">' + GI.cm + '</button><button data-dm="' + p.id + '" title="' + c.name + '에게 톡 보내기">' + GI.send + '</button><button data-save="' + p.k + '" class="sv' + (sv ? ' on' : '') + '" title="저장">' + GI.save + '</button></div>' +
      '<p class="lc">좋아요 <b>' + gramLikes(p, S) + '</b>개</p>' +
      '<p class="cap"><b>' + c.name + '</b> ' + fmt(p.t) + ' <i>' + p.tag + '</i></p>' +
      '<div class="gc">' + gramOc(p).map(([w, t]) => '<p><b>' + CHARS[w].name + '</b> ' + fmt(t) + '</p>').join('') +
      (ci != null ? '<p class="mine"><b>' + G.name + '</b> ' + fmt(p.cm[ci][0].replace(/^「|」$/g, '')) + '</p><p class="re"><b>' + c.name + '</b> ' + fmt(p.cm[ci][1].split('|').slice(1).join('|')) + '</p>' : '') + '</div></article>';
  }
  async function gram(who) {
    const S = G.gram = G.gram || { seen: {}, like: {}, cm: {} };
    for (;;) {
      const all = gramPosts(), ps = who ? all.filter(p => p.id === who) : all;
      let head = '';
      if (who) {
        const c = CHARS[who], fol = 40 + hsh(who) % 90 + (hearts(G.aff[who]) * 3);
        head = '<div class="gpf"><img src="' + facePath(who) + '" alt=""><div><b>' + c.name + '</b><small>' + c.role + '</small><p>' + ((typeof GRAM_BIO !== 'undefined' && GRAM_BIO[who]) || '') + '</p></div><ul><li><b>' + ps.length + '</b>게시물</li><li><b>' + fol + '</b>팔로워</li><li><b>' + (30 + hsh(who + 'f') % 40) + '</b>팔로잉</li></ul></div>' +
          (ps.length ? '<div class="ggrid">' + ps.map(p => { const [bk, bt] = (p.bg || '/').split('/'); return '<button data-go="' + p.k + '" style="background-image:url(' + (p.img ? snsImg(p.img, 1) : BG.img(bk, bt, true)) + ')"><span>' + p.st + '</span></button>'; }).join('') + '</div>' : '');
      }
      const html = ps.length ? ps.map(p => gramPostHtml(p, S)).join('') : '<p class="empty">' + (who ? '아직 올라온 글이 없어요.' : '아직 올라온 글이 없어요. 동료들을 만나면 피드가 채워져요.') + '</p>';
      ps.forEach(p => { S.seen[p.k] = 1; });
      const stl = who ? [] : storyList(), SS = G.story || { seen: {} };
      const strow = stl.length ? '<div class="gst">' + stl.map((g, j) => '<button data-st="' + j + '" class="' + (g.items.every(x => SS.seen[x.k]) ? 'seen' : '') + '"><i><img src="' + facePath(g.id) + '" alt=""></i><b>' + CHARS[g.id].name + '</b></button>').join('') + '</div>' : '';
      const r = await modal('<div class="gtop"><b class="logo">지력그램</b><span>' + (who ? '<button class="gback" data-back>← 피드</button>' : '<small>동료 ' + new Set(all.map(p => p.id)).size + '명 · 글 ' + all.length + '개</small>' + (typeof MY_CM !== 'undefined' ? '<button class="gback me" data-me>👤 내 계정' + (myNew() ? ' <i>' + myNew() + '</i>' : '') + '</button>' : '')) + '</span></div>' + strow + '<div class="scroll gram">' + head + html + '</div>', (m, done) => {
        m.querySelector('.sheet').classList.add('gramsheet');
        const like = k => { if (S.like[k]) return; S.like[k] = 1; const b = m.querySelector('[data-like="' + k + '"]'); if (b) b.classList.add('on'); const p = ps.find(x => x.k === k); const lc = m.querySelector('#gp-' + k + ' .lc b'); if (lc && p) lc.textContent = gramLikes(p, S); SND.sfx('heart'); if (p) addAff(p.id, 1); };
        m.querySelectorAll('[data-st]').forEach(b => { b.onclick = () => done('st:' + b.dataset.st); });
        sideWheel(m.querySelector('.gst'));
        m.querySelectorAll('[data-like]').forEach(b => { b.onclick = () => like(b.dataset.like); });
        m.querySelectorAll('[data-dbl]').forEach(b => { b.ondblclick = () => { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); like(b.dataset.dbl); }; });
        m.querySelectorAll('[data-cm]').forEach(b => { b.onclick = () => done('cm:' + b.dataset.cm); });
        m.querySelectorAll('[data-dm]').forEach(b => { b.onclick = () => done('dm:' + b.dataset.dm); });
        m.querySelectorAll('[data-save]').forEach(b => { b.onclick = () => { const k = b.dataset.save, sv = S.save = S.save || {}; sv[k] = !sv[k]; b.classList.toggle('on', !!sv[k]); SND.sfx('click'); toast(sv[k] ? '🔖 저장했어요' : '저장을 취소했어요'); }; });
        m.querySelectorAll('[data-pf]').forEach(b => { b.onclick = () => { if (b.dataset.pf !== who) done('pf:' + b.dataset.pf); }; });
        m.querySelectorAll('[data-go]').forEach(b => { b.onclick = () => { const e = m.querySelector('#gp-' + b.dataset.go); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; });
        const bk = m.querySelector('[data-back]'); if (bk) bk.onclick = () => done('back');
        const me = m.querySelector('[data-me]'); if (me) me.onclick = () => done('me');
      });
      if (!r) return;
      if (r === 'back') return 'back';
      if (r === 'me') { await gramMe(); continue; }
      if (r.startsWith('st:')) { await storyView(stl, +r.slice(3)); continue; }
      if (r.startsWith('pf:')) { await gram(r.slice(3)); continue; }
      if (r.startsWith('dm:')) { await talkRoom(r.slice(3)); continue; }
      const p = ps.find(x => x.k === r.slice(3)); if (!p || S.cm[p.k] != null) continue;
      const opts = p.cm.map((c, i) => [c, i]).sort(() => Math.random() - .5);
      const i = await ask(CHARS[p.id].name + '의 글에 댓글 달기', opts.map(([c]) => c[0]));
      const [c, ci] = opts[i]; S.cm[p.k] = ci; cntUp('gram'); SND.sfx('msg');
      addAff(p.id, c[2]); $('#dlg').classList.add('hidden');
    }
  }

  // ═════════ v3.4: 지력그램 스토리 · 단톡방 · 이메일 · 노트북 ═════════
  const snsImg = (n, t) => ap('img/sns/' + (t ? 't_' : '') + n + '.webp');
  const elx = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  // 스토리: 만난 동료의 사진, 올린 날부터 STORY_DAYS 일 동안. 안 본 사람이 앞에 온다
  function storyList() {
    if (typeof GSTORY === 'undefined' || !G) return [];
    const S = G.story || { seen: {} };
    return CHAR_IDS.filter(id => GSTORY[id] && G.met && G.met[id]).map(id => ({ id, items: GSTORY[id].map((x, i) => ({ ...x, id, k: id + 's' + i })).filter(x => x.d <= G.day && G.day < x.d + STORY_DAYS) }))
      .filter(g => g.items.length).sort((a, b) => a.items.every(x => S.seen[x.k]) - b.items.every(x => S.seen[x.k]));
  }
  const storyNew = () => { const S = (G && G.story) || { seen: {} }; return storyList().filter(g => g.items.some(x => !S.seen[x.k])).length; };
  function storyView(list, ci) {
    const S = G.story = G.story || { seen: {}, re: {} }; S.re = S.re || {};
    return new Promise(res => {
      busyModal++;
      const el = elx('div'); el.id = 'story'; $('#stage').appendChild(el);
      let c = ci, i = 0, t0 = Date.now(), hold = 0; const DUR = 5600;
      const close = () => { clearInterval(tm); el.remove(); busyModal = Math.max(0, busyModal - 1); document.removeEventListener('keydown', key, true); SND.sfx('click'); res(); };
      const go = n => { i += n; if (i < 0) { if (c > 0) { c--; i = list[c].items.length - 1; } else i = 0; } else if (i >= list[c].items.length) { c++; i = 0; if (c >= list.length) return close(); } draw(); };
      const draw = () => {
        const g = list[c], x = g.items[i], ago = G.day - x.d; S.seen[x.k] = 1; t0 = Date.now();
        el.innerHTML = '<div class="pic"></div><div class="shade"></div>' +
          '<div class="bars">' + g.items.map((_, j) => '<i class="' + (j < i ? 'done' : '') + '"><b' + (j === i ? ' class="run" style="animation-duration:' + DUR + 'ms"' : '') + '></b></i>').join('') + '</div>' +
          '<div class="who"><img src="' + facePath(g.id) + '" alt=""><b>' + CHARS[g.id].name + '</b><small>' + (ago ? ago + '일 전' : '오늘') + ' · ' + CHARS[g.id].role + '</small><button class="sx" data-x>✕</button></div>' +
          '<button class="nav l" data-nav="-1" aria-label="이전"></button><button class="nav r" data-nav="1" aria-label="다음"></button>' +
          '<div class="cap"><span class="stk">' + x.st + '</span><p></p></div><div class="rep"></div>';
        el.querySelector('.pic').style.backgroundImage = 'url(' + snsImg(x.img) + ')';
        el.querySelector('.cap p').textContent = fmt(x.t);
        const rp = el.querySelector('.rep');
        if (S.re[x.k]) rp.append(elx('span', 'sent', S.re[x.k] + ' 답장 보냄'));
        else { STORY_REACT.forEach(e => { const b = elx('button', '', e); b.dataset.re = e; rp.append(b); }); rp.append(elx('small', '', '반응을 보내면 호감 +1')); }
        SND.sfx('page');
      };
      el.onclick = e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.x != null) return close();
        if (b.dataset.nav) return go(+b.dataset.nav);
        if (b.dataset.re) {
          const g = list[c], x = g.items[i]; if (S.re[x.k]) return;
          S.re[x.k] = b.dataset.re; addAff(g.id, 1); SND.sfx('msg');
          const ln = any(STORY_REPLY[g.id] || ['smile|고마워요!']);
          setTimeout(() => toast('<span class="ico">💬</span><span><b>' + CHARS[g.id].name + '</b> ' + fmt(ln.split('|').slice(1).join('|')) + '</span>'), 700);
          t0 = Date.now() - DUR + 2600; const run = el.querySelector('.bars .run'); if (run) { run.style.animation = 'none'; run.style.width = '55%'; }
          const rp = el.querySelector('.rep'); rp.innerHTML = ''; rp.append(elx('span', 'sent', b.dataset.re + ' 답장 보냄'));
        }
      };
      el.onpointerdown = e => { if (!e.target.closest('button') || e.target.closest('.nav')) hold = Date.now(); };
      const key = e => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); close(); } else if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') { e.stopPropagation(); e.preventDefault(); go(1); } else if (e.key === 'ArrowLeft') { e.stopPropagation(); e.preventDefault(); go(-1); } };
      document.addEventListener('keydown', key, true);
      const tm = setInterval(() => { if (Date.now() - t0 >= (fast() ? 400 : DUR)) go(1); }, 120);
      draw();
    });
  }

  // 단톡방: 대화가 시간차를 두고 올라온다(입력 중… 표시). 화면을 누르면 빨리 넘어간다. 가끔 약속 제안이 끼어 있다
  const gcList = () => (typeof GCHAT === 'undefined' || !G ? [] : GCHAT.filter(t => t.d <= G.day));
  const gcState = () => { const S = G.gchat = G.gchat || {}; S.read = S.read || {}; S.pick = S.pick || {}; S.ev = S.ev || {}; S.miss = S.miss || {}; return S; };
  const gcUnread = () => (G && typeof GCHAT !== 'undefined' ? gcList().filter(t => !((G.gchat || {}).read || {})[t.k] && t.d >= G.day - 2).length : 0);
  function gcEvDay(ev) { for (let d = G.day + 1; d <= TOTAL_DAYS - 2; d++) if (WD(d) === ev.wd) return d; return -1; }
  function gcEvFree(ev, d) { const c = CAL[d] || {}, wkd = WD(d) >= 5; return apptCount(d) < APPT_MAX && !(wkd ? (c.wk && ev.slot < 2) : c.eve) && !(G.appts || []).some(a => a.id === ev.id && a.day === d && !a.off) && (wkd ? ELOCS[ev.loc].wk.includes(ev.slot) : ELOCS[ev.loc].eve && ev.slot === 2); }
  function gcEvOk(ev) {
    if (ev.wd == null) { if (!(G.met && G.met[ev.id])) return 0; for (let d = G.day + 1; d <= Math.min(G.day + 6, TOTAL_DAYS - 2); d++) if (gcEvFree(ev, d)) return d + 1; return 0; }
    const d = gcEvDay(ev); if (d < 0 || !(G.met && G.met[ev.id])) return 0;
    const c = CAL[d] || {}, wkd = WD(d) >= 5;
    if (apptCount(d) >= APPT_MAX) return 0;
    if (wkd ? (c.wk && ev.slot < 2) : c.eve) return 0;
    if ((G.appts || []).some(a => a.id === ev.id && a.day === d && !a.off)) return 0;
    return d + 1;
  }
  const gcWho = w => (w === 'me' ? G.name : w === 'sys' ? '알림' : CHARS[w].name);
  function gcBubble(box, who, text, time) {
    const prev = box.lastElementChild, cont = prev && prev.dataset && prev.dataset.who === who && who !== 'sys';
    let d;
    if (who === 'sys') d = elx('div', 'gs', text);
    else {
      d = elx('div', 'gm' + (who === 'me' ? ' me' : '') + (cont ? ' cont' : '')); d.dataset.who = who;
      if (who !== 'me' && !cont) { const im = elx('img'); im.src = facePath(who); im.alt = ''; d.append(im, elx('b', '', CHARS[who].name)); }
      if (text.startsWith('img:')) { const ph = elx('img', 'ph'); ph.src = snsImg(text.slice(4)); ph.alt = '사진'; ph.onclick = e => { e.stopPropagation(); photoZoom(ph.src); }; d.classList.add('pic'); d.append(ph); } else d.append(elx('p', '', text));
      if (time) d.append(elx('time', '', time));
    }
    box.appendChild(d); box.scrollTop = box.scrollHeight; return d;
  }
  async function gchatPlay(th, st) {
    const S = st || gcState(), mem0 = [...new Set(th.l.map(x => x[0]).filter(w => CHARS[w]))], mem = mem0.slice(0, mem0.length >= 4 ? 4 : mem0.length >= 2 ? 2 : 1);
    $('#dlg').classList.add('hidden');
    const r = await modal('<div class="gcw' + (th.dm ? ' dm' : '') + '"><div class="gch"><div class="gf n' + mem.length + '">' + mem.map(w => '<img src="' + facePath(w) + '" alt="">').join('') + '</div><div><b>' + (th.room || GCHAT_ROOM) + '</b><small>' + (th.sub || th.t + ' · 4월 ' + (th.d + 1) + '일 밤') + '</small></div><span class="live">● LIVE</span></div><div class="gcm"></div><div class="gct"></div><div class="gcr"><span class="wait">대화가 올라오는 중… 화면을 누르면 빨리 넘어가요</span></div></div>', (m, done) => {
      m.querySelector('.sheet').classList.add('gcsheet');
      const box = m.querySelector('.gcm'), typ = m.querySelector('.gct'), rp = m.querySelector('.gcr');
      let hurry = 0, mm = 2 + Math.floor(Math.random() * 6); box.onclick = () => { hurry = 1; };
      const wait = ms => new Promise(ok => { const t0 = Date.now(), iv = setInterval(() => { if (hurry || fast() || Date.now() - t0 >= ms) { clearInterval(iv); ok(); } }, 30); });
      const tm = () => { mm += Math.random() < .5 ? 0 : 1; return '밤 9:' + String(Math.min(59, mm)).padStart(2, '0'); };
      const line = async (w, t) => {
        t = fmt(t);
        if (CHARS[w]) { const ph = t.startsWith('img:'); typ.innerHTML = '<img src="' + facePath(w) + '" alt=""><span>' + CHARS[w].name + (ph ? ' 님이 사진을 보내는 중' : ' 님이 입력 중') + '</span><i></i><i></i><i></i>'; typ.classList.add('on'); await wait(ph ? 1500 : 600 + Math.min(1500, t.length * 38)); typ.classList.remove('on'); }
        else await wait(w === 'me' ? 260 : 520);
        hurry = 0; gcBubble(box, w, t, w === 'sys' ? '' : tm());
        SND.sfx(w === 'me' ? 'pop' : w === 'sys' ? 'ding' : t.startsWith('img:') ? 'shutter' : 'msg'); logs.push({ n: gcWho(w) + (th.dm ? ' (개인톡)' : ' (단톡방)'), t: t.startsWith('img:') ? '(사진)' : t });
      };
      const choose = (q, opts) => new Promise(ok => {
        rp.innerHTML = ''; rp.classList.add('ask'); rp.append(elx('small', 'q', q));
        opts.forEach((o, i) => { const b = elx('button', '', o.t); if (o.off) b.disabled = true; b.onclick = e => { e.stopPropagation(); rp.classList.remove('ask'); rp.innerHTML = '<span class="wait">…</span>'; SND.sfx('choice'); ok(i); }; rp.append(b); });
        box.scrollTop = box.scrollHeight;
      });
      (async () => {
        const aff = {}; let plan = null;
        const addA = o => { for (const [k, v] of Object.entries(o || {})) aff[k] = (aff[k] || 0) + v; };
        await wait(350);
        for (const [w, t] of th.l) await line(w, t);
        if (th.q) {
          const [q, os] = th.q, order = os.map((_, i) => i).sort(() => Math.random() - .5);
          const i = order[await choose(q, order.map(j => ({ t: os[j][0] })))];
          S.pick[th.k] = i; await line('me', os[i][0]); for (const [w, t] of os[i][1]) await line(w, t); addA(os[i][2]);
        }
        if (th.ev) {
          const ev = th.ev; for (const [w, t] of ev.ask) await line(w, t);
          const ok = gcEvOk(ev), d = ok - 1;
          const k = await choose(ok ? '📅 ' + (d + 1) + '일 ' + DAY_NAMES[WD(d)] + ' · ' + ELOCS[ev.loc].name + ' — 약속을 잡을까?' : '📅 그날은 이미 일정이 꽉 찼다', [{ t: ev.yes + (ok ? '' : ' (일정이 안 돼요)'), off: !ok }, { t: ev.no }]);
          if (k === 0) { await line('me', ev.yes); for (const [w, t] of ev.ok) await line(w, t); S.ev[th.k] = 1; plan = { kind: 'out', id: ev.id, day: d, slot: ev.slot, loc: ev.loc }; addA({ [ev.id]: 1 }); }
          else { await line('me', ev.no); for (const [w, t] of ev.nok) await line(w, t); S.ev[th.k] = 0; }
        }
        for (const [w, t] of th.end || []) await line(w, t);
        S.read[th.k] = 1; cntUp(th.cnt || 'gchat');
        rp.innerHTML = ''; rp.classList.add('ask'); const b = elx('button', 'out', '💬 대화방 나가기'); b.onclick = e => { e.stopPropagation(); done({ aff, plan }); }; rp.append(b);
      })();
    }, false);
    if (!r) return;
    for (const [id, n] of Object.entries(r.aff)) if (CHARS[id] && n) addAff(id, n);
    if (r.plan) addAppt(r.plan);
  }
  function gchatLog() {
    const S = gcState(), L = gcList().filter(t => S.read[t.k] || S.miss[t.k]).sort((a, b) => b.d - a.d);
    return modal('<div class="gcw log"><div class="gch"><div class="gf"><img src="' + facePath('meru') + '" alt=""></div><div><b>' + GCHAT_ROOM + '</b><small>지난 대화 ' + L.length + '개 · 새 대화는 밤마다 올라와요</small></div></div><div class="gcm"></div></div>', m => {
      m.querySelector('.sheet').classList.add('gcsheet');
      const box = m.querySelector('.gcm');
      if (!L.length) { box.append(elx('p', 'empty', '아직 대화가 없어요.')); return; }
      for (const th of L) {
        box.append(elx('div', 'gday', '4월 ' + (th.d + 1) + '일 · ' + th.t + (S.miss[th.k] ? ' · 못 읽고 지나간 대화' : '')));
        for (const [w, t] of th.l) gcBubble(box, w, fmt(t));
        if (S.miss[th.k]) continue;
        if (th.q && S.pick[th.k] != null) { const o = th.q[1][S.pick[th.k]]; gcBubble(box, 'me', fmt(o[0])); for (const [w, t] of o[1]) gcBubble(box, w, fmt(t)); }
        if (th.ev && S.ev[th.k] != null) { for (const [w, t] of th.ev.ask) gcBubble(box, w, fmt(t)); gcBubble(box, 'me', fmt(S.ev[th.k] ? th.ev.yes : th.ev.no)); for (const [w, t] of (S.ev[th.k] ? th.ev.ok : th.ev.nok)) gcBubble(box, w, fmt(t)); }
        for (const [w, t] of th.end || []) gcBubble(box, w, fmt(t));
      }
      box.scrollTop = 0;
    });
  }
  async function gchatOpen() {
    const S = gcState();
    for (const t of gcList()) if (!S.read[t.k] && t.d < G.day - 2) S.miss[t.k] = 1;   // 사흘 넘게 안 읽은 대화는 지나간다
    const nx = gcList().filter(t => !S.read[t.k] && !S.miss[t.k]).sort((a, b) => a.d - b.d)[0];
    if (nx) { await gchatPlay(nx); return; }
    await gchatLog();
  }
  // 낮에 단톡방 미리보기 알림(밤에 집에서 읽는다)
  function gcPing() {
    if (typeof GCHAT === 'undefined' || Math.random() > .55) return;
    const th = GCHAT.find(t => t.d === G.day && !gcState().read[t.k]); if (!th) return;
    const ln = th.l.find(x => CHARS[x[0]]); if (!ln) return;
    const t = fmt(ln[1]); SND.sfx('vibrate');
    toast('<span class="ico">💬</span><span><b>' + CHARS[ln[0]].name + '</b> ' + (t.length > 22 ? t.slice(0, 22) + '…' : t) + ' <small>· 단톡방</small></span>');
  }

  // 이메일
  const mailList = () => (typeof MAILS === 'undefined' || !G ? [] : MAILS.filter(m => m.d <= G.day).sort((a, b) => b.d - a.d));
  const mailNew = () => { const R = ((G && G.mail) || {}).read || {}; return mailList().filter(m => !R[m.k]).length; };
  const mailFromName = m => (CHARS[m.from] ? CHARS[m.from].name + ' · ' + CHARS[m.from].role : MAIL_FROM[m.from] || '지력상사');
  async function mailApp() {
    const S = G.mail = G.mail || {}; S.read = S.read || {}; S.rep = S.rep || {};
    let open = (mailList().find(m => !S.read[m.k]) || mailList()[0] || {}).k || null;
    for (;;) {
      if (open) S.read[open] = 1;
      const L = mailList(), m0 = L.find(m => m.k === open);
      const ic = m => (CHARS[m.from] ? '<img src="' + facePath(m.from) + '" alt="">' : '<i>' + ({ hr: '🗂️', ga: '📦', it: '🛡️', ceo: '🏢' }[m.from] || '✉️') + '</i>');
      let view = '<p class="empty">받은 메일이 없어요.</p>';
      if (m0) {
        view = '<div class="mvh"><h4>' + fmt(m0.sub) + '</h4><div class="fr">' + ic(m0) + '<span><b>' + mailFromName(m0) + '</b><small>받는 사람: ' + G.name + ' · ' + (m0.dt || '4월 ' + (m0.d + 1) + '일') + '</small></span></div></div><div class="mvb">' + fmt(m0.body).split('\n').map(x => x ? '<p>' + x + '</p>' : '<br>').join('') + '</div>';
        if (m0.q && S.rep[m0.k] != null) { const q = m0.q[S.rep[m0.k]]; view += '<div class="mre me"><small>↩ 보낸 답장</small><p>' + fmt(q[0]) + '</p></div><div class="mre"><small>↩ ' + CHARS[m0.from].name + '의 답장</small><p>' + fmt(q[1].split('|').slice(1).join('|')) + '</p></div>'; }
        else if (m0.q) view += '<div class="mrq"><small>답장 보내기 · 한 번만 보낼 수 있어요</small>' + m0.q.map((q, i) => '<button data-rep="' + m0.k + ':' + i + '">↩ ' + fmt(q[0]) + '</button>').join('') + '</div>';
      }
      const r = await modal('<div class="mailw"><div class="mh"><b>📧 지력메일</b><small>받은편지함 ' + L.length + '통 · 안 읽음 ' + L.filter(m => !S.read[m.k]).length + '통</small></div><div class="mb"><div class="ml">' +
        L.map(m => '<button data-m="' + m.k + '" class="' + (S.read[m.k] ? '' : 'unr') + (open === m.k ? ' on' : '') + '">' + ic(m) + '<span><b>' + (CHARS[m.from] ? CHARS[m.from].name : MAIL_FROM[m.from]) + '</b><em>' + fmt(m.sub) + '</em></span><small>' + (m.ds || '4/' + (m.d + 1)) + (S.rep[m.k] != null ? ' ↩' : m.q ? ' ✉' : '') + '</small></button>').join('') +
        '</div><div class="mv">' + view + '</div></div></div>', (mm, done) => {
        mm.querySelector('.sheet').classList.add('mailsheet');
        mm.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => done('o:' + b.dataset.m); });
        mm.querySelectorAll('[data-rep]').forEach(b => { b.onclick = () => done('r:' + b.dataset.rep); });
        const on = mm.querySelector('.ml .on'); if (on) on.scrollIntoView({ block: 'nearest' });
      });
      if (!r) return;
      if (r.startsWith('o:')) { open = r.slice(2); continue; }
      const [, k, i] = r.split(':'), m = MAILS.find(x => x.k === k); if (!m || !m.q || S.rep[k] != null) continue;
      S.rep[k] = +i; cntUp('mail'); SND.sfx('msg');
      toast('<span class="ico">📧</span><span>' + CHARS[m.from].name + '에게 <b>답장</b>을 보냈다</span>');
      addAff(m.from, m.q[+i][2]);
    }
  }

  // 오늘 일정(노트북 · 일주일)
  function schedHtml() {
    const out = [];
    for (let d = G.day; d <= Math.min(G.day + 6, TOTAL_DAYS - 1); d++) {
      const c = CAL[d] || {}, it = [], bd = typeof BIRTHDAY !== 'undefined' && BIRTHDAY[d];
      if (c.cal && calKnown(d)) it.push(['📌', c.cal, 'ev']); else if (c.cal) it.push(['❔', '비공개 일정 (누군가는 알고 있다)', 'unk']);
      if (bd && (((G.facts || {})[bd] || []).includes(0) || (G.calKnown || {})[d] || memFact(bd, 0))) it.push(['🎂', CHARS[bd].name + ' 생일', 'bd']);
      (G.appts || []).filter(a => a.day === d && !a.off && CHARS[a.id]).sort((x, y) => (x.kind === 'lunch' ? -1 : x.slot) - (y.kind === 'lunch' ? -1 : y.slot))
        .forEach(a => it.push([a.kind === 'lunch' ? '🍱' : '🤝', apptLabel(a) + ' · ' + CHARS[a.id].name + ' · ' + (a.kind === 'lunch' ? '로비 카페' : (ELOCS[a.loc] || { name: '' }).name), 'pr']));
      { const p = (G.plan || {})[d]; if (p && typeof PLAN !== 'undefined' && PLAN[p.k]) it.push([PLAN[p.k].ic, '퇴근 후 ' + PLAN[p.k].name + (p.done ? ' · 완료' : ''), 'pr']); }
      if ((G.memo || {})[d]) it.push(['📝', G.memo[d].replace(/</g, '&lt;'), 'ev']);
      if (WD(d) === 4 && !c.eve) it.push(['🔥', '불금 — 퇴근 후 누군가 말을 걸지도', 'fri']);
      if (d === TOTAL_DAYS - 1) it.push(['🎉', '창립기념일 · 수습 평가', 'ev']);
      out.push('<div class="sd' + (d === G.day ? ' today' : '') + (WD(d) >= 5 ? ' we' : '') + '"><div class="dh"><b>' + (d === G.day ? '오늘' : d === G.day + 1 ? '내일' : (d + 1) + '일') + '</b><small>4월 ' + (d + 1) + '일 ' + DAY_NAMES[WD(d)] + '</small>' + (d <= G.day + 3 ? '<i title="' + WEATHER[wxOf(d)].name + '">' + WEATHER[wxOf(d)].ic + '</i>' : '') + '</div>' +
        (it.length ? it.map(x => '<p class="' + x[2] + '"><em>' + x[0] + '</em>' + x[1] + '</p>').join('') : '<p class="none">비어 있음 — 누군가와 약속을 잡아 볼까?</p>') + '</div>');
    }
    const top = CHAR_IDS.filter(id => G.met && G.met[id]).sort((a, b) => G.aff[b] - G.aff[a]).slice(0, 3);
    return '<h3>🗓️ 오늘 일정<small>앞으로 7일 · 약속은 달력에도 표시돼요 · 하루 최대 ' + APPT_MAX + '개</small></h3><div class="scroll"><div class="sched">' + out.join('') + '</div>' +
      (top.length ? '<div class="schtop"><b>💗 요즘 가까운 사람</b>' + top.map(id => '<span><img src="' + facePath(id) + '" alt="">' + CHARS[id].name + ' ' + '♥'.repeat(Math.max(1, hearts(G.aff[id]))) + '</span>').join('') + '</div>' : '') + '</div>';
  }

  // 노트북: 집 책상 위. 지력그램 · 오늘 일정 · 이메일 · 단톡방

  // ═════════ v3.5: 개인톡 · 메신저 · 지력몰 · 얼굴 짝 맞추기 ═════════
  function photoZoom(src) { const el = elx('div'); el.id = 'phzoom'; const im = elx('img'); im.src = src; el.append(im); el.onclick = e => { e.stopPropagation(); el.remove(); }; $('#stage').appendChild(el); SND.sfx('page'); }
  const dmState = () => { const S = G.dm = G.dm || {}; S.done = S.done || {}; S.pick = S.pick || {}; S.ev = S.ev || {}; return S; };
  const dmThread = (id, i) => ({ ...DMS[id][i], k: id + i, id, dm: 1, cnt: 'dm', t: '개인톡', room: CHARS[id].name, sub: '1:1 개인톡 · ' + CHARS[id].role });
  const dmUnread = () => { if (!G || typeof DMS === 'undefined' || !G.dm || !G.dm.pend) return 0; return G.dm.done && G.dm.done[G.dm.pend] ? 0 : 1; };
  // 밤에 집에 오면, 가까워진 사람 중 한 명이 먼저 연락한다(하룻밤에 한 통)
  function dmArrive() {
    if (typeof DMS === 'undefined') return null;
    const S = dmState(); if (dmUnread() || S.last === G.day) return null;
    const cand = CHAR_IDS.filter(id => DMS[id] && G.met && G.met[id]).map(id => { const i = DMS[id].findIndex((x, j) => !S.done[id + j]); return i >= 0 && G.aff[id] >= DMS[id][i].need ? [id, i] : null; }).filter(Boolean).sort((a, b) => G.aff[b[0]] - G.aff[a[0]]);
    if (!cand.length) return null;
    const [id, i] = cand[0]; S.pend = id + i; S.last = G.day; return id;
  }
  async function dmPlay(id) {
    const S = dmState(), i = +S.pend.slice(id.length); if (!S.pend.startsWith(id) || !DMS[id][i]) return;
    await gchatPlay(dmThread(id, i), { read: S.done, pick: S.pick, ev: S.ev });
    if (S.done[S.pend]) S.pend = null;
  }
  function dmLog(id) {
    const S = dmState(), L = DMS[id].map((_, i) => dmThread(id, i)).filter(t => S.done[t.k]);
    return modal('<div class="gcw dm log"><div class="gch"><div class="gf n1"><img src="' + facePath(id) + '" alt=""></div><div><b>' + CHARS[id].name + '</b><small>1:1 개인톡 · 지난 대화 ' + L.length + '개</small></div></div><div class="gcm"></div></div>', m => {
      m.querySelector('.sheet').classList.add('gcsheet');
      const box = m.querySelector('.gcm');
      for (const th of L) {
        box.append(elx('div', 'gday', '— ' + (L.indexOf(th) + 1) + '번째 개인톡 —'));
        for (const [w, t] of th.l) gcBubble(box, w, fmt(t));
        if (th.q && S.pick[th.k] != null) { const o = th.q[1][S.pick[th.k]]; gcBubble(box, 'me', fmt(o[0])); for (const [w, t] of o[1]) gcBubble(box, w, fmt(t)); }
        if (th.ev && S.ev[th.k] != null) { for (const [w, t] of th.ev.ask) gcBubble(box, w, fmt(t)); gcBubble(box, 'me', fmt(S.ev[th.k] ? th.ev.yes : th.ev.no)); for (const [w, t] of (S.ev[th.k] ? th.ev.ok : th.ev.nok)) gcBubble(box, w, fmt(t)); }
      }
      box.scrollTop = box.scrollHeight;
    });
  }
  // ═════════ v3.8: 1:1 톡 · 실시간 메시지 ═════════
  let msgrDay = false;   // HUD에서 연 메신저(낮): 밤 전용 단톡 새 대화는 열지 않는다
  const tkState = id => { const T = G.tk = G.tk || {}; return T[id] = T[id] || { log: [], n: 0, day: -1, gain: -1, live: -1, lrep: -1, unread: 0, lu: [], at: 0 }; };
  const tkAt = id => ((G.tk || {})[id] || {}).at || 0;
  const tkUnread = () => (G && G.tk ? Object.values(G.tk).reduce((a, x) => a + (x.unread || 0), 0) : 0);
  const tkTone = id => (hearts(G.aff[id]) >= 3 ? 1 : 0);
  function tkTopic(t) { if (t.startsWith('stk:')) return 'sticker'; for (const [k, re] of TALK_KW) if (new RegExp(re).test(t)) return k; return 'etc'; }
  function tkClock() {
    const base = clockOf(phaseIdx()) || '밤 10:00', k = G.day + ':' + phaseIdx();
    if (G.tkCk !== k) { G.tkCk = k; G.tkMin = 2 + Math.floor(Math.random() * 8); } else G.tkMin = Math.min(58, (G.tkMin || 0) + 1 + Math.floor(Math.random() * 3));
    return base.replace(':00', ':' + String(G.tkMin).padStart(2, '0'));
  }
  function tkPush(id, who, t) { const S = tkState(id); G.tkSeq = (G.tkSeq || 0) + 1; S.at = G.tkSeq; const e = [who, t, G.day, tkClock()]; S.log.push(e); if (S.log.length > 80) S.log.splice(0, S.log.length - 80); return e; }
  function tkBubble(box, who, t, time) {
    if (!t.startsWith('stk:')) return gcBubble(box, who, fmt(t), time);
    const d = gcBubble(box, who, '', time); d.classList.add('stk'); const p = d.querySelector('p'); if (p) p.textContent = t.slice(4); return d;
  }
  const tkPreview = id => { const L = tkState(id).log, e = L[L.length - 1]; if (!e) return ''; const t = e[1].startsWith('img:') ? '📷 사진' : e[1].startsWith('stk:') ? '(이모티콘) ' + e[1].slice(4) : fmt(e[1]); return (e[0] === 'me' ? '나: ' : '') + t; };
  async function talkRoom(id) {
    if (typeof TALK === 'undefined' || !TALK[id]) return dmLog(id);
    for (;;) {
      const S = tkState(id), D = dmState(), c = CHARS[id]; S.unread = 0; refreshHud();
      const hasD = typeof DMS !== 'undefined' && DMS[id], pend = hasD && (D.pend || '').startsWith(id) && !D.done[D.pend];
      const old = hasD ? DMS[id].map((_, i) => dmThread(id, i)).filter(t => D.done[t.k]) : [];
      const st = (typeof STATUS_MSG !== 'undefined' && STATUS_MSG[id]) ? STATUS_MSG[id][hearts(G.aff[id]) >= 3 ? 1 : 0] : '';
      const busyNow = () => S.day === G.day && S.n >= TALK_FREE;
      const r = await modal('<div class="gcw dm talk"><div class="gch"><div class="gf n1"><img src="' + facePath(id) + '" alt=""></div><div><b>' + c.name + '</b><small><span class="tkon' + (busyNow() ? ' off' : '') + '">' + (busyNow() ? '◌ 바쁨' : '● 접속 중') + '</span> · ' + (st ? fmt(st) : c.role) + '</small></div></div>' +
        (pend ? '<button class="tkpend" data-dm>💌 ' + c.name + '님이 보낸 개인톡이 와 있어요 · 열기</button>' : '') +
        '<div class="gcm"></div><div class="gct"></div><div class="tkchips">' + TALK_CHIPS.map(t => '<button type="button" data-chip>' + t + '</button>').join('') + '</div>' +
        '<div class="tkstk hidden">' + TALK_STK.map(x => '<button type="button" data-stk="' + x + '">' + x + '</button>').join('') + '</div>' +
        '<form class="tkin"><button type="button" data-emo title="이모티콘">😊</button><input maxlength="60" placeholder="메시지를 입력하세요" autocomplete="off" enterkeyhint="send"><button type="submit" data-send>전송</button></form></div>', (m, done) => {
        m.querySelector('.sheet').classList.add('gcsheet', 'tksheet');
        const box = m.querySelector('.gcm'), typ = m.querySelector('.gct'), inp = m.querySelector('.tkin input'), form = m.querySelector('.tkin'), stk = m.querySelector('.tkstk'), on = m.querySelector('.tkon');
        old.forEach((th, i) => {
          box.append(elx('div', 'gday', '— ' + (i + 1) + '번째 개인톡 —'));
          for (const [w, t] of th.l) gcBubble(box, w, fmt(t));
          if (th.q && D.pick[th.k] != null) { const o = th.q[1][D.pick[th.k]]; gcBubble(box, 'me', fmt(o[0])); for (const [w, t] of o[1]) gcBubble(box, w, fmt(t)); }
          if (th.ev && D.ev[th.k] != null) { for (const [w, t] of th.ev.ask) gcBubble(box, w, fmt(t)); gcBubble(box, 'me', fmt(D.ev[th.k] ? th.ev.yes : th.ev.no)); for (const [w, t] of (D.ev[th.k] ? th.ev.ok : th.ev.nok)) gcBubble(box, w, fmt(t)); }
        });
        let lastDay = null;
        const dayLine = d => { if (d !== lastDay) { box.append(elx('div', 'gday', '4월 ' + (d + 1) + '일 ' + DAY_NAMES[WD(d)])); lastDay = d; } };
        for (const [w, t, d, tm] of S.log) { dayLine(d); tkBubble(box, w, t, tm); }
        if (!S.log.length && !old.length) box.append(elx('div', 'gs', c.name + '님과의 톡방이에요. 먼저 말을 걸어 보세요 👋'));
        box.scrollTop = box.scrollHeight;
        const pd = m.querySelector('[data-dm]'); if (pd) pd.onclick = () => done('dm');
        let wait = false;
        const send = async t => {
          t = (t || '').trim(); if (!t || wait) return; wait = true; form.classList.add('wait'); inp.value = ''; stk.classList.add('hidden');
          if (S.day !== G.day) { S.day = G.day; S.n = 0; }
          S.n++; cntUp('talk'); dayLine(G.day);
          const e = tkPush(id, 'me', t), me = tkBubble(box, 'me', t, e[3]), rd = elx('span', 'rd', '1'); (me.querySelector('time') || me).prepend(rd); SND.sfx('pop'); box.scrollTop = box.scrollHeight;
          await sleep(700 + Math.random() * 1300); rd.remove();
          const over = S.n > TALK_FREE;
          if (S.n > TALK_FREE + 1) { on.textContent = '◌ 바쁨'; on.classList.add('off'); wait = false; form.classList.remove('wait'); return; }   // 읽고 답 없음(바쁨)
          const topic = over ? 'busy' : tkTopic(t), L = fmt((TALK[id][topic] || TALK[id].etc)[tkTone(id)]).split('\n');
          for (const l of L) {
            typ.innerHTML = '<img src="' + facePath(id) + '" alt=""><span>' + c.name + ' 님이 입력 중</span><i></i><i></i><i></i>'; typ.classList.add('on');
            await sleep(500 + Math.min(1400, l.length * 45)); typ.classList.remove('on');
            const e2 = tkPush(id, id, l); tkBubble(box, id, l, e2[3]); SND.sfx('msg'); box.scrollTop = box.scrollHeight; await sleep(220);
          }
          if (over) { on.textContent = '◌ 바쁨'; on.classList.add('off'); }
          if (!over && S.gain !== G.day) { S.gain = G.day; const lk = topic === TALK_LIKE[id]; addAff(id, lk ? 2 : 1); box.append(elx('div', 'gs', lk ? '💗 ' + c.name + '님이 좋아하는 이야기였다' : '💗 조금 가까워졌다')); }
          if (!over && S.live === G.day && S.lrep !== G.day) { S.lrep = G.day; cntUp('liveRep'); addAff(id, 1); box.append(elx('div', 'gs', '⚡ 먼저 온 톡에 바로 답장했다')); }
          box.scrollTop = box.scrollHeight; wait = false; form.classList.remove('wait'); achCheck();
        };
        form.onsubmit = e => { e.preventDefault(); send(inp.value); };
        inp.addEventListener('keydown', e => e.stopPropagation());
        m.querySelectorAll('[data-chip]').forEach(b => { b.onclick = () => send(b.textContent); });
        sideWheel(m.querySelector('.tkchips'));
        m.querySelector('[data-emo]').onclick = () => { stk.classList.toggle('hidden'); box.scrollTop = box.scrollHeight; };
        m.querySelectorAll('[data-stk]').forEach(b => { b.onclick = () => send('stk:' + b.dataset.stk); });
        setTimeout(() => { if (!matchMedia('(pointer: coarse)').matches) inp.focus(); }, 80);
      });
      if (r === 'dm') { await dmPlay(id); continue; }
      return;
    }
  }
  // 낮 실시간 메시지: 시간대가 바뀔 때 가까운 동료가 먼저 톡을 보낸다 → 화면 위 알림 배너(누르면 바로 답장)
  function tkLive(force) {
    if (typeof LIVE === 'undefined' || !G || (!force && Math.random() > LIVE_P)) return null;
    if (G.liveDay !== G.day) { G.liveDay = G.day; G.liveN = 0; }
    if (G.liveN >= LIVE_MAX) return null;
    const cand = contacts().filter(id => LIVE[id] && G.aff[id] >= LIVE_MIN && tkState(id).live !== G.day); if (!cand.length) return null;
    const w = cand.map(id => G.aff[id] + 10); let x = Math.random() * w.reduce((a, b) => a + b, 0), id = cand[0];
    for (let i = 0; i < cand.length; i++) { x -= w[i]; if (x <= 0) { id = cand[i]; break; } }
    const S = tkState(id), L = LIVE[id]; let i = L.findIndex((_, j) => !S.lu.includes(j)); if (i < 0) { S.lu = []; i = Math.floor(Math.random() * L.length); } S.lu.push(i);
    G.liveN++; const pic = typeof GRAM3 !== 'undefined' && (GRAM3[id] || []).find(p => p.d === G.day && !(S.pics || []).includes(p.n));
    if (pic && Math.random() < .7) { (S.pics = S.pics || []).push(pic.n); S.lu.pop(); }
    const ls = pic && (S.pics || []).includes(pic.n) ? [fmt(LIVE_PIC[id]), 'img:p_' + id + pic.n] : fmt(L[i]).split('\n'); ls.forEach(l => tkPush(id, id, l)); S.unread += ls.length; S.live = G.day;
    pushBanner(id, ls[0]); refreshHud(); return id;
  }
  function pushBanner(id, t) {
    document.querySelectorAll('#stage > .push').forEach(e => e.remove());
    const el = elx('div', 'push'); el.innerHTML = '<img src="' + facePath(id) + '" alt=""><span><b>' + CHARS[id].name + ' <small>지금 · 💬 톡</small></b><em></em></span><i>답장</i>'; el.querySelector('em').textContent = t;
    el.onclick = e => { e.stopPropagation(); el.remove(); hudTalk(id); };
    $('#stage').appendChild(el); SND.sfx('vibrate'); setTimeout(() => SND.sfx('msg'), 260);
    setTimeout(() => el.classList.add('out'), 6500); setTimeout(() => el.remove(), 7100);
  }
  // HUD 💬 버튼 · 알림 배너: 장면 중에도 열 수 있다(대사 창 상태는 그대로 되돌린다)
  async function hudTalk(id) {
    if (!G || busyModal || G.phase === 'interview' || typeof TALK === 'undefined') return;
    const dh = $('#dlg').classList.contains('hidden'), au = auto; auto = false; msgrDay = true;
    try { if (id) await talkRoom(id); else await messenger(); }
    finally { msgrDay = false; auto = au; $('#dlg').classList.toggle('hidden', dh); refreshHud(); }
  }
  // ── 사내 공지방(v3.5): 날짜가 되면 공지가 올라온다 · ✅ 확인 · 퀴즈 이벤트는 그날과 다음 날까지 ──
  const ntState = () => { const S = G.notice = G.notice || {}; S.read = S.read || {}; S.ok = S.ok || {}; S.qz = S.qz || {}; return S; };
  const ntList = () => (typeof NOTICE === 'undefined' || !G ? [] : NOTICE.filter(x => x.d <= G.day));
  const ntNew = () => (G && typeof NOTICE !== 'undefined' ? ntList().filter(x => !((G.notice || {}).read || {})[x.k]).length : 0);
  const ntOpenQ = x => x.quiz && ntState().qz[x.k] == null && x.d >= G.day - 1;
  async function noticeRoom() {
    const S = ntState(), L = ntList(), dl = TOTAL_DAYS - 1 - G.day;
    await modal('<div class="gcw nt"><div class="gch"><span class="gf n1 nti">📢</span><div><b>' + NOTICE_ROOM + '</b><small>참여 12명 · 공지 ' + L.length + '개 · 📱💻 연동</small></div></div>' +
      '<div class="ntpin">📌 창립기념일 ' + (dl > 0 ? 'D-' + dl : 'D-DAY') + ' · 4월 30일 · 대강당</div><div class="gcm ntm">' +
      (L.length ? L.map(x => { const c = CHARS[x.from], rd = 6 + hsh(x.k) % 6 + (S.ok[x.k] ? 1 : 0), q = x.quiz;
        return '<div class="ntc' + (S.read[x.k] ? '' : ' new') + '" data-k="' + x.k + '"><header><img src="' + facePath(x.from) + '" alt=""><b>' + c.name + '</b><small>' + c.role.split(' · ')[0] + '</small><em class="t-' + x.tag + '">' + x.tag + '</em><time>4월 ' + (x.d + 1) + '일</time></header><p>' + fmt(x.t).replace(/\n/g, '<br>') + '</p>' +
          (q ? '<div class="qz"><b>Q. ' + q[0] + '</b><small>정답 상품권 ' + won(q[3]) + '</small>' + (S.qz[x.k] != null ? '<span class="' + (S.qz[x.k] === q[2] ? 'ok' : 'no') + '">' + (S.qz[x.k] === q[2] ? '🎁 정답! 상품권 받음' : '❌ 아쉽게 오답 · 정답: ' + q[1][q[2]]) + '</span>' : ntOpenQ(x) ? q[1].map((o, i) => '<button data-qz="' + i + '">' + o + '</button>').join('') : '<span class="no">이벤트 마감</span>') + '</div>' : '') +
          (x.k === 'n12' && typeof CLUB !== 'undefined' ? '<div class="qz club"><b>🎽 동호회 가입 신청</b><small>가입하면 지원금 ' + won(CLUB_GRANT) + ' · 매주 정해진 요일 퇴근 후 모임</small>' + (G.club ? '<span class="ok">✅ ' + CLUB[G.club].name + ' 가입 완료 · 매주 ' + DAY_NAMES[CLUB[G.club].wd] + '</span>' : Object.entries(CLUB).map(([k, c]) => '<button data-club="' + k + '">' + c.ic + ' ' + c.name + ' <small>' + DAY_NAMES[c.wd].slice(0, 1) + ' · ' + c.mem.map(id => CHARS[id].name).join('·') + '</small></button>').join('')) + '</div>' : '') +
          '<footer><span>읽음 ' + rd + '</span>' + (S.ok[x.k] ? '<span class="okd">✅ 확인함</span>' : '<button data-ok>✅ 확인</button>') + '</footer></div>'; }).reverse().join('') : '<p class="hint">아직 공지가 없어요.</p>') + '</div></div>', (m) => {
      m.querySelector('.sheet').classList.add('gcsheet');
      L.forEach(x => { S.read[x.k] = 1; });
      m.querySelectorAll('.ntc').forEach(el => {
        const x = NOTICE.find(y => y.k === el.dataset.k), ok = el.querySelector('[data-ok]');
        if (ok) ok.onclick = () => { S.ok[x.k] = 1; cntUp('notice'); ok.outerHTML = '<span class="okd">✅ 확인함</span>'; SND.sfx('pop'); if (G.met && G.met[x.from]) addAff(x.from, 1); toast('<span class="ico">📢</span><span><b>' + CHARS[x.from].name + '</b> ' + fmt(NOTICE_OK[x.from] || '확인 고마워요!') + '</span>'); achCheck(); };
        el.querySelectorAll('[data-club]').forEach(b => { b.onclick = () => {
          if (G.club) return; const k = b.dataset.club, c = CLUB[k]; G.club = k; G.clubN = 0; cntUp('clubjoin');
          const box = el.querySelector('.qz.club'); box.querySelectorAll('button').forEach(bb => bb.remove());
          box.insertAdjacentHTML('beforeend', '<span class="ok">✅ ' + c.name + ' 가입 완료 · 매주 ' + DAY_NAMES[c.wd] + ' 퇴근 후</span>');
          SND.sfx('fanfare'); addMoney(CLUB_GRANT); toast('<span class="ico">' + c.ic + '</span><span><b>' + c.name + '</b> 가입 · 매주 ' + DAY_NAMES[c.wd] + ' 퇴근 지도에서 모임</span>');
        }; });
        el.querySelectorAll('[data-qz]').forEach(b => { b.onclick = () => {
          const q = x.quiz, i = +b.dataset.qz; S.qz[x.k] = i; const box = el.querySelector('.qz');
          box.querySelectorAll('button').forEach(bb => bb.remove());
          if (i === q[2]) { cntUp('quiz'); addMoney(q[3]); SND.sfx('chime'); box.insertAdjacentHTML('beforeend', '<span class="ok">🎁 정답! 상품권 ' + won(q[3]) + ' 받음</span>'); }
          else { SND.sfx('down'); box.insertAdjacentHTML('beforeend', '<span class="no">❌ 아쉽게 오답 · 정답: ' + q[1][q[2]] + '</span>'); }
          achCheck();
        }; });
      });
    });
  }
  // 메신저: 💬 채팅(공지방 · 수다방 · 개인톡) / 👥 연락처(상태 메시지 · 프로필). 휴대폰과 노트북이 같은 기록을 본다
  const cap99 = n => (n > 99 ? '99+' : n);
  const msgrNew = () => (G ? gcUnread() + dmUnread() + ntNew() + tkUnread() : 0);
  let msgrTab = 'chat';
  async function contactCard(id) {
    const c = CHARS[id], h = hearts(G.aff[id]), st = (typeof STATUS_MSG !== 'undefined' && STATUS_MSG[id]) ? STATUS_MSG[id][h >= 3 ? 1 : 0] : '', S = dmState();
    const hasDm = typeof DMS !== 'undefined' && DMS[id] && (DMS[id].some((_, i) => S.done[id + i]) || (S.pend || '').startsWith(id));
    const k = await modal('<div class="pcard"><div class="pbg" style="background-image:url(' + BG.img(...(id === 'gpt' ? ['chief', 'day'] : ['office', 'day']), true) + ')"></div><img src="' + facePath(id) + '" alt=""><b>' + c.name + '</b><small>' + c.role + '</small><p class="pst">' + (st ? '「' + st + '」' : '') + '</p><span class="ph">' + '♥'.repeat(h) + '♡'.repeat(5 - h) + '</span>' +
      '<div class="pbtn"><button data-a="dm">💬 톡 보내기</button><button data-a="gram">📸 지력그램</button></div>' + (hasDm ? '' : '<small class="phint">먼저 말을 걸어 보세요 · 더 가까워지면 상대가 먼저 개인톡을 보내요</small>') + '</div>', (m, done) => {
      m.querySelector('.sheet').classList.add('pcsheet');
      m.querySelectorAll('[data-a]').forEach(b => { b.onclick = () => done(b.dataset.a); });
    });
    if (k === 'dm') await talkRoom(id);
    else if (k === 'gram') await gram(id);
  }
  async function messenger() {
    for (;;) {
      if (msgrTab === 'people') {
        const L = contacts().sort((a, b) => G.aff[b] - G.aff[a]);
        const k = await modal('<div class="mtabs"><button data-tab="chat">💬 채팅' + (msgrNew() ? ' <i>' + msgrNew() + '</i>' : '') + '</button><button data-tab="people" class="on">👥 연락처 <small>' + L.length + '</small></button><span class="sync">📱💻 연동됨</span></div><div class="scroll"><div class="msgr ppl">' +
          (L.length ? L.map(id => { const h = hearts(G.aff[id]), st = (typeof STATUS_MSG !== 'undefined' && STATUS_MSG[id]) ? STATUS_MSG[id][h >= 3 ? 1 : 0] : ''; return '<button data-p="' + id + '"><span class="gf n1"><img src="' + facePath(id) + '" alt=""></span><span class="tx"><b>' + CHARS[id].name + ' <small>' + CHARS[id].role.split(' · ')[0] + '</small></b><em>' + st + '</em></span><span class="hh">' + '♥'.repeat(h) + '<s>' + '♡'.repeat(5 - h) + '</s></span></button>'; }).join('') : '<p class="hint">아직 연락처가 없어요. 동료들과 인사해 보세요.</p>') + '</div></div>', (m, done) => {
          m.querySelector('.sheet').classList.add('msheet');
          m.querySelectorAll('[data-tab]').forEach(b => { b.onclick = () => done('tab:' + b.dataset.tab); });
          m.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => done(b.dataset.p); });
        });
        if (!k) return;
        if (k.startsWith('tab:')) { msgrTab = k.slice(4); continue; }
        await contactCard(k); continue;
      }
      const S = dmState(), gl = gcList(), last = gl[gl.length - 1];
      const rooms = CHAR_IDS.filter(id => (typeof DMS !== 'undefined' && DMS[id] && (DMS[id].some((_, i) => S.done[id + i]) || (S.pend || '').startsWith(id))) || (G.tk && G.tk[id] && G.tk[id].log.length)).sort((a, b) => tkAt(b) - tkAt(a));
      const pv = id => { const p = (S.pend || '').startsWith(id) && !S.done[S.pend]; if (!p && G.tk && G.tk[id] && G.tk[id].log.length) return [0, tkPreview(id), G.tk[id].unread || 0]; if (!DMS[id]) return [0, '', 0]; const th = p ? DMS[id][+S.pend.slice(id.length)] : DMS[id].filter((_, i) => S.done[id + i]).pop(); const t = th && th.l.find(x => x[0] === id); return [p, t ? (t[1].startsWith('img:') ? '📷 사진' : fmt(t[1])) : '']; };
      const nl = ntList(), nn = ntNew(), nlast = nl[nl.length - 1];
      const k = await modal('<div class="mtabs"><button data-tab="chat" class="on">💬 채팅' + (msgrNew() ? ' <i>' + msgrNew() + '</i>' : '') + '</button><button data-tab="people">👥 연락처 <small>' + contacts().length + '</small></button><span class="sync">📱💻 연동됨</span></div><div class="scroll"><div class="msgr">' +
        (typeof NOTICE !== 'undefined' ? '<button data-room="n" class="pin' + (nn ? ' new' : '') + '"><span class="gf n1 nti">📢</span><span class="tx"><b>' + NOTICE_ROOM + ' <small>📌 고정</small></b><em>' + (nlast ? fmt(nlast.t.split('\n')[0]) : '아직 공지가 없어요') + '</em></span>' + (nn ? '<i>' + nn + '</i>' : '') + '</button>' : '') +
        '<button data-room="g" class="' + (gcUnread() ? 'new' : '') + '"><span class="gf n2"><img src="' + facePath('meru') + '" alt=""><img src="' + facePath('mok') + '" alt=""></span><span class="tx"><b>' + GCHAT_ROOM + '</b><em>' + (last ? fmt((last.l.find(x => CHARS[x[0]]) || ['', ''])[1]).replace(/^img:.*/, '📷 사진') : '아직 대화가 없어요') + '</em></span>' + (gcUnread() ? '<i>' + gcUnread() + '</i>' : '') + '</button>' +
        rooms.map(id => { const [p, t, u] = pv(id), nu = (p ? 1 : 0) + (u || 0) + (p && G.tk && G.tk[id] ? G.tk[id].unread || 0 : 0); return '<button data-room="' + id + '" class="' + (nu ? 'new' : '') + '"><span class="gf n1"><img src="' + facePath(id) + '" alt=""></span><span class="tx"><b>' + CHARS[id].name + ' <small>' + CHARS[id].role + '</small></b><em>' + t + '</em></span>' + (nu ? '<i>' + nu + '</i>' : '') + '</button>'; }).join('') +
        '<p class="hint">👥 연락처에서 동료를 누르면 누구에게든 먼저 톡을 보낼 수 있어요</p>' + '</div></div>', (m, done) => {
        m.querySelector('.sheet').classList.add('msheet');
        m.querySelectorAll('[data-tab]').forEach(b => { b.onclick = () => done('tab:' + b.dataset.tab); });
        m.querySelectorAll('[data-room]').forEach(b => { b.onclick = () => done(b.dataset.room); });
      });
      if (!k) return;
      if (k.startsWith('tab:')) { msgrTab = k.slice(4); continue; }
      if (k === 'n') await noticeRoom();
      else if (k === 'g') { if (msgrDay && gcUnread()) toast('<span class="ico">🌙</span><span>단톡방 새 대화는 <b>밤에 집에서</b> 열려요</span>'); else await gchatOpen(); }
      else await talkRoom(k);
    }
  }
  // v4.5: 산 물건 기록(냉장고 창에서 보여 준다). 최근 40개만
  function buyLog(k, src, p) { G.buys = Array.isArray(G.buys) ? G.buys : []; G.buys.push({ k, d: G.day, src, p }); if (G.buys.length > 40) G.buys.splice(0, G.buys.length - 40); }
  // v4.5: 내 방 냉장고 = 인벤토리 창. 가진 선물 간식 · 포장 리본 같은 물건 · 배송 중 택배 · 최근에 산 것
  function fridgeHtml() {
    const own = Object.entries(G.items || {}).filter(([k, n]) => n > 0 && ITEMS[k]), goods = Object.entries(G.goods || {}).filter(([k, n]) => n > 0 && GOODS[k]);
    const slot = (it, n, cls = '') => `<div class="fr-slot ${cls}" title="${it.name}"><span class="ic">${it.icon}</span><b>${it.name}</b><i>×${n}</i></div>`;
    const empty = n => Array.from({ length: n }, () => '<div class="fr-slot empty"></div>').join('');
    const main = own.map(([k, n]) => slot(ITEMS[k], n)).join('') + empty(Math.max(0, 8 - own.length));
    const door = goods.map(([k, n]) => slot(GOODS[k], n, 'door')).join('') + empty(Math.max(0, 2 - goods.length));
    const ship = (G.ship || []).filter(x => ITEMS[x.k]).map(x => `<li>📦 ${ITEMS[x.k].icon} ${ITEMS[x.k].name} · ${x.day <= G.day ? '오늘 도착' : '4월 ' + (x.day + 1) + '일 아침 도착'}</li>`).join('');
    const src = { store: '🏪 편의점', mall: '🛍️ 지력몰' };
    const log = (G.buys || []).slice(-8).reverse().map(b => { const it = ITEMS[b.k] || GOODS[b.k]; return it ? `<li><span>4월 ${b.d + 1}일 · ${src[b.src] || ''}</span><b>${it.icon} ${it.name}</b><em>${won(b.p || it.p)}</em></li>` : ''; }).join('');
    const total = own.reduce((a, [, n]) => a + n, 0) + goods.reduce((a, [, n]) => a + n, 0);
    return `<h3>🧊 내 방 냉장고<small>보관 중 ${total}개 · 간식은 동료를 만났을 때 선물로 건넬 수 있어요</small></h3>
      <div class="scroll"><div class="fridge"><div class="fr-body"><div class="fr-label">냉장실</div><div class="fr-grid">${main}</div></div>
      <div class="fr-door"><div class="fr-label">문 칸</div><div class="fr-grid door">${door}</div><div class="fr-label">택배</div><ul class="fr-ship">${ship || '<li class="none">배송 중인 택배 없음</li>'}</ul></div></div>
      <h4 class="fr-h">🧾 최근에 산 것</h4><ol class="fr-log">${log || '<li class="none">아직 산 물건이 없어요. 편의점이나 지력몰에 들러 보세요.</li>'}</ol></div>`;
  }
  const openFridge = () => G && modal(fridgeHtml());
  // 지력몰: 모든 선물을 언제든 · 다음 날 아침 배송
  function shipCheck() {
    const L = (G.ship || []).filter(x => x.day <= G.day); if (!L.length) return;
    G.ship = G.ship.filter(x => x.day > G.day); SND.sfx('knock');
    toast('<span class="ico">📦</span><span>지력몰 <b>택배 도착</b> · ' + L.map(x => ITEMS[x.k].name).join(', ') + '</span>');
    setTimeout(() => L.forEach(x => addItem(x.k)), 900);
  }
  async function mall() {
    for (;;) {
      const it = Object.entries(ITEMS), ship = (G.ship || []).length;
      const k = await modal('<h3>🛍️ 지력몰<small>지갑 <b class="won">' + won(G.money) + '</b> · 배송비 ' + won(MALL_SHIP) + ' · 오늘 주문하면 내일 아침 집 앞에' + (ship ? ' · 배송 중 ' + ship + '개' : '') + '</small></h3><div class="scroll"><div class="mall">' +
        it.map(([k, x]) => { const fans = CHAR_IDS.filter(c => CHARS[c].love === k && G.flags['know_' + c]).map(c => CHARS[c].name); const p = x.p + MALL_SHIP; return '<button data-it="' + k + '"' + (G.money < p ? ' disabled' : '') + '><span class="ic">' + x.icon + '</span><b>' + x.name + '</b><small>' + (fans.length ? '💗 ' + fans.join('·') + '의 최애' : '선물용 포장') + '</small><em>' + won(p) + '</em></button>'; }).join('') + '</div></div>', (m, done) => {
        m.querySelectorAll('[data-it]').forEach(b => { b.onclick = () => done(b.dataset.it); });
      });
      if (!k) return;
      const x = ITEMS[k], p = x.p + MALL_SHIP; if (G.money < p) continue;
      G.money -= p; G.ship = G.ship || []; G.ship.push({ k, day: G.day + 1 }); cntUp('mall'); buyLog(k, 'mall', p); SND.sfx('coin'); refreshHud();
      toast('<span class="ico">📦</span><span>' + x.name + ' <b>주문 완료</b> · 내일 아침 도착</span>');
    }
  }
  // ── 부업(v3.5): 하루 한 번, 문서 오탈자 찾기 — 틀린 낱말을 누르면 한 문장에 SIDE_PAY ──
  async function sideJob() {
    if (G.sideDay === G.day) { await modal('<h3>💼 부업<small>오늘 의뢰는 끝났어요 · 내일 다시 와요</small></h3><p class="side-done">오늘 번 돈 <b>' + won(G.sideLast || 0) + '</b> · 지금까지 <b>' + won(G.sideEarn || 0) + '</b></p>'); return; }
    const L = [...SIDE_LINES].sort(() => Math.random() - .5).slice(0, SIDE_N);
    const ok = await ask('💼 부업 의뢰 — 회사 문서 ' + SIDE_N + '문장의 오탈자를 ' + SIDE_SEC + '초 안에 찾아 주세요. (한 문장 ' + won(SIDE_PAY) + ' · 엉뚱한 낱말을 누르면 그 문장은 실패)', ['💼 시작한다', '다음에 한다']);
    if (ok) return;
    $('#dlg').classList.add('hidden');
    const earn = await modal('<h3>💼 오탈자 찾기<small>틀린 낱말을 눌러요 · 남은 시간 <b class="sdt">' + SIDE_SEC + '</b>초</small></h3><div class="side"><div class="sdbar"><i></i></div><p class="sdn"></p><div class="sds"></div><p class="sdm">번 돈 <b>0원</b></p></div>', (m, done) => {
      const box = m.querySelector('.sds'), t0 = Date.now(); let i = 0, got = 0, fin = false;
      const end = () => { if (fin) return; fin = true; clearInterval(tm); SND.sfx(got ? 'coin' : 'down'); setTimeout(() => done(got * SIDE_PAY), 700); };
      const tm = setInterval(() => { const left = Math.max(0, SIDE_SEC - (Date.now() - t0) / 1000); if (!m.isConnected) { clearInterval(tm); return; } m.querySelector('.sdt').textContent = Math.ceil(left); m.querySelector('.sdbar i').style.width = (left / SIDE_SEC * 100) + '%'; if (left <= 0) end(); }, 100);
      const next = () => {
        if (i >= L.length) return end();
        const line = L[i], mt = line.match(/\{([^|}]+)\|([^}]+)\}/), mk = line.replace(mt[0], '\u0001');
        m.querySelector('.sdn').textContent = (i + 1) + ' / ' + L.length; box.innerHTML = '';
        mk.split(' ').forEach(w => { const bad = w.includes('\u0001'), b = elx('button', '', w.replace('\u0001', mt[1])); b.onclick = () => {
          if (fin || box.dataset.lock) return; box.dataset.lock = 1;
          if (bad) { got++; b.classList.add('ok'); b.textContent = w.replace('\u0001', mt[2]); SND.sfx('chime'); m.querySelector('.sdm b').textContent = won(got * SIDE_PAY); }
          else { b.classList.add('no'); SND.sfx('down'); [...box.children].forEach(x => { if (x.dataset.bad) { x.classList.add('ans'); x.textContent = x.textContent.replace(mt[1], mt[2]); } }); }
          setTimeout(() => { delete box.dataset.lock; i++; next(); }, bad ? 450 : 1100);
        }; if (bad) b.dataset.bad = 1; box.append(b); });
      };
      next();
    }, false);
    G.sideDay = G.day; G.sideLast = earn || 0; G.sideEarn = (G.sideEarn || 0) + (earn || 0); cntUp('side');
    if (earn) addMoney(earn);
    await narr(earn >= SIDE_PAY * 6 ? '(의뢰인이 별 다섯 개를 남겼다. 「다음에도 꼭 부탁드려요!」)' : earn ? '(정산 완료. 작은 돈이지만 내 손으로 번 돈이다.)' : '(…한 문장도 못 고쳤다. 오늘은 눈이 피곤한가 보다.)');
    achCheck();
  }
  // ── 중고 장터(v3.5): 가진 물건을 원가의 SELL_RATE 로 판다 · 하루 SELL_MAX 개 ──
  const sellPrice = k => Math.max(100, Math.floor(ITEMS[k].p * SELL_RATE / 100) * 100);
  async function market() {
    for (;;) {
      const sold = G.soldDay === G.day ? (G.soldN || 0) : 0, own = Object.entries(G.items || {}).filter(([k, v]) => v > 0 && ITEMS[k]);
      const k = await modal('<h3>🏷️ 동네 중고 장터<small>가진 물건을 원가의 ' + Math.round(SELL_RATE * 100) + '%에 팔아요 · 오늘 ' + sold + ' / ' + SELL_MAX + '개 · 지갑 <b class="won">' + won(G.money) + '</b></small></h3><div class="scroll"><div class="mall sell">' +
        (own.length ? own.map(([k, v]) => '<button data-it="' + k + '"' + (sold >= SELL_MAX ? ' disabled' : '') + '><span class="ic">' + ITEMS[k].icon + '</span><b>' + ITEMS[k].name + '</b><small>가진 개수 ' + v + '</small><em>+' + won(sellPrice(k)) + '</em></button>').join('') : '<p class="hint">팔 물건이 없어요. 가방이 비어 있어요.</p>') + '</div></div>', (m, done) => {
        m.querySelectorAll('[data-it]').forEach(b => { b.onclick = () => done(b.dataset.it); });
      });
      if (!k) return;
      if (sold >= SELL_MAX || !(G.items[k] > 0)) continue;
      G.items[k]--; G.soldDay = G.day; G.soldN = sold + 1; cntUp('sell');
      const buyer = any(['동네 대학생', '옆 동 직장인', '단골 아주머니', '퇴근길 회사원', '근처 카페 사장님']);
      addMoney(sellPrice(k)); toast('<span class="ico">🏷️</span><span>' + buyer + '에게 <b>' + ITEMS[k].name + '</b> 판매 완료</span>');
    }
  }
  // 얼굴 짝 맞추기
  async function memGame() {
    const pool = CHAR_IDS.filter(id => G.met && G.met[id]), ids = [...pool, ...CHAR_IDS.filter(id => !pool.includes(id))].sort(() => Math.random() - .5).slice(0, MEM_PAIRS);
    const cards = [...ids, ...ids].sort(() => Math.random() - .5), today = G.memDay !== G.day;
    const r = await modal('<h3>🃏 얼굴 짝 맞추기<small>같은 얼굴 두 장을 찾아요 · ' + MEM_GOOD + '번 안에 끝내면 ' + (today ? '기분 전환(다음 만남 ♥+1) · 상금 ' + won(MEM_PRIZE) : '오늘 보상은 이미 받았어요') + (G.memBest ? ' · 최고 기록 ' + G.memBest + '번' : '') + '</small></h3><div class="memg">' +
      cards.map((id, i) => '<button data-c="' + i + '"><span class="bk">💼</span><img src="' + facePath(id) + '" alt=""></button>').join('') + '</div><p class="memc">뒤집은 횟수 <b>0</b></p>', (m, done) => {
      let open = [], moves = 0, got = 0, lock = false;
      m.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => {
        if (lock || b.classList.contains('up')) return;
        b.classList.add('up'); SND.sfx('page'); open.push(b);
        if (open.length < 2) return;
        moves++; m.querySelector('.memc b').textContent = moves;
        const [a, c] = open; open = [];
        if (cards[+a.dataset.c] === cards[+c.dataset.c]) { a.classList.add('ok'); c.classList.add('ok'); SND.sfx('chime'); got++; if (got === MEM_PAIRS) { lock = true; SND.sfx('applause'); setTimeout(() => done(moves), 900); } }
        else { lock = true; setTimeout(() => { a.classList.remove('up'); c.classList.remove('up'); lock = false; }, 750); }
      }; });
    });
    if (!r) return;
    G.memBest = Math.min(G.memBest || 99, r); achCheck();
    if (r <= MEM_GOOD && today) { G.memDay = G.day; addMoney(MEM_PRIZE); await narr('(' + r + '번 만에 다 맞췄다! 동료들 얼굴이 이제 눈 감아도 떠오른다.)'); effOf('fresh'); }
    else await narr(r <= MEM_GOOD ? '(' + r + '번 만에 다 맞췄다. 오늘은 그냥 재미로.)' : '(' + r + '번… 조금 오래 걸렸다. 내일 다시 해 보자.)');
  }
  const lapNew = () => (G ? gramNew() + storyNew() + msgrNew() + mailNew() + myNew() : 0);
  // ── 내 지력그램 계정(v3.6): 사진첩 사진으로 하루 한 번 글 · 다음 날 아침부터 동료 댓글 · 댓글마다 ♥ 답글(호감 +1) ──
  const myPosts = () => (G.myPosts = G.myPosts || []);
  const myNew = () => (G && typeof MY_CM !== 'undefined' ? myPosts().filter(p => p.d < G.day && !p.seen).reduce((a, p) => a + p.who.length, 0) : 0);
  async function newPost() {
    if (myPosts().some(p => p.d === G.day)) { await narr('(오늘은 이미 한 장 올렸다. 너무 자주 올리면 부담스럽겠지.)'); return; }
    const pics = (G.reel || []).map((r, i) => ({ src: r[0], t: r[2], i })).filter(r => r.src).slice(-15).reverse();
    if (!pics.length) { await narr('(사진첩이 아직 비어 있다. 누군가와 추억을 만들면 사진이 쌓인다.)'); return; }
    const pi = await modal('<div class="gtop"><b class="logo">새 게시물</b><span><small>사진첩에서 한 장 고르세요</small></span></div><div class="scroll"><div class="ggrid pick">' + pics.map((r, j) => '<button data-p="' + j + '" style="background-image:url(' + ap(r.src) + ')" title="' + fmt(r.t || '') + '"></button>').join('') + '</div></div>', (m, done) => {
      m.querySelector('.sheet').classList.add('gramsheet');
      m.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => done(+b.dataset.p); });
    });
    if (pi == null) return;
    const ci = await ask('글은 뭐라고 쓸까?', MY_CAPS.map(c => '「' + c[0] + '」'));
    const ids = CHAR_IDS.filter(id => G.met && G.met[id] && MY_CM[id]).sort((a, b) => G.aff[b] - G.aff[a]), who = ids.filter(id => G.aff[id] >= 5).slice(0, 4);
    if (!who.length && ids.length) who.push(ids[0]);
    const tone = id => (G.aff[id] < 20 ? 0 : G.aff[id] < 50 ? 1 : 2);
    myPosts().push({ k: 'm' + G.day, src: pics[pi].src, d: G.day, cap: MY_CAPS[ci][0], tag: MY_CAPS[ci][1], who: who.map(id => [id, tone(id)]), likes: ids.filter(id => G.aff[id] >= 10).length + 3 + Math.floor(Math.random() * 9), rp: {} });
    cntUp('mypost'); SND.sfx('shutter'); $('#dlg').classList.add('hidden');
    toast('<span class="ico">📸</span><span>지력그램에 <b>업로드 완료</b> · 동료들 반응은 내일 아침에</span>'); achCheck();
  }
  async function gramMe() {
    for (;;) {
      const L = myPosts().slice().reverse(), met = CHAR_IDS.filter(id => G.met && G.met[id]).length, today = myPosts().some(p => p.d === G.day);
      L.forEach(p => { if (p.d < G.day) p.seen = 1; });
      const html = L.length ? L.map(p => { const open = p.d < G.day;
        return '<article class="gp me"><header class="gh"><span class="av meav">' + (G.name || '나').slice(0, 1) + '</span><span><b>' + G.name + '</b><small>기획전략팀 수습</small></span><time>' + (G.day - p.d ? (G.day - p.d) + '일 전' : '오늘') + '</time></header>' +
          '<div class="gi ph" style="background-image:url(' + ap(p.src) + ')"></div><div class="ga"><span class="lk on">♥</span><span class="lc">좋아요 <b>' + (open ? p.likes : Math.ceil(p.likes / 3)) + '</b>개</span></div>' +
          '<p class="cap"><b>' + G.name + '</b> ' + p.cap + ' <i>' + p.tag + '</i></p><div class="gc">' +
          (open ? p.who.map(([id, t]) => '<p class="oc"><b>' + CHARS[id].name + '</b> ' + fmt(MY_CM[id][t]) + (p.rp[id] ? ' <span class="rpd">♥ 답글함</span>' : ' <button class="rp" data-rp="' + p.k + ':' + id + '">♥ 답글</button>') + '</p>').join('') : '<p class="wait">💬 동료들 반응은 내일 아침에 달려요…</p>') + '</div></article>'; }).join('') : '<p class="empty">아직 올린 글이 없어요. 사진첩의 추억을 올려 보세요.</p>';
      const r = await modal('<div class="gtop"><b class="logo">지력그램</b><span><button class="gback" data-back>← 피드</button></span></div><div class="scroll gram"><div class="gpf"><span class="meav big">' + (G.name || '나').slice(0, 1) + '</span><div><b>' + G.name + '</b><small>기획전략팀 수습사원</small><p>지력상사 4월 입사 · 오늘도 출근 완료</p></div><ul><li><b>' + L.length + '</b>게시물</li><li><b>' + met + '</b>팔로워</li><li><b>' + met + '</b>팔로잉</li></ul></div>' +
        '<button class="btn newpost" data-new' + (today ? ' disabled' : '') + '>' + (today ? '오늘은 이미 올렸어요' : '＋ 새 게시물 올리기') + '</button>' + html + '</div>', (m, done) => {
        m.querySelector('.sheet').classList.add('gramsheet');
        m.querySelector('[data-back]').onclick = () => done('back');
        const nb = m.querySelector('[data-new]'); if (nb) nb.onclick = () => done('new');
        m.querySelectorAll('[data-rp]').forEach(b => { b.onclick = () => { const [k, id] = b.dataset.rp.split(':'), p = myPosts().find(x => x.k === k); if (!p || p.rp[id]) return; p.rp[id] = 1; addAff(id, 1); SND.sfx('heart'); b.outerHTML = '<span class="rpd">♥ 답글함</span>'; }; });
      });
      if (!r || r === 'back') return;
      if (r === 'new') await newPost();
    }
  }
  // ── 알림 센터(v3.6): 휴대폰 홈과 노트북에 같은 알림 ──
  function notifs() {
    const out = [], S = (G.dm || {}), nn = ntNew(), gn = gcUnread(), mn = mailNew(), my = myNew(), st = storyNew();
    if (dmUnread() && S.pend) { const id = CHAR_IDS.find(x => S.pend.startsWith(x)); if (id) out.push(['💌', '<b>' + CHARS[id].name + '</b>님의 개인톡', 'gchat']); }
    { const tu = tkUnread(); if (tu) { const who = CHAR_IDS.filter(id => G.tk[id] && G.tk[id].unread).map(id => CHARS[id].name); out.unshift(['💬', '<b>' + who.join(', ') + '</b>의 톡 ' + tu + '개', 'gchat']); } }
    if (my) out.push(['❤️', '내 게시물에 <b>댓글 ' + my + '개</b>', 'me']);
    if (nn) out.push(['📢', '사내 공지 <b>' + nn + '개</b>', 'gchat']);
    if (gn) out.push(['💬', GCHAT_ROOM + ' <b>새 대화</b>', 'gchat']);
    if (mn) out.push(['📧', '새 메일 <b>' + mn + '통</b>', 'mail']);
    if (st) out.push(['⭕', '새 스토리 <b>' + st + '명</b>', 'gram']);
    const ap = (G.appts || []).filter(a => a.day === G.day + 1 && !a.off && CHARS[a.id]);
    if (ap.length) out.push(['🗓️', '내일 약속: <b>' + ap.map(a => CHARS[a.id].name).join(', ') + '</b>', 'sched']);
    if (typeof CLUB !== 'undefined') {
      if (!G.club && G.day >= CLUB_FROM) out.push(['🎽', '사내 동호회 <b>모집 중</b> · 사내 공지에서 가입', 'gchat']);
      else if (G.club && WD(G.day + 1) === CLUB[G.club].wd && G.day + 1 < TOTAL_DAYS - 1) out.push([CLUB[G.club].ic, '내일 퇴근 후 <b>' + CLUB[G.club].name + '</b> 모임', 'sched']);
    }
    { const p = (G.plan || {})[G.day + 1]; if (p && typeof PLAN !== 'undefined' && PLAN[p.k] && !p.done) out.push([PLAN[p.k].ic, '내일 퇴근 후 <b>' + PLAN[p.k].name + '</b>', 'sched']); }
    if ((G.memo || {})[G.day + 1]) out.push(['📝', '내일 메모: <b>' + G.memo[G.day + 1].replace(/</g, '&lt;') + '</b>', 'sched']);
    if (typeof FEST !== 'undefined') FEST.filter(f => f.d[0] === G.day + 1).forEach(f => out.push([f.ic, '내일부터 동네 축제 <b>' + f.name + '</b> · ' + ELOCS[f.loc].name, 'sched']));
    if (typeof TRIP !== 'undefined' && G.day < TRIP_DAY && G.day >= TRIP_DAY - 2) out.push(['🚄', '<b>4월 ' + (TRIP_DAY + 1) + '일</b> 당일 출장 · 아침에 동행을 정해요', 'mail']);
    if (typeof QUESTS !== 'undefined') { const dn = dailyNew(), fo = (G.fort || {}).d !== G.day; if (dn - (fo ? 1 : 0) > 0) out.push(['🎯', '미션 · 스탬프 <b>보상 ' + (dn - (fo ? 1 : 0)) + '개</b> 받을 수 있어요', 'daily']); if (fo) out.push(['🍀', '<b>오늘의 운세</b>가 도착했어요', 'daily']); }
    if ((G.ship || []).length) out.push(['📦', '지력몰 배송 중 <b>' + G.ship.length + '개</b> · 내일 아침 도착', 'mall']);
    return out;
  }
  const notiHtml = max => { const L = notifs(); return L.length ? '<div class="noti">' + L.slice(0, max).map(([ic, t, a]) => '<button data-app="' + a + '"><i>' + ic + '</i><span>' + t + '</span></button>').join('') + (L.length > max ? '<small>알림 ' + (L.length - max) + '개 더</small>' : '') + '</div>' : '<div class="noti none"><small>새 알림 없음 ✨</small></div>'; };
  // 휴대폰 홈 화면(v3.5): 노트북과 같은 앱 · 같은 기록 · 같은 알림 숫자
  function phoneHome(mode, done) {
    const sat = mode === 'sat', night = mode === 'night', clock = night ? '21:30' : sat ? '13:10' : '08:10';
    const apps = [['gram', '📸', '지력그램', gramNew() + storyNew() + myNew()], ['gchat', '💬', '메신저', msgrNew()], ['mail', '📧', '이메일', mailNew()], ['sched', '🗓️', '일정', (G.appts || []).filter(a => a.day === G.day + 1 && !a.off).length],
      ['mall', '🛍️', '지력몰', 0], ['side', '💼', '부업', G.sideDay !== G.day ? '!' : 0], ['sell', '🏷️', '중고 장터', 0], ['game', '🃏', '짝 맞추기', 0],
      ['gal', '🖼️', '사진첩', 0], ['daily', '🍀', '데일리', dailyNew()], ['idc', '🪪', '사원증', 0], ...(G.weekly ? [['weekly', '📰', '위클리', 0]] : []), ...(sat ? [['status', '👀', '상태 메시지', 0]] : [])];
    const dock = [['call', '📞', done.call ? '통화 끝' : '전화'], ['msg', '✉️', '문자'], ['x', '⏏️', '내려놓기']];
    return modal('<div class="phn' + (night ? ' night' : '') + '"><div class="pst"><b>' + clock + '</b><span>📶 🔋 87%</span></div><div class="pwid"><b>4월 ' + (G.day + 1) + '일 ' + DAY_NAMES[WD(G.day)] + '</b><span>' + WEATHER[wxOf()].ic + ' ' + WEATHER[wxOf()].name + ' · 💰 ' + won(G.money) + '</span><small>💻 노트북과 연동됨</small></div>' + notiHtml(2) + '<div class="papps">' +
      apps.map(([k, ic, nm, n]) => '<button data-app="' + k + '"><i>' + ic + (n ? '<em>' + cap99(n) + '</em>' : '') + '</i><b>' + nm + '</b></button>').join('') + '</div><div class="pdock">' + dock.map(([k, ic, nm]) => '<button data-app="' + k + '"><i>' + ic + '</i><b>' + nm + '</b></button>').join('') + '</div></div>', (m, d) => {
      m.querySelector('.sheet').classList.add('phsheet');
      m.querySelectorAll('[data-app]').forEach(b => { b.onclick = () => d(b.dataset.app); });
    });
  }
  async function laptop(mode) {
    for (;;) {
      const night = mode === 'night', clock = night ? '밤 9:30' : '오전 8:10', dl = TOTAL_DAYS - 1 - G.day;
      const apps = [['gram', '📸', '지력그램', gramNew() + storyNew()], ['sched', '🗓️', '오늘 일정', (G.appts || []).filter(a => a.day === G.day + 1 && !a.off).length], ['mail', '📧', '이메일', mailNew()], ['chat', '💬', '메신저', msgrNew()], ['mall', '🛍️', '지력몰', 0], ['side', '💼', '부업', G.sideDay !== G.day ? '!' : 0], ['sell', '🏷️', '중고 장터', 0], ['game', '🃏', '짝 맞추기', G.memDay !== G.day ? '!' : 0], ['daily', '🍀', '데일리', dailyNew()], ['idc', '🪪', '사원증', 0]];
      const k = await modal('<div class="lap' + (night ? ' night' : '') + '"><div class="scr"><div class="icons">' + apps.map(([k, ic, nm, n]) => '<button data-app="' + k + '"><i>' + ic + (n ? '<em>' + cap99(n) + '</em>' : '') + '</i><b>' + nm + '</b></button>').join('') +
        '</div><div class="wid"><b>' + clock + '</b><small>4월 ' + (G.day + 1) + '일 ' + DAY_NAMES[WD(G.day)] + '</small><span>' + WEATHER[wxOf()].ic + ' ' + WEATHER[wxOf()].name + '</span><span class="dd">창립기념일 D-' + dl + '</span>' + notiHtml(4) + '</div>' +
        '<div class="bar"><span class="st">◆</span><span class="tk">' + apps.map(a => a[1]).join(' ') + '</span><span class="ck">' + clock + '</span></div></div><div class="base"></div></div>', (m, done) => {
        m.querySelector('.sheet').classList.add('lapsheet');
        m.querySelectorAll('[data-app]').forEach(b => { b.onclick = () => done(b.dataset.app); });
      });
      if (!k) return;
      if (k === 'gram') await gram();
      else if (k === 'me') await gramMe();
      else if (k === 'sched') await modal(schedHtml(), m => m.querySelector('.sheet').classList.add('schsheet'));
      else if (k === 'mail') await mailApp();
      else if (k === 'mall') await mall();
      else if (k === 'game') await memGame();
      else if (k === 'side') await sideJob();
      else if (k === 'sell') await market();
      else if (k === 'daily') await dailyApp();
      else if (k === 'idc') await idApp();
      else await messenger();
    }
  }
  // ── 꿈(v3.3): 잠들 때 가끔, 가장 가까운 동료가 꿈에 나온다(사람마다 한 번 · 한 회차 최대 DREAM_MAX번) ──
  async function dream() {
    if (typeof DREAM === 'undefined') return;
    const D = G.dream = G.dream || {};
    if (Object.keys(D).length >= DREAM_MAX || Math.random() > DREAM_P) return;
    const id = CHAR_IDS.filter(i => DREAM[i] && !D[i] && G.met && G.met[i] && G.aff[i] >= DREAM_NEED).sort((a, b) => G.aff[b] - G.aff[a])[0]; if (!id) return;
    D[id] = G.day + 1; cntUp('dream');
    const [bk, bt] = DREAM[id].bg.split('/'), prev = SND.mood();
    $('#dlg').classList.add('hidden'); await fadeOut();
    $('#world').classList.add('dream'); await setBg(bk, bt, 'cut'); SND.amb(null); FX.on('stars'); SND.bgm('cinema');
    show(id, 'center'); await fadeIn(); SND.sfx('sparkle');
    for (const ln of DREAM[id].l) { if (ln.startsWith('(')) await narr(ln); else if (ln.startsWith('me|')) await say({ who: 'me', text: ln.slice(3) }); else await sayLine(id, ln); }
    emote(id, 'heart'); await sleep(600);
    await fadeOut(); hide('all'); $('#world').classList.remove('dream'); FX.off('stars');
    await setBg('home', 'night', 'cut'); SND.bgm(prev || 'night'); await fadeIn();
    await narr(`(…눈을 떴다. 새벽 3시. 꿈이었다. ${CHARS[id].name}${id === 'gpt' ? ' 지부장님' : ' 씨'}의 마지막 말이 아직 귀에 남아 있다.)`);
    addAff(id, 2);
  }
  // ═════════ v4.1: 🍀 데일리 — 오늘의 운세 · 주간 미션 · 동네 스탬프 북 ═════════
  const qVal = k => { const c = G.cnt || {}; switch (k) {
    case 'work': return G.work || 0;
    case 'aff': return CHAR_IDS.reduce((a, id) => a + (G.aff[id] || 0), 0);
    case 'visit': return Object.keys(G.visit || {}).length;
    case 'fest': return Object.keys(G.fest || {}).length;
    case 'like': return Object.keys((G.gram || {}).like || {}).length;
    default: return c[k] || 0; } };
  function questState() {
    const w = WK_IDX(G.day);
    if (!G.quest || G.quest.w !== w) {
      const ks = Object.keys(QUESTS).filter(k => !(QUESTS[k].from > w)).map(k => [k, hsh('q' + w + k)]).sort((a, b) => a[1] - b[1]).slice(0, QUEST_N).map(a => a[0]);
      G.quest = { w, ks, base: Object.fromEntries(ks.map(k => [k, qVal(k)])), got: {}, all: 0 };
    }
    return G.quest;
  }
  const questGoal = k => QUESTS[k].n[WK_IDX(G.day) === 0 || WK_IDX(G.day) >= 4 ? 0 : 1];
  const questProg = k => Math.max(0, Math.min(questGoal(k), qVal(k) - (questState().base[k] || 0)));
  const stampList = () => Object.keys(ELOCS).filter(k => TOWN[k]);
  const stampN = () => stampList().filter(k => (G.visit || {})[k]).length;
  function dailyNew() {
    if (typeof QUESTS === 'undefined' || !G) return 0;
    const Q = questState(), sn = stampN();
    return ((G.fort || {}).d !== G.day ? 1 : 0) + Q.ks.filter(k => !Q.got[k] && questProg(k) >= questGoal(k)).length + (!Q.all && Q.ks.every(k => Q.got[k]) ? 1 : 0) + STAMP_GOAL.filter(([g]) => sn >= g && !(G.stampGot || {})[g]).length;
  }
  function fortuneGet() {
    if ((G.fort || {}).d === G.day) return G.fort;
    const h = hsh('fortune' + G.day + (G.name || '')), met = contacts().filter(id => !away(id)), wk = isWk();
    const locs = stampList().filter(k => (wk ? ELOCS[k].wk.length : ELOCS[k].eve));
    return (G.fort = { d: G.day, star: 3 + h % 3, line: h % FORTUNE_LINES.length, item: (h >>> 7) % FORTUNE_ITEM.length, id: met.length ? met[(h >>> 3) % met.length] : null, loc: locs[(h >>> 11) % locs.length], hi: 0, hl: 0 });
  }
  // 운세를 본 날: 행운의 동료를 만나면 ♥+1, 행운의 장소에 가면 동전
  function fortHit(id, loc) {
    const F = G.fort; if (!F || F.d !== G.day || typeof FORTUNE_COIN === 'undefined') return;
    if (id && F.id === id && !F.hi) { F.hi = 1; cntUp('lucky'); SND.sfx('sparkle'); toast('<span class="ico">🍀</span><span>오늘의 <b>행운의 동료</b>를 만났다!</span>'); addAff(id, 1); achCheck(); }
    if (loc && F.loc === loc && !F.hl) { F.hl = 1; SND.sfx('sparkle'); toast('<span class="ico">🍀</span><span><b>행운의 장소</b> — 발밑에서 동전이 반짝였다</span>'); addMoney(FORTUNE_COIN); }
  }
  async function dailyApp(tab) {
    if (typeof QUESTS === 'undefined' || !G) return;
    tab = tab || ((G.fort || {}).d !== G.day ? 'f' : dailyNew() && stampN() && STAMP_GOAL.some(([g]) => stampN() >= g && !(G.stampGot || {})[g]) ? 's' : 'q');
    for (;;) {
      const Q = questState(), SL = stampList(), sn = stampN(), SG = G.stampGot = G.stampGot || {};
      const qn = Q.ks.filter(k => !Q.got[k] && questProg(k) >= questGoal(k)).length + (!Q.all && Q.ks.every(k => Q.got[k]) ? 1 : 0), sgn = STAMP_GOAL.filter(([g]) => sn >= g && !SG[g]).length;
      let body = '';
      if (tab === 'f') {
        const first = (G.fort || {}).d !== G.day, F = fortuneGet(); if (first) { SND.sfx('sparkle'); save(); }
        body = '<div class="fcard' + (first ? ' fresh' : '') + '"><small>4월 ' + (G.day + 1) + '일 ' + DAY_NAMES[WD(G.day)] + '</small><h4>🍀 오늘의 운세</h4><div class="fstar">' + '★'.repeat(F.star) + '<s>' + '★'.repeat(5 - F.star) + '</s></div><p class="fline">' + FORTUNE_LINES[F.line] + '</p>' +
          '<div class="fluck">' +
          (F.id ? '<div class="' + (F.hi ? 'hit' : '') + '"><i><img src="' + facePath(F.id) + '" alt=""></i><small>행운의 동료</small><b>' + CHARS[F.id].name + '</b><em>' + (F.hi ? '✓ 만났어요' : '오늘 만나면 ♥ +1') + '</em></div>' : '<div><i>👥</i><small>행운의 동료</small><b>아직 없음</b><em>동료를 만나면 생겨요</em></div>') +
          '<div class="' + (F.hl ? 'hit' : '') + '"><i>' + (TOWN[F.loc] || [0, 0, '📍'])[2] + '</i><small>행운의 장소</small><b>' + ELOCS[F.loc].name + '</b><em>' + (F.hl ? '✓ 다녀왔어요' : '가면 좋은 일이 생겨요') + '</em></div>' +
          '<div><i>' + FORTUNE_ITEM[F.item].split(' ')[0] + '</i><small>행운의 물건</small><b>' + FORTUNE_ITEM[F.item].split(' ').slice(1).join(' ') + '</b><em>보이면 기분 좋은 날</em></div></div></div>' +
          '<p class="dtip">운세는 날마다 바뀌어요 · 아침에 한 번 열어 보면 그날의 행운이 정해집니다</p>';
      } else if (tab === 'q') {
        const allGot = Q.ks.every(k => Q.got[k]);
        body = '<div class="qhead"><b>🎯 4월 ' + (Q.w + 1) + '주 차 미션</b><small>일요일 밤까지 · 월요일마다 새 미션 세 개</small></div>' +
          Q.ks.map(k => { const q = QUESTS[k], g = questGoal(k), p = questProg(k), ok = p >= g; return '<div class="qrow' + (Q.got[k] ? ' got' : ok ? ' ok' : '') + '"><i>' + q.ic + '</i><div><b>' + q.t(g) + '</b><span class="qbar"><u style="width:' + Math.round(p / g * 100) + '%"></u></span></div><em>' + p + ' / ' + g + '</em>' +
            (Q.got[k] ? '<span class="qdone">완료 ✓</span>' : '<button data-q="' + k + '"' + (ok ? '' : ' disabled') + '>' + won(q.pay) + '</button>') + '</div>'; }).join('') +
          '<div class="qall' + (Q.all ? ' got' : allGot ? ' ok' : '') + '"><span>🏆 세 개 모두 끝내면 보너스</span>' + (Q.all ? '<span class="qdone">받았어요 ✓</span>' : '<button data-qa' + (allGot ? '' : ' disabled') + '>' + won(QUEST_PAY_ALL) + '</button>') + '</div>';
      } else {
        body = '<div class="qhead"><b>🗺️ 동네 스탬프 북</b><small>가 본 곳 <b>' + sn + '</b> / ' + SL.length + '곳 · 퇴근 후와 주말에 나가면 찍혀요</small></div>' +
          '<div class="sgoal">' + STAMP_GOAL.map(([g, pay]) => '<button data-s="' + g + '" class="' + (SG[g] ? 'got' : sn >= g ? 'ok' : '') + '"' + (sn >= g && !SG[g] ? '' : ' disabled') + '><b>' + g + '곳</b><span>' + (SG[g] ? '받음 ✓' : won(pay)) + '</span></button>').join('') + '</div>' +
          '<div class="sgrid">' + SL.map(k => { const on = (G.visit || {})[k]; return '<div class="st' + (on ? ' on' : '') + '" style="background-image:url(' + (BG.img(k, ELOCS[k].time, true) || '') + ')"><em>' + TOWN[k][2] + '</em><b>' + ELOCS[k].name + '</b>' + (on ? '<i>✔</i>' : '') + '</div>'; }).join('') + '</div>';
      }
      const r = await modal('<div class="dly"><div class="dtabs"><button data-t="f" class="' + (tab === 'f' ? 'on' : '') + '">🍀 운세</button><button data-t="q" class="' + (tab === 'q' ? 'on' : '') + '">🎯 주간 미션' + (qn ? '<i>' + qn + '</i>' : '') + '</button><button data-t="s" class="' + (tab === 's' ? 'on' : '') + '">🗺️ 스탬프' + (sgn ? '<i>' + sgn + '</i>' : '') + '</button></div><div class="dbody">' + body + '</div></div>', (m, done) => {
        m.querySelector('.sheet').classList.add('dlysheet');
        m.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => { SND.sfx('page'); done('t:' + b.dataset.t); }; });
        m.querySelectorAll('[data-q]').forEach(b => { b.onclick = () => done('q:' + b.dataset.q); });
        const qa = m.querySelector('[data-qa]'); if (qa) qa.onclick = () => done('qa');
        m.querySelectorAll('[data-s]').forEach(b => { b.onclick = () => done('s:' + b.dataset.s); });
      });
      if (!r) return;
      if (r.startsWith('t:')) { tab = r.slice(2); continue; }
      if (r.startsWith('q:')) { const k = r.slice(2); if (!Q.got[k] && questProg(k) >= questGoal(k)) { Q.got[k] = 1; SND.sfx('coin'); addMoney(QUESTS[k].pay); save(); } continue; }
      if (r === 'qa') { if (!Q.all && Q.ks.every(k => Q.got[k])) { Q.all = 1; G.questAll = (G.questAll || 0) + 1; SND.sfx('fanfare'); addMoney(QUEST_PAY_ALL); achCheck(); save(); } continue; }
      if (r.startsWith('s:')) { const g = +r.slice(2), e = STAMP_GOAL.find(x => x[0] === g); if (e && sn >= g && !SG[g]) { SG[g] = 1; SND.sfx('stamp'); addMoney(e[1]); achCheck(); save(); } continue; }
    }
  }
  // ═════════ v4.2: 엄마 전화 · 합격 메일 · 사원증 · 사내 안내도 · 구내식당/야외 점심 · 오후 3시 업무 · 당일 출장 ═════════
  // 등록되지 않은 사람(엄마)의 전화 화면. @ring 이름 그림 → @ring on → @ring off
  let ringWho = ['엄마', '👩'];
  function callUi2(st) {
    if (!st) return callUi(null, null);
    let el = $('#call');
    if (!el) { el = document.createElement('div'); el.id = 'call'; $('#stage').appendChild(el); }
    el.className = st;
    el.innerHTML = `<div class="ph" style="--c:#f2a65a"><i class="cic">${ringWho[1]}</i><b>${ringWho[0]}</b><small>${st === 'ring' ? '전화가 왔습니다…' : '통화 중 <span>00:00</span>'}</small></div>`;
    clearInterval(callTimer);
    if (st === 'on') { let t = 0; callTimer = setInterval(() => { t++; const sp = el.querySelector('span'); if (sp) sp.textContent = `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; }, 1000); }
    SND.sfx(st === 'ring' ? 'ring' : 'pop');
  }
  function ring(a) {
    if (a[0] === 'off') return callUi2(null);
    if (a[0] === 'on') return callUi2('on');
    ringWho = [a[0] || '엄마', a[1] || '📞']; callUi2('ring');
  }
  // 메일 한 통을 화면 가득 보여 준다(프롤로그의 합격 메일)
  async function mailView(k) {
    const m0 = typeof MAILS !== 'undefined' && MAILS.find(x => x.k === k); if (!m0) return;
    const S = G.mail = G.mail || {}; S.read = S.read || {}; S.rep = S.rep || {}; S.read[k] = 1;
    $('#dlg').classList.add('hidden'); SND.sfx('notify');
    await modal('<div class="mail1"><div class="m1h"><b>📧 받은편지함</b><small>새 메일 1통</small></div><div class="m1b"><h4>' + fmt(m0.sub) + '</h4><div class="fr"><i>🗂️</i><span><b>' + mailFromName(m0) + '</b><small>받는 사람: ' + G.name + ' · ' + (m0.dt || '4월 ' + (m0.d + 1) + '일') + '</small></span></div><div class="tx">' + fmt(m0.body).split('\n').map(x => x ? '<p>' + x + '</p>' : '<br>').join('') + '</div></div><div class="row"><button class="btn" data-close>메일 닫기</button></div></div>',
      m => m.querySelector('.sheet').classList.add('mail1sheet'));
  }
  // ── 사원증 ──
  const idcOf = () => {
    if (!G.idc) G.idc = { c: 0, f: 1, no: 'JR-2604-' + String(100 + hsh(G.name || 'x') % 900) };
    if (G.meal == null) G.meal = G.day > 0 ? 5 : MEAL_START;
    return G.idc;
  };
  const idcHtml = I => `<div class="idc" style="--lc:${IDC_LAN[I.c][0]}"><i class="strap"></i><i class="clip"></i><div class="cardb"><div class="hd"><b>지력상사</b><small>JIRYEOK TRADING</small></div><div class="pic"><img src="img/ui/me_id${I.f}.webp" alt=""></div><div class="nm">${G.name}</div><div class="dp">기획전략팀 · 수습사원</div><div class="no">${I.no}</div><div class="bar"></div></div></div>`;
  // 동료 사원증: 프로필 사진 · 이름 · 소속 · 사번. 아직 못 만난 사람은 가려 둔다
  const empNo = id => 'JR-' + String(2100 + hsh(id) % 500) + '-' + String(100 + hsh(id + 'n') % 900);
  const empCard = id => { const c = CHARS[id], ok = metOf(id); return `<button class="idc sm${ok ? '' : ' lock'}" data-emp="${ok ? id : ''}" style="--lc:${ok ? c.color : '#9aa3b8'}"><i class="strap"></i><i class="clip"></i><div class="cardb"><div class="hd"><b>지력상사</b></div><div class="pic">${ok ? `<img src="${facePath(id)}" alt="">` : '<span>?</span>'}</div><div class="nm">${ok ? c.name : '???'}</div><div class="dp">${ok ? c.role.split(' · ')[0] : '아직 못 만난 동료'}</div><div class="no">${ok ? empNo(id) : 'JR-****-***'}</div></div></button>`; };
  async function teamCards() {
    for (;;) {
      const id = await modal(`<h3>👥 동료 사원증<small>만난 동료 ${CHAR_IDS.filter(metOf).length} / ${CHAR_IDS.length}명 · 누르면 프로필을 볼 수 있어요</small></h3><div class="empgrid">${CHAR_IDS.map(empCard).join('')}</div>`, (m, done) => {
        m.querySelector('.sheet').classList.add('empsheet');
        m.querySelectorAll('[data-emp]').forEach(b => { b.onclick = () => { if (b.dataset.emp) done(b.dataset.emp); else SND.sfx('down'); }; });
      });
      if (!id) return;
      await contactCard(id);
    }
  }
  async function idCardGet() {
    const I = idcOf(); $('#dlg').classList.add('hidden');
    await modal(`<h3>🪪 사원증 수령<small>목걸이 줄 색과 증명사진을 골라 주세요</small></h3><div class="idcget"><div class="idcpv"></div><div class="idcopt"><p>목걸이 줄</p><div class="sw">${IDC_LAN.map((l, i) => `<button data-lan="${i}" style="--lc:${l[0]}" title="${l[1]}"><span>${l[1]}</span></button>`).join('')}</div><p>증명사진</p><div class="fc">${IDC_FACE.map((f, i) => `<button data-face="${i}"><img src="img/ui/me_id${i}.webp" alt=""><small>${f[1]}</small></button>`).join('')}</div><button class="btn" data-ok>🪪 목에 건다</button></div></div>`, (m, done) => {
      m.querySelector('.sheet').classList.add('idcsheet');
      const up = () => {
        m.querySelector('.idcpv').innerHTML = idcHtml(I);
        m.querySelectorAll('[data-lan]').forEach(b => b.classList.toggle('on', +b.dataset.lan === I.c));
        m.querySelectorAll('[data-face]').forEach(b => b.classList.toggle('on', +b.dataset.face === I.f));
      };
      m.querySelectorAll('[data-lan]').forEach(b => { b.onclick = () => { I.c = +b.dataset.lan; SND.sfx('click'); up(); }; });
      m.querySelectorAll('[data-face]').forEach(b => { b.onclick = () => { I.f = +b.dataset.face; SND.sfx('click'); up(); }; });
      m.querySelector('[data-ok]').onclick = () => done(1);
      up();
    }, false);
    G.meal = MEAL_START; G.flags.idc = 1; SND.sfx('stamp');
    toast(`<span class="ico">🪪</span><span><b>사원증</b> 수령 · 구내식당 식권 ${MEAL_START}장</span>`);
  }
  const cafMenu = d => (WD(d) === 2 ? '돈가스' : CAF_MENU[d % CAF_MENU.length]);
  // 사내 안내도: 층마다 구역 카드(그림 · 열리는 시간 · 한 줄 설명 · 자주 보이는 동료)
  const guideWho = k => CHAR_IDS.filter(id => AM_IDLE[id] === k || (ROUTE[id] && ROUTE[id].idle.includes(k)));
  async function guideApp(first) {
    G.flags.guide = 1; $('#dlg').classList.add('hidden');
    const html = FLOORS.map(f => {
      const L = Object.entries(LOCS).filter(([, l]) => l.floor === f); if (!L.length) return '';
      const [fn, fd] = GUIDE_FLOOR[f] || [f, ''];
      return `<div class="gfl"><div class="gfh"><b>${fn}</b><small>${fd}</small></div><div class="gfc">${L.map(([k, l]) => `<div class="gcard"><img src="${ap(`img/bg/t_${k}_${GUIDE_IMG[k] || 'day'}.webp`)}" alt=""><div class="gt"><b>${l.name}</b><em>${[0, 1, 2].filter(x => l.slots.includes(x)).map(x => ['점심', '퇴근 전', '퇴근 후'][x]).join(' · ')}</em><p>${GUIDE[k] || l.desc}</p><span class="gwho">${guideWho(k).map(id => (metOf(id) ? `<img src="${facePath(id)}" title="${CHARS[id].name}" alt="">` : '<i>?</i>')).join('')}</span></div></div>`).join('')}</div></div>`;
    }).join('');
    await modal(`<h3>🏢 사내 안내도<small>${first ? '사수 메루가 직접 만든 안내도 · 휴대폰 「사원증」 앱에서 다시 볼 수 있어요' : '층별 안내 · 얼굴은 그곳에서 자주 보이는 동료'}</small></h3><div class="guide">${html}</div><div class="row"><button class="btn" data-close>안내도 접기</button></div>`, m => m.querySelector('.sheet').classList.add('guidesheet'));
  }
  // 🪪 사원증 앱: 사원증 · 근무 기록 · 이번 주 식단표 · 사내 안내도
  async function idApp() {
    for (;;) {
      const I = idcOf(), c = G.cnt || {}, wk = WK_IDX(G.day);
      const days = [...Array(TOTAL_DAYS).keys()].filter(d => WK_IDX(d) === wk && WD(d) < 5);
      const stat = [['📅', '입사', 'D+' + (G.day + 1)], ['🎓', '수습 평가', 'D-' + Math.max(0, TOTAL_DAYS - 1 - G.day)], ['📈', '업무 점수', G.work], ['🎫', '남은 식권', (G.meal || 0) + '장'], ['🍱', '구내식당', (c.caf || 0) + '번'], ['🌿', '야외 점심', (c.outlunch || 0) + '번'], ['🕒', '오후 업무', (c.pmtask || 0) + '번'], ['🚄', '출장', (c.trip || 0) + '번']];
      const r = await modal(`<h3>🪪 사원증<small>게이트 · 구내식당 · 로비 카페 할인에 쓰는 카드</small></h3><div class="idapp"><div class="idl">${idcHtml(I)}</div><div class="idr"><div class="idst">${stat.map(x => `<div><i>${x[0]}</i><small>${x[1]}</small><b>${x[2]}</b></div>`).join('')}</div><div class="idmenu"><b>🍱 이번 주 구내식당 식단</b><ul>${days.map(d => `<li class="${d === G.day ? 'on' : d < G.day ? 'past' : ''}"><span>${DAY_NAMES[WD(d)][0]}</span>${cafMenu(d)}</li>`).join('') || '<li>주말에는 쉬어요</li>'}</ul></div><div class="row"><button class="btn sub" data-style>🎖️ ${styleTitle()}</button><button class="btn sub" data-team>👥 동료 사원증</button><button class="btn sub" data-guide>🏢 사내 안내도</button></div></div></div>`, (m, done) => {
        m.querySelector('.sheet').classList.add('idsheet');
        m.querySelector('[data-guide]').onclick = () => done('guide');
        m.querySelector('[data-team]').onclick = () => done('team');
        m.querySelector('[data-style]').onclick = () => done('style');
      });
      if (r === 'guide') await guideApp(); else if (r === 'team') await teamCards(); else if (r === 'style') await styleApp(); else return;
    }
  }
  // ── 점심: 구내식당 · 야외 ──
  const lunchActs = () => (G.slot !== 0 || typeof CAF_MENU === 'undefined' ? [] : (idcOf(), [['caf', `🍱 구내식당에서 먹는다 · 오늘은 ${cafMenu(G.day)} (${G.meal > 0 ? '식권 ' + G.meal + '장' : won(CAF_PRICE)})`], ...(wxOf() === 'r' ? [] : [['picnic', '🥪 도시락을 들고 밖에서 먹는다']])]));
  const v42Pool = (T, salt) => CHAR_IDS.filter(id => T[id] && metOf(id) && !away(id)).map(id => [id, hsh(salt + G.day + id)]).sort((a, b) => a[1] - b[1]).map(a => a[0]);
  async function cafLunch() {
    idcOf(); await setBg('cafeteria', 'day', 'cut'); SND.bgm('office'); await fadeIn();
    const first = !(G.cnt || {}).caf, menu = cafMenu(G.day); cntUp('caf');
    if (first && illOn('cafeteria')) { await ill(['cafeteria']); await narr('(2층 구내식당. 사원증을 대자 「삑」 소리가 났다. 처음 받아 든 식판이 생각보다 묵직하다.)'); await ill(['off']); }
    await narr(`(2층 구내식당. 오늘의 메뉴는 ${menu}. 줄 끝에 식판을 들고 섰다.)`);
    if (G.meal > 0) { G.meal--; SND.sfx('chime'); toast(`<span class="ico">🎫</span><span>식권 사용 · 남은 식권 <b>${G.meal}장</b></span>`); }
    else if (G.money >= CAF_PRICE) addMoney(-CAF_PRICE);
    else await narr('(지갑이 비었다. 영양사 선생님이 못 본 척 식판에 밥을 올려 줬다. 「월급날 갚아요.」)');
    await say({ who: null, name: '영양사 선생님', text: pickVar('cafnpc', CAF_NPC) });
    const pool = v42Pool(CAF_SAY, 'caf'), A = pool.slice(0, 2), B = pool.slice(2, 3), nm = id => CHARS[id].name, opts = [];
    if (A.length === 2) opts.push(['two', `🍽️ ${nm(A[0])} · ${nm(A[1])} 테이블에 합석한다`]); else if (A.length) opts.push(['a', `🍽️ ${nm(A[0])} 맞은편에 앉는다`]);
    if (B.length) opts.push(['b', `🍽️ ${nm(B[0])} 맞은편에 앉는다`]);
    opts.push(['solo', '🪟 창가 자리에 혼자 앉는다']);
    const k = opts[await ask('식판을 들고 어디에 앉을까?', opts.map(o => o[1]))][0];
    if (k === 'solo') { await narr(pickVar('cafsolo', CAF_SOLO)); effOf('fresh'); }
    else if (k === 'two') {
      show(A[0], 'left'); show(A[1], 'right'); await sleep(200);
      await sayLine(A[0], CAF_SAY[A[0]].say[0]); await sayLine(A[1], CAF_SAY[A[1]].say[1]);
      const i = await ask('무슨 얘기를 꺼낼까?', CAF_TOPIC);
      for (const id of A) await sayLine(id, CAF_SAY[id].topic[i]);
      await narr('(셋이서 떠들다 보니 식판이 어느새 비었다. 점심시간이 10분은 짧아진 기분이다.)');
      for (const id of A) { addAff(id, CAF_SAY[id].fav === i ? 2 : 1); cafMark(id); } addTr('warm');
    } else {
      const id = k === 'a' ? A[0] : B[0], n = (G.cnt.caf + hsh(id)) % 2;
      show(id, 'center'); await sleep(200); await sayLine(id, CAF_SAY[id].say[n]);
      const i = await ask('무슨 얘기를 꺼낼까?', CAF_TOPIC);
      await sayLine(id, CAF_SAY[id].topic[i]);
      if (CAF_SAY[id].fav === i) emote(id, 'music');
      await narr('(마주 앉아 먹는 점심. 반찬 얘기에서 시작한 말이 어느새 다른 데까지 갔다.)');
      addAff(id, CAF_SAY[id].fav === i ? 3 : 2); fortHit(id, null); cafMark(id); addTr('warm');
    }
    achCheck();
  }
  async function outLunch() {
    await setBg('lobby', 'day', 'cut'); await fadeIn();
    await narr('(점심시간. 사원증을 목에 건 채 1층 로비까지 내려왔다. 오늘은 밖에서 먹자.)');
    const sp = OUT_SPOT[await ask('도시락을 들고 어디로 갈까?', OUT_SPOT.map(x => x[1]))][0];
    const F = OUT_FOOD.filter(f => G.money >= f[1]), f = F[await ask('무엇을 먹을까?', F.map(x => x[0] + (x[1] ? ' (' + won(x[1]) + ')' : ' (0원)')))];
    if (f[1]) addMoney(-f[1]);
    await fadeOut(); await setBg(sp, 'day', 'cut'); SND.bgm(PLACE_BGM[sp] || 'calm'); await fadeIn();
    const first = !(G.cnt || {}).outlunch; cntUp('outlunch');
    if (first && illOn('bench')) { await ill(['bench']); await narr('(바람이 드는 벤치에 도시락을 펼쳤다. 사무실에서 5분 거리인데 소풍을 온 것 같다.)'); await ill(['off']); }
    await narr(f[2]);
    const pool = v42Pool(OUT_SAY, 'out' + sp), who = pool.length && Math.random() < OUT_P ? pool[0] : null;
    if (who) {
      SND.sfx('pop'); await narr('(누군가 그늘 쪽으로 걸어온다. 손에 점심 봉지가 들려 있다.)');
      show(who, 'center'); await sleep(200); await sayLine(who, OUT_SAY[who]);
      const i = await ask('같이 먹게 됐다. 어떻게 할까?', ['🥢 반찬을 나눠 준다', '🥤 음료를 하나 건넨다', '😌 말없이 나란히 먹는다']);
      await narr(OUT_ACT[i]); await sayLine(who, OUT_RE[who]); emote(who, i === 0 ? 'heart' : 'music');
      addAff(who, i === 0 ? 3 : 2); fortHit(who, null);
    } else { await narr(pickVar('outsolo', OUT_SOLO)); effOf('fresh'); }
    achCheck();
  }
  // ── 오후 3시 업무: 퇴근 전 지도가 뜨기 전에 하루 한 번 ──
  async function pmTask() {
    if (typeof PM_TASKS === 'undefined') return;
    await setBg('office', 'day', 'cut'); SND.bgm('office'); await fadeIn();
    await narr(pickVar('pmintro', PM_INTRO));
    const met = CHAR_IDS.filter(id => metOf(id) && !away(id)), seed = k => hsh('pm' + G.day + k);
    const tgt = k => (met.length ? met[seed(k + 't') % met.length] : null);
    const ks = Object.keys(PM_TASKS).filter(k => k !== 'desk' && (tgt(k) || !/deliver|help/.test(k))).sort((a, b) => seed(a) - seed(b)).slice(0, 3); ks.push('desk');
    const k = ks[await ask('🕒 오후 3시 · 어떤 일부터 할까?', ks.map(x => PM_TASKS[x].replace('{who}', tgt(x) ? CHARS[tgt(x)].name : '동료')))];
    const id = tgt(k), go = async (bg, who) => { await fadeOut(); hide('all'); await setBg(bg, 'day', 'cut'); if (who) show(who, 'center'); await fadeIn(); };
    cntUp('pmtask'); addTr({ desk: 'dil', deliver: 'dil', phone: 'dil', help: 'warm', coffee: 'warm', meeting: 'wit', field: 'wit' }[k]);
    if (k === 'desk') { SND.sfx('type'); await narr(pickVar('pmdesk', PM_DESK)); addWork(2); }
    else if (k === 'deliver') { await go(LOCS[AM_IDLE[id]] ? AM_IDLE[id] : 'office', id); await narr(`(서류철을 들고 ${CHARS[id].name}의 자리까지 갔다. 가는 길에 사무실 지리가 조금 더 익었다.)`); await sayLine(id, PM_DELIVER[id]); addWork(1); addAff(id, 1); }
    else if (k === 'help') { await go(LOCS[AM_IDLE[id]] ? AM_IDLE[id] : 'office', id); emote(id, '!'); await sayLine(id, PM_HELP[id]); await narr(pickVar('pmhelp', PM_HELP_END)); addWork(1); addAff(id, 2); }
    else if (k === 'coffee') {
      const who = id && seed('cf') % 5 < 3 ? id : null; await go('pantry', who);
      await narr('(탕비실. 커피 머신이 그르렁거리는 소리가 오후의 배경음이다.)');
      if (who) { await sayLine(who, PM_COFFEE[who]); addAff(who, 1); } else await narr('(혼자 창가에 기대어 종이컵을 비웠다. 10분인데 한 시간쯤 쉰 것 같다.)');
      effOf('fresh');
    }
    else if (k === 'meeting') {
      const a = met.includes('gpt') ? 'gpt' : id, b = met.filter(x => x !== a)[seed('mt') % Math.max(1, met.length - 1)];
      await fadeOut(); hide('all'); await setBg('meeting', 'day', 'cut'); if (a) show(a, b ? 'left' : 'center'); if (b) show(b, 'right'); await fadeIn();
      await narr('(오후 3시 주간 회의. 회의실 문이 닫히는 소리가 유난히 크게 들린다.)');
      for (const x of [a, b]) if (x) await sayLine(x, PM_MEET[x]);
      const i = await ask('회의에서 나는…', PM_MEET_ACT.map(x => x[0])); await narr(PM_MEET_ACT[i][1]); addWork(PM_MEET_ACT[i][2]);
      if (i === 0 && a) addAff(a, 1); if (i === 1 && b) addAff(b, 1);
    }
    else if (k === 'field') {
      const r = met.includes('ramu') ? 'ramu' : null; await go('downtown', r);
      if (r) { await sayLine(r, pickVar('pmfield', PM_FIELD)); await narr('(거래처 두 곳에 인사를 돌았다. 명함이 석 장 줄고, 받은 명함이 석 장 늘었다.)'); addWork(2); addAff(r, 1); }
      else { await narr(pickVar('pmfs', PM_FIELD_SOLO)); addWork(2); }
      addMoney(3000);
    }
    else if (k === 'phone') {
      SND.sfx('ring'); await narr('(옆자리 전화가 울린다. 세 번, 네 번. 받을 사람이 나밖에 없다.)');
      const i = await ask('전화를 받았다. 거래처다.', PM_PHONE.map(x => x[0])), p = PM_PHONE[i];
      await narr(p[1]); addWork(p[2]); if (p[3] && met.includes(p[3])) addAff(p[3], 1);
    }
    achCheck(); await fadeOut(); endScene();
  }
  // ── 당일 출장(TRIP_DAY): 아침부터 저녁까지 한 사람과 보낸다. 그날 약속은 벌점 없이 미뤄진다 ──
  const tripToday = () => typeof TRIP !== 'undefined' && G.day === TRIP_DAY && !(G.trip && G.trip.done);
  async function tripDay() {
    refreshHud(); G.slot = 0; shipCheck();
    for (const a of (G.appts || []).filter(x => x.day === G.day && !x.kept && !x.off)) { a.off = 1; toast(`<span class="ico">🚄</span><span>출장이라 ${withJ(CHARS[a.id].name, '과')}의 약속을 <b>미뤘다</b></span>`); }
    const met = CHAR_IDS.filter(id => TRIP[id] && metOf(id) && !away(id)).sort((a, b) => G.aff[b] - G.aff[a]);
    const cands = met.slice(0, 3); for (const x of ['ramu', 'meru']) if (cands.length < 4 && met.includes(x) && !cands.includes(x)) cands.push(x);
    if (!cands.length) cands.push('meru');
    await setBg('lobby', 'day', 'cut'); SND.bgm('morning'); if (!away('gpt')) show('gpt', 'center'); await fadeIn();
    await narr('(4월 13일 화요일, 아침 7시 40분. 오늘은 5층이 아니라 역으로 간다. 첫 출장이다.)');
    if (!away('gpt')) { await sayLine('gpt', 'focus|오늘 일정은 항구 물류센터 점검과 거래처 미팅입니다. 돌아오는 기차는 저녁 6시 40분.'); await sayLine('gpt', 'think|출장은 두 사람이 한 조입니다. 동행을 정하십시오. …저를 골라도 됩니다. 일정은 비워 뒀습니다.'); }
    hide('all');
    const id = await pickChar(cands, '🚄 당일 출장 · 항구 물류센터', '누구와 함께 갈까? 하루를 통째로 같이 보낸다'), T = TRIP[id];
    G.trip = { id, day: G.day };
    const go = async (bg, time, who) => { await fadeOut(); hide('all'); await setBg(bg, time, 'cut'); if (who) show(who, 'center'); await fadeIn(); };
    // 가는 기차
    await fadeOut(); await setBg('train', 'day', 'cut'); SND.bgm('calm'); await fadeIn(); SND.sfx('whoosh');
    if (illOn('trip')) { await ill(['trip']); await narr('(아침 8시 12분 기차. 창밖으로 강이 따라온다. 커피 두 잔이 접이식 탁자 위에서 같이 흔들린다.)'); await ill(['off']); }
    else await narr('(아침 8시 12분 기차. 창밖으로 강이 따라온다.)');
    show(id, 'center'); await sleep(250);
    for (const l of T.train) await sayLine(id, l);
    await narr(T.q[0]);
    const qi = await ask('뭐라고 할까?', [T.q[1][0], T.q[2][0]]); await sayLine(id, T.q[1 + qi][1]); if (!qi) emote(id, 'heart'); addAff(id, T.q[1 + qi][2]);
    // 항구 물류센터
    await go('port', 'day', null); SND.bgm('office');
    await narr('(오전 10시, 항구 물류센터. 크레인이 컨테이너를 들어 올릴 때마다 발밑이 조금씩 울린다.)');
    await say({ who: null, name: '현장 반장님', text: '본사에서 오셨구먼. 안전모부터 써요. 여긴 서류보다 머리가 먼저요.' });
    show(id, 'center'); await sleep(250); await sayLine(id, T.port);
    const wi = await ask('물류센터 점검 · 무엇부터 할까?', TRIP_WORK.map(x => x[0])); await narr(TRIP_WORK[wi][1]); addWork(TRIP_WORK[wi][2]);
    const li = await ask('점심은 어디서 먹을까?', TRIP_EAT.map(x => x[0])); await narr(TRIP_EAT[li][1]); await sayLine(id, T.eat); addAff(id, TRIP_EAT[li][2]);
    await narr('(오후 2시, 거래처 미팅. 명함을 처음으로 내밀었다. 손이 조금 떨렸지만 상대는 웃으며 받아 줬다.)'); addWork(1);
    // 바닷가
    await go('coast', 'eve', id); SND.bgm('calm');
    await narr('(오후 5시 40분. 기차 시간까지 한 시간이 남았다. 방파제 끝으로 노을이 내려온다.)');
    for (const l of T.coast) await sayLine(id, l);
    const co = [['walk', '🌊 방파제 끝까지 같이 걷는다'], ['photo', '📸 노을 앞에서 둘이 사진을 찍는다']];
    const others = CHAR_IDS.filter(x => x !== id && metOf(x));
    if (G.money >= TRIP_GIFT_PRICE && others.length) co.push(['gift', `🎁 기념품 가게에 들른다 (${won(TRIP_GIFT_PRICE)})`]);
    const ck = co[await ask('남은 한 시간 · 무엇을 할까?', co.map(x => x[1]))][0];
    if (ck === 'walk') { await narr('(말없이 방파제 끝까지 걸었다. 파도가 발밑에서 부서질 때마다 어깨가 조금씩 가까워졌다.)'); emote(id, 'heart'); addAff(id, 3); }
    else if (ck === 'photo') { fx(['shutter']); await narr('(찰칵. 화면 속 두 사람 뒤로 해가 반쯤 잠겨 있다. 「잘 나왔네요.」 사진은 바로 둘의 휴대폰으로 갔다.)'); emote(id, 'music'); addAff(id, 2); G.trip.photo = 1; }
    else {
      addMoney(-TRIP_GIFT_PRICE);
      await narr('(기념품 가게. 닻 모양 열쇠고리가 눈에 들어왔다. 회사에 있는 누군가의 얼굴이 먼저 떠올랐다.)');
      hide('all'); const gid = await pickChar(others.sort((a, b) => G.aff[b] - G.aff[a]).slice(0, 6), '🎁 항구 열쇠고리', '누구에게 줄 선물일까? 내일 아침에 건넨다'); G.trip.gift = gid; show(id, 'center');
      await narr(`(${CHARS[gid].name}에게 줄 열쇠고리를 가방 안쪽에 넣었다. 옆자리의 동행은 모르는 척 창밖을 본다.)`); addAff(id, 1);
    }
    // 돌아오는 기차
    await go('train', 'eve', id);
    await narr('(저녁 6시 40분, 돌아오는 기차. 창밖이 주황색에서 남색으로 넘어간다.)');
    await sayLine(id, T.back);
    await narr(`(첫 출장이 끝났다. 출장 일비 ${won(TRIP_PAY)}이 들어왔다. 수첩에는 메모가 네 쪽, 마음에는 그보다 조금 더.)`);
    addMoney(TRIP_PAY); addWork(2); cntUp('trip'); G.trip.done = 1; achCheck();
    await fadeOut(); endScene();
  }
  async function tripGift() {
    if (typeof TRIP_GIFT === 'undefined' || !G.trip || !G.trip.gift || G.trip.given || G.day <= G.trip.day) return;
    const id = G.trip.gift; if (away(id)) return; G.trip.given = 1;
    await setBg(LOCS[AM_IDLE[id]] ? AM_IDLE[id] : 'office', 'day', 'cut'); show(id, 'center'); await fadeIn();
    await narr('(출근하자마자 가방 안쪽에서 닻 모양 열쇠고리를 꺼냈다. 「출장 갔다가 생각나서요.」)');
    await sayLine(id, TRIP_GIFT[id]); emote(id, 'heart'); addAff(id, 3);
    await fadeOut(); endScene();
  }
  // ── 엄마의 토요일 전화 ──
  async function momCall() {
    if (typeof MOM_DAYS === 'undefined') return;
    const k = MOM_DAYS[G.day]; if (!k || G.flags[k] || !SCENES[k]) return;
    G.flags[k] = 1; await setBg('home', 'night', 'cut'); SND.bgm('home'); await fadeIn(); await run(k);
    if (k === 'mom2') {
      const o = MOM_GIVE.filter(x => G.money >= x[0]); o.push([0, '🍲 「다음 달엔 꼭 맛있는 거 사 드릴게」']);
      const c = o[await ask('첫 월급 · 엄마에게', o.map(x => x[1]))][0];
      if (c) { addMoney(-c); SND.sfx('coin'); G.flags.hyo = 1; await say({ who: null, name: '엄마', text: '…뭘 이런 걸 다. 아빠한테는 내가 받았다고 자랑할 거다. 고맙다, 아들.' }); effOf('fresh'); }
      else await say({ who: null, name: '엄마', text: '말만 들어도 배부르다. 그 돈으로 네 구두나 하나 사라. 뒤꿈치 까진다며.' });
      callUi2(null); await narr('(전화를 끊고 한참 통장 화면을 봤다. 숫자와 상관없이 이상하게 든든하다.)');
    }
    callUi2(null); achCheck(); await fadeOut(); endScene();
  }

  // ═════════ v4.3: 나의 스타일 · 상황 대사 · 갈림길 이야기 「견적서 사건」 · 대본 조건 분기(@if) ═════════
  // ── 나의 스타일(성실 dil · 다정 warm · 재치 wit): 선택지 효과 tr:dil+1 과 평소 행동이 쌓인다 ──
  const TRS = ['dil', 'warm', 'wit'];
  const trOf = k => (G && G.tr && G.tr[k]) || 0;
  const topStyle = () => { const k = [...TRS].sort((a, b) => trOf(b) - trOf(a))[0]; return trOf(k) > 0 ? k : null; };
  const styleLv = k => (typeof STYLE_LV === 'undefined' ? 0 : STYLE_LV.filter(v => trOf(k) >= v).length);
  const styleTitle = () => { const k = topStyle(), lv = k ? styleLv(k) : 0; return lv ? STYLE[k].titles[lv - 1] : '아직 물들지 않은 신입'; };
  const styleKey = () => { const k = topStyle(); if (!k || !styleLv(k)) return null; const v = TRS.map(trOf); return Math.min(...v) >= STYLE_LV[0] && Math.max(...v) - Math.min(...v) <= 1 ? 'even' : k; };
  const styleBonus = id => (typeof STYLE_FAV !== 'undefined' && STYLE_FAV[id] === topStyle() && styleLv(STYLE_FAV[id]) >= 2 ? 1 : 0);
  function addTr(k, n = 1, show) {
    if (typeof STYLE === 'undefined' || !STYLE[k] || !G) return;
    const t = G.tr = G.tr || { dil: 0, warm: 0, wit: 0 }, t0 = styleTitle();
    t[k] = Math.max(0, (t[k] || 0) + n);
    if (show) toast(`<span class="ico">${STYLE[k].ic}</span><span>나의 스타일 · ${STYLE[k].name} <b>${n > 0 ? '+' + n : n}</b></span>`);
    const t1 = styleTitle();
    if (t1 !== t0 && topStyle()) { toast(`<span class="ico">🎖️</span><span>새 칭호 <b>${t1}</b></span>`); SND.sfx('sparkle'); }
    achCheck();
  }
  // 선택지 조건 need:wit2 — 그 스타일이 2점 이상일 때만 보인다
  const needOf = p => { for (const e of p.eff) { const m = e.match(/^need:(dil|warm|wit)(\d+)$/); if (m) return [m[1], +m[2]]; } return null; };
  const needOk = p => { const n = needOf(p); return !n || trOf(n[0]) >= n[1]; };
  // 대본 조건 @if: flag:이름 · style:wit · tr:wit:3 · trip:meru · rain · aff:meru:40, 앞에 ! 는 반대, & 로 잇는다
  function cond1(c) {
    if (c[0] === '!') return !cond1(c.slice(1));
    const [k, a, b] = c.split(':');
    if (k === 'flag') return !!G.flags[a];
    if (k === 'style') return topStyle() === a;
    if (k === 'tr') return trOf(a) >= (+b || 1);
    if (k === 'trip') return !!(G.trip && G.trip.done && G.trip.id === a);
    if (k === 'rain') return wxOf() === 'r';
    if (k === 'aff') return (G.aff[a] || 0) >= (+b || 0);
    return false;
  }
  const cond = e => e.split('&').every(c => cond1(c.trim()));

  // ── 상황 대사: 평소 인사 대신(또는 뒤에) 지금 상황에 맞는 한마디 ──
  const dayWord = n => ({ 3: '사흘', 4: '나흘', 5: '닷새', 6: '엿새' })[n] || n + '일';
  const memoOk = c => { const F = G.flags, n = G.cnt || {}; return c.startsWith('mot') ? !!F[c] : c.startsWith('face') ? !!F.idc && !!G.idc && G.idc.f === +c[4] : c === 'picnic' ? (n.outlunch || 0) >= 3 : c === 'cafreg' ? (n.caf || 0) >= 4 : false; };
  function ctxLine(id, o, strongOnly) {
    if (typeof CTX === 'undefined' || !G) return null;
    const U = G.ctx = G.ctx || {}, d = G.day, wd = WD(d), t = G.trip, F = G.flags;
    if (U[id + ':d'] === d) return null;   // 한 사람은 하루에 한 번만
    const T = G.ctxDay && G.ctxDay.d === d ? G.ctxDay : (G.ctxDay = { d, k: {} });
    const weakOk = !strongOnly && !o.out && wd < 5, lm = (G.lm || {})[id], sk = (G.stk || {})[id], top = topStyle();
    const used = (u, once) => U[u] !== undefined && (once || d - U[u] < CTX_GAP);
    for (const k of CTX_ORDER) {
      if (!CTX_STRONG[k] && !weakOk) continue;
      let line = null, u = id + ':' + k;
      if (k === 'arc') {
        if (id !== 'ramu' || !G.arc) continue;
        const f = ['arcC1', 'arcB1', ...(G.arc.n === 1 ? ['arcA', 'arcB', 'arcC'] : [])].find(x => F[x] && CTX_ARC[x] && U['ramu:' + x] === undefined);
        if (!f) continue; line = CTX_ARC[f]; u = 'ramu:' + f;
      } else if (k === 'memo') {
        if (d < 2 || T.k.memo) continue;
        const m = CTX_MEMO.find(x => x[1] === id && memoOk(x[0]) && U[id + ':memo:' + x[0]] === undefined);
        if (!m) continue; line = m[2]; u = id + ':memo:' + m[0];
      } else {
        const ok = k === 'tripWith' ? t && t.done && t.id === id && d > t.day
          : k === 'tripOther' ? t && t.done && t.id !== id && d > t.day && d - t.day <= 5 && G.aff[id] >= 20
          : k === 'gift' ? (G.giftDay || {})[id] === d - 1
          : k === 'caf' ? (G.cafWith || {})[id] === d - 1
          : k === 'ot' ? G.otDay === d - 1 && !T.k.ot
          : k === 'pay' ? typeof PAYDAY !== 'undefined' && d === PAYDAY && !T.k.pay
          : k === 'long' ? lm !== undefined && d - lm >= 5
          : k === 'streak' ? sk && sk.d === d - 1 && sk.n >= 2
          : k === 'style' ? top && STYLE_FAV[id] === top && trOf(top) >= 5 && !T.k.style
          : k === 'late' ? d >= 24 && G.aff[id] >= 40 && !T.k.late
          : k === 'poor' ? d > 2 && G.money < 5000 && !T.k.poor
          : k === 'rain' ? wxOf() === 'r' && !T.k.rain
          : k === 'fri' ? wd === 4 && !T.k.fri
          : k === 'mon' ? wd === 0 && !T.k.mon : false;
        if (!ok) continue; line = CTX[k] && CTX[k][id];
      }
      if (!line || used(u, CTX_ONCE[k])) continue;
      return { k, u, line };
    }
    return null;
  }
  async function ctxSay(id, o, strongOnly) {
    const c = ctxLine(id, o || {}, strongOnly); if (!c) return false;
    const lm = (G.lm || {})[id], sk = (G.stk || {})[id];
    G.ctx[c.u] = G.day; G.ctx[id + ':d'] = G.day; G.ctxDay.k[c.k] = 1; cntUp('ctx');
    await sayLine(id, c.line.replace(/\{gap\}/g, dayWord(G.day - (lm || 0))).replace(/\{stk\}/g, dayWord(sk ? sk.n + 1 : 3)));
    achCheck(); return true;
  }
  // 만난 날 기록: 마지막으로 만난 날(lm) · 연속으로 만난 날 수(stk)
  function metMark(id) {
    const L = G.lm = G.lm || {}, S = G.stk = G.stk || {}, s = S[id] || { d: -9, n: 0 };
    if (s.d !== G.day) { s.n = s.d === G.day - 1 ? s.n + 1 : 1; s.d = G.day; }
    S[id] = s; L[id] = G.day;
  }
  const cafMark = id => { (G.cafWith = G.cafWith || {})[id] = G.day; };

  // ── 갈림길 이야기 「견적서 사건」: 오후 3시 업무 대신 세 번. 앞에서 고른 대로 다음 장면이 정해진다 ──
  const arcEndKey = () => { const F = G.flags; return F.arcA ? 'team' : F.arcB ? (F.arcB1 ? 'fin' : 'solo') : F.arcC1 ? 'late' : 'trust'; };
  const arcDue = () => {
    if (typeof ARC_DAYS === 'undefined' || !SCENES.arc1) return false;
    const A = G.arc || { n: 0 };
    return A.n < 3 && G.day >= ARC_DAYS[A.n] && A.day !== G.day && !isWk() && !away('ramu') && !away('singyu') && !(typeof TRIP_DAY !== 'undefined' && G.day === TRIP_DAY);
  };
  async function arcRun() {
    const A = G.arc = G.arc || { n: 0 }, F = G.flags;
    const sc = A.n === 0 ? 'arc1' : A.n === 1 ? 'arc2' + (F.arcA ? 'A' : F.arcB ? 'B' : 'C') : 'arc3_' + arcEndKey();
    if (!SCENES[sc]) return pmTask();
    hide('all'); await setBg(A.n === 0 ? 'copy' : 'office', 'day', 'cut'); SND.bgm('office'); await fadeIn();
    await card(`갈림길 이야기 · ${['첫 번째', '두 번째', '마지막'][A.n]}`, SCENES[sc].title || '견적서 사건', A.n ? '지난번에 고른 대로 이야기가 이어집니다' : '여기서 고른 대로 뒷이야기가 달라집니다', 1700);
    await run(sc);
    A.n++; A.day = G.day;
    if (A.n === 3) { A.end = arcEndKey(); SND.sfx('chime'); toast(`<span class="ico">🔀</span><span>갈림길의 끝 · <b>「${ARC_END_NAME[A.end]}」</b></span>`); }
    achCheck(); await fadeOut(); endScene();
  }
  // 📝 선택 일지: 내가 고른 굵직한 선택들
  function choiceLog() {
    const F = G.flags, A = G.arc || {}, pick = (ks, T) => { const k = ks.find(x => F[x]); return k ? T[k] : null; };
    return [
      ['면접 · 지원 동기', pick(['mot1', 'mot2', 'mot3'], MOT_LOG)],
      ['사원증 사진', F.idc && G.idc && typeof IDC_FACE !== 'undefined' ? IDC_FACE[G.idc.f][1] + ' 표정' : null],
      ['견적서 사건 ①', pick(['arcA', 'arcB', 'arcC'], ARC_LOG)],
      ['견적서 사건 ②', pick(['arcA1', 'arcA2', 'arcB1', 'arcB2', 'arcC1', 'arcC2'], ARC_LOG)],
      ['견적서 사건 · 결말', A.end ? `「${ARC_END_NAME[A.end]}」` : null],
      ['당일 출장 동행', G.trip && G.trip.done && CHARS[G.trip.id] ? CHARS[G.trip.id].name : null],
      ['중간 면담 목표', G.mid && typeof MID_GOAL !== 'undefined' && MID_GOAL[G.mid.goal] ? MID_GOAL[G.mid.goal][0] : null],
      ['첫 월급', F.hyo ? '엄마에게 용돈을 보냈다' : F.mom2 ? '다음 달을 약속했다' : null],
    ];
  }
  async function styleApp() {
    if (typeof STYLE === 'undefined') return;
    $('#dlg').classList.add('hidden');
    const top = topStyle(), mx = Math.max(STYLE_LV[2], ...TRS.map(trOf));
    const bars = TRS.map(k => `<div class="stb${k === top ? ' on' : ''}" style="--c:${STYLE[k].color}"><i>${STYLE[k].ic}</i><b>${STYLE[k].name}</b><span><u style="width:${Math.round(trOf(k) / mx * 100)}%"></u></span><em>${trOf(k)}</em></div>`).join('');
    const fav = top ? CHAR_IDS.filter(id => STYLE_FAV[id] === top) : [];
    const favHtml = fav.length ? `<span>${STYLE[top].name} 스타일을 좋아하는 동료</span><div>${fav.map(id => `<img src="${facePath(id, 'happy')}" title="${CHARS[id].name}" alt="">`).join('')}</div><small>${styleLv(top) >= 2 ? '만날 때마다 호감도가 1 더 올라요' : `${STYLE[top].name} ${STYLE_LV[1]}점부터 만날 때 호감도가 1 더 올라요`}</small>` : '<span>아직 뚜렷한 스타일이 없어요. 선택지를 고르다 보면 생겨요.</span>';
    await modal(`<h3>🎖️ 나의 스타일<small>선택지와 평소 행동(오후 업무 · 야근 · 선물 · 구내식당)이 쌓여요</small></h3><div class="stylebox"><div class="stl"><div class="sttitle"><small>지금의 나</small><b>${styleTitle()}</b></div>${bars}<div class="stfav">${favHtml}</div><p class="sthint">점수가 높으면 그 스타일로만 고를 수 있는 선택지가 나타나요.</p></div><div class="str"><b>📝 선택 일지</b><ul>${choiceLog().map(([a, b]) => `<li class="${b ? '' : 'no'}"><span>${a}</span><em>${b ? fmt(b) : '아직 고르지 않았어요'}</em></li>`).join('')}</ul></div></div><div class="row"><button class="btn" data-close>닫기</button></div>`,
      m => m.querySelector('.sheet').classList.add('stylesheet'));
  }

  async function phoneMenu(mode, done) {
    for (;;) {
      $('#dlg').classList.add('hidden');
      const k = await phoneHome(mode, done);
      if (!k || k === 'x') return;
      if (k === 'mail') { await mailApp(); continue; }
      if (k === 'sched') { await modal(schedHtml(), m => m.querySelector('.sheet').classList.add('schsheet')); continue; }
      if (k === 'mall') { await mall(); continue; }
      if (k === 'side') { await sideJob(); continue; }
      if (k === 'sell') { await market(); continue; }
      if (k === 'game') { await memGame(); continue; }
      if (k === 'gram') { await gram(); continue; }
      if (k === 'me') { await gramMe(); continue; }
      if (k === 'gchat') { await messenger(); continue; }
      if (k === 'gal') { await openGallery(); continue; }
      if (k === 'daily') { await dailyApp(); continue; }
      if (k === 'idc') { await idApp(); continue; }
      return phoneLegacy(mode, done, k);
    }
  }
  async function phoneLegacy(mode, done, k) {
    const gn = gramNew() + storyNew(), opts = [['gal', '📷 사진첩 보기'], ...(typeof GRAM !== 'undefined' ? [['gram', `📸 지력그램${gn ? ` (새 글 ${gn})` : ''}`]] : []), ...(typeof GCHAT !== 'undefined' ? [['gchat', `💬 메신저 (단톡방 · 개인톡)${msgrNew() ? ` · 새 대화 ${msgrNew()}` : ''}`]] : []), ...(G.weekly ? [['weekly', '📰 지력 위클리 창간호 보기']] : []), ['msg', '💬 메시지 보내기'], ['call', done.call ? '📞 전화 걸기 (오늘은 이미 통화했다)' : '📞 전화 걸기'], ...(mode === 'sat' ? [['status', '👀 동료들 상태 메시지 보기']] : []), ['x', '휴대폰 내려놓기']];
    void opts; void gn;
    if (k === 'gal') { $('#dlg').classList.add('hidden'); await openGallery(); return; }
    if (k === 'gram') { $('#dlg').classList.add('hidden'); await gram(); return; }
    if (k === 'gchat') { $('#dlg').classList.add('hidden'); await messenger(); return; }
    if (k === 'weekly') { await weekly(); return; }
    if (k === 'status') {
      await narr('(사내 메신저의 상태 메시지를 훑어봤다.)');
      const tips = CHAR_IDS.map(id => { const best = Object.keys(ELOCS).filter(l => ELOCS[l].wk.length).map(l => [l, chance(id, l)]).sort((a, b) => b[1] - a[1])[0]; return [id, best]; }).filter(([, b]) => b && b[1] > 0).sort((a, b) => G.aff[b[0]] - G.aff[a[0]]).slice(0, 3);
      for (const [id, [l]] of tips) await narr(`${CHARS[id].name} — 「${WEEKEND_SAY[id] && WEEKEND_SAY[id][WK_IDX(G.day) - 1] || `오늘은 ${ELOCS[l].name} 쪽에 있을지도`}」`);
      await narr('(…주말 일정이 다들 훤히 보인다. 우연히 마주칠 수도 있겠다.)'); return;
    }
    if (k === 'call' && done.call) { await narr('(오늘은 이미 한 통 했다. 너무 자주 걸면 부담스러울지도.)'); return; }
    $('#dlg').classList.add('hidden');
    const list = contacts();
    const id = await modal(`<h3>${k === 'msg' ? '💬 누구에게 보낼까?' : '📞 누구에게 걸까?'}<small>${k === 'msg' ? '사람마다 하루 한 통 · 가까운 사이일수록 답장이 길어집니다' : '하트 2개부터는 길게 통화할 수 있어요 · 아직 어색한 사이면 받지 않을 수도'}</small></h3><div class="scroll"><div class="pick">${list.map(id => `<button data-id="${id}"${k === 'msg' && G.texted[id] === G.day ? ' disabled' : ''}><img src="${facePath(id)}" alt=""><b>${CHARS[id].name}</b>${'♥'.repeat(hearts(G.aff[id]))}${'♡'.repeat(5 - hearts(G.aff[id]))}</button>`).join('')}</div></div><div class="row"><button class="btn sub" data-close>그만두기</button></div>`,
      (m, d) => m.querySelectorAll('[data-id]').forEach(b => { b.onclick = () => d(b.dataset.id); }));
    if (!id) return;
    const hi = hearts(G.aff[id]) >= 2;
    if (k === 'msg') {
      const tk = Object.keys(TOPICS), ti = await ask(`${CHARS[id].name}에게 뭐라고 보낼까?`, [...tk.map(x => '「' + TOPICS[x] + '」'), '📅 「우리 약속 잡을래요?」']);
      G.texted[id] = G.day;
      if (ti === tk.length) { await planAppt(id); return; }
      const t = tk[ti];
      await phone(['open', id]);
      await msg({ a: ['me'], rest: 'me ' + TOPICS[t] });
      for (const line of REPLY[id][t][hi ? 1 : 0].split('\n')) await msg({ a: [id], rest: id + ' ' + line });
      if (t === 'lunch') {
        const day = nextWorkday(G.day), other = G.appts.find(a => a.day === day && a.kind === 'lunch' && a.id !== id && !a.off);
        G.appts = G.appts.filter(a => !(a.day === day && a.kind === 'lunch' && a.id === id));
        G.appts.push({ kind: 'lunch', id, day, slot: 0, loc: 'cafe' });
        await phone(['close']);
        toast(`<span class="ico">🤝</span><span>${withJ(CHARS[id].name, '과')} ${day + 1}일 점심 <b>약속</b> · 로비 카페</span>`); addAff(id, hi ? 1 : 0);
        if (other) await narr(`(…가만, 그날은 ${withJ(CHARS[other.id].name, '과')}도 점심 약속이 있다. 그날 가서 정해야겠다.)`);
        return;
      }
      // 한 번 더 주고받기
      const j = await ask('뭐라고 답장할까?', MSG_ME.map(m => m[0]));
      await msg({ a: ['me'], rest: 'me ' + MSG_ME[j][1] });
      await msg({ a: [id], rest: id + ' ' + fmt(MSG_BACK[id][j]) });
      // 주말 약속 잡기: 하트 2개부터, 수~금요일 밤에
      if (t === 'weekend' && hearts(G.aff[id]) >= 2 && WD(G.day) >= 2 && WD(G.day) <= 4) {
        const sat = G.day + (5 - WD(G.day)), loc = Object.entries(HOBBY_WK[id] || {}).filter(([l]) => ELOCS[l] && ELOCS[l].wk.includes(1)).sort((x, y) => y[1] - x[1]).map(x => x[0])[0];
        if (loc && sat < TOTAL_DAYS && !G.appts.some(a => a.id === id && a.day === sat)) {
          if (await ask(`${CHARS[id].name}에게 토요일에 만나자고 할까?`, [`🤝 「토요일 오후에 ${ELOCS[loc].name}에서 볼래요?」`, '그냥 둔다']) === 0) {
            await msg({ a: ['me'], rest: `me 그럼 토요일 오후 2시에 ${ELOCS[loc].name}에서 볼래요?` });
            await msg({ a: [id], rest: id + ' ' + fmt(id === 'gpt' ? `좋습니다. 토요일 오후 2시, ${ELOCS[loc].name}. 계획표에 적어 두겠습니다.` : id === 'aryeon' || id === 'byeong' ? `…그래. 토요일 2시, ${ELOCS[loc].name}. 늦지 마.` : `좋아요! 토요일 오후 2시, ${ELOCS[loc].name}에서 봐요!`) });
            const other = G.appts.find(a => a.day === sat && a.slot === 1 && !a.off);
            G.appts.push({ kind: 'wk', id, day: sat, slot: 1, loc });
            toast(`<span class="ico">📅</span><span>${withJ(CHARS[id].name, '과')} 토요일 오후 <b>약속</b> · 달력에 표시</span>`); SND.sfx('heart');
            if (other) { await phone(['close']); await narr(`(…아, 토요일 오후엔 ${withJ(CHARS[other.id].name, '과')}도 약속이 있다. 그날 둘 중 하나를 골라야 한다.)`); addAff(id, 2); return; }
          }
        }
      }
      await phone(['close']);
      addAff(id, hi ? 2 : 1);
      return;
    }
    done.call = 1;
    const h = hearts(G.aff[id]);
    if (h < 1) { callUi(id, 'ring'); await narr('(신호음만 길게 간다… 받지 않는다.)'); callUi(id, null); await narr('(…아직 전화할 만큼 가까운 사이는 아니었나 보다.)'); addAff(id, -1); return; }
    callUi(id, 'on');
    for (const line of CALL_LINE[id][h >= 2 ? 1 : 0]) await sayLine(id, line);
    callUi(id, null); addAff(id, h >= 2 ? 3 : 1);
  }

  // 약속 잡기(v2.8): 날짜 → 시간 → 장소. 하루 최대 APPT_MAX 개
  async function planAppt(id) {
    const nm = CHARS[id].name, h = hearts(G.aff[id]);
    await phone(['open', id]); await msg({ a: ['me'], rest: 'me 우리 약속 잡을래요?' });
    if (h < 1) { await msg({ a: [id], rest: id + ' ' + fmt(id === 'aryeon' ? '…아직은 좀. 나중에.' : id === 'gpt' ? '검토해 보겠습니다. …조금 더 친해진 뒤에요.' : '앗, 아직은 조금 어색해서요… 조금 더 친해지면요!') }); await phone(['close']); return; }
    const days = []; for (let d = G.day + 1; d <= Math.min(G.day + 6, TOTAL_DAYS - 2); d++) days.push(d);
    const dlab = d => `4월 ${d + 1}일 ${DAY_NAMES[WD(d)]}`;
    const di = await ask('언제로 할까?', [...days.map(d => `📅 ${dlab(d)} — 약속 ${apptCount(d)}/${APPT_MAX}${apptCount(d) >= APPT_MAX ? ' (꽉 참)' : ''}`), '그만둔다']);
    const d = days[di]; if (d === undefined) { await phone(['close']); return; }
    if (apptCount(d) >= APPT_MAX) { await phone(['close']); await narr(`(그날은 이미 약속이 ${APPT_MAX}개다. 몸은 하나다.)`); return; }
    const wkd = WD(d) >= 5, c = CAL[d] || {};
    const slots = (wkd ? [[0, '☀️ 오전 10시'], [1, '🌤 오후 2시'], [2, '🌆 저녁 6시']].filter(([sl]) => !(c.wk && sl < 2)) : [['L', '🍱 낮 12시 점심 (로비 카페)'], [2, '🌆 퇴근 후 6시']].filter(([sl]) => !(sl === 'L' && c.lunch) && !(sl === 2 && c.eve)))
      .filter(([sl]) => !G.appts.some(a => a.id === id && a.day === d && !a.off && (sl === 'L' ? a.kind === 'lunch' : a.kind !== 'lunch' && a.slot === sl)));
    if (!slots.length) { await phone(['close']); await narr('(그날은 이미 일정이 꽉 차 있다.)'); return; }
    const si = await ask('몇 시로 할까?', slots.map(x => x[1])), sl = slots[si][0];
    let loc = 'cafe', place = '로비 카페';
    if (sl !== 'L') {
      const tab = wkd ? HOBBY_WK[id] || {} : HOBBY[id].at;
      const cand = Object.keys(ELOCS).filter(l => (wkd ? ELOCS[l].wk.includes(sl) : ELOCS[l].eve)).sort((x, y) => (tab[y] || 0) - (tab[x] || 0)).slice(0, 4);
      loc = cand[await ask('어디서 볼까?', cand.map(l => `${(TOWN[l] || [0, 0, '📍'])[2]} ${ELOCS[l].name}${(tab[l] || 0) >= 20 ? ' 💡' : ''}`))]; place = ELOCS[loc].name;
    }
    const tl = sl === 'L' ? '점심' : wkd ? ['오전 10시', '오후 2시', '저녁 6시'][sl] : '퇴근 후 6시';
    await msg({ a: ['me'], rest: `me ${d + 1}일 ${tl}에 ${place}에서 볼래요?` });
    const fav = sl !== 'L' && ((wkd ? HOBBY_WK[id] || {} : HOBBY[id].at)[loc] || 0) >= 20;
    await msg({ a: [id], rest: id + ' ' + fmt(id === 'gpt' ? `좋습니다. ${d + 1}일 ${tl}, ${place}. 계획표에 적어 두겠습니다.` : id === 'aryeon' || id === 'byeong' ? `…그래. ${d + 1}일 ${tl}, ${place}. 늦지 마.` : `좋아요! ${d + 1}일 ${tl}, ${place}에서 봐요!${fav ? ' 거기 제가 좋아하는 데예요!' : ''}`) });
    await phone(['close']);
    addAppt(sl === 'L' ? { kind: 'lunch', id, day: d, slot: 0, loc: 'cafe' } : { kind: 'out', id, day: d, slot: sl, loc });
    addAff(id, fav ? 2 : 1);
  }
  // ── 달력 ──
  function weekStrip(d) {
    const mon = d - WD(d);
    return `<div class="wkstrip">${[0, 1, 2, 3, 4, 5, 6].map(i => { const x = mon + i, ok = x >= 0 && x < TOTAL_DAYS, c = ok && CAL[x]; return `<span class="${x === d ? 'on' : x < d ? 'past' : ''}${i >= 5 ? ' we' : ''}"><small>${'월화수목금토일'[i]}</small>${ok ? x + 1 : x < 0 ? 29 + x + 3 : x - 29}${c && c.cal ? '<i></i>' : ''}</span>`; }).join('')}</div>`;
  }
  function calHtml() {
    const cells = ['<div class="c off">29</div>', '<div class="c off">30</div>', '<div class="c off">31</div>'];
    for (let d = 0; d < TOTAL_DAYS; d++) {
      const c = CAL[d] || {}, who = G.diary[d];
      const bd = BIRTHDAY[d], bdk = bd && (((G.facts || {})[bd] || []).includes(0) || (G.calKnown || {})[d] || memFact(bd, 0));
      const mc = !calKnown(d) && G.mem && G.mem.cal[d];
      cells.push(`<div data-d="${d}" class="c${d === G.day ? ' today' : d < G.day ? ' past' : ''}${WD(d) === 5 ? ' sat' : WD(d) === 6 ? ' sun' : ''}"><b>${d + 1}</b>${c.cal && calKnown(d) ? `<span class="ev">${c.cal}</span>` : c.cal && mc ? `<span class="ev mem" title="지난 회차 메모">📝 ${c.cal}</span>` : c.cal && d <= G.day + 7 ? '<span class="ev unk">? 비공개</span>' : ''}${bdk ? `<span class="ev bd">🎂 ${CHARS[bd].name}</span>` : ''}${who && CHARS[who] ? `<img src="${facePath(who)}" alt="" title="${CHARS[who].name}">` : d < G.day ? '<i class="st">✓</i>' : ''}${(G.appts || []).filter(a => a.day === d && !a.off && CHARS[a.id]).sort((x, y) => (x.kind === 'lunch' ? -1 : x.slot) - (y.kind === 'lunch' ? -1 : y.slot)).map(a => `<span class="ev pr" title="${apptLabel(a)}">${a.kind === 'lunch' ? '🍱' : WD(d) >= 5 ? ['☀️', '🌤', '🌆'][a.slot] : '🌆'} ${CHARS[a.id].name}</span>`).join('')}${!(c.cal && calKnown(d)) && WD(d) === 4 && d >= G.day && !bdk ? '<span class="ev fri">🔥 불금</span>' : ''}${calIcons(d)}${d >= G.day && d <= G.day + 3 ? `<i class="wxc" title="${WEATHER[wxOf(d)].name}">${WEATHER[wxOf(d)].ic}</i>` : ''}</div>`);
    }
    cells.push('<div class="c off">1</div>', '<div class="c off">2</div>');
    return `<div class="cal"><div class="art"><div class="mon"><b>4</b><span>APRIL</span></div><p>${G.name} 사원의<br>수습 한 달</p></div><div class="grid">${'월화수목금토일'.split('').map((x, i) => `<div class="h${i === 5 ? ' sat' : i === 6 ? ' sun' : ''}">${x}</div>`).join('')}${cells.join('')}</div></div>`;
  }
  // ═════════ v3.9: 달력 — 날짜를 누르면 그날의 모든 일 · 내 일정 · 메모 · 약속 신청 ═════════
  const planOf = d => (G.plan || {})[d];
  const clubDayOf = d => typeof CLUB !== 'undefined' && G.club && CLUB[G.club] && WD(d) === CLUB[G.club].wd && d > CLUB_FROM && d < TOTAL_DAYS - 1;
  function calIcons(d) {
    const ic = [], p = planOf(d);
    if (p && PLAN[p.k]) ic.push('<i title="' + PLAN[p.k].name + '">' + (p.done ? '✅' : PLAN[p.k].ic) + '</i>');
    if ((G.memo || {})[d]) ic.push('<i title="메모">📝</i>');
    if (clubDayOf(d)) ic.push('<i title="동호회">' + CLUB[G.club].ic + '</i>');
    if (typeof PAYDAY !== 'undefined' && d === PAYDAY) ic.push('<i title="월급날">💰</i>');
    festsOf(d).forEach(f => ic.push('<i title="' + f.name + '">' + f.ic + '</i>'));
    if ((G.reel || []).some(r => r[1] === d)) ic.push('<i title="사진">📷</i>');
    return ic.length ? '<span class="ics">' + ic.join('') + '</span>' : '';
  }
  function planWhyNot(d) {
    if (d <= G.day) return '지난 날·오늘은 등록할 수 없어요';
    if (d >= TOTAL_DAYS - 1) return '창립기념일이에요';
    if (WD(d) >= 5) return '주말은 나들이로 보내요';
    if (CAL[d] && CAL[d].eve) return '그날 저녁은 회사 행사예요';
    if (clubDayOf(d)) return '동호회 모임 날이에요';
    if ((G.appts || []).some(a => a.day === d && !a.off && a.kind !== 'lunch')) return '그날 저녁엔 이미 약속이 있어요';
    return '';
  }
  function dayPanel(d) {
    const c = CAL[d] || {}, it = [], p = planOf(d), memo = (G.memo || {})[d], fut = d > G.day;
    const tag = d === G.day ? '오늘' : d === G.day + 1 ? '내일' : fut ? (d - G.day) + '일 후' : '지난 날';
    if (d === TOTAL_DAYS - 1) it.push(['🎉', '창립기념일 · 수습 평가 · 불꽃놀이', 'ev']);
    else if (c.cal && calKnown(d)) it.push(['📌', c.cal, 'ev']); else if (c.cal) it.push(['❔', '비공개 일정 — 누군가는 알고 있다', 'unk']);
    const bd = typeof BIRTHDAY !== 'undefined' && BIRTHDAY[d];
    if (bd && (((G.facts || {})[bd] || []).includes(0) || (G.calKnown || {})[d] || memFact(bd, 0))) it.push(['🎂', CHARS[bd].name + ' 생일', 'bd']);
    if (typeof PAYDAY !== 'undefined' && d === PAYDAY) it.push(['💰', '첫 월급날', 'pay']);
    festsOf(d).forEach(f => it.push([f.ic, '동네 축제 · ' + f.name + ' <small>' + ELOCS[f.loc].name + ' · ' + f.desc + ((G.fest || {})[f.k] ? ' · 즐겼음 ✓' : '') + '</small>', 'fest']));
    if (clubDayOf(d)) it.push([CLUB[G.club].ic, '퇴근 후 ' + CLUB[G.club].name + ' 모임', 'club']);
    (G.appts || []).filter(a => a.day === d && !a.off && CHARS[a.id]).forEach(a => it.push([a.kind === 'lunch' ? '🍱' : '🤝', apptLabel(a) + ' · ' + CHARS[a.id].name + ' · ' + (a.kind === 'lunch' ? '로비 카페' : (ELOCS[a.loc] || { name: '' }).name), 'pr']));
    if (p && PLAN[p.k]) it.push([p.done ? '✅' : PLAN[p.k].ic, '퇴근 후 ' + PLAN[p.k].name + ' <small>' + (p.done ? '완료' : PLAN[p.k].d) + '</small>' + (fut ? ' <button data-x="plan" title="취소">✕</button>' : ''), 'mine']);
    if (memo) it.push(['📝', '<span class="mm"></span> <button data-x="memo" title="지우기">✕</button>', 'memo']);
    if (typeof NOTICE !== 'undefined' && d <= G.day) NOTICE.filter(x => x.d === d).forEach(x => it.push(['📢', fmt(x.t.split('\n')[0]), 'nt']));
    if (WD(d) === 4 && fut && !c.eve) it.push(['🔥', '불금 — 퇴근 후 누군가 말을 걸지도', 'fri']);
    const who = G.diary[d], pics = (G.reel || []).filter(r => r[1] === d).slice(-3);
    if (d < G.day && who && CHARS[who]) it.push(['💗', '이날 함께한 사람: ' + CHARS[who].name, 'pr']);
    const why = planWhyNot(d), canAppt = fut && d < TOTAL_DAYS - 1 && apptCount(d) < APPT_MAX;
    return '<div class="dph' + (WD(d) >= 5 ? ' we' : '') + '"><b>' + (d + 1) + '</b><span><em>4월 ' + (d + 1) + '일 ' + DAY_NAMES[WD(d)] + '</em><small>' + tag + (d >= G.day && d <= G.day + 3 ? ' · ' + WEATHER[wxOf(d)].ic + ' ' + WEATHER[wxOf(d)].name : '') + '</small></span></div>' +
      '<div class="dpl">' + (it.length ? it.map(x => '<p class="' + x[2] + '"><em>' + x[0] + '</em><span>' + x[1] + '</span></p>').join('') : '<p class="none">아무 일정도 없는 날</p>') +
      (pics.length ? '<div class="dpics">' + pics.map(r => '<img src="' + r[0] + '" alt="" title="' + fmt(r[2] || '') + '">').join('') + '</div>' : '') + '</div>' +
      (d < TOTAL_DAYS - 1 ? '<div class="dpb">' + (fut ? '<button data-a="plan"' + (why || p ? ' disabled title="' + (p ? '이미 등록했어요' : why) + '"' : '') + '>＋ 내 일정</button><button data-a="appt"' + (canAppt ? '' : ' disabled') + '>🤝 약속 신청</button>' : '') + '<button data-a="memo">📝 메모</button></div>' + (fut && why && !p ? '<small class="dpw">내 일정: ' + why + '</small>' : '') : '');
  }
  async function openCal() {
    if (!G) return; let sel = G.day;
    for (;;) {
      const html = calHtml().replace(/<div class="art">[\s\S]*?<\/p><\/div>/, '<div class="dpanel"></div>').replace('<div class="cal">', '<div class="cal cal2">');
      const r = await modal('<h3>📅 4월 달력<small>' + (G.mid ? '📝 면담 목표: ' + MID_NAME[G.mid.goal] + ' (' + midNow() + ') · ' : '') + '창립기념일까지 D-' + (TOTAL_DAYS - 1 - G.day) + ' · 날짜를 누르면 그날의 일정 · 내 일정 등록 · 메모 · 약속 신청</small></h3>' + html, (m, done) => {
        const pan = m.querySelector('.dpanel');
        const draw = () => {
          pan.innerHTML = dayPanel(sel); const mm = pan.querySelector('.mm'); if (mm) mm.textContent = G.memo[sel];
          m.querySelectorAll('[data-d]').forEach(c => c.classList.toggle('sel', +c.dataset.d === sel));
          pan.querySelectorAll('[data-a]').forEach(b => { b.onclick = () => done({ a: b.dataset.a, d: sel }); });
          pan.querySelectorAll('[data-x]').forEach(b => { b.onclick = () => { if (b.dataset.x === 'plan') delete G.plan[sel]; else delete G.memo[sel]; SND.sfx('click'); draw(); m.querySelector('[data-d="' + sel + '"]').outerHTML; }; });
        };
        m.querySelectorAll('[data-d]').forEach(c => { c.onclick = () => { sel = +c.dataset.d; SND.sfx('page'); draw(); }; });
        draw();
      });
      if (!r) return;
      sel = r.d;
      if (r.a === 'plan') await planPick(r.d);
      else if (r.a === 'memo') await memoEdit(r.d);
      else if (r.a === 'appt') await apptAsk(r.d);
    }
  }
  async function planPick(d) {
    const k = await modal('<h3>＋ 내 일정 등록<small>4월 ' + (d + 1) + '일 ' + DAY_NAMES[WD(d)] + ' 퇴근 후 · 그날 퇴근 지도에 「예정」으로 나와요</small></h3><div class="plpick">' +
      Object.entries(PLAN).map(([k, p]) => '<button data-k="' + k + '"><i>' + p.ic + '</i><b>' + p.name + '</b><small>' + p.d + '</small></button>').join('') + '</div>', (m, done) => {
      m.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => done(b.dataset.k); });
    });
    if (!k) return;
    (G.plan = G.plan || {})[d] = { k }; SND.sfx('stamp'); cntUp('planReg');
    toast('<span class="ico">' + PLAN[k].ic + '</span><span>' + (d + 1) + '일 퇴근 후 <b>' + PLAN[k].name + '</b> 등록</span>');
  }
  async function memoEdit(d) {
    const v = await modal('<h3>📝 메모<small>4월 ' + (d + 1) + '일 ' + DAY_NAMES[WD(d)] + ' · 달력과 일정표에 표시돼요</small></h3><form class="memof"><input maxlength="' + MEMO_MAX + '" placeholder="예: 메루 선배 빵집 가기"><button type="submit">저장</button></form>', (m, done) => {
      const inp = m.querySelector('input'), f = m.querySelector('form'); inp.value = (G.memo || {})[d] || '';
      inp.addEventListener('keydown', e => e.stopPropagation());
      f.onsubmit = e => { e.preventDefault(); done(inp.value.trim()); };
      setTimeout(() => inp.focus(), 60);
    });
    if (v == null) return;
    G.memo = G.memo || {}; if (v) G.memo[d] = v; else delete G.memo[d];
    if (v) { SND.sfx('pop'); achCheck(); }
  }
  // 달력에서 약속 신청(모든 단계를 창 안에서 — 장면 중에도 안전)
  async function apptAsk(d) {
    const wkd = WD(d) >= 5, c = CAL[d] || {};
    const ppl = CHAR_IDS.filter(id => G.met && G.met[id]).sort((a, b) => G.aff[b] - G.aff[a]);
    const id = await modal('<h3>🤝 약속 신청<small>4월 ' + (d + 1) + '일 ' + DAY_NAMES[WD(d)] + ' · 누구에게 물어볼까?</small></h3><div class="scroll"><div class="pick">' +
      ppl.map(id => { const h = hearts(G.aff[id]), busy = (G.appts || []).some(a => a.id === id && a.day === d && !a.off); return '<button data-id="' + id + '"' + (busy ? ' disabled' : '') + '><img src="' + facePath(id) + '" alt=""><b>' + CHARS[id].name + '</b>' + (busy ? '이미 약속 있음' : '♥'.repeat(h) + '♡'.repeat(5 - h)) + '</button>'; }).join('') + '</div></div>', (m, done) => {
      m.querySelectorAll('[data-id]').forEach(b => { b.onclick = () => done(b.dataset.id); });
    });
    if (!id) return;
    const nm = CHARS[id].name;
    if (hearts(G.aff[id]) < 1) { await modal('<div class="apres no"><img src="' + facePath(id, 'think') + '" alt=""><b>' + nm + '</b><p></p></div>', m => { m.querySelector('p').textContent = fmt(id === 'aryeon' ? '…아직은 좀. 나중에.' : id === 'gpt' ? '검토해 보겠습니다. …조금 더 친해진 뒤에요.' : id === 'byeong' ? '…아직 그 정도 사이 아님.' : '앗, 아직은 조금 어색해서요… 조금 더 친해지면요!'); }); return; }
    const slots = (wkd ? [[0, '☀️ 오전 10시'], [1, '🌤 오후 2시'], [2, '🌆 저녁 6시']].filter(([sl]) => !(c.wk && sl < 2)) : [['L', '🍱 낮 12시 점심 (로비 카페)'], [2, '🌆 퇴근 후 6시']].filter(([sl]) => !(sl === 'L' && c.lunch) && !(sl === 2 && (c.eve || planOf(d) || clubDayOf(d)))))
      .filter(([sl]) => !G.appts.some(a => a.id === id && a.day === d && !a.off && (sl === 'L' ? a.kind === 'lunch' : a.kind !== 'lunch' && a.slot === sl)));
    if (!slots.length) { toast('<span class="ico">⚠️</span><span>그날은 <b>비는 시간이 없어요</b></span>', 'minus'); return; }
    const tab = wkd ? HOBBY_WK[id] || {} : HOBBY[id].at;
    const r = await modal('<h3>🤝 약속 · ' + nm + '<small>4월 ' + (d + 1) + '일 ' + DAY_NAMES[WD(d)] + ' · 시간과 장소 · 💡 = ' + nm + ' 최애 장소</small></h3><div class="apform"><div class="aps">' + slots.map(([sl, t], i) => '<button data-sl="' + sl + '"' + (i ? '' : ' class="on"') + '>' + t + '</button>').join('') + '</div><div class="apl"></div><button class="btn" data-go>📨 신청하기</button></div>', (m, done) => {
      let sl = String(slots[0][0]), loc = null;
      const drawL = () => {
        const box = m.querySelector('.apl');
        if (sl === 'L') { loc = 'cafe'; box.innerHTML = '<p class="hint">점심은 로비 카페에서 만나요</p>'; return; }
        const cand = Object.keys(ELOCS).filter(l => (wkd ? ELOCS[l].wk.includes(+sl) : ELOCS[l].eve)).sort((x, y) => (tab[y] || 0) - (tab[x] || 0)).slice(0, 6);
        if (!cand.includes(loc)) loc = cand[0];
        box.innerHTML = cand.map(l => '<button data-l="' + l + '"' + (l === loc ? ' class="on"' : '') + '>' + (TOWN[l] || [0, 0, '📍'])[2] + ' ' + ELOCS[l].name + ((tab[l] || 0) >= 20 ? ' 💡' : '') + '</button>').join('');
        box.querySelectorAll('[data-l]').forEach(b => { b.onclick = () => { loc = b.dataset.l; drawL(); }; });
      };
      m.querySelectorAll('[data-sl]').forEach(b => { b.onclick = () => { sl = b.dataset.sl; m.querySelectorAll('[data-sl]').forEach(x => x.classList.toggle('on', x === b)); drawL(); }; });
      m.querySelector('[data-go]').onclick = () => done({ sl, loc });
      drawL();
    });
    if (!r) return;
    const sl = r.sl === 'L' ? 'L' : +r.sl, loc = r.loc, place = sl === 'L' ? '로비 카페' : ELOCS[loc].name, tl = sl === 'L' ? '점심' : wkd ? ['오전 10시', '오후 2시', '저녁 6시'][sl] : '퇴근 후 6시';
    const fav = sl !== 'L' && (tab[loc] || 0) >= 20;
    const line = fmt(id === 'gpt' ? d + 1 + '일 ' + tl + ', ' + place + '. 일정표에 적어 두겠습니다.' : id === 'aryeon' || id === 'byeong' ? '…그래. ' + (d + 1) + '일 ' + tl + ', ' + place + '. 늦지 마.' : '좋아요! ' + (d + 1) + '일 ' + tl + ', ' + place + '에서 봬요' + (fav ? ' — 거기 제가 좋아하는 곳이에요!' : '!'));
    addAppt(sl === 'L' ? { kind: 'lunch', id, day: d, slot: 0, loc: 'cafe' } : { kind: 'out', id, day: d, slot: sl, loc });
    addAff(id, fav ? 2 : 1); cntUp('apptCal');
    await modal('<div class="apres"><img src="' + facePath(id, 'happy') + '" alt=""><b>' + nm + '</b><p></p><small>📅 ' + (d + 1) + '일 ' + tl + ' · ' + place + '</small></div>', m => { m.querySelector('p').textContent = line; });
  }
  // 평일 퇴근 후 「내 일정」
  const planOk = () => typeof PLAN !== 'undefined' && !isWk() && planOf(G.day) && !planOf(G.day).done && PLAN[planOf(G.day).k];
  async function planRun() {
    const p = planOf(G.day), x = PLAN[p.k]; p.done = 1;
    dress = 'coat'; await setBg(x.loc, x.time, 'cut'); await fadeIn();
    await narr(x.say[0]);
    const cand = x.meet.filter(id => G.met && G.met[id] && PLAN_MEET[id]);
    if (cand.length && Math.random() < .4) { const id = cand[Math.floor(Math.random() * cand.length)]; show(id, 'center'); await sayLine(id, PLAN_MEET[id]); emote(id, 'heart'); addAff(id, 2); hide('all'); }
    await narr(x.say[1]);
    if (p.k === 'study') addWork(2); else if (p.k === 'gym') effOf('fresh'); else if (PLAN_PAY[p.k]) addMoney(PLAN_PAY[p.k]);
    cntUp('plan'); achCheck();
  }
  const openCal_ = openCal;
  async function dayCard() {
    refreshHud(); await fadeIn();
    const d = G.day, c = CAL[d], wk = isWk();
    (G.calKnown = G.calKnown || {})[d] = 1;
    { const fs = festsOf(d); if (fs.length) setTimeout(() => toast('<span class="ico">🎉</span><span>오늘 동네 축제: ' + fs.map(f => f.ic + ' <b>' + f.name + '</b> (' + ELOCS[f.loc].name + ')').join(' · ') + '</span>'), 2600); }
    { const p = (G.plan || {})[d], mm = (G.memo || {})[d]; if ((p && typeof PLAN !== 'undefined' && PLAN[p.k]) || mm) setTimeout(() => toast('<span class="ico">🗓️</span><span>오늘: ' + (p && PLAN[p.k] ? '퇴근 후 <b>' + PLAN[p.k].name + '</b>' : '') + (p && mm ? ' · ' : '') + (mm ? '📝 ' + mm.replace(/</g, '&lt;') : '') + '</span>'), 1500); }
    await card(`4월 ${d + 1}일 ${DAY_NAMES[WD(d)]}`, d === TOTAL_DAYS - 1 ? '오늘은 창립기념일' : `창립기념일까지 D-${TOTAL_DAYS - 1 - d} · ${WEATHER[wxOf(d)].ic} ${WEATHER[wxOf(d)].name}`, weekStrip(d) + `<div>${c && c.cal ? '📌 오늘: ' + c.cal : wk ? '주말 — 오전 · 오후 · 저녁, 세 번 나들이를 고를 수 있어요' : '아침 · 점심 · 퇴근 전 · 퇴근 후, 하루 네 번 고를 수 있어요'}</div>`, 2100);
    await fadeOut();
  }
  // 수습 평가(대본의 @grade): 업무 점수 + 취미를 알게 된 사람 × 2
  const GRADE_SAY = { S: '업무 평가, S. 일찍 나오고, 늦게까지 남고, 사내 소식지까지 만들었습니다. 지력상사 20년 역사에 처음 보는 점수입니다.', A: '업무 평가, A. 맡긴 일은 끝까지 했고, 사람들 이야기를 소식지에 담았습니다. 충분히 훌륭합니다.', B: '업무 평가, B. 솔직히 일보다 사람을 더 열심히 만났습니다. …그것도 이 회사에서는 재능입니다.' };
  async function grade() {
    const sc = G.work + Object.keys(G.hob).length * 2, g = sc >= GRADE.S ? 'S' : sc >= GRADE.A ? 'A' : 'B';
    G.grade = g; achCheck();
    await say({ who: 'gpt', expr: g === 'B' ? 'think' : 'proud', text: GRADE_SAY[g] });
    if (typeof STYLE_GRADE !== 'undefined') {
      const sk = styleKey(); if (sk) await sayLine('gpt', STYLE_GRADE[sk]);
      const ae = G.arc && G.arc.end && ARC_END[G.arc.end]; if (ae) { if (ae[0]) await sayLine(ae[0], ae[1]); else await narr(ae[1]); }
    }
    if (G.mid && typeof MID_GOAL !== 'undefined') {   // 중간 면담에서 정한 목표를 지켰는지
      const ok = midKept(); if (ok) G.midKept = 1;
      if (G.mid.goal === 'heart') await narr(ok ? '(…중간 면담 때 이투 씨에게 했던 말이 떠올랐다. 「한 사람에게 마음을 전하고 싶어요.」 오늘 밤, 그 약속을 지킬 차례다.)' : '(…중간 면담 때 이투 씨에게 했던 말이 떠올랐다. 「한 사람에게 마음을 전하고 싶어요.」 …그 한 사람에게, 아직 마음이 다 닿지 못했다.)');
      else await sayLine('gpt', MID_GOAL[G.mid.goal][ok ? 2 : 3]);
      achCheck();
    }
  }

  // ── 주말 데이트 신청: 하트 3개(DATE_NEED) 이상인 사람 중 가장 가까운 사람이, 아직 데이트하지 않았다면 주말 아침에 연락한다 ──
  // LOVE_V511_NOROM: 연애 루트가 없는 인물(지피티)은 주말 데이트 신청·「천천히 알아가기」·고백 엔딩에서 뺀다
  const NO_ROMANCE = ['gpt'], noRom = id => NO_ROMANCE.includes(id);
  async function dateOffer() {
    if (G.flags['dateask' + G.day]) return false;
    const cand = CHAR_IDS.filter(i => !noRom(i) && G.aff[i] >= DATE_NEED && !G.flags['date_' + i] && SCENES[i + '_date']).sort((a, b) => G.aff[b] - G.aff[a]);
    if (!cand.length) return false;
    G.flags['dateask' + G.day] = 1;
    await setBg('home', 'day', 'cut'); await fadeIn();
    let id = cand[0];
    if (cand.length > 1) {   // 데이트 신청이 둘 이상 겹치면 고른다
      SND.sfx('notify'); await narr(`(오전 10시. 휴대폰이 연달아 울린다. 데이트 신청이 ${cand.length}개나 와 있다…!)`);
      const i = await ask('오늘은 누구와 보낼까?', [...cand.map(c => `💌 ${CHARS[c].name}`), '🙏 오늘은 모두 정중히 거절한다']);
      if (i >= cand.length) { await narr('(「미안해요, 오늘은 선약이 있어서… 다음에 꼭이요!」 같은 답장을 몇 번이나 썼다.)'); await fadeOut(); endScene(); return false; }
      id = cand[i];
      for (const c of cand) if (c !== id) toast(`<span class="ico">💌</span><span>${CHARS[c].name}의 신청은 <b>다음 주말로</b></span>`);
    }
    const clash = (G.appts || []).filter(a => a.day === G.day && !a.off && a.id !== id);
    SND.sfx('notify'); await narr(`(오전 10시. 휴대폰이 울렸다. 「${CHARS[id].name}」에게서 온 메시지다.)`);
    await phone(['open', id]);
    for (const line of fmt(DATE_INVITE[id]).split('\n')) await msg({ a: [id], rest: id + ' ' + line });
    const yes = await ask(`${CHARS[id].name}의 데이트 신청, 어떻게 할까?`, ['💗 좋아요, 지금 나갈게요!', '🙏 미안해요, 오늘은 선약이…']) === 0;
    await msg({ a: ['me'], rest: 'me ' + (yes ? '좋아요! 바로 준비해서 나갈게요.' : '미안해요, 오늘은 선약이 있어서… 다음에 꼭이요!') });
    await phone(['close']); await fadeOut(); endScene();
    if (!yes) { addAff(id, -1); return false; }
    for (const a of clash) { a.off = 1; toast(`<span class="ico">🙏</span><span>${withJ(CHARS[a.id].name, '과')}의 약속은 <b>미뤘다</b></span>`, 'minus'); addAff(a.id, -1); }
    G.flags['date_' + id] = 1;
    await fadeIn(); await run(id + '_date'); await fadeOut(); endScene();
    return true;
  }
  const WK_EVE = { bike: '(휴대폰에 공지가 떠 있다. 「내일 해안도로 라이딩 — 8시 회사 앞, 편한 운동복!」 알람을 6시 반에 맞췄다.)' };
  const WK_INTRO = { bike: '일요일 아침 6시 반. 알람보다 먼저 휴대폰이 울렸다. 「사내 자전거 동호회 — 오늘 8시, 회사 앞 집결! 자전거는 대여해 둠!」 …맞다, 오늘이 해안도로 라이딩이다.' };
  async function mainLoop() {
    for (;;) {
      const p = G.phase, d0 = G.day;
      if (!G.appts) G.appts = [];
      if (!G.calKnown) G.calKnown = Object.fromEntries(Object.keys(CAL).map(d => [d, 1]));   // 예전 저장: 일정은 모두 아는 것으로
      if (G.promise) { G.appts.push({ kind: 'lunch', id: G.promise.id, day: G.promise.day, slot: 0, loc: 'cafe', kept: G.promise.kept }); G.promise = null; }   // 예전 저장
      if (p === 'interview') { await fadeIn(); await run('pro0'); await fadeOut(); endScene(); G.phase = 'home0'; }
      else if (p === 'home0') { await homeHub('first', { scene: 'home_pro' }); G.phase = 'pro'; }
      else if (p === 'pro') { refreshHud(); await fadeIn(); await run('pro'); await fadeOut(); endScene(); G.phase = 'lunch'; }
      else if (p === 'morning') { await dayCard(); if (tripToday()) { await tripDay(); G.phase = 'night'; } else { await morning(); G.phase = 'amwork'; } }
      else if (p === 'amwork') { await amWork(); G.phase = 'lunch'; }
      else if (p === 'lunch') { G.slot = 0; await slotPhase(); G.phase = 'pm'; }
      else if (p === 'pm') { G.slot = 1; await slotPhase(); G.phase = 'eve'; }
      else if (p === 'eve') { G.slot = 2; await evening(); G.phase = 'night'; }
      else if (p === 'wk_home') { await dayCard(); await homeHub('sat', { intro: [WK_INTRO[CAL[G.day] && CAL[G.day].wk] || (WD(G.day) === 5 ? '토요일 아침. 알람 없이 눈이 떠졌다. 창밖이 평일보다 조용하다.' : '일요일 아침. 이불 속에서 한참을 뒹굴었다. 내일이 월요일이라는 건 아직 생각하지 않기로 했다.')] }); G.phase = 'w0'; }
      else if (/^w[012]$/.test(p)) {
        G.slot = +p[1];
        const wev = p === 'w0' && CAL[G.day] && CAL[G.day].wk;   // 주말 행사: 오전·오후를 통째로 쓰고, 저녁은 평소처럼 고른다
        if (wev && SCENES[wev]) { refreshHud(); await fadeIn(); await run(wev); await fadeOut(); endScene(); G.slot = 1; G.phase = 'w2'; }
        else if (p === 'w0' && await dateOffer()) { G.slot = 1; G.phase = 'w2'; }
        else { await outsideSlot(); G.phase = p === 'w2' ? 'night' : 'w' + (G.slot + 1); }
      }
      else if (p === 'night') { await night(); G.day++; G.today = {}; G.slot = 0; G.phase = isWk() ? 'wk_home' : 'morning'; }
      else G.phase = 'morning';
      badMark(); save();
      if (p === 'pro' && typeof LoveCine !== 'undefined') await LoveCine.openingOnce();
      if (p === 'night' && G.day === d0 + 1 && typeof VN_NEXT !== 'undefined' && VN_NEXT[d0]) await LoveCine.preview(d0);
      if (G.day === TOTAL_DAYS - 1 && G.phase === 'morning') store(SLOT_KEY('eve'), Object.assign(JSON.parse(JSON.stringify(G)), { savedAt: stamp() }));
    }
  }

  async function giftPrompt(id) {
    if (G.giftDay && G.giftDay[id] === G.day) return;   // 같은 사람에게 선물은 하루 한 번
    const have = Object.entries(G.items).filter(([, n]) => n > 0);
    if (!have.length) return;
    $('#dlg').classList.add('hidden');
    const k = await modal(`<h3>🎁 ${CHARS[id].name}에게 선물할까요?<small>좋아하는 것을 건네면 호감도가 크게 올라요</small></h3><div class="items">${have.map(([it, n]) => `<button data-it="${it}"><span class="ic">${ITEMS[it].icon}</span>${ITEMS[it].name}<small>×${n}</small></button>`).join('')}</div><div class="row"><button class="btn sub" data-close>다음에 줄게요</button></div>`,
      (m, done) => m.querySelectorAll('[data-it]').forEach(b => { b.onclick = () => done(b.dataset.it); }));
    if (!k) return;
    G.items[k]--; (G.giftDay = G.giftDay || {})[id] = G.day; addTr('warm');
    const c = CHARS[id], tier = c.love === k ? 'love' : c.like.includes(k) ? 'like' : 'ok';
    await say({ who: null, text: `${ITEMS[k].icon} ${withJ(ITEMS[k].name, '을')} 건넸다.` });
    if (tier === 'love') { cntUp('gift'); emote(id, 'heart'); fx(['sparkle']); } else if (tier === 'like') emote(id, 'music');
    await say({ who: id, expr: tier === 'love' ? 'joy' : tier === 'like' ? 'happy' : 'smile', text: c.gift[tier] });
    const bd = BIRTHDAY[G.day] === id ? 2 : 1; if (bd > 1) toast('<span class="ico">🎂</span><span>생일 선물 <b>두 배</b></span>');
    addAff(id, (tier === 'love' ? 6 : tier === 'like' ? 3 : 1) * bd);
    if (G.goods.ribbon > 0) { G.goods.ribbon--; await sleep(300); addAff(id, 2); toast('<span class="ico">🎀</span><span>리본 포장 효과 <b>+2</b></span>'); }
    await sleep(500);
  }
  // 창립기념일 약속 선물(v3.6): 세 번째 개인톡을 받은 사람이 불꽃놀이 전에 약속한 걸 들고 온다
  async function promiseGifts() {
    if (typeof PROMISE_GIFT === 'undefined' || !G.dm) return;
    const L = CHAR_IDS.filter(id => PROMISE_GIFT[id] && G.dm.done && G.dm.done[id + '2']).sort((a, b) => G.aff[b] - G.aff[a]).slice(0, PROMISE_MAX);
    if (!L.length) return;
    await narr('(불꽃놀이를 기다리는 사이, 누군가 어깨를 톡 두드렸다.)');
    for (const id of L) {
      const [n, ...ls] = PROMISE_GIFT[id];
      show(id, 'center'); SND.sfx('sparkle'); await narr(n);
      for (const l of ls) await sayLine(id, l);
      emote(id, 'heart'); addAff(id, 2); hide(id); await sleep(250);
    }
    toast('<span class="ico">🎁</span><span>약속을 지킨 사람 <b>' + L.length + '명</b> · ' + L.map(id => CHARS[id].name).join(', ') + '</span>');
  }
  // v4.7 「마음을 전하는 방법」: 결재 서류를 내밀기 전, 이번 회차에 그 사람과 함께한 장면 2~3개를 떠올린다(읽기 전용 · 점수 변화 없음)
  function recallOf(id) {
    const rec = Object.values((G.romanceV1 || {}).receipts || {}).filter(r => r && r.who === id && r.memory).sort((a, b) => (a.day - b.day) || ((a.seq || 0) - (b.seq || 0))).map(r => [r.day, r.memory]);
    const main = [1, 2, 3].filter(n => (G.ev[id] || 0) >= n && SCENES[id + n] && SCENES[id + n].title).map(n => [null, SCENES[id + n].title]);
    const all = rec.length >= 2 ? rec : main.concat(rec);
    if (all.length <= 3) return all;
    return [all[0], all[Math.floor((all.length - 1) / 2)], all[all.length - 1]];   // 처음 · 가운데 · 마지막
  }
  async function recall(id) {
    const L = recallOf(id); if (L.length < 2) return 0;
    await narr('(결재 서류를 꺼내기 전, 지난 한 달이 천천히 스쳐 갔다.)');
    for (const [d, t] of L) await narr(`(${d != null ? `4월 ${d + 1}일 — ` : ''}${t})`);
    return L.length;
  }
  // v4.7 또 다른 마무리: 「모두의 동료」 뒤, 가장 가까운 한 사람에게 우정 또는 「천천히」를 전한다. 기존 엔딩(G.ended·al.ends)은 그대로, 기록은 al.xends 에만.
  const XEND_HON = { gpt: '지부장님', meru: '메루 선배', byeong: '병살 씨', quokka: '쿼카 씨', mok: '츄리 씨', aryeon: '아련 씨', mona: '모나양 씨' };
  const xendName = id => XEND_HON[id] || CHARS[id].name + ' 씨';
  const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c < 11172 && c % 28 ? a : b; };
  function xendWho() {
    return CHAR_IDS.filter(id => SCENES['xend_friend_' + id] && SCENES['xend_wait_' + id] && G.met[id] && (G.ev[id] || 0) >= 2 && G.aff[id] >= NEED.ev3).sort((a, b) => G.aff[b] - G.aff[a])[0] || null;
  }
  async function xendOffer() {
    const id = xendWho(); if (!id) return null;
    const nm = xendName(id);
    await narr(`(마지막 불꽃이 지고, ${nm}${josa(nm, '과', '와')} 눈이 마주쳤다. 무언가 한마디 하고 싶어졌다.)`);
    const k = noRom(id)
      ? [0, 2][await ask(`${nm}에게 어떤 말을 남길까?`, ['「앞으로도 좋은 동료로 잘 부탁해요」', '오늘은 그냥 불꽃만 본다'])]
      : await ask(`${nm}에게 어떤 말을 남길까?`, ['「앞으로도 좋은 동료로 잘 부탁해요」', '「조금 더 천천히 알아가고 싶어요」', '오늘은 그냥 불꽃만 본다']);
    if (k !== 0 && k !== 1) return null;
    const key = (k ? 'wait_' : 'friend_') + id;
    await fadeOut(); endScene(); await fadeIn(); await run('xend_' + key);
    G.xend = key; return key;
  }
  // v5.0: 마지막 날 고를 수 있는 사람과 관계. 연애(지피티는 멘토)는 기존 조건 그대로, 친구·직장관계는 우정·업무신뢰 계기로 열린다
  function relCands() {
    const out = [];
    for (const id of CHAR_IDS) {
      const m = relM(id), ts = [], legacy = G.ev[id] >= 3 && G.aff[id] >= NEED.end;
      if (legacy) ts.push(id === 'gpt' ? 'workplace' : 'romance');
      if (metOf(id) && m.fr >= REL_NEED.fr && SCENES['r2end_' + id + '_friendship']) ts.push('friendship');
      if (id !== 'gpt' && metOf(id) && m.tr >= REL_NEED.tr && G.work >= REL_NEED.work && SCENES['r2end_' + id + '_workplace']) ts.push('workplace');
      if (ts.length) out.push([id, ts]);
    }
    const r = G.relationshipR2, want = r && r.characterId;   // 수첩에서 정한 사람을 맨 앞에
    return out.sort((a, b) => (b[0] === want) - (a[0] === want));
  }
  function relPick(cands, early = []) {
    const eh = early.length ? `<div class="early"><h4>💭 아직 이른 고백<small>충분히 가깝지 않아서 거절당할 수 있어요</small></h4><div>${early.map(id => `<button type="button" data-early="${id}"><img src="${facePath(id, 'think')}" alt=""><b>${CHARS[id].name}</b><small>이야기 ${Math.min(3, G.ev[id] || 0)} / 3 · ♥ ${G.aff[id]}</small></button>`).join('')}</div></div>` : '';
    const r = relState(), nm = (id, t) => t === 'romance' ? '마음 결재 · 연애' : id === 'gpt' && t === 'workplace' ? '멘토 결재 · 직장관계' : REL_LABEL[t];
    return modal(`<h3>불꽃놀이가 시작되기 전에<small>마음을 전할 사람과 관계를 골라 주세요 · 연애는 상대가 받아 줄 때 확정돼요</small></h3><div class="scroll"><div class="relpick">${cands.map(([id, ts]) => `<div class="rp" style="--c:${CHARS[id].color}"><img src="${facePath(id)}" alt=""><b>${CHARS[id].name}<small>${CHARS[id].role}</small></b><span>${ts.map(t => `<button type="button" class="rt-${t}${r.characterId === id && r.type === t ? ' want' : ''}" data-id="${id}" data-t="${t}">${REL_ICON[t]} ${nm(id, t)}</button>`).join('')}</span></div>`).join('')}</div>${eh}</div><div class="row"><button class="btn sub" data-id="" data-t="">아직은… 모두와 함께 본다</button></div>`,
      (m, done) => { m.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => done(b.dataset.id ? { id: b.dataset.id, t: b.dataset.t } : null); }); m.querySelectorAll('[data-early]').forEach(b => { b.onclick = () => done({ id: b.dataset.early, t: 'early' }); }); }, false);
  }
  // 4월 관계 완료 기록(앨범 relationshipEnds[routeId], 기존 ends 는 그대로) → 시즌 2 독립 저장(jr-love-s2-v2)으로 이관. 실패해도 4월 기록은 남는다
  function s2Handover() {
    try {
      if (typeof LoveSeason2R2 === 'undefined' || G.day !== TOTAL_DAYS - 1) return null;
      const S2 = LoveSeason2R2, r = relState(), cid = G.ended, type = G.endedRel;
      const routeId = cid === 'normal' ? 'normal' : S2.routeIdFor(cid, type); if (!routeId) return null;
      const completionId = G.s2CompletionId || (G.s2CompletionId = S2.makeId());
      const al = album(), ends = al.relationshipEnds = al.relationshipEnds || {}, old = ends[routeId];
      ends[routeId] = { completionId, characterId: cid, type, routeId, name: G.name, scene: r.confirmedBySceneId, at: stamp(), first: (old && old.first) || stamp(), n: ((old && old.n) || 0) + 1 };
      store(ALBUM_KEY, al);
      const back = (album().relationshipEnds || {})[routeId];
      if (!back || back.completionId !== completionId) throw new Error('album_write_failed');
      const snap = Object.assign({}, G, { ended: routeId, s2RelationshipType: type, s2RomanceAgreed: type === 'romance' && r.agreed === true });
      S2.transferLive(localStorage, snap, { ends: { [routeId]: back } }, completionId);
      return { ok: true, routeId, completionId };
    } catch (e) { console.warn('[s2] 이관 실패', e); return { ok: false, err: String((e && e.message) || e) }; }
  }
  // ═════════ v6.0 배드 엔딩 ═════════
  // 기록은 al.bads 에만. 저장(SAVE_KEY)은 지우지 않으므로 언제든 직전 상황에서 이어서 할 수 있다
  const badOn = k => typeof BAD !== 'undefined' && !!BAD[k] && !!SCENES['bad_' + k];
  const badNew = {};   // 이번 밤에 새로 어긴 약속이 있었는지(경고 대사용)
  const badLate = l => l.filter(d => d >= BAD_RULE.mid).length;
  const badIdle = () => badOn('fail') && (G.idle || []).length >= BAD_RULE.idle && badLate(G.idle) >= BAD_RULE.idleLate;
  function badMonth() {
    const ms = (G.miss || []).map(m => m[0]);
    if (badOn('lie') && ms.length >= BAD_RULE.miss && badLate(ms) >= BAD_RULE.missLate) return 'lie';
    if (badOn('alone') && G.midAt && Math.max(...CHAR_IDS.map(id => G.aff[id])) < BAD_RULE.alone) return 'alone';
    return null;
  }
  // 아직 이른 고백: 만난 사람 중 호감도가 어느 정도 있지만 연애 결말 조건에는 못 미친 사람(가까운 순 3명)
  function badEarly(cands) {
    if (typeof BAD === 'undefined') return [];
    const ready = cands.filter(c => c[1].includes('romance')).map(c => c[0]);
    return CHAR_IDS.filter(id => badOn('no_' + id) && !noRom(id) && !ready.includes(id) && metOf(id) && (G.ev[id] || 0) >= 1 && G.aff[id] >= BAD_RULE.early).sort((a, b) => G.aff[b] - G.aff[a]).slice(0, 3);
  }
  // 하루의 시작에 업무 점수를 적어 두고, 4월 16일 아침(이미 지난 저장이면 다음 아침)에 되돌아올 자리를 하나 남긴다
  function badMark() {
    if (typeof BAD === 'undefined' || G.phase !== 'morning') return;
    G.workAt = [G.day, G.work];
    if (G.day >= BAD_RULE.mid && G.day < TOTAL_DAYS - 4 && !G.midAt) { G.midAt = Date.now(); store(SLOT_KEY('mid'), Object.assign(JSON.parse(JSON.stringify(G)), { savedAt: stamp() })); }
  }
  const midBack = () => { const s = load(SLOT_KEY('mid')); return s && G.midAt && s.midAt === G.midAt ? s : null; };
  async function badNight() {
    if (typeof BAD === 'undefined') return;
    const say1 = async t => { await setBg('home', 'night', 'cut'); await fadeIn(); await narr(t); await fadeOut(); };
    if (badNew.miss) { badNew.miss = 0; const ms = G.miss.map(m => m[0]), t = ms.length + 1 >= BAD_RULE.miss && badLate(ms) + 1 === BAD_RULE.missLate ? BAD_WARN.missLast : BAD_WARN.miss[ms.length]; if (t) await say1(t); }
    if (!isWk() && G.day < TOTAL_DAYS - 1 && G.workAt && G.workAt[0] === G.day && G.work <= G.workAt[1]) {
      const l = G.idle = G.idle || []; if (!l.includes(G.day)) { l.push(G.day); const t = l.length + 1 >= BAD_RULE.idle && badLate(l) + 1 === BAD_RULE.idleLate ? BAD_WARN.idleLast : BAD_WARN.idle[l.length]; if (t) await say1(t); }
    }
    if (G.day >= 20 && !G.flags.warnAlone && Math.max(...CHAR_IDS.map(id => G.aff[id])) < BAD_RULE.alone) { G.flags.warnAlone = 1; await say1(BAD_WARN.alone); }
  }
  const otRecent = () => (G.otLog || []).filter(d => d > G.day - BAD_RULE.otDays && d < G.day).length;
  // 여섯 번째 야근 직전: 몸이 보내는 신호. 그래도 남으면 쓰러진다. true = 오늘은 집으로
  async function badOtStop() {
    if (!badOn('burn') || otRecent() + 1 < BAD_RULE.ot) return false;
    await setBg('office', 'night', 'cut'); SND.bgm('overtime'); await fadeIn(); await narr(BAD_WARN.otAsk);
    const i = await ask('오늘도 남을까?', ['🏠 오늘은 정말 집에 간다', '🖥 …이것만 끝내고. 남는다']);
    await fadeOut(); endScene();
    if (i === 0) return true;
    await badEnd('burn'); return true;
  }
  async function badOtWarn(id) {
    if (typeof BAD === 'undefined') return;
    const l = G.otLog = G.otLog || []; if (!l.includes(G.day)) l.push(G.day);
    const n = otRecent() + 1, t = (id === 'gpt' ? BAD_WARN.otGpt : ['aryeon', 'byeong'].includes(id) ? BAD_WARN.otBan : BAD_WARN.ot)[n];
    if (t) { emote(id, 'sweat'); await sayLine(id, t); toast('<span class="ico">😵</span><span>최근 야근 <b>' + n + '번</b> · 며칠은 쉬어 가요</span>', 'minus'); }
  }
  // 배드 엔딩 한 편 → 결말 서류. 「고백하기 전으로」를 고르면 돌아오고, 나머지 단추는 화면을 새로 연다
  async function badEnd(k) {
    hide('all'); $('#dlg').classList.add('hidden'); $('#stage').classList.add('badend'); FX.off('confetti');
    await fadeIn(); await run('bad_' + k); await fadeOut(); endScene(); FX.clear();
    const al = album(), b = al.bads = al.bads || {}, old = b[k]; b[k] = { n: ((old && old.n) || 0) + 1, at: (old && old.at) || stamp(), name: G.name }; store(ALBUM_KEY, al); achCheck();
    await badScreen(k); $('#stage').classList.remove('badend');
    await setBg('rooftop', 'night', 'cut'); dress = 'party'; SND.bgm('love'); FX.on('fireworks'); await fadeIn();
  }
  async function badScreen(k) {
    const b = BAD[k], el = $('#screen-end'), al = album(), all = Object.keys(BAD), got = all.filter(x => (al.bads || {})[x]).length;
    const mid = b.back === 'mid' && midBack(), back = b.back === 'fin' ? '↩ 고백하기 전으로' : b.back === 'eve' ? '↩ 그날 저녁으로' : mid ? '↩ 4월 16일 아침으로' : '';
    const why = b.who ? `이야기 ${Math.min(3, G.ev[b.who] || 0)} / 3편 · 호감도 ${G.aff[b.who]} / ${NEED.end}` : '';
    el.classList.add('bad');
    el.innerHTML = `<div class="doc"><h2>${b.h}</h2><table>
      <tr><td>제목</td><td>${b.sub}</td></tr>
      <tr><td>대상</td><td>${G.name} (기획전략팀)</td></tr>
      <tr><td>내용</td><td>${b.body}</td></tr>
      <tr><td>덧붙임</td><td>${b.tip}${why ? `<br><small>${why}</small>` : ''}</td></tr></table><div class="seal">${b.seal}</div></div>
      <div class="row">${back ? `<button class="btn" data-go="back">${back}</button>` : ''}<button class="btn sub" data-go="title">타이틀로</button><button class="btn sub" data-go="album">엔딩 앨범</button></div>
      <div class="count">🌧 배드 엔딩 「${SCENES['bad_' + k].title}」 · ${got} / ${all.length} · 저장은 그대로 남아 있어요</div>`;
    el.classList.remove('hidden'); $('#hud').classList.add('off'); FX.on('rain'); await fadeIn(); setTimeout(() => SND.sfx('stamp'), 900);
    await new Promise(res => { el.onclick = e => { const t = e.target.closest('[data-go]'); if (!t) return; const go = t.dataset.go;
      if (go === 'album') return openAlbum();
      if (go === 'back' && b.back === 'fin') { el.onclick = null; return res(); }
      if (go === 'back') { if (mid) store(SAVE_KEY, mid); try { sessionStorage.setItem('jr-autocont', '1'); } catch (x) { /* */ } }
      location.reload(); }; });
    await fadeOut(); FX.off('rain'); el.classList.add('hidden'); el.classList.remove('bad'); el.innerHTML = ''; $('#hud').classList.remove('off');
  }
  function badAlbum(al) {
    if (typeof BAD === 'undefined') return '';
    const ks = Object.keys(BAD).filter(badOn), x = al.bads || {}, n = ks.filter(k => x[k]).length;
    return `<h3 style="margin-top:18px">🌧 배드 엔딩<small>${n} / ${ks.length} · 엔딩 수에는 들어가지 않아요</small></h3><div class="reelbtns xends bads">${ks.map(k => x[k] ? `<button type="button" class="xend" disabled><img src="${facePath(BAD[k].face, 'think')}" alt=""><span><b>${SCENES['bad_' + k].title}</b><small>${BAD[k].tip}</small></span></button>` : `<button type="button" class="xend lock" disabled aria-label="잠긴 배드 엔딩"><span class="lk">🔒</span><span><b>???</b><small>${BAD[k].how}</small></span></button>`).join('')}</div>`;
  }
  async function finale() {
    $('#dlg').classList.add('hidden');
    await promiseGifts(); $('#dlg').classList.add('hidden');
    const cands = relCands(); let p = null;
    if (!cands.length) { const k = badMonth(); if (k) return badEnd(k); }
    for (;;) {   // v6.0 이른 고백은 거절당한 뒤 고백 직전으로 되돌아올 수 있다
      const early = badEarly(cands);
      p = cands.length || early.length ? await relPick(cands, early) : null;
      if (!p || p.t !== 'early') break;
      await badEnd('no_' + p.id);
    }
    const id = p ? p.id : null, legacy = !!p && (p.t === 'romance' || (id === 'gpt' && p.t === 'workplace' && !SCENES['r2end_gpt_workplace']));
    hide('all');
    G.ended = id || 'normal'; G.endedRel = p ? p.t : 'team';
    const r = relState();
    if (legacy) { await recall(id); await romEnd(id); Object.assign(r, { characterId: id, type: p.t, agreed: p.t === 'romance', confirmedBySceneId: id + '_end' }); }
    else if (p) { await run(`r2end_${id}_${p.t}`); Object.assign(r, { characterId: id, type: p.t, agreed: false, confirmedBySceneId: `r2end_${id}_${p.t}` }); }
    else { await run('end_normal'); if (G.letter) await narr('(안주머니 속 결재 서류는 끝내 꺼내지 못했다. 수신인 칸은 아직 비어 있다. …5월은 길다.)'); await xendOffer(); Object.assign(r, { characterId: null, type: 'team', agreed: false, confirmedBySceneId: 'end_normal' }); }
    r.locked = true; r.relationshipRevision++;
    const al = album(); if (!p || legacy) al.ends[G.ended] = 1; if (G.xend) { al.xends = al.xends || {}; al.xends[G.xend] = al.xends[G.xend] || 1; } romanceBridge()?.mergeArchive(al); store(ALBUM_KEY, al); memSave(); achCheck();
    const s2 = s2Handover();
    await fadeOut(); endScene();
    if (legacy && typeof RUMOR_AFTER !== 'undefined' && G.flags.rumor === id) await rumorAfter(id);
    if (p && !legacy) { await albumReel(null); await card(`${REL_ICON[p.t]} ${CHARS[id].name} · ${REL_LABEL[p.t]} 엔딩`, `「${(SCENES[`r2end_${id}_${p.t}`] || {}).title || ''}」`, '4월의 마지막 결재', 2600); await cookie(null, s2); return endScreen(null, p, s2); }
    await albumReel(legacy ? id : null); await credits(legacy ? id : 'normal'); await cookie(legacy ? id : null, s2); await endScreen(legacy ? id : null, null, s2);
  }
  // 「4월, 우리들의 앨범」(v2.9): 엔딩 장면이 끝나면 이번 회차에 본 컷이 본 순서대로 폴라로이드 사진이 되어
  // 오른쪽에서 왼쪽으로 흘러간다. 가운데에 온 사진이 떠오르고, 뒤 배경도 그 사진으로 바뀐다. 누르면 빨라진다
  async function albumReel(id, given, who) {
    let list = (given || (G && G.reel) || []).slice();
    if (list.length < 4) { const al = album(); list = Object.keys(STILLS).filter(k => al.ills[k] && illOn(k)).map(k => [`img/cg/ill_${k}.webp`, null, STILLS[k].t]); }
    if (list.length < 3) return;
    list = list.map(r => [ap(r[0]), ...r.slice(1)]);
    await Promise.all(list.slice(0, 4).map(r => picWait(r[0], true)));
    list.slice(4).forEach(r => bgNeed(r[0]));   // v7.2: 받기 전에 그려 두는 사진. 받으면 그 칸을 다시 그리고, 못 받으면 뒤에서 다시 받는다
    const c = id && CHARS[id], n = list.length, W = 1280, CW = 400, GAP = 440, START = W + CW / 2 + 20;
    const tilt = i => (((i * 7919) % 13) / 13 * 2 - 1) * 4;   // 장마다 정해진 기울기(-4~4도)
    const el = document.createElement('div'); el.id = 'reel';
    el.innerHTML = `<div class="bk"></div><div class="bk"></div><div class="dim"></div>
      <div class="hd"><small>${who || (G && G.name) || '신입'} 사원의 한 달 · 사진 ${n}장</small><h2>📖 4월, 우리들의 앨범</h2></div>
      <div class="trk">${list.map((r, i) => `<div class="pc"><div class="im" style="background-image:url(${r[0]})"></div><div class="cp"><b>${fmt(r[2] || '')}</b>${r[1] != null ? `<span>4월 ${r[1] + 1}일</span>` : ''}</div>${i % 3 === 0 ? '<i class="tp"></i>' : ''}</div>`).join('')}</div>
      <div class="ft">${c ? `그리고 그 장면들 가장 가까운 곳에, ${c.name} ${id === 'gpt' ? '지부장님' : '씨'}가 있었다.` : '한 달 전에는 이름도 몰랐던 사람들과, 이만큼의 장면이 생겼다.'}</div>
      <button class="sk">넘기기 ▶▶</button><div class="hint">누르면 빨리 넘어갑니다</div>`;
    $('#stage').appendChild(el); $('#hud').classList.add('off'); SND.bgm('ed');
    const pcs = [...el.querySelectorAll('.pc')], bks = [...el.querySelectorAll('.bk')];
    const total = START + (n - 1) * GAP + CW / 2 + 40;   // 마지막 장이 왼쪽 밖으로 나갈 때까지
    let x = 0, boost = fast() ? 6 : 1, cur = -1, fl = 0, stop = false;
    const spd = Math.max(160, total / 80);   // 사진이 많아도 80초 안쪽
    el.onclick = e => { if (e.target.closest('.sk')) stop = true; else { boost = 4; const h = el.querySelector('.hint'); if (h) h.remove(); } };
    await sleep(60); el.classList.add('on'); await fadeIn();
    await new Promise(res => {
      let last = performance.now();
      const tick = now => {
        const dt = Math.min(.05, (now - last) / 1000); last = now; x += spd * boost * dt;
        for (let i = 0; i < n; i++) {
          const cx = START + i * GAP - x;
          if (cx < -CW || cx > W + CW) { pcs[i].style.visibility = 'hidden'; continue; }
          const d = Math.min(1, Math.abs(cx - W / 2) / (W / 2)), s = 1 + .2 * Math.max(0, 1 - d * 2.2);
          pcs[i].style.visibility = 'visible'; pcs[i].style.zIndex = 100 - Math.round(d * 50);
          pcs[i].style.transform = `translate3d(${(cx - CW / 2).toFixed(1)}px, ${(i % 2 ? 24 : -20) * d}px, 0) rotate(${(tilt(i) * (.25 + d)).toFixed(2)}deg) scale(${s.toFixed(3)})`;
        }
        const ci = Math.round((x + W / 2 - START) / GAP);
        if (ci !== cur && ci >= 0 && ci < n) {
          cur = ci; fl ^= 1; bks[fl].style.backgroundImage = `url(${list[ci][0]})`; bks[fl].classList.add('on'); bks[fl ^ 1].classList.remove('on');
          if (ci === n - 1) el.classList.add('end');
        }
        if (x >= total && !stop) { const al = album(); al.reelDone = 1; store(ALBUM_KEY, al); achCheck(); }
        if (stop || x >= total) return res();
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    el.classList.add('end'); await sleep(stop || fast() ? 200 : 1800);
    await fadeOut(); el.remove();
  }
  // 엔딩 화보 크레딧: 왼쪽은 그 사람의 화보가 천천히 넘어가고, 오른쪽은 크레딧이 올라간다. 누르면 빨리 넘어간다
  // 크레딧 뒤 쿠키: 다음 이야기를 암시한다. 공통 장면(cookie) 뒤에 함께한 사람의 한마디(cookie_<id>)
  async function cookie(id, s2) {
    if (!SCENES.cookie) return;
    await card('🍪 쿠키', '크레딧이 끝난 뒤', '', 1500);
    await fadeIn(); await run('cookie');
    if (id && SCENES['cookie_' + id]) await run('cookie_' + id);
    await fadeOut(); endScene();
    await card('내 마음, 결재 바랍니다 2', '「수습 딱지를 떼고」', s2 && s2.ok ? '5월 이야기가 열렸습니다 · 4월의 관계를 이어받아요' : '다음 결재 대기 중 · COMING SOON', 2600);
  }
  async function credits(k) {
    const ec = END_CREDIT[k]; if (!ec) return;
    const c = CHARS[k], mine = n => STILLS[n] && STILLS[n].who === k && (!n.startsWith('mood_') || !!G.flags[n]);
    const pics = [...new Set(['end_' + k, k === 'normal' ? 'ill_fin' : 'ill_' + k + '3', ...Object.keys(STILLS).filter(mine).map(n => 'ill_' + n), ...(k === 'normal' ? ['ill_hands', 'ill_fri1', 'ill_fri2', 'ill_rnd4'] : [])])].filter(n => CG_IMG.includes(n));
    if (!pics.length) return;
    await Promise.all(pics.slice(0, 2).map(n => picWait(ap(`img/cg/${cgFile(n)}.webp`), true)));
    const tr = id => `<dd><b>${CHARS[id].name}</b>${teamOf(CHARS[id])} · ${rankOf(CHARS[id])}</dd>`;
    const cast = (c ? [k] : []).concat(CHAR_IDS.filter(x => x !== k));
    const el = document.createElement('div'); el.id = 'credits';
    el.innerHTML = `<div class="sl">${pics.map((n, i) => `<div class="ph${i ? '' : ' on'}" style="background-image:url(${ap(`img/cg/${cgFile(n)}.webp`)})"></div>`).join('')}<div class="fr"></div></div>
      <div class="roll"><div class="in">
        <h1>내 마음, 결재 바랍니다</h1><h2>${c ? c.name + ' 엔딩' : '정규직 엔딩'} · 「${ec[0]}」</h2>
        <dl><dt>출연</dt><dd><b>${G.name}</b>기획전략팀 · 수습사원</dd>${cast.map(tr).join('')}<dd><b>지력상사 임직원 여러분</b></dd>
        <dt>함께한 곳</dt><dd>지력상사 본사 · 옥상 정원</dd><dd>회사 앞 24시 편의점</dd><dd>동네 빵집 · 서점 · 번화가</dd><dd>한강공원 · 포장마차 · 재즈 바</dd>
        <dt>특별히 고마운 것들</dt><dd>탕비실 커피 머신</dd><dd>4월의 벚꽃</dd><dd>야근하던 날의 형광등</dd><dd>답장을 기다리던 휴대폰</dd>
        <dt>최종 결재</dt><dd><b>${c ? c.name : '지피티'}</b>${c ? '승인 — 마음 결재의 건' : '승인 — 정규직 전환의 건'}</dd></dl>
        <p class="thx">그리고, 4월 한 달을 함께해 준 당신에게</p><p class="fic">이야기와 대사는 모두 이 게임을 위해 지은 것입니다</p></div></div>
      <div class="last"><q>${fmt(ec[1])}</q><b>— ${c ? c.name : '지력상사 일동'}</b></div><div class="hint">누르면 빨리 넘어갑니다</div>`;
    $('#stage').appendChild(el); $('#hud').classList.add('off'); SND.bgm('ed');
    const phs = [...el.querySelectorAll('.ph')]; let i = 0;
    pics.slice(2).forEach(n => bgNeed(ap(`img/cg/${cgFile(n)}.webp`)));   // v7.2: 위와 같다
    const tm = setInterval(() => { if (phs.length < 2) return; phs[i].classList.remove('on'); i = (i + 1) % phs.length; phs[i].classList.add('on'); }, 4600);
    await sleep(60); el.classList.add('go');
    const roll = el.querySelector('.in');
    await new Promise(r => { const fin = () => { el.onclick = null; r(); }; roll.addEventListener('animationend', fin, { once: true }); el.onclick = () => { roll.style.animationDuration = '1.2s'; el.querySelector('.hint').remove(); }; });
    el.classList.add('end'); await sleep(fast() ? 300 : 4200);
    await fadeOut(); clearInterval(tm); el.remove();
  }
  async function endScreen(id, rel, s2) {
    const el = $('#screen-end'), al = album(), c = id && CHARS[id], rc = rel && CHARS[rel.id];
    const RT = { friendship: ['동 행 신 청 서', '퇴근 후 동행의 건', '서로의 시간을 존중하며 취미와 모임을 함께하고자 함', '동의'], workplace: ['업 무 협 조 전', '업무 파트너 지정의 건', '서로의 업무를 믿고 다음 일을 함께 맡고자 함', '협조'] }[rel && rel.t];
    el.innerHTML = (RT ? `<div class="doc"><h2>${RT[0]}</h2><table>
      <tr><td>제목</td><td>${RT[1]}</td></tr>
      <tr><td>기안자</td><td>${G.name} (기획전략팀)</td></tr>
      <tr><td>상대</td><td>${rc.name} (${rc.role})</td></tr>
      <tr><td>내용</td><td>${RT[2]}</td></tr></table><div class="seal">${RT[3]}</div></div>
      <div class="row">${s2 && s2.ok ? '<button class="btn" data-go="may">🌿 5월 이야기 시작</button>' : ''}<button class="btn${s2 && s2.ok ? ' sub' : ''}" data-go="title">타이틀로</button><button class="btn sub" data-go="album">엔딩 앨범</button></div>` : `<div class="doc"><h2>${c ? '품 의 서' : '인 사 발 령'}</h2><table>
      <tr><td>제목</td><td>${c ? '마음 결재의 건' : '수습사원 정규직 전환의 건'}</td></tr>
      <tr><td>기안자</td><td>${G.name} (기획전략팀)</td></tr>
      <tr><td>${c ? '결재자' : '발령'}</td><td>${c ? `${c.name} (${c.role})` : '지력상사 정규직 사원'}</td></tr>
      <tr><td>내용</td><td>${c ? '퇴근 후의 시간을 앞으로도 함께하고자 함' : '열 명의 동료와 함께 더 오래 걸어가고자 함'}</td></tr></table><div class="seal">${c ? '승인' : '합격'}</div></div>
      <div class="row">${s2 && s2.ok ? '<button class="btn" data-go="may">🌿 5월 이야기 시작</button>' : ''}<button class="btn${s2 && s2.ok ? ' sub' : ''}" data-go="title">타이틀로</button><button class="btn sub" data-go="album">엔딩 앨범</button></div>`) + `${s2 && !s2.ok ? '<div class="count">5월 이야기로 옮기지 못했어요. 4월 엔딩 기록은 그대로 남아 있어요 — 타이틀의 「5월 이야기」에서 다시 시도할 수 있어요</div>' : ''}
      <div class="count">엔딩 ${Object.keys(al.ends).length} / ${CHAR_IDS.length + 1} · 새 게임에서 다른 사람의 이야기도 만나 보세요</div>`;
    el.classList.remove('hidden'); $('#hud').classList.add('off'); SND.bgm('ed'); FX.on('sakura'); await fadeIn(); setTimeout(() => SND.sfx('stamp'), 1000);
    localStorage.removeItem(SAVE_KEY);
    await new Promise(() => { el.onclick = e => { const b = e.target.closest('[data-go]'); if (!b) return; if (b.dataset.go === 'album') openAlbum(); else { if (b.dataset.go === 'may') try { sessionStorage.setItem('jr-s2-open', '1'); } catch (e) { /* */ } location.reload(); } }; });
  }
  // ───────── 집 ─────────
  // 방 그림 위 물건 자리(그림 가로·세로의 %). 누르면 homeAct 가 받는다
  const HOME_SPOTS = {
    door: { x: 7.4, y: 50, ic: '🚪', nm: '현관' }, bed: { x: 21, y: 72, ic: '🛏️', nm: '침대' }, phone: { x: 35.5, y: 57, ic: '📱', nm: '휴대폰' },
    plant: { x: 40.5, y: 34.5, ic: '🪴', nm: '화분' }, cal: { x: 45.3, y: 52.5, ic: '📅', nm: '달력' }, desk: { x: 56, y: 61, ic: '📒', nm: '수첩' },
    mirror: { x: 71, y: 52, ic: '🪞', nm: '거울' }, laptop: { x: 51.5, y: 44, ic: '💻', nm: '노트북' }, fridge: { x: 85.6, y: 73, ic: '🧊', nm: '냉장고' }, window: { x: 54.5, y: 21, ic: '🪟', nm: '창밖' },
  };
  const PLANT_SAY = ['(화분에 물을 줬다. 이사 올 때 엄마가 쥐여 준, 이름 모를 화분이다. 아직은 흙뿐이다.)', '(물을 줬다. 흙 사이로 연두색 점 하나가 보인다. …싹인가?)', '(싹이 손톱만큼 자랐다. 회사에서 버틴 날 수만큼 크는 것 같다.)',
    '(잎이 두 장이 됐다. 창 쪽으로 고개를 돌리고 있다.)', '(줄기 끝에 작은 봉오리가 맺혔다. 무슨 색 꽃일까.)', '(…꽃이 피었다! 하얀 꽃잎에 노란 꽃술. 아침 햇살에 꽃잎이 반쯤 비친다.)', '(꽃이 잘 버티고 있다. 물을 주고, 잎을 한 번 쓸어 줬다.)'];
  const dayLabel = st => `4월 ${st.day + 1}일 ${DAY_NAMES[WD(st.day)]}`;
  // 이어하기 카드의 「지난 이야기」(v2.9.5): 어제 가까워진 사람 · 가장 가까운 사람 · 다음 약속 · 다가오는 일정
  function recap() {
    const out = [], y = G.diary && G.diary[G.day - 1];
    if (y && CHARS[y]) out.push(`어제는 ${withJ(CHARS[y].name, '과')} 가장 가까워졌다`);
    const top = CHAR_IDS.filter(id => G.aff[id] > 0).sort((a, b) => G.aff[b] - G.aff[a]).slice(0, 3);
    if (top.length) out.push('💗 ' + top.map(id => `${CHARS[id].name} ${'♥'.repeat(Math.max(1, hearts(G.aff[id])))}`).join(' · '));
    const ap = (G.appts || []).filter(a => a.day >= G.day && !a.off && !a.kept && CHARS[a.id]).sort((a, b) => a.day - b.day)[0];
    if (ap) out.push(`🤝 다음 약속: ${ap.day === G.day ? '오늘' : `${ap.day + 1}일`} ${apptLabel(ap)} · ${CHARS[ap.id].name}`);
    const nx = Object.keys(CAL).map(Number).filter(d => d >= G.day && CAL[d].cal && calKnown(d)).sort((a, b) => a - b)[0];
    if (nx !== undefined) out.push(`📌 ${nx === G.day ? '오늘' : `D-${nx - G.day}`} ${CAL[nx].cal}`);
    if (G.mid) out.push(`📝 면담 목표: ${MID_NAME[G.mid.goal]}`);
    return `<b>지난 이야기</b><br>${out.join('<br>') || `${G.name} 사원, 다시 출근했습니다`}`;
  }
  // ── 2회차(v2.9): 지난 회차에 알아낸 것(수첩 사실·취미·일정)을 엔딩 때 앨범에 모아 두고, 새 게임에서 「지난 회차 메모」로 흐리게 보여 준다
  const memFact = (id, i) => !!(G && G.mem && ((G.mem.facts || {})[id] || []).includes(i));
  function memSave() {
    const al = album(), m = al.mem = al.mem || { facts: {}, hob: {}, cal: {} };
    for (const [id, l] of Object.entries(G.facts || {})) m.facts[id] = [...new Set([...(m.facts[id] || []), ...l])];
    Object.assign(m.hob, G.hob || {}); for (const d of Object.keys(G.calKnown || {})) m.cal[d] = 1;
    for (let d = 0; d <= G.day; d++) m.cal[d] = 1;
    al.reels = al.reels || {}; if ((G.reel || []).length && (!['friendship', 'workplace'].includes(G.endedRel) || (G.ended === 'gpt' && G.endedRel === 'workplace'))) al.reels[G.ended] = { name: G.name, list: G.reel };
    store(ALBUM_KEY, al);
  }
  // ── 저장 슬롯(v2.9): 마지막 자동 저장(장면이 바뀐 시점)을 슬롯 1~3에 복사해 둔다. 창립기념일 아침에는 자동 슬롯이 따로 생긴다
  const SLOT_KEY = n => 'jr-love-slot-' + n;
  const stamp = () => new Date().toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  const anySlot = () => ['eve', 'mid', 1, 2, 3].some(n => load(SLOT_KEY(n)));
  function slotInfo(s) {
    if (!s) return '<i class="em">비어 있음</i>';
    const top = CHAR_IDS.slice().sort((a, b) => s.aff[b] - s.aff[a])[0];
    return `<b>${dayLabel(s)}</b><span>${s.name} 사원 · ♥ 가장 가까운 사람 ${CHARS[top].name} (${s.aff[top]})</span><small>${s.savedAt || ''}</small>`;
  }
  function openSlots(inGame) {
    const rows = ['mid', 'eve', 1, 2, 3].filter(n => n !== 'mid' || load(SLOT_KEY(n))).map(n => { const s = load(SLOT_KEY(n)); return `<div class="slotrow"><div class="no">${n === 'eve' ? '자동<br><small>D-day 아침</small>' : n === 'mid' ? '자동<br><small>4월 16일</small>' : n}</div><div class="inf">${slotInfo(s)}</div><div class="bt">${inGame && n !== 'eve' && n !== 'mid' ? `<button class="btn sub" data-save="${n}">저장</button>` : ''}${s ? `<button class="btn" data-load="${n}">불러오기</button>` : ''}</div></div>`; }).join('');
    return modal(`<h3>💾 저장 · 불러오기<small>${inGame ? '마지막 자동 저장(장면이 바뀐 시점)이 슬롯에 들어갑니다' : '불러오면 그 시점부터 이어서 합니다'} · 4월 16일과 창립기념일 아침은 자동으로 남아요</small></h3><div class="slots">${rows}</div>`, (m, done) => {
      m.querySelectorAll('[data-save]').forEach(b => { b.onclick = () => { const cur = load(SAVE_KEY); if (!cur) return; const n = b.dataset.save; if (load(SLOT_KEY(n)) && !confirm(`슬롯 ${n}에 덮어쓸까요?`)) return; cur.savedAt = stamp(); store(SLOT_KEY(n), cur); toast('<span class="ico">💾</span><span>슬롯 ' + n + '에 <b>저장</b>했어요</span>'); done(1); openSlots(inGame); }; });
      m.querySelectorAll('[data-load]').forEach(b => { b.onclick = () => { const s = load(SLOT_KEY(b.dataset.load)); if (!s) return; if (inGame && !confirm('지금 진행 대신 이 저장을 불러올까요?')) return; store(SAVE_KEY, s); try { sessionStorage.setItem('jr-autocont', '1'); } catch (e) { /* */ } location.reload(); }; });
    });
  }
  const narr = t => say({ who: null, text: t });
  const any = list => list[Math.floor(Math.random() * list.length)];
  // v2.8: 같은 상황에서 최근에 나온 대사를 피해서 고른다(목록 길이 - 1 개까지 기억)
  function pickVar(key, list) {
    list = (list || []).filter(Boolean); if (list.length < 2) return list[0];
    const V = G.vars = G.vars || {}, recent = V[key] = V[key] || [];
    const keep = Math.min(list.length - 1, 4), ok = list.map((_, i) => i).filter(i => !recent.includes(i));
    const i = any(ok.length ? ok : list.map((_, j) => j));
    recent.push(i); while (recent.length > keep) recent.shift();
    return list[i];
  }
  // mode: 'first'(첫 출근 날 아침) · 'sat'(토요일 아침) · 'night'(밤). 침대(밤)나 현관(아침)을 누르면 끝난다
  async function homeHub(mode, o = {}) {
    const night = mode === 'night', done = {}, layer = $('#hot');
    G.home = G.home || { plant: 0 };
    refreshHud(); await setBg('home', night ? 'night' : 'day', 'cut'); SND.bgm(night ? 'night' : 'calm'); await fadeIn();
    if (o.scene && SCENES[o.scene]) await run(o.scene);
    for (const t of o.intro || []) await narr(t);
    if (o.sig && o.sig.call) await incomingCall(o.sig.call);
    shipCheck();
    const dmId = night ? dmArrive() : null;
    if (!night && myNew()) setTimeout(() => toast('<span class="ico">❤️</span><span>지력그램 내 게시물에 <b>댓글 ' + myNew() + '개</b> · 📱 휴대폰에서</span>'), 900);
    if (dmId) { SND.sfx('vibrate'); setTimeout(() => toast(`<span class="ico">💌</span><span><b>${CHARS[dmId].name}</b>에게서 개인톡이 왔다 · 💬 메신저에서</span>`), 1200); }
    if (night && gcUnread()) { SND.sfx('vibrate'); toast(`<span class="ico">💬</span><span>${GCHAT_ROOM} · <b>새 대화</b>가 올라오고 있다 · 💻 노트북이나 📱 휴대폰으로</span>`); }
    const unread = () => (o.sig && !done.phone ? o.sig.msgs.length : 0);
    for (;;) {
      $('#dlg').classList.add('hidden');
      layer.innerHTML = `<div class="tip">${night ? '🌙 방 안의 물건을 눌러 보세요 · <b>침대</b>를 누르면 하루가 끝납니다' : `☀️ 방 안의 물건을 눌러 보세요 · 준비가 끝나면 <b>현관</b>으로`}</div>` +
        Object.entries(HOME_SPOTS).filter(([k]) => k !== (night ? 'door' : 'bed')).map(([k, s]) => `<button data-k="${k}" class="${done[k] ? 'done' : ''}${k === 'bed' || k === 'door' ? ' go' : ''}${k === 'phone' && o.nudge && unread() ? ' nudge' : ''}" style="left:${s.x}%;top:${s.y}%"><i>${s.ic}</i><b>${k === 'bed' ? '잠자기' : k === 'door' ? (mode === 'first' ? '출근하기' : '외출하기') : s.nm}</b>${k === 'phone' && unread() ? `<em>${unread()}</em>` : ''}${k === 'laptop' && lapNew() ? `<em>${lapNew()}</em>` : ''}</button>`).join('');
      layer.classList.add('on');
      const k = await new Promise(r => { layer.onclick = e => { const b = e.target.closest('[data-k]'); if (b && !busyModal) r(b.dataset.k); }; });
      layer.classList.remove('on'); layer.onclick = null; SND.sfx('choice');
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();   // 누른 단추에 초점이 남으면 스페이스로 대사가 안 넘어간다
      const end = await homeAct(k, mode, o, done); done[k] = 1;
      if (end) break;
    }
    layer.innerHTML = ''; await fadeOut(); endScene();
  }
  // 잠들기 전 한마디: 오늘 가장 가까워진 사람 → 그 사람 생각, 아니면 요일·남은 날에 맞는 혼잣말
  function bedLine() {
    const top = Object.entries(G.today).filter(([id, n]) => CHARS[id] && n > 0).sort((a, b) => b[1] - a[1])[0];
    if (top && BED_LINES[top[0]] && Math.random() < .7) return any(BED_LINES[top[0]]);
    const wd = WD(G.day), dl = TOTAL_DAYS - 1 - G.day;
    const pool = [...BED_LINES.any, ...(isWk() ? BED_LINES.wk : []), ...(wd === 6 ? BED_LINES.sun.concat(BED_LINES.sun) : []), ...(dl <= 5 ? BED_LINES.late.concat(BED_LINES.late) : [])];
    return any(pool);
  }
  async function homeAct(k, mode, o, done) {
    const night = mode === 'night', h = G.home, wd = WD(G.day), unread = o.sig && !done.phone ? o.sig.msgs.length : 0;
    if (k === 'door') { await narr(mode === 'first' ? '(구두를 신었다. 뒤꿈치가 조금 뻣뻣하다. 사원증은 오늘 받는다. 가자.)' : `(운동화 끈을 묶었다. ${DAY_NAMES[wd]}이다. 오늘은 어디로든 갈 수 있다.)`); return true; }
    if (k === 'bed') {
      if (unread) { o.nudge = 1; await narr('(휴대폰에 알림이 떠 있다. 확인하고 자자.)'); return false; }
      await narr(bedLine()); await dream(); return true;
    }
    if (k === 'phone') {
      if (unread) {
        done.phone = 1;
        for (const m of o.sig.msgs) { if (m.first) G.msg[m.first] = 1; else G.sig[m.k] = 1; await narr('사내 메신저 알림이 울렸다.'); await run(m.scene); await phone(['close']); }
        return false;
      }
      if (mode === 'first') { await narr('(알람을 껐다. 7시 정각. 배경 화면에는 어젯밤에 써 둔 「오늘부터 직장인」이 떠 있다.)'); return false; }
      await phoneMenu(mode, done); return false;
    }
    if (k === 'plant') {
      if (done.plant) { await narr('(흙이 아직 촉촉하다. 물은 한 번이면 된다.)'); return false; }
      // 꽃은 아침 햇살에 핀다. 밤에는 봉오리에서 하루 더 기다린다(마지막 주에는 밤에도 핀다)
      if (h.plant === 5 && night && G.day < 25) { SND.sfx('pop'); await narr('(물을 줬다. 봉오리가 금방이라도 터질 것 같다. 아침 햇살을 받으면 필지도 모른다.)'); return false; }
      h.plant++; SND.sfx('pop'); await narr(h.plant === 6 && night ? '(…꽃이 피었다! 하얀 꽃잎에 노란 꽃술. 스탠드 불빛 아래에서도 환하다.)' : PLANT_SAY[Math.min(h.plant, PLANT_SAY.length) - 1]);
      if (h.plant === 6) { await hidden('flower'); await narr(night ? '(내일 아침 햇살에 다시 찍어야지. 누군가에게 보여 주고 싶다.)' : '(사진을 한 장 찍어 뒀다. 누군가에게 보여 주고 싶은 아침이다.)'); await cg(['off']); }
      return false;
    }
    if (k === 'cal') {
      await narr(`(벽에 건 4월 달력. 오늘은 ${dayLabel(G)}. 창립기념일까지 D-${TOTAL_DAYS - 1 - G.day}.)`);
      $('#dlg').classList.add('hidden'); await openCal(); return false;
    }
    if (k === 'desk') { $('#dlg').classList.add('hidden'); await openNote(); return false; }
    if (k === 'laptop') {
      if (!done.laptop) await narr(night ? '(노트북을 열었다. 화면 불빛이 방을 파랗게 물들인다.)' : '(출근 전에 노트북을 잠깐 열었다. 메일함부터 확인하자.)');
      $('#dlg').classList.add('hidden'); SND.sfx('click'); await laptop(mode); return false;
    }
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
      if (!night) { await narr(mode === 'first' ? '(창문을 열었다. 아침 공기가 차다. 저 멀리 유리 건물이 햇빛을 받아 반짝인다. …오늘부터 내 회사다.)' : `(창문을 열었다. ${DAY_NAMES[wd]}의 골목은 평일보다 한 박자 느리다.)`); return false; }
      if (done.window) { await narr('(창밖은 그대로다. 불 켜진 창이 하나 줄었다.)'); return false; }
      await narr(any(['(창밖으로 낮은 지붕들과, 그 너머 회사 건물이 보인다.)', '(커튼을 걷었다. 밤공기에 어디선가 라면 냄새가 섞여 온다.)']));
      if (G.day >= 3 && !album().cgs.nightview) {
        await narr('(…아직 불이 켜진 층이 있다. 누가 남아 있는 걸까.)');
        await hidden('nightview'); await narr('(입사 전에는 그냥 건물이었는데, 이제는 창마다 아는 얼굴이 떠오른다.)'); await cg(['off']);
      }
      return false;
    }
    if (k === 'fridge') {
      if (night && !isWk() && G.day % 2 === 0 && h.fridge !== G.day) {
        h.fridge = G.day; const it = any(Object.keys(ITEMS));
        await narr(`(냉장고 문 칸에 ${withJ(ITEMS[it].name, '이')} 하나 있다. 내일 누군가에게 건네야겠다.)`); addItem(it); await openFridge(); return false;
      }
      const has = Object.values(G.items || {}).some(n => n > 0) || Object.values(G.goods || {}).some(n => n > 0);
      if (!has) await narr(night ? '(냉장고에는 물과 김치, 그리고 다짐뿐이다. 내일은 편의점에 들르자.)' : '(냉장고에서 물을 꺼내 한 컵 마셨다. 정신이 든다.)');
      await openFridge(); return false;
    }
    return false;
  }
  function focusBonus(id) { if (G.focus !== id) return; G.focus = null; addAff(id, 2); toast('<span class="ico">🪞</span><span>인사 연습 효과 <b>+2</b></span>'); }

  // ───────── 히든 컷 ─────────
  // 그림 파일(img/cg/<이름>.webp)이 있으면 그 일러스트를, 없으면 배경과 사복 그림을 겹친 사진 한 장을 보여 준다
  function hiddenHtml(name) {
    const h = HIDDEN[name]; if (!h) return '';
    if (CG_IMG.includes(name)) return `<div class="hidcut full"><div class="pic" style="background-image:url(${ap(`img/cg/${name}.webp`)})"></div><div class="cap">${fmt(h.cap)}</div></div>`;
    const c = CHARS[name], src = BG.img(h.bg, h.time) || '';
    return `<div class="hidcut"><div class="blur" style="background-image:url(${src})"></div><div class="photo"><div class="pic" style="background-image:url(${src});background-position:${h.at || '50% 50%'}">${c ? `<img src="${standPath(name, h.look || (c.outfits.includes('casual') ? 'casual' : ''))}" alt="">` : ''}</div><div class="cap">${fmt(h.cap)}</div><div class="tape"></div></div></div>`;
  }
  async function hidden(name, min = 0) {
    if (!HIDDEN[name] || (CHARS[name] && G.aff[name] < min)) return;
    const al = album(); al.cgs = al.cgs || {}; const first = !al.cgs[name]; al.cgs[name] = 1; store(ALBUM_KEY, al); achCheck();
    if (CG_IMG.includes(name)) { await picWait(ap(`img/cg/${name}.webp`), true); reelAdd(`img/cg/${name}.webp`, (CHARS[name] ? CHARS[name].name + ' · ' : '') + '히든 컷'); }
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
    el.innerHTML = `<div class="back"></div><div class="veil"></div><div class="deco">${deco}</div>
      <div class="cast"><div class="slot s1"><img alt=""><img alt=""></div><div class="slot s0"><img alt=""><img alt=""></div></div>
      <div class="bubble"><p></p><div class="who"><b></b><small></small></div></div>
      <div class="logo"><div class="co">JIRYEOK TRADING CO. · 지력상사</div><h1><span>내 마음,</span><span><i>결재</i> 바랍니다</span></h1><div class="tagline">직장인 연애 시뮬레이션<em>수습 한 달, 오늘은 누구와 퇴근하시겠습니까?</em></div><div class="stamp">결재<br>대기</div></div>
      <div class="menu">
        <button class="btn" data-go="${sv ? 'cont' : 'new'}"><span>${sv ? '📂' : '💌'}</span>${sv ? `이어하기<small>${week}</small>` : '새 게임<small>입사 첫날부터</small>'}</button>
        ${sv ? '<button class="btn sub" data-go="new"><span>💌</span>4월 새 이야기</button>' : ''}
        ${typeof LoveS2UI !== 'undefined' ? (() => { const i = LoveS2UI.titleInfo(); return `<button class="btn sub${i.locked ? ' lockd' : ''}" data-go="may"><span>🌿</span>5월 이야기<small>${i.sub}</small></button>`; })() : ''}
        ${anySlot() ? '<button class="btn sub" data-go="slots"><span>💾</span>불러오기</button>' : ''}
        <button class="btn sub" data-go="album"><span>📖</span>${typeof LoveHub !== 'undefined' ? '감상실' : '관계·CG 회상'}<small>${typeof LoveHub !== 'undefined' ? (c => '장면 ' + c[0] + ' / ' + c[1])(LoveHub.reset() || LoveHub.countAll()) : Object.keys(al.ends).length + ' / ' + (CHAR_IDS.length + 1)}</small></button>
        <div class="pair">${SCENES.ex_gpt_01 || SCENES.sp_gpt_1 ? `<button class="btn sub" data-go="spmenu" title="지피티 시점 · 본편 저장과 무관"><span>🎬</span>번외 특별편</button>` : ''}<button class="btn sub" data-go="set"><span>⚙️</span>설정</button></div></div>
      <div class="roster">${CHAR_IDS.map(id => `<button data-who="${id}" title="${CHARS[id].name}" style="--c:${CHARS[id].color}"><img src="${facePath(id, 'smile')}" alt="${CHARS[id].name}"></button>`).join('')}</div>
      <div class="ver">v7.2 · 5월과 6월 장면 다시 보기 · 감상실 · 오프닝 · 보이는 라디오 · 매일 만나는 하루 끝 장면 · 함께한 지 50일 · 4월 수습과 파티 뒤 히든 장면 · 처음 보는 얼굴 10편 · 5월 부서 선택 · 출장 · 산책 지도 · 6월 여름 여행 · 번외 3편</div>`;
    // v7.2: 타이틀 배경은 그림을 받은 뒤에 붙인다(먼저 붙이면 브라우저 쪽 받기가 실패해도 알 길이 없다). 못 받으면 타이틀이 떠 있는 동안 뒤에서 계속 다시 받는다
    { const bk = el.querySelector('.back'), p = BG.img('rooftop', 'eve'), draw = () => { bk.innerHTML = BG.render('rooftop', 'eve'); }; if (p) IMG.put(p, () => bk.isConnected, draw); else draw(); }
    // 주인공 자리: 5초마다 다음 사람으로 넘어간다. 아래 얼굴을 누르면 그 사람이 나온다
    let cur = Math.floor(Math.random() * CHAR_IDS.length), turn = 0;
    const slots = [...el.querySelectorAll('.slot')].reverse(), bub = el.querySelector('.bubble');
    const feature = async i => {
      cur = (i + CHAR_IDS.length) % CHAR_IDS.length; const my = ++turn;
      const ids = [CHAR_IDS[cur], CHAR_IDS[(cur + 1) % CHAR_IDS.length]];
      await Promise.all(ids.map(id => picWait(standPath(id, ''), true)));
      if (my !== turn || !el.isConnected || el.classList.contains('hidden')) return;
      slots.forEach((sl, n) => {
        const c = CHARS[ids[n]], [a, b] = sl.querySelectorAll('img'), nx = a.classList.contains('on') ? b : a, old = nx === a ? b : a;
        nx.src = standPath(ids[n], ''); nx.style.height = Math.round((n ? 780 : 1000) * (170 + (c.h - 170) * .6) / 170) + 'px';
        old.classList.remove('on'); void nx.offsetWidth; nx.classList.add('on');
      });
      const c = CHARS[ids[0]];
      bub.style.setProperty('--c', c.color); bub.querySelector('p').textContent = (typeof TITLE71 !== 'undefined' && Math.random() < .5 && TITLE71[ids[0]]) || TITLE_SAY[ids[0]] || '';
      bub.querySelector('b').textContent = c.name; const r0 = c.role.split(' · ')[0]; bub.querySelector('small').textContent = c.tag.includes(r0) ? c.tag : `${r0} · ${c.tag}`;
      bub.classList.remove('pop'); void bub.offsetWidth; bub.classList.add('pop');
      el.querySelectorAll('.roster button').forEach(b => b.classList.toggle('on', b.dataset.who === ids[0]));
    };
    const spin = () => { clearInterval(titleTimer); titleTimer = setInterval(() => feature(cur + 1), 5200); };
    feature(cur); spin();
    $('#stage').classList.add('on-title');
    let ac = null; try { ac = sessionStorage.getItem('jr-autocont'); sessionStorage.removeItem('jr-autocont'); } catch (e) { /* */ }
    if (ac && sv) setTimeout(() => { const b = el.querySelector('[data-go=cont]'); if (b) b.click(); }, 300);
    let s2o = null; try { s2o = sessionStorage.getItem('jr-s2-open'); sessionStorage.removeItem('jr-s2-open'); } catch (e) { /* */ }
    if (s2o && !ac) setTimeout(() => { const b = el.querySelector('[data-go=may]'); if (b) b.click(); }, 300);
    el.classList.remove('hidden'); FX.on('sakura'); SND.bgm('title'); SND.amb(null); refreshHud();
    if (typeof LoveHub !== 'undefined') LoveHub.resume();   // v7.1 다시 보기 도중 나온 경우 보던 자리로
    el.onclick = async e => {
      SND.init();
      const w = e.target.closest('[data-who]'); if (w && !busyModal) { SND.sfx('choice'); feature(CHAR_IDS.indexOf(w.dataset.who)); spin(); return; }
      const b = e.target.closest('[data-go]'); if (!b || b.disabled || busyModal) return;
      SND.sfx('choice');
      const go = b.dataset.go;
      if (go === 'album' && typeof LoveHub !== 'undefined') return LoveHub.open();
      if (go === 'album') return openAlbum().then(() => { if (!G) SND.bgm('title'); });
      if (go === 'set') return openSettings(false);
      if (go === 'slots') return openSlots(false);
      if (go === 'spmenu') {
        const pick = await specialMenu(); if (!pick) return;
        el.onclick = null; clearInterval(titleTimer); await fadeOut(); el.classList.add('hidden'); el.innerHTML = ''; $('#stage').classList.remove('on-title'); FX.clear(true); logs = [];
        return pick === 'month' || pick === 'monthnew' ? chiefMonth(sv, pick === 'monthnew') : pick === 'day' ? specialGpt(sv) : exGpt(sv, pick === 'new');
      }
      if (go === 'may') {
        const i = LoveS2UI.titleInfo();
        if (i.locked) { toast('<span class="ico">🔒</span><span>' + i.why + '</span>'); return; }
        el.onclick = null; clearInterval(titleTimer); await fadeOut(); el.classList.add('hidden'); el.innerHTML = ''; $('#stage').classList.remove('on-title'); FX.clear(true); logs = [];
        return LoveS2UI.open(S2API);
      }
      if (go === 'new') {
        if (sv && !confirm('저장된 진행이 있습니다. 처음부터 다시 시작할까요?')) return;
        const name = await modal(`<h3>신규 입사자 등록<small>지력상사 인사팀 · 사원증에 들어갈 이름을 알려 주세요</small></h3><div class="row"><input type="text" maxlength="6" value="김신입" id="nm"></div><div class="row"><button class="btn" id="ok">입사하기</button></div>`,
          (m, done) => { const i = m.querySelector('#nm'); i.focus(); i.select(); const go2 = () => done((i.value.trim() || '김신입').slice(0, 6)); m.querySelector('#ok').onclick = go2; i.onkeydown = ev => { ev.stopPropagation(); if (ev.key === 'Enter') go2(); }; });
        if (!name) return;
        G = newState(name);
        const mem = album().mem;
        if (mem && Object.keys(album().ends).length && await modal(`<h3>📝 지난 회차의 기억<small>엔딩을 본 적이 있어요</small></h3><p style="line-height:1.7">지난 회차에 알아낸 <b>수첩 사실 · 취미 · 일정</b>을 「지난 회차 메모」로 흐리게 보여 줄까요?<br><small style="opacity:.7">이야기와 호감도는 처음부터 시작합니다. 생일을 기억하고 있으면 당일 먼저 축하할 수 있어요.</small></p><div class="row"><button class="btn" data-v="1">메모 이어받기</button><button class="btn sub" data-v="0">완전히 처음부터</button></div>`,
          (m, done) => m.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => done(b.dataset.v === '1'); }), false)) G.mem = JSON.parse(JSON.stringify(mem));
      } else G = sv;
      if (typeof moveSeen71 === 'function') moveSeen71(G);   // v7.1
      el.onclick = null; clearInterval(titleTimer); await fadeOut(); el.classList.add('hidden'); el.innerHTML = ''; $('#stage').classList.remove('on-title'); FX.clear(true); logs = [];
      if (go === 'cont' && !['pro', 'home0', 'interview'].includes(G.phase)) { await fadeIn(); await card('이어하기', dayLabel(G), recap(), 3400); await fadeOut(); }
      if (location.hash !== "#hold") mainLoop();   // #hold: 점검 도구용(본편 흐름을 시작하지 않는다)
    };
  }

  // LOVE_V511_SP 특별편: 주인공 대신 지피티 시점. 임시 상태로 재생하고(저장 꺼짐) 끝나면 앨범에 본 기록만 남긴 뒤 타이틀로.
  const SP_GPT = ['sp_gpt_1', 'sp_gpt_2', 'sp_gpt_3', 'sp_gpt_4', 'sp_gpt_5', 'sp_gpt_6'];
  async function specialGpt(sv) {
    SPECIAL = 'gpt'; G = newState((sv && sv.name) || '김신입'); G.phase = 'special'; G.day = 5; spEnter();
    await fadeIn(); await card('🎬 특별편', '지부장의 하루', '이번에는 지피티 지부장의 눈으로 보는 4월 첫 주 화요일 · 본편 저장·호감도와는 무관해요', 3000); await fadeOut();
    for (const id of SP_GPT) { if (!SCENES[id]) continue; await fadeIn(); await run(id); await fadeOut(); endScene(); }
    const al = album(); al.sp = al.sp || {}; al.sp.gpt = (al.sp.gpt || 0) + 1; store(ALBUM_KEY, al);
    await fadeIn(); await card('🎬 특별편 끝', '「지부장의 하루」', '타이틀에서 언제든 다시 볼 수 있어요', 2600); await fadeOut();
    location.reload();
  }
  // LOVE_V511_EX 번외 특별편 「지부장님도 퇴근하겠습니다」(사용자 패키지): 지피티 1인칭 · 12장면 · 24선택 · 4엔딩.
  // 저장은 jr-love-gpt-special-v1 하나만 쓴다(선택 완료 단위). 본편 저장·앨범·호감도는 건드리지 않는다. 손상된 기록은 묻지 않고 지우지 않는다.
  const EXG_KEY = 'jr-love-gpt-special-v1';
  const EXG = [
    ['07:48', '출근 도장보다 먼저 도착한 알림', ['내가 먼저 자료 범위만 확인했다', '분명한 출근 기준', { L: 2 }], ['9시에 짧은 공유 시간을 잡았다', '함께 세운 첫 일정', { T: 2 }]],
    ['09:10', '회의실의 다섯 가지 의견', ['필수 항목과 결정 근거를 내가 정했다', '우선순위 정리', { L: 2 }], ['담당자마다 해결책을 제안하게 했다', '의견을 듣는 회의', { T: 2 }]],
    ['10:05', '무대 뒤 큐사인', ['재현과 수정을 나눠 한 명에게 맡겼다', '재현 가능한 문제', { L: 2 }], ['두 사람에게 역할을 나눠 맡겼다', '팀이 만든 타이밍', { T: 2 }]],
    ['11:20', '실수한 사원에게 필요한 한마디', ['버전명과 수정 내역을 정리하게 했다', '실수 복구 절차', { L: 1, T: 1 }], ['직접 고치고 설명할 시간을 줬다', '스스로 고친 실수', { T: 2 }]],
    ['12:15', '지부장도 점심은 먹어야 한다', ['직원들과 함께 먹었다', '일 아닌 이야기', { T: 1, B: 1 }], ['혼자 조용히 쉬었다', '혼자 쉬는 점심', { B: 3 }]],
    ['13:35', '보고서 밖의 사정', ['기한과 업무 범위를 조정했다', '업무 범위 조정', { B: 3 }], ['도울 수 있는 사람만 지원하게 했다', '서로 보호하는 팀', { T: 2 }]],
    ['14:50', '정규직 사원의 반대 의견', ['승인하고 책임은 내 이름으로 남겼다', '근거 있는 반대', { L: 1, T: 1 }], ['다음 회의 설명을 후배에게 맡겼다', '후배에게 맡긴 목소리', { L: 2 }]],
    ['15:40', '78퍼센트의 완성도', ['오늘 버전을 고정하고 재검증했다', '배포 전 기준 고정', { L: 2 }], ['못 넣은 아이디어를 한 줄씩 남겼다', '다음 기회의 메모', { T: 1, B: 1 }]],
    ['16:30', '문이 열리기 30분 전', ['진행표와 비상 대응을 점검했다', '안정적인 시연', { L: 2 }], ['각자 직접 소개하게 했다', '함께 만든 발표', { T: 2 }]],
    ['17:50', '퇴근 결재, 오늘의 마지막 업무', ['결과만 기록하고 퇴근을 승인했다', '제시간에 끝낸 하루', { B: 3 }], ['고맙다는 인사를 나누고 퇴근했다', '함께한 퇴근 인사', { T: 2 }]],
    ['18:20', '지부장실의 빈칸', ['내일의 개선 과제를 세 줄로 적었다', '지부장의 업무 원칙', { L: 2 }], ['감사 기록과 내 휴식 시간을 남겼다', '나에게 내린 퇴근 승인', { B: 3 }]],
    ['18:45', '누군가의 내일을 위한 승인', ['다음 프로젝트를 제안해 보라고 했다', '성장을 맡기는 지부장', { L: 2 }], ['동료로서 가볍게 인사했다', '존중과 휴식', { B: 3 }]],
  ];
  const EXG_END = { leader: '다음 결재를 맡기는 사람', trust: '함께 끝낸 결재', balance: '퇴근이 허락되는 회사', balanced: '내 마음, 다시 결재 바랍니다' };
  const EXG_STAT = { L: '리더십', T: '팀 신뢰', B: '생활 균형' };
  const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const exgId = i => 'ex_gpt_' + String(i + 1).padStart(2, '0');
  function exgRead() {
    const raw = localStorage.getItem(EXG_KEY); if (raw == null) return { ok: true, st: null };
    try { const st = JSON.parse(raw); if (!st || st.v !== 1 || typeof st.picks !== 'object' || !Number.isInteger(st.idx)) throw 0; return { ok: true, st }; } catch (e) { return { ok: false, raw }; }
  }
  const exgFresh = old => ({ v: 1, idx: 0, picks: {}, done: false, rev: 0, endings: (old && old.endings) || {}, last: old && old.last || null });
  function exgWrite(st) { st.rev = (st.rev || 0) + 1; st.at = stamp(); localStorage.setItem(EXG_KEY, JSON.stringify(st)); }
  function exgStats(picks) {
    const r = { L: 0, T: 0, B: 0 };
    EXG.forEach((row, i) => { const p = picks[i]; if (p === 'a' || p === 'b') for (const [k, v] of Object.entries(row[p === 'a' ? 2 : 3][2])) r[k] += v; });
    return r;
  }
  function exgEnding(picks) {
    const r = exgStats(picks), order = [['leader', r.L], ['trust', r.T], ['balance', r.B]].sort((a, b) => b[1] - a[1]);
    return order[0][1] - order[1][1] >= 2 ? order[0][0] : 'balanced';
  }
  function exgHistory(st) {
    const rows = EXG.map((row, i) => { const p = st && st.picks[i]; if (!p) return ''; const c = row[p === 'a' ? 2 : 3];
      return `<li><span>${row[0]} · ${esc(row[1])}</span><b>${esc(c[0])}</b><p>📒 ${esc(c[1])}</p></li>`; }).join('');
    return rows ? `<ul class="rom-timeline">${rows}</ul>` : '<p class="rom-muted">아직 고른 선택이 없어요.</p>';
  }
  function exgStatHtml(picks) { const r = exgStats(picks); return Object.entries(EXG_STAT).map(([k, n]) => `<span class="rom-tag">${n} ${r[k]}</span>`).join(' '); }
  // LOVE_V56 「지부장의 한 달」: 30일 · 매일 누구와 이야기할지 고르기(js/chief_month.js, 저장 jr-love-chief-month-v1)
  function chiefBox() {
    if (typeof LoveChief === 'undefined') return '';
    const i = LoveChief.info();
    return `<div class="rom-box"><h4>지부장의 한 달</h4><p class="rom-muted">4월 1일부터 30일까지, 지피티 지부장이 되어 매일 직원들과 이야기해요. 하루 장면 30 · 대화 70 · 마무리 12종 · ${i.txt}</p><div class="row">${i.s ? `<button class="btn" data-v="month">▶ ${i.going ? '이어하기' : '들어가기'}</button>` : ''}<button class="btn${i.s ? ' sub' : ''}" data-v="monthnew">${i.s ? '처음부터' : '시작하기'}</button></div></div>`;
  }
  async function chiefMonth(sv, fresh) {
    SPECIAL = 'month'; G = newState((sv && sv.name) || '김신입'); G.phase = 'special'; G.day = 0; spEnter();
    return LoveChief.open(S2API, G.name, fresh);
  }
  async function specialMenu() {
    for (;;) {
      const rd = exgRead(), st = rd.st, endN = st ? Object.keys(st.endings || {}).length : 0;
      const going = st && !st.done && st.idx > 0;
      const v = await modal(`<h3>🎬 번외 특별편<small>지피티 지부장의 시점 · 본편 저장 · 호감도 · 엔딩과는 따로 기록돼요</small></h3><div class="scroll">
        ${chiefBox()}
        <div class="rom-box"><h4>지부장님도 퇴근하겠습니다</h4><p class="rom-muted">정규직 전환 뒤 어느 프로젝트 마감일. 12장면 · 엔딩 4종(본 엔딩 ${endN} / 4)${st ? ' · ' + exgStatHtml(st.picks) : ''}</p>
        ${rd.ok ? '' : '<p class="rom-muted">⚠ 특별편 기록을 읽을 수 없어요. 기록은 지우지 않았어요. 「처음부터」를 누르면 확인 후 새로 시작해요.</p>'}
        <div class="row">${going ? `<button class="btn" data-v="cont">▶ 이어하기 · ${st.idx} / 12</button>` : ''}<button class="btn${going ? ' sub' : ''}" data-v="new">${st ? '처음부터' : '시작하기'}</button>${st && Object.keys(st.picks).length ? '<button class="btn sub" data-v="hist">📒 선택 회상</button>' : ''}${st || !rd.ok ? '<button class="btn sub" data-v="reset">🗑 특별편 기록 지우기</button>' : ''}</div></div>
        ${SCENES.sp_gpt_1 ? `<div class="rom-box"><h4>단편 · 지부장의 하루</h4><p class="rom-muted">수습 1주차 화요일, 지부장의 아침 러닝부터 소등까지 · 6장면</p><div class="row"><button class="btn sub" data-v="day">보기</button></div></div>` : ''}
      </div>`, (m, done) => m.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => done(b.dataset.v); }));
      if (!v) return null;
      if (v === 'hist') { await modal(`<h3>📒 선택 회상<small>「지부장님도 퇴근하겠습니다」 · 고른 분기만 보여요</small></h3><div class="scroll">${exgStatHtml(st.picks)}${exgHistory(st)}${Object.keys(st.endings || {}).length ? '<p>본 엔딩: ' + Object.keys(st.endings).map(k => '「' + EXG_END[k] + '」').join(' ') + '</p>' : ''}</div><div class="row"><button class="btn" data-close>닫기</button></div>`); continue; }
      if (v === 'reset') { if (confirm('특별편 「지부장님도 퇴근하겠습니다」의 진행·선택·엔딩 기록만 지울까요? 본편 저장과 앨범은 그대로예요.')) { localStorage.removeItem(EXG_KEY); toast('<span class="ico">🗑</span><span>특별편 기록만 지웠어요</span>'); } continue; }
      if (v === 'monthnew' && LoveChief.info().err && !confirm('읽을 수 없는 「지부장의 한 달」 기록을 새 기록으로 바꿀까요? 본편 저장은 그대로예요.')) continue;
      if (v === 'monthnew' && LoveChief.info().going && !confirm('진행 중인 「지부장의 한 달」을 지우고 4월 1일부터 다시 시작할까요? 본 마무리 기록은 남아요.')) continue;
      if (v === 'new' && (!rd.ok || going) && !confirm(rd.ok ? '진행 중인 특별편 선택을 지우고 처음부터 시작할까요? (본 엔딩 기록은 남아요)' : '읽을 수 없는 특별편 기록을 새 기록으로 바꿀까요? 본편 저장은 그대로예요.')) continue;
      return v;
    }
  }
  function spEnter() {
    for (const k of CHAR_IDS) G.met[k] = 1;            // 수첩 추가 알림 없이
    refreshHud();
  }
  async function exGpt(sv, fresh) {
    SPECIAL = 'ex';
    const rd = exgRead();
    let st = fresh || !rd.ok || !rd.st || rd.st.done ? exgFresh(rd.ok ? rd.st : null) : rd.st;
    G = newState((sv && sv.name) || '정규직 사원'); G.phase = 'special'; G.day = 40; spEnter();
    if (st.idx === 0) { exgWrite(st); await fadeIn(); await card('🎬 번외 특별편', '지부장님도 퇴근하겠습니다', '오늘은 결재를 기다리는 사람이 아니라 결재하는 사람의 하루 · 지피티 시점', 3200); await fadeOut(); }
    for (let i = st.idx; i < EXG.length; i++) {
      const id = exgId(i); if (!SCENES[id]) break;
      delete G.flags['exg_' + String(i + 1).padStart(2, '0') + '_a']; delete G.flags['exg_' + String(i + 1).padStart(2, '0') + '_b'];
      await fadeIn(); await run(id); await fadeOut(); endScene();
      const n = String(i + 1).padStart(2, '0'), p = G.flags['exg_' + n + '_a'] ? 'a' : G.flags['exg_' + n + '_b'] ? 'b' : null;
      if (!p) break;
      const cur = exgRead(); if (cur.ok && cur.st && cur.st.rev !== st.rev) { toast('<span class="ico">⚠</span><span>다른 탭에서 특별편 기록이 바뀌었어요. 타이틀로 돌아갑니다.</span>'); await sleep(1800); return location.reload(); }
      st.picks[i] = p; st.idx = i + 1; exgWrite(st);
      toast(`<span class="ico">📒</span><span>기록: <b>${EXG[i][p === 'a' ? 2 : 3][1]}</b></span>`);
    }
    if (st.idx >= EXG.length) {
      const k = exgEnding(st.picks), r = exgStats(st.picks);
      await fadeIn(); await run('ex_gpt_end_' + k); await fadeOut(); endScene();
      st.endings[k] = (st.endings[k] || 0) + 1; st.done = true; st.last = k; exgWrite(st);
      await fadeIn(); await card('🎬 특별편 엔딩', '「' + EXG_END[k] + '」', `리더십 ${r.L} · 팀 신뢰 ${r.T} · 생활 균형 ${r.B} · 본 엔딩 ${Object.keys(st.endings).length} / 4`, 3400); await fadeOut();
    }
    location.reload();
  }
  function fit() {
    const s = Math.min(innerWidth / 1280, innerHeight / 720);
    $('#stage').style.transform = `scale(${s})`;
    $('#fit').style.setProperty('--s', s);
    // v5.0.1 휴대폰처럼 화면이 작으면(배율 0.85 미만) 5월 화면을 더 작은 가상 화면에 배치한 뒤 키워서 글씨를 크게(--z = 확대 배율)
    const z = s < .85 ? Math.min(1.6, .85 / s) : 1;
    $('#stage').style.setProperty('--z', z.toFixed(3)); $('#stage').classList.toggle('bigui', z > 1);
  }
  // LOVE 4.4 optional romance expansion — loaded lazily after base scripts.
  let loveRomanceV1Bridge = null;
  // 로맨스 데이트를 그날 저녁(slot 2)에 잡을 수 있는지. 엔진 일정 규칙 그대로.
  function romanceAllows({day, slot, loc, who}) {
        const c = CAL[day] || {}, p = ELOCS[loc], plan = planOf(day);
        if (!p || slot !== 2 || day >= TOTAL_DAYS - 1 || c.eve || WD(day) === 4 ||
            (typeof TRIP_DAY !== 'undefined' && day === TRIP_DAY) ||
            (plan && !plan.done) || clubDayOf(day)) return false;
        // A base story at the actual date wins over an optional new date.
        if (day === G.day && !isWk(day) && readyAt(who, 2)) return false;
        if (day === G.day && isWk(day) && WD(day) === 5) {
          const w = WK_IDX(day), sc = (w === 1 || w === 2) && WEEKEND[who] && WEEKEND[who][w - 1];
          if (sc && !G.flags['w_' + who + w] && [1, 2][sc[1]] === slot) return false;
        }
        return isWk(day) ? p.wk.includes(slot) : !!p.eve;
  }
  function romanceBridge() {
    if (typeof LoveRomanceBridge === 'undefined') return null;
    if (loveRomanceV1Bridge) return loveRomanceV1Bridge;
    loveRomanceV1Bridge = LoveRomanceBridge.create({
      getState: () => G, getAlbum: () => album(), roster: () => CHARS,
      faceFor: (id, e) => facePath(id, e || 'smile'), isAway: id => away(id), weather: () => wxOf(),
      dayLabel: d => '4월 ' + (d + 1) + '일 · ' + DAY_NAMES[WD(d)],
      placeName: k => placeName(k), playerName: () => (G && G.name) || '신입',
      maxPerDay: APPT_MAX,
      // v4.4: 로맨스 장면은 story_v44*.js 의 대본으로 연출한다. 고른 선택지는 flag:rc_<장면>_<번호> 로 알아낸다.
      hasScene: id => !!SCENES[id],
      runScene: async (id, n) => {
        for (let i = 0; i < n; i++) delete G.flags['rc_' + id + '_' + i];
        await run(id); refreshHud();
        for (let i = 0; i < n; i++) if (G && G.flags['rc_' + id + '_' + i]) return i;
        return null;
      },
      transcript: (id, pick, flagOn, who) => romanceTranscript(id, pick, flagOn, who),
      allows: x => romanceAllows(x),
      noRomance: id => noRom(id),   // LOVE_V511_NOROM
      addBooking: a => addAppt(a), addAff: (id,n) => addAff(id,n),
      narr: t => narr(t), say: (id,t) => sayLine(id, t), ask: (q, choices) => ask(q, choices),
      prepareInvite: async () => { await setBg('street', 'eve', 'cut'); await fadeIn(); },
      prepareScene: async (id,loc,time,date) => {
        if (date) {
          dress = 'date'; hide('all'); await setBg(loc, time || 'eve', 'cut');
          show(id, 'center'); (G.visit = G.visit || {})[loc] = 1; await fadeIn();
        } else {
          // Reuse current background, clothes and sprite from the base meeting.
          if (!sprites[id]) show(id, 'center');
        }
      },
      time: loc => isWk() ? 'eve' : (ELOCS[loc]?.time || 'eve'),
      returnToMap: async () => { await fadeOut(); endScene(); },
      notify: msg => toast('<span>♥ ' + LoveRomanceUI.esc(msg) + '</span>'),
      modal: (html,wire) => romanceModal(html,wire),
      respectLine: id => typeof RESPECT45 !== 'undefined' && RESPECT45[id] || null,
      pushTalk: (id, t) => { tkPush(id, id, t); tkState(id).unread++; pushBanner(id, t); SND.sfx('msg'); refreshHud(); }
    });
    return loveRomanceV1Bridge;
  }
  // v4.4: 마음 앨범 다시 보기용 읽기 전용 대본. 상태를 바꾸지 않고 대사만 모은다.
  // v4.4.1: playerName 은 그 회차의 이름. 같은 장면에서 고른 선택지의 깃발만 따로 더한다(G 는 건드리지 않음)
  function romanceTranscript(id, pick, flagOn, playerName) {
    const ops = SCENES[id]; if (!ops) return null;
    const out = [], local = new Set(); let stop = false, romOn = false;
    const nm = t => String(t).replace(/\{name\}/g, () => String(playerName || '신입'));
    const ok = c => c.split('&').every(p => { p = p.trim(); const neg = p[0] === '!'; if (neg) p = p.slice(1);
      const f = p.slice(5), v = p.startsWith('flag:') ? !!(local.has(f) || (flagOn && flagOn(f))) : false; return neg ? !v : v; });
    const walk = list => { for (const o of list) { if (stop) return;
      if (o.op === 'say') out.push({ who: o.who || null, name: o.name || null, expr: o.expr || 'smile', text: nm(o.text) });
      else if (o.op === 'romcg') { const src = o.a[0] !== 'off' && romcgSrc(o.a[0]); if (src) { romOn = true; out.push({ ill: ap(src), title: LoveRomanceCG.title(o.a[0]) }); } else if (o.a[0] === 'off') romOn = false; }
      else if (o.op === 'ill' && !romOn && o.a[0] && o.a[0] !== 'off' && /^[a-z0-9_]+$/.test(o.a[0]) && illOn(o.a[0])) out.push({ ill: ap('img/cg/ill_' + o.a[0] + '.webp'), title: STILLS[o.a[0]].t });
      else if (o.op === 'if') walk(ok(o.cond) ? o.a : o.b);
      else if (o.op === 'choice') {
        if (Number.isInteger(pick) && o.opts[pick]) { const p = o.opts[pick]; for (const e of p.eff) if (e.startsWith('flag:')) local.add(e.slice(5)); out.push({ pick: nm(p.text) }); walk(p.ops); }
        else { out.push({ ask: nm(o.q || ''), opts: o.opts.map(p => nm(p.text)) }); stop = true; }
      } } };
    walk(ops); return out;
  }
  function romanceModal(html, wire) {
    if (!matchMedia('(orientation: portrait) and (max-width:700px)').matches ||
        !('HTMLDialogElement' in window)) return modal(html, wire);
    const d = document.createElement('dialog'); d.className = 'romance-portal';
    d.setAttribute('aria-label', '마음 수첩과 앨범'); d.innerHTML = html;
    document.body.append(d);
    return new Promise(resolve => {
      try { d.showModal(); }
      catch (_) { d.remove(); modal(html,wire).then(resolve); return; }
      const prev = modalClose; let closed = false;
      busyModal++;
      const finish = v => {
        if (closed) return; closed = true; busyModal = Math.max(0, busyModal - 1);
        modalClose = prev; if(d.open)d.close(); d.remove(); resolve(v);
      };
      modalClose = () => finish(null);
      d.addEventListener('cancel', ev => { ev.preventDefault(); finish(null); });
      d.addEventListener('close', () => finish(null));
      d.addEventListener('keydown', ev => ev.stopPropagation());
      d.addEventListener('click', ev => { if (ev.target === d) finish(null); });
      try { wire(d,finish); } catch (err) { console.warn('LOVE romance dialog:',err); finish(null); }
    });
  }

  function boot() {
    Object.assign(opt, load(OPT_KEY) || {}); applyOpt();
    SND.set('on', opt.on); SND.set('bgm', opt.bgm); SND.set('sfx', opt.sfx);
    FX.init($('#fx')); fit(); addEventListener('resize', fit);
    if (typeof LoveVN !== 'undefined') LoveVN.init();   // v7.1
    addEventListener('pagehide', readFlush); document.addEventListener('visibilitychange', () => { if (document.hidden) readFlush(); });   // 휴대폰은 뒤로 간 화면을 소리 없이 닫기도 한다(v7.2)
    // v7.2: 어디서든 그림 한 장이 깨지면 깨진 그림 표시를 숨기고, 2 · 4 · 8 · 16 · 30초 뒤에 다시 받아 본다(사이트가 새로 올라가는 동안 · 잠깐 끊긴 통신). 받으면 다시 보이고, 같은 그림을 배경으로 쓰는 칸(컷 뒤의 흐린 바탕)도 다시 그린다
    document.addEventListener('error', e => { const im = e.target; if (!im || im.tagName !== 'IMG' || !im.getAttribute('src')) return; const n = +(im.dataset.retry || 0), src = im.getAttribute('src'); im.dataset.retry = n + 1; im.style.visibility = 'hidden'; if (n < 5) setTimeout(() => { if (im.isConnected && im.getAttribute('src') === src) { im.removeAttribute('src'); im.setAttribute('src', src); } }, Math.min(30000, 2000 * 2 ** n)); }, true);
    document.addEventListener('load', e => { const im = e.target; if (im && im.tagName === 'IMG' && im.dataset.retry) { delete im.dataset.retry; im.style.visibility = ''; bgRedraw(im.getAttribute('src')); } }, true);
    // v5.8 세로 화면: 되는 기기(안드로이드)에서는 한 번 눌러 가로 전체 화면으로, 아이폰은 안내만
    { const rh = $('#rotate-hint'); if (rh && screen.orientation && screen.orientation.lock && document.documentElement.requestFullscreen) { rh.innerHTML = '<button type="button">📱 가로 전체 화면으로 보기</button>'; rh.querySelector('button').onclick = toggleFs; } }
    $('#stage').addEventListener('scroll', e => { e.target.scrollTop = 0; e.target.scrollLeft = 0; });
    { const p = BG.img('rooftop', 'eve'); if (p) IMG.get(p, true); }   // v7.2: 타이틀 배경을 맨 먼저 받는다(타이틀은 이 그림을 받은 뒤에 붙인다)
    IMG.all([ap('img/group.webp'), ...CHAR_IDS.flatMap(id => [facePath(id), standPath(id), bustPath(id)])]).then(() => {
      for (const id of CHAR_IDS) { const c = CHARS[id]; IMG.all([...new Set((typeof FACE2 !== 'undefined' && FACE2.on && FACE2.ids.includes(id) ? FACE2.faces.filter(k => !(FACE2.not && FACE2.not[id] || []).includes(k)) : c.faces).flatMap(k => [bustPath(id, k), facePath(id, k)])), ...c.alts.map(k => standPath(id, k)), ...c.cuts.map(k => cutPath(id, k))]); }
    });
    // 시차: 마우스(손가락)를 따라 배경은 반대로, 인물은 같은 쪽으로 조금 움직여 깊이가 생긴다
    { const st = $('#stage'), w = $('#world'); let raf = 0, px = 0, py = 0;
      st.addEventListener('pointermove', e => { const r = st.getBoundingClientRect(); px = ((e.clientX - r.left) / r.width - .5) * 2; py = ((e.clientY - r.top) / r.height - .5) * 2;
        if (!raf) raf = requestAnimationFrame(() => { raf = 0; w.style.setProperty('--px', px.toFixed(3)); w.style.setProperty('--py', py.toFixed(3)); }); }); }
    $('#stage').addEventListener('click', e => { if (e.target.closest('#hud-btns, #choices, #modal, .screen, #phone .top, #lab, #hot')) { SND.init(); return; } input(); });
    $('#hud-btns').onclick = e => {
      const b = e.target.closest('button'); if (!b) return; SND.init(); SND.sfx('click');
      const act = b.dataset.act;
      if (act === 'note') openNote(); else if (act === 'cal') openCal(); else if (act === 'photo') openGallery(); else if (act === 'log') openLog(); else if (act === 'talk') hudTalk(); else if (act === 'menu') openSettings(onPlaybar() ? 'play' : true); else if (act === 'hide') hideUi(true);
      else if (act === 'auto') { auto = !auto; skip = false; if (auto) input(); }
      else if (act === 'skip') { skip = !skip; auto = false; if (skip) input(); }
      else if (act === 'sound') { opt.on = !opt.on; SND.set('on', opt.on); store(OPT_KEY, opt); }
      refreshHud();
    };
    addEventListener('keydown', e => {
      if (e.key === 'Control') { ctrl = true; input(); return; }
      if ((e.key === 'f' || e.key === 'F' || e.key === 'ㄹ') && !e.ctrlKey && !busyModal && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') { toggleFs(); return; }
      if (e.key === 'Escape' && modalClose) { modalClose(); return; }
      if ((e.key === 'h' || e.key === 'H' || e.key === 'ㅗ') && (G || s2Mode) && !busyModal && !e.ctrlKey && e.target.tagName !== 'INPUT') { hideUi(!uiHidden()); return; }
      if (choiceKey && /^[1-9]$/.test(e.key)) { const b = document.querySelectorAll('#choices button')[+e.key - 1]; if (b) b.click(); return; }
      if (e.key === ' ' || e.key === 'Enter') { if (document.activeElement && document.activeElement.tagName === 'BUTTON') return; e.preventDefault(); input(); }
    });
    addEventListener('keyup', e => { if (e.key === 'Control') ctrl = false; });
    $('#stage').addEventListener('contextmenu', e => { if ((!G && !s2Mode) || busyModal || e.target.closest('.screen, #modal')) return; e.preventDefault(); hideUi(!uiHidden()); });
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
        <label>옷차림<select data-k="dress">${opt([['', '근무복'], ['sport', '야유회 운동복'], ['party', '파티 옷'], ['casual', '사복'], ['coat', '퇴근 외투']], st.dress)}</select></label>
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
      f.dataset.src = p; IMG.put(p, () => f.dataset.src === p, () => { f.querySelector('img').src = p; }, () => f.querySelector('img').removeAttribute('src'));
      const md = $('#dlg-mood'); md.textContent = MOOD[st.expr] || ''; md.classList.remove('go'); void md.offsetWidth; if (md.textContent) md.classList.add('go');
      speaker(st.a); mood(st.a, st.expr); if (AURA_BY_EXPR[st.expr]) aura(st.a, AURA_BY_EXPR[st.expr]);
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
  const S2API = {
    get G() { return G; }, standReady, s2cg, s2cgInfo: () => [...Object.entries(S2_CG), ...(typeof LoveSummer !== 'undefined' ? LoveSummer.cgIds().map(i => [i, LoveSummer.cg(i)]) : [])].map(([id, c]) => ({ id, src: 'img/cg/' + c[0] + '.webp', show: ap('img/cg/' + c[0] + '.webp'), title: c[1], on: !!(album().s2cg || {})[id] })), setBg, show, hide, say, ask, card, modal, toast, fadeIn, fadeOut, endScene, run, emote, mood, facePath, placeName, refreshHud,
    album, load, store, ALBUM_KEY, SAVE_KEY, sleep, openSettings, fmt, relLabel: REL_LABEL, relIcon: REL_ICON, fast: () => fast(),
    setDress: v => { dress = v || null; s2Hair = false; },
    setHair: v => { s2Hair = !!v && typeof HAIR !== 'undefined' && HAIR.on; return s2Hair; }, hairReady: ids => IMG.all(ids.flatMap(id => [standPath(id, HAIR.look), ...BUST9.map(e => bustPath(id, e, HAIR.look))])),
    setMode: (v, nm, team) => { s2Hair = false; s2Mode = !!v; s2Name = v ? (nm || null) : null; s2Team = v ? (team || null) : null; if (!v) skip = false; refreshHud(); if (!v && !SPECIAL) $('#hud').classList.add('off'); }, fx: a => fx(a), log: (who, t) => logs.push({ n: who, t }), clearLog: () => { logs = []; }, openLog: () => openLog(),
    bgHas: (k, tm) => !!(BG.img(k, tm) || (typeof BG.has === 'function' && BG.has(k))), title: () => location.reload()
  };
  // v7.1 미연시 화면 보강(js/vn_*.js · js/radio_v71.js)이 쓰는 묶음. 새 파일은 여기 적힌 것만 꺼내 쓴다
  const VN = {
    SCENES, READ, readKey, readMark: k => { if (!READ.has(k)) { READ.add(k); readDirty++; } }, ap, cgFile, standPath, bustPath, facePath, sleep, album, store, load, ALBUM_KEY, OPT_KEY, SAVE_KEY, modal, toast, card, say, ask, setBg, show, hide, emote, anim, fx, run, fadeIn, fadeOut, endScene, fmt, sayLine, narr, addAff, save,
    placeName, openAlbum, openSettings, openLog: () => openLog(), openSlots, albumReel, titleScreen, newState, refreshHud, spEnter, applyOpt, advance, illOn, hearts, wxOf, any,
    fast: () => fast(), picGet: src => IMG.get(src, true), picWait, clearLog: () => { logs = []; }, logAdd: (n, t, w) => { logs.push({ n, t, w }); if (logs.length > 160) logs.shift(); },
    stopAuto: () => { auto = false; skip = false; ctrl = false; }, setDress: v => { dress = v || null; }, s2cgOff: () => romcg(['off']), away: id => away(id),
    leaveTitle: async () => { const el = $('#screen-title'); el.onclick = null; clearInterval(titleTimer); await fadeOut(); el.classList.add('hidden'); el.innerHTML = ''; $('#stage').classList.remove('on-title'); FX.clear(true); logs = []; },
    get opt() { return opt; }, get G() { return G; }, set G(v) { G = v; }, get SPECIAL() { return SPECIAL; }, set SPECIAL(v) { SPECIAL = v; }, get busy() { return busyModal; }, get s2() { return s2Mode; }, get spr() { return sprites; }
  };
  return { boot, story, s2: S2API, vn: VN, _dbg: { moodPick, moodScene, afterOn, romEnd, afterView, kiss, badEnd, badMonth, badIdle, badEarly, badNight, badMark, badOtStop, badOtWarn, midBack, badAlbum, bakCode, bakParse, bakRestore, openBackup, collectRows, chiefMonth, specialGpt, exGpt, specialMenu, exgStats, exgEnding, EXG_KEY, EXG, get SPECIAL() { return SPECIAL; }, relState, relCands, relPick, relDirPick, s2Handover, relM, msg45, romcg, recall, recallOf, xendOffer, xendWho, xendAlbum, finale, arcRun, arcDue, arcEndKey, styleApp, choiceLog, ctxLine, ctxSay, metMark, addTr, topStyle, styleTitle, styleKey, cond, grade, meet, teamCards, slotPhase, amWork, night, idApp, guideApp, idCardGet, mailView, cafLunch, outLunch, pmTask, tripDay, tripGift, momCall, lunchActs, cafMenu, idcOf, ring, dailyApp, dailyNew, fortuneGet, fortHit, questState, questProg, questGoal, stampN, festOn, festsOf, festMeet, festSolo, chance, outside, dayPanel, planPick, memoEdit, apptAsk, planRun, planOk, calIcons, talkRoom, tkLive, tkTopic, hudTalk, messenger, contactCard, clubMeet, clubOk, outsideSlot, promiseGifts, finale, gramMe, newPost, notifs, myNew, noticeRoom, ntNew, sideJob, market, phoneHome, contactCard, gramOc, messenger, dmArrive, dmPlay, dmLog, mall, memGame, shipCheck, msgrNew, gram, dream, gramPosts, townMap, storyList, storyView, gchatPlay, gchatOpen, gchatLog, gcList, gcUnread, mailApp, mailList, laptop, schedHtml, homeHub, lapNew, SCENES, get G() { return G; }, set G(v) { G = v; }, run, credits, meet, dateOffer, bulgeum, cookie, setBg, show, save, mainLoop, endScene, emote, wear, fx, hide, dress: v => { dress = v || null; }, mood, wardrobe, faceFx, shop, morning, outsideSlot, slotPhase, incomingCall, openNote, openCal, phoneMenu, refreshHud, amWork, overtime, solo, apptClash, interact, approach, banter, planAppt, together, tellCal, birthdayTalk, inviteMaybe, deepTalk, albumReel, ill, openBackup, openSettings, openSlots, jealousy, jealousyAfter, openGallery, meet, addAff, addrize, achCheck, giftPrompt, openAlbum, memSave, openNote, say, midReview, rumor, recap, grade, card, fitText, applyOpt, opt, rumorAfter, letterWrite, letterGive, payday, weekly, weeklyBuild, openHelp, sickStart, sickEve, sickAfter, postit, chat, interact, secretView, openNote, romanceBridge, romanceTranscript, romanceAllows, openFridge, fridgeHtml, buyLog, homeAct } };
})();
const STORY = Game.story;
