// v5.7 단체 야유회(5월 21일) · 여름 여행(6월 26일) 진행. 원고는 s2_trip_v57.js.
// 그날의 자유 일정 앞에 이어지는 긴 이벤트로, 점수 · 진행 기록은 바꾸지 않는다. 만난 사람과 놀이 기록만 앨범(jr-love-album-v1)의 trip 칸에 남는다.
'use strict';
const LoveTrip = (() => {
  // 새 그림(배경 4 · CG 26)은 2026-12-22 사용자 승인으로 켰다. 꺼져 있으면 비슷한 배경과 전신 그림으로 진행한다
  const ART = true;
  const T = () => LoveTripV57.trips, SM = () => (typeof LoveSummer !== 'undefined' ? LoveSummer : null), PICKS = 3;
  const ON = { '5:21': 'outing', '6:26': 'pool' }, IC = { outing: '🏕️', pool: '🏊' }, NAME = { outing: '단체 야유회', pool: '여름 여행' };
  const NEWBG = { lawn: ['day', 'eve'], pool: ['day'], poolnight: ['night'] };
  const OLD = { 'lawn/day': 'spark/day', 'lawn/eve': 'spark/eve', 'pool/day': 'coast/day', 'poolnight/night': 'camp/night' };   // 그림을 켜기 전에 대신 쓰는 배경
  const CG = {
    s2out_group1: ['야유회 단체사진 ①「칼퇴」'], s2out_group2: ['야유회 단체사진 ② 제각각 점프'], s2out_group3: ['야유회 단체사진 ③ 언덕 위의 뒷모습'], s2out_group4: ['야유회 단체사진 ④ 화로 앞', 'bokeh'],
    s3pool_group1: ['여름 여행 단체사진 ① 입수 직전'], s3pool_group2: ['여름 여행 단체사진 ② 라면 한 냄비', 'bokeh'] };
  for (const k of ['outing', 'pool']) for (const id in T()[k].who) CG[(k === 'outing' ? 's2out_' : 's3pool_') + id] = [T()[k].who[id].title];
  if (ART) {
    if (typeof BG_IMG !== 'undefined') for (const k in NEWBG) BG_IMG[k] = [...NEWBG[k]];
    if (SM()) for (const k in CG) SM()._t.CG[k] = ['cg_' + k, CG[k][0], CG[k][1] || null, 1];
  }
  const bgOf = (k, t) => { const s = !ART && OLD[k + '/' + t]; return s ? s.split('/') : [k, t]; };
  const on = (month, day) => ON[month + ':' + day] || null;
  const title = k => T()[k].title, label = k => `${IC[k]} ${NAME[k]}`;

  // 짧은 놀이: LoveSummer 의 놀이판을 그대로 쓴다(건너뛰기 가능)
  const PLAY = {
    balloon: { kind: 'tap', ic: '🎈', name: '물풍선 받기', t: '물풍선 받기', how: '날아오는 물풍선을 터지기 전에 눌러 받으세요.', thing: '🎈', cls: 'grass', n: 14, sec: 15, good: [10, 5],
      r: ['(열 개 넘게 받아 냈다. 「저 신입, 아니 저 사원 누구야!」 하는 소리가 들렸다. 우리 팀이 먼저 그늘을 골랐다.)', '(반은 받고 반은 맞았다. 앞머리에서 물이 떨어졌다. 점심 자리는 두 번째로 골랐다.)', '(거의 다 맞았다. 시원했다. 그늘 자리는 이긴 팀이 옆을 내주어서 결국 같이 앉았다.)'] },
    tube: { kind: 'gauge', ic: '🛟', name: '튜브 경주', t: '튜브 경주', how: '벽에 닿기 직전, 가장 힘이 실릴 때(85) 발을 차세요.', min: 0, max: 100, goal: 85, unit: '', go: '발차기!',
      r: ['(튜브가 물 위를 미끄러져 벽을 탁 쳤다. 뒤에서 환호가 터졌다. 상품은 시원한 물 한 병이었다.)', '(반 뼘 차이로 두 번째였다. 이긴 사람도 진 사람도 물에 빠졌으니 비긴 셈이다.)', '(발이 물 대신 옆 튜브를 찼다. 튜브 두 개가 같이 빙글빙글 돌았다.)'] } };

  function rec(A) { const al = A.album(); al.trip = al.trip || {}; return al; }
  function mark(A, k, f) { const al = rec(A); f(al.trip[k] = al.trip[k] || { who: {}, play: {} }); A.store(A.ALBUM_KEY, al); }
  const seen = (al, k) => (al && al.trip && al.trip[k]) || { who: {}, play: {} };

  // 만날 사람 고르기: 아직 안 본 사람이 먼저 눈에 띄게. 한 명 이상 만나면 그만 모일 수 있다
  function choose(A, k, left, met) {
    const s = seen(A.album(), k).who, W = T()[k].who;
    return A.modal(`<div class="trp"><h3>${label(k)} · 누구에게 가 볼까?<small>이번에 만날 수 있는 사람 ${left}명 · 📷 는 이미 만나 본 장면</small></h3><div class="trpick">${Object.keys(W).map(id => `<button data-w="${id}" style="--c:${CHARS[id].color}"${met.includes(id) ? ' disabled' : ''}><img src="${A.facePath(id, met.includes(id) ? 'happy' : 'smile')}" alt=""><b>${CHARS[id].name}</b><small>${met.includes(id) ? '방금 만났어요' : s[id] ? '📷 ' + W[id].title : W[id].title}</small></button>`).join('')}</div>${met.length ? '<div class="row"><button class="btn sub" data-w="">이제 다 같이 모인다</button></div>' : ''}</div>`,
      (m, done) => { m.querySelectorAll('[data-w]').forEach(b => { b.onclick = () => done(b.dataset.w || 'end'); }); const f = m.querySelector('[data-w]:not([disabled])'); if (f) f.focus(); }, false);
  }

  // k: outing | pool, who: 이번 회차의 사람, rel: 관계. 다시 보기에서도 같은 함수를 쓴다
  async function play(k, { who, rel, route, only }, A) {
    const trip = T()[k], month = trip.month, day = k === 'outing' ? 21 : 26; let cg = null, cur = [];
    const off = () => { A.hide('all'); cur = []; };
    async function runOps(ops) {
      for (const o of ops) {
        if (o[0] === 'bg') {
          off(); if (cg) { await A.s2cg(null); cg = null; }
          await A.fadeOut(); const [b, t] = bgOf(o[1], o[2]), sun = document.getElementById('s2sun'); if (sun) sun.className = t;
          A.setDress(o[3]); await A.setBg(b, t, 'cut'); SND.bgm(o[4]); if (SM()) SM().weather(month, day, [b, t], { route, wet: false, force: t === 'night' ? 'clear' : 'sun' });
          await A.fadeIn();
        } else if (o[0] === 'cg') {
          off(); if (cg && !o[1]) { await A.s2cg(null); cg = null; } else if (o[1]) { if (await A.s2cg(o[1])) cg = o[1]; }
        } else if (o[0] === 'l') {
          const [, id, x, t] = o;
          if (id && id !== 'me' && CHARS[id]) {
            if (!cg && !cur.includes(id)) { if (cur.length >= 2) off(); A.show(id, cur.length ? 'right' : 'center', id === 'gpt' && k === 'outing' ? 'run' : undefined); if (cur.length) A.show(cur[0], 'left', cur[0] === 'gpt' && k === 'outing' ? 'run' : undefined); cur.push(id); }
            await A.say({ who: id, expr: x || 'smile', text: t });
          } else await A.say({ who: id === 'me' ? 'me' : null, text: t });
        } else if (o[0] === 'ask') { const i = await A.ask(o[1], o[2].map(c => c.t)); await runOps(o[2][i].ops); }
        else if (o[0] === 'play') await game(o[1]);
        else if (o[0] === 'pick') await meet();
      }
    }
    async function game(key) {
      const p = PLAY[key], r = SM() ? await SM().board(p, A) : null; if (!r) return;
      mark(A, k, m => { m.play[key] = Math.max(m.play[key] || 0, r.star); }); if (r.star >= 3) A.fx(['sparkle']);
      await A.say({ who: null, text: r.text });
    }
    // 연인에게만 이어지는 한 줄
    async function ours(w) { if (w === who && rel === 'romance') { A.fx(['hearts']); await A.say({ who: null, text: k === 'outing' ? '(돌아서려는데 옷자락이 살짝 붙잡혔다. 「이따 버스에서 옆자리.」 작은 목소리였다. 고개를 끄덕이는 데 한참 걸렸다.)' : '(다들 저쪽에서 떠드는 사이, 새끼손가락이 잠깐 걸렸다가 풀렸다. 물보다 손끝이 더 오래 시원했다.)' }); } }
    async function meet() {
      const met = [];
      while (met.length < PICKS) {
        off(); if (cg) { await A.s2cg(null); cg = null; }
        const w = await choose(A, k, PICKS - met.length, met); if (!w || w === 'end') break;
        met.push(w); await runOps(trip.who[w].ops);
        await ours(w);
        mark(A, k, m => { m.who[w] = 1; }); off(); if (cg) { await A.s2cg(null); cg = null; }
        A.toast(`<span class="ico">📷</span><span>${NAME[k]} <b>${CHARS[w].name}</b> · ${trip.who[w].title}</span>`);
      }
    }
    if (only) {   // LOVE_V72 감상실: 사람을 고르던 자리에서 그 사람 장면만. 앨범에도 적지 않는다
      const at = trip.ops.findIndex(o => o[0] === 'pick'); await runOps(trip.ops.slice(0, at).filter(o => o[0] === 'bg').slice(-1));
      await runOps(trip.who[only].ops); await ours(only); off(); if (cg) { await A.s2cg(null); cg = null; } return;
    }
    await A.card(`${month}월 ${day}일 ${k === 'outing' ? '금' : '토'}요일`, `${IC[k]} ${trip.title}`, k === 'outing' ? '상반기 단체 야유회' : '가고 싶은 사람만, 결국 열한 명', 1900);
    await runOps(trip.ops); off(); if (cg) { await A.s2cg(null); cg = null; }
    mark(A, k, m => { m.done = 1; });
  }

  // 앨범 칸: 다녀온 뒤에는 다시 가서 못 만난 사람을 만날 수 있다
  function album(al) {
    const ks = ['outing', 'pool'];
    return ks.map(k => { const s = seen(al, k), W = T()[k].who, n = Object.keys(W).filter(i => s.who[i]).length;
      return `<div class="s2gal"><div class="hd"><b>${label(k)} · 만난 사람 ${n} / ${Object.keys(W).length}</b>${s.done ? `<button class="btn sub" data-trip="${k}">↻ 다시 가기</button>` : ''}</div><div class="rows trp">${Object.keys(W).map(i => `<div class="en${s.who[i] ? ' on' : ''}"><small>${CHARS[i].name}</small><b>${s.who[i] ? W[i].title : '🔒 ???'}</b></div>`).join('')}${Object.keys(PLAY).filter(p => (p === 'balloon') === (k === 'outing')).map(p => `<div class="en${s.play[p] ? ' on' : ''}"><small>놀이</small><b>${s.play[p] ? `${PLAY[p].ic} ${PLAY[p].name} ${'★'.repeat(s.play[p])}${'☆'.repeat(3 - s.play[p])}` : '🔒 ???'}</b></div>`).join('')}</div></div>`; }).join('');
  }
  return { ART, on, title, label, play, album, _t: { CG, PLAY, NEWBG, OLD, ON, PICKS } };
})();
if (typeof module === 'object' && module.exports) module.exports = LoveTrip;
