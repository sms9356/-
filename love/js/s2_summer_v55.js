// v5.5 여름 연출: 5월 · 6월의 날씨, 자유 일정 날의 짧은 놀이(수집품), 새 배경 · 새 CG 연결.
// 점수 · 진행 저장은 건드리지 않는다. 수집품만 앨범(jr-love-album-v1)의 summer 칸에 남는다.
'use strict';
const LoveSummer = (() => {
  // 새 그림(배경 8 · CG 16)은 사용자 승인 뒤에만 켠다. 꺼져 있으면 원래 배경 · 스탠딩으로 진행한다
  const ART = true;

  // ───────── 새 그림 ─────────
  const NEWBG = { spark: ['day', 'night'], sriver: ['night'], samuse: ['day'], smarket: ['day'], srain: ['night'], greenhouse: ['day'], hydrangea: ['day'] };
  if (ART && typeof BG_IMG !== 'undefined') for (const k in NEWBG) BG_IMG[k] = [...new Set([...(BG_IMG[k] || []), ...NEWBG[k]])];
  // '달:경로:날' → 새 배경. '*' 는 모든 경로
  const SWAP = {
    '5:meru:22': 'spark/day', '5:ramu:22': 'spark/day', '5:aryeon:8': 'spark/day', '5:aryeon__friendship:8': 'spark/day', '5:singyu:22': 'sriver/night',
    '6:*:6': 'spark/day', '6:*:20': 'smarket/day', '6:singyu:19': 'smarket/day', '6:mona__friendship:19': 'smarket/day', '6:mok:19': 'samuse/day', '6:aryeon:19': 'spark/day',
    '6:mona:11': 'spark/night', '6:mona:19': 'greenhouse/day', '6:meru:25': 'srain/night', '6:mok__friendship:25': 'srain/night', '6:mok:25': 'sriver/night' };
  function bgFor(month, route, day, bg) {
    const s = ART && (SWAP[`${month}:${route}:${day}`] || SWAP[`${month}:*:${day}`]); if (!s) return bg;
    const [k, t] = s.split('/'); return [k, t, ...bg.slice(2)];
  }
  const hubBg = month => ART && month === 6 ? ['hydrangea', 'day'] : ['rooftop', 'eve'];
  // CG: id → [파일, 제목, 화면 효과]
  const CG = {
    s2ev_bingsu: ['cg_s2_bingsu_12', '올해 첫 빙수', null], s2ev_nightmkt: ['cg_s2_nightmkt_23', '야시장의 첫 줄', 'bokeh'],
    s2ev_watermelon: ['cg_s2_watermelon_26', '수박 한 통의 오후', null], s2ev_firefly: ['cg_s2_firefly_28', '손바닥 위의 작은 빛', 'firefly'],
    s3_gpt_25: ['cg_s3_gpt_25', '비 오는 날의 평가서', null], s3_meru_25: ['cg_s3_meru_25', '우산 속의 회의', 'rain'], s3_singyu_25: ['cg_s3_singyu_25', '비의 박자', 'rain'],
    s3_byeong_25: ['cg_s3_byeong_25', '농담 금지 십 분', 'rain'], s3_itwo_19: ['cg_s3_itwo_19', '적당히의 크기', 'steam'], s3_quokka_25: ['cg_s3_quokka_25', '끊긴 전화 다음', null],
    s3_ramu_25: ['cg_s3_ramu_25', '별이 하나 더', 'drizzle'], s3_mok_19: ['cg_s3_mok_19', '말로 찍은 사진', null], s3_aryeon_19: ['cg_s3_aryeon_19', '모델은 가만히', 'gust'],
    s3_mona_19: ['cg_s3_mona_19', '온실의 온도', 'dust'], s3_all_12: ['cg_s3_sea_12', '바다까지 두 시간', null], s3_all_30: ['cg_s3_end_30', '반년의 결재', null] };
  // v5.9 6월 우정 · 업무 · 팀 경로 전용 컷신 20장. 사용자 승인 뒤에만 켠다. 네 번째 값 1 = 위쪽 메뉴 줄 아래부터 보이기
  const ART59 = true;
  const CG59 = {
    s3_byeong__friendship_19: ['cg_s3_byeong_f19', '여섯 명의 야구표', null, 1], s3_singyu__friendship_19: ['cg_s3_singyu_f19', '중고 악보의 메모', 'dust', 1],
    s3_mok__friendship_19: ['cg_s3_mok_f19', '심사 위원 없는 노래 대회', 'bokeh', 1], s3_ramu__friendship_19: ['cg_s3_ramu_f19', '김치전 사십 장', 'steam', 1],
    s3_meru__friendship_19: ['cg_s3_meru_f19', '길 잃기 미션', null, 1], s3_quokka__friendship_19: ['cg_s3_quokka_f19', '현실 공방 체험', null, 1],
    s3_aryeon__friendship_19: ['cg_s3_aryeon_f19', '물건 한 개의 전시회', 'dust', 1], s3_itwo__friendship_25: ['cg_s3_itwo_f25', '부탁이라는 말', 'rain', 1],
    s3_mona__friendship_25: ['cg_s3_mona_f25', '큰 소리로 싫다고 한 날', null, 1], s3_gpt__friendship_19: ['cg_s3_gpt_f19', '길을 잃은 계획표', null, 1],
    s3_byeong__workplace_19: ['cg_s3_byeong_w19', '골목 간판 봉사', null, 1], s3_singyu__workplace_25: ['cg_s3_singyu_w25', '결산 전날의 역할', null, 1],
    s3_mok__workplace_19: ['cg_s3_mok_w19', '해 지는 시각', null, 1], s3_ramu__workplace_19: ['cg_s3_ramu_w19', '식품 박람회의 발바닥', null, 1],
    s3_meru__workplace_25: ['cg_s3_meru_w25', '자리를 비우는 연습', null, 1], s3_quokka__workplace_19: ['cg_s3_quokka_w19', '서버 옮기는 토요일', null, 1],
    s3_aryeon__workplace_19: ['cg_s3_aryeon_w19', '인쇄기 앞의 색', null, 1], s3_itwo__workplace_19: ['cg_s3_itwo_w19', '채용 박람회의 반대편', null, 1],
    s3_mona__workplace_25: ['cg_s3_mona_w25', '물이 새는 창고', null, 1], s3_normal_19: ['cg_s3_normal_19', '혼자 노는 토요일', null, 1] };
  if (ART59) Object.assign(CG, CG59);
  const cg = id => (ART && CG[id]) || null;
  const cgIds = () => ART ? Object.keys(CG) : [];
  const juneCg = (route, day) => cg(`s3_${route}_${day}`) ? `s3_${route}_${day}` : cg(`s3_all_${day}`) ? `s3_all_${day}` : null;

  // ───────── 날씨 ─────────
  const KIND = { sun: ['☀️', '맑음'], heat: ['🔆', '무더위'], cloud: ['⛅', '구름 조금'], wind: ['🍃', '바람'], clear: ['🌙', '맑은 밤'], drizzle: ['🌦️', '이슬비'], rain: ['🌧️', '장맛비'], shower: ['☔', '소나기'], storm: ['⛈️', '천둥비'], mist: ['🌫️', '비 갠 안개'], rainbow: ['🌈', '비 갠 뒤 맑음'] };
  const WET = ['drizzle', 'rain', 'shower', 'storm'];
  const DAY5 = 'sun cloud sun wind sun heat sun sun sun cloud sun heat wind cloud sun sun cloud wind storm sun heat sun clear heat cloud heat sun clear wind heat sun'.split(' ');
  const TMP5 = [21, 20, 22, 21, 23, 26, 23, 22, 24, 22, 23, 27, 22, 22, 24, 25, 23, 22, 20, 23, 27, 25, 24, 28, 24, 28, 26, 25, 24, 28, 26];
  const DAY6 = 'sun sun wind cloud sun sun cloud heat clear cloud wind sun sun drizzle heat shower cloud clear sun heat sun rain rain storm rain sun storm cloud drizzle rainbow'.split(' ');
  const TMP6 = [25, 27, 25, 24, 26, 26, 25, 31, 27, 26, 25, 28, 29, 23, 31, 24, 27, 28, 28, 32, 29, 23, 22, 21, 22, 29, 21, 26, 23, 27];
  const ONLY = { '6:byeong:19': 'drizzle' };
  const table = (month, day) => month === 6 ? DAY6[day - 1] : DAY5[day - 1];
  function info(month, day) { const k = table(month, day) || 'sun', t = (month === 6 ? TMP6 : TMP5)[day - 1]; return { kind: k, icon: KIND[k][0], name: KIND[k][1], temp: t, text: `${KIND[k][0]} ${KIND[k][1]} ${t}°` }; }
  const OUT = ['park', 'spark', 'river', 'sriver', 'street', 'srain', 'downtown', 'market', 'smarket', 'amuse', 'samuse', 'coast', 'hydrangea', 'busstop', 'rooftop', 'store', 'batting', 'camp', 'nightmkt', 'bike', 'hike', 'rose', 'flea', 'ball', 'barley', 'ferry', 'star'];
  const SHUT = ['server', 'bar', 'karaoke', 'pcbang', 'cinema', 'aquarium', 'pocha', 'pub', 'copy', 'boardcafe'];   // 창이 없거나 안 보이는 곳: 소리만
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timer = 0, on = [], cur = null;
  function clear() {
    clearTimeout(timer); timer = 0; for (const m of on) FX.off(m); on = []; cur = null;
    const e = document.getElementById('s2wx'); if (e) e.remove(); const w = document.getElementById('world'); if (w) w.classList.remove('wxwet', 'wxin');
  }
  const fxOn = (...l) => { for (const m of l) if (!FX.has(m)) { FX.on(m); on.push(m); } };
  function glass(n) {
    let h = ''; const R = Math.random;
    for (let i = 0; i < n; i++) { const s = 6 + R() * R() * 26; h += `<i style="left:${(R() * 100).toFixed(1)}%;top:${(R() * 78).toFixed(1)}%;width:${s.toFixed(0)}px;height:${(s * (1.1 + R() * .5)).toFixed(0)}px;--d:${(R() * 9).toFixed(1)}s;--t:${(6 + R() * 9).toFixed(1)}s;--y:${(R() < .4 ? 120 + R() * 260 : R() * 14).toFixed(0)}px"></i>`; }
    return `<div class="gl">${h}</div>`;
  }
  // 번개: 한 번에 두 번 이하로만 번쩍이고, 간격은 7초보다 길다. 「동작 줄이기」면 번쩍임 없이 소리만
  function bolt(out) {
    const e = document.getElementById('s2wx'); if (!e || cur !== 'storm') return;
    if (!calm()) {
      let x = 200 + Math.random() * 880, y = 0, p = `M${x} 0`; while (y < 300) { y += 26 + Math.random() * 34; x += -38 + Math.random() * 76; p += `L${x.toFixed(0)} ${y.toFixed(0)}`; }
      const f = document.createElement('div'); f.className = 'bolt'; f.innerHTML = out ? `<svg viewBox="0 0 1280 720"><path d="${p}"/></svg>` : ''; e.appendChild(f); setTimeout(() => f.remove(), 900);
    }
    setTimeout(() => { if (cur === 'storm') SND.sfx('thunder'); }, 500 + Math.random() * 900);
    timer = setTimeout(() => bolt(out), 7500 + Math.random() * 7000);
  }
  // month · day 의 날씨를 지금 배경에 입힌다. force 를 주면 그 날씨로, wet=false 면 비를 내리지 않는다
  function weather(month, day, bg, { route = '', wet, force } = {}) {
    clear(); if (typeof FX === 'undefined') return null;
    let k = force || ONLY[`${month}:${route}:${day}`] || table(month, day) || 'sun';
    if (!force && wet && !WET.includes(k)) k = 'rain';
    if (!force && wet === false && WET.includes(k) && !ONLY[`${month}:${route}:${day}`]) k = 'cloud';
    const [key, time] = bg, out = OUT.includes(key), w = document.getElementById('world'); if (!w) return null;
    if (time === 'night' && ['sun', 'heat', 'rainbow'].includes(k)) k = 'clear'; if (time !== 'night' && k === 'clear') k = 'sun';
    cur = k; const e = document.createElement('div'); e.id = 's2wx'; e.className = `k-${k} t-${time}${out ? ' out' : ' in'}`;
    const rainy = WET.includes(k); let h = '';
    if (rainy) {
      w.classList.toggle('wxwet', out); w.classList.toggle('wxin', !out && !SHUT.includes(key));
      if (out) { h = '<div class="wet"></div>' + (k === 'drizzle' ? '<div class="ms"></div>' : ''); fxOn(...(k === 'drizzle' ? ['drizzle'] : k === 'storm' ? ['storm', 'rain'] : ['rain', 'drizzle']), 'ripple'); }
      else if (!SHUT.includes(key)) h = '<div class="cool"></div>' + '<div class="run"></div>' + glass(k === 'drizzle' ? 40 : 80);
      SND.amb('rain');
    } else if (out) {
      if (k === 'sun') h = time === 'day' ? '<div class="sn"></div><div class="bm"></div>' : '<div class="gold"></div>';
      if (k === 'heat') h = '<div class="sn"></div><div class="bm"></div><div class="ht"></div>';
      if (k === 'cloud') h = '<div class="cl"></div>';
      if (k === 'mist') h = '<div class="ms"></div>';
      if (k === 'rainbow') h = '<div class="rb1"></div><div class="gold"></div>';
      if (k === 'wind') fxOn('gust'); if (k === 'clear') fxOn('stars');
    }
    e.innerHTML = h; const sp = document.getElementById('sprites'); w.insertBefore(e, sp);
    if (k === 'storm') timer = setTimeout(() => bolt(out), 2600);
    return k;
  }

  // ───────── 짧은 놀이 ─────────
  // gauge: 움직이는 눈금을 멈춘다 · tap: 나타나는 것을 누른다 · pick: 셋 중 하나를 고른다. 건너뛰어도 손해가 없다
  const PLAY = {
    '5:6': { id: 'aircon', kind: 'gauge', ic: '🌬️', name: '26도 리모컨', t: '에어컨 온도 맞추기', how: '눈금이 26도에 왔을 때 멈추세요.', min: 18, max: 30, goal: 26, unit: '도', go: '멈춰!',
      r: ['(담요파와 선풍기파가 동시에 고개를 끄덕였다. 사무실 역사상 첫 합의였다.)', '(누군가는 담요를 꺼냈고 누군가는 소매를 걷었다. 그럭저럭 평화로웠다.)', '(리모컨은 조용히 지부장님 서랍으로 들어갔다. 다들 못 본 척했다.)'] },
    '5:12': { id: 'bingsu', kind: 'pick', ic: '🍧', name: '첫 빙수 숟가락', t: '빙수 고명 고르기', how: '마지막 고명을 하나만 올릴 수 있어요.', opts: [['🫘', '팥 한 국자 더', '(팥이 산처럼 쌓였다. 한 숟가락에 여름이 다 들어 있었다.)', 3], ['🍡', '인절미 세 조각', '(떡이 셋인데 사람이 넷이었다. 조용한 눈치 싸움이 시작됐다.)', 3], ['🍑', '복숭아 조림', '(달고 시원한 냄새가 옆 테이블까지 번졌다. 옆 테이블도 복숭아로 바꿨다.)', 3]] },
    '5:23': { id: 'lantern', kind: 'pick', ic: '🏮', name: '야시장 등불', t: '등불 뽑기', how: '세 개의 등불 중 하나를 고르세요. 안에 작은 상품이 들어 있어요.', luck: 1, opts: [['🏮', '첫 번째 등불', '(나무 부채가 나왔다. 부치니까 꼬치 냄새가 났다.)', 3], ['🏮', '두 번째 등불', '(방울 달린 열쇠고리였다. 걸을 때마다 존재감이 생겼다.)', 3], ['🏮', '세 번째 등불', '(꽝이라고 적힌 종이와 사탕 하나. 사탕이 맛있어서 꽝 같지 않았다.)', 2]] },
    '5:26': { id: 'seed', kind: 'gauge', ic: '🍉', name: '수박씨 기록표', t: '수박씨 멀리 뱉기', how: '힘이 가장 셀 때 멈추세요. 종이컵 과녁까지 90칸이에요.', min: 0, max: 100, goal: 90, unit: '칸', go: '퉤!',
      r: ['(씨가 종이컵 한가운데로 들어갔다. 탕비실에 정적이 흐르고, 곧 함성이 터졌다.)', '(컵 옆에 떨어졌다. 아깝다는 소리가 네 군데서 났다.)', '(씨는 내 신발 위에 떨어졌다. 아무도 못 봤기를 바랐다. 다 봤다.)'] },
    '5:28': { id: 'firefly', kind: 'tap', ic: '✨', name: '반딧불이 세기', t: '반딧불이 세기', how: '켜지는 불빛을 살짝 눌러 세어 보세요. 잡지 않고 세기만 해요.', thing: '🟡', cls: 'glow', n: 12, sec: 14, good: [9, 5],
      r: ['(아홉이 넘으니 세는 걸 그만두고 싶어졌다. 그냥 많다고 기억하기로 했다.)', '(몇 마리는 이미 센 녀석 같았다. 그래도 괜찮았다.)', '(세려고 하면 꺼졌다. 가만히 있으니 다시 켜졌다.)'] },
    '6:2': { id: 'icecream', kind: 'pick', ic: '🍦', name: '냉동고 셋째 줄', t: '냉동고 속 신상 찾기', how: '세 번째 줄 밑에서 손에 잡히는 것을 하나 꺼내세요.', luck: 1, opts: [['🍉', '세모난 것', '(수박 맛이었다. 씨까지 초콜릿이라 다 먹었다.)', 3], ['🌽', '길쭉한 것', '(옥수수 맛이었다. 겉은 바삭하고 속은 할머니 댁이었다.)', 3], ['🥛', '네모난 것', '(미숫가루 맛이었다. 한 입에 여름 방학이 돌아왔다.)', 3]] },
    '6:12': { id: 'shell', kind: 'tap', ic: '🐚', name: '유리병 조개껍데기', t: '조개껍데기 줍기', how: '파도가 다시 오기 전에 조개껍데기를 주우세요.', thing: '🐚', cls: 'sand', n: 12, sec: 14, good: [9, 5],
      r: ['(유리병이 반이나 찼다. 흔들면 바다 소리 비슷한 게 났다.)', '(예쁜 것만 골랐더니 몇 개 안 됐다. 그게 더 좋았다.)', '(파도가 한발 빨랐다. 대신 젖은 발이 시원했다.)'] },
    '6:15': { id: 'fan', kind: 'gauge', ic: '🎐', name: '미풍의 자리', t: '선풍기 바람 맞추기', how: '서류가 날아가지 않는 미풍(35)에서 멈추세요.', min: 0, max: 100, goal: 35, unit: '', go: '여기!',
      r: ['(머리카락은 흔들리고 서류는 가만히 있었다. 다들 이 자리에 테이프로 표시를 해 두자고 했다.)', '(영수증 한 장이 천천히 날아올랐다. 셋이 손을 뻗어 잡았다.)', '(견적서 스무 장이 한꺼번에 이륙했다. 십 분 동안 다 같이 주웠다.)'] },
    '6:16': { id: 'drop', kind: 'tap', ic: '💧', name: '처마 밑 물방울', t: '떨어지는 빗방울 받기', how: '처마에서 떨어지는 물방울을 눌러 손바닥에 받아 보세요.', thing: '💧', cls: 'fall', n: 14, sec: 15, good: [10, 5],
      r: ['(손바닥에 작은 웅덩이가 생겼다. 옆 사람이 박수를 쳤다.)', '(몇 개는 놓치고 몇 개는 받았다. 소매가 다 젖었다.)', '(물방울은 전부 신발로 떨어졌다. 양말이 먼저 여름을 맞았다.)'] },
    '6:20': { id: 'melon', kind: 'pick', ic: '🔔', name: '통통 소리 감정사', t: '수박 두드려 고르기', how: '두드린 소리를 듣고 가장 잘 익은 수박을 고르세요. 🔊를 누르면 소리가 나요.', knock: 1, opts: [['🍉', '“통, 통.”', '(반으로 가르자 새빨갰다. 과일 가게 사장님이 스카우트 제의를 하셨다.)', 3, 300], ['🍉', '“퍽, 퍽.”', '(너무 익어 있었다. 주스로 만들자는 말에 모두 찬성했다.)', 1, 110], ['🍉', '“깡, 깡.”', '(조금 덜 익었다. 아삭한 게 좋은 사람도 있는 법이다.)', 2, 720]] } };
  const ORDER = Object.keys(PLAY);
  // 그 사람의 반응 [잘했을 때, 아쉬웠을 때] — 관계와 상관없이 어울리는 말
  const REACT = {
    gpt: [['proud', '정확합니다. 이 결과는 결재 없이 승인하겠습니다.'], ['smile', '과정이 좋았습니다. 결과는 다음 분기에 보완하지요.']],
    meru: [['joy', '별 세 개! 노트에 바로 붙일게요!'], ['wink', '이런 건 망해야 더 오래 기억나요. 진짜로요.']],
    singyu: [['happy', '오차가 거의 없어요. 조금 소름 돋았어요.'], ['smile', '오차는 있었지만, 재미는 흑자예요.']],
    byeong: [['joy', '오, 뭐야. 연습했지? 솔직히 말해.'], ['smile', '크크, 괜찮아. 나도 저번에 그랬어. 비밀이다.']],
    itwo: [['happy', '집중하는 얼굴이 좋았어요. 결과까지 좋았네요.'], ['smile', '괜찮아요. 방금 다 같이 웃었잖아요.']],
    quokka: [['joy', '퍼펙트 클리어! 숨은 업적 떴어요!'], ['wink', '재도전 버튼은 내년 여름에 열려요. 그때 또 해요.']],
    ramu: [['happy', '대단해요! 이건 맛있는 걸로 축하해야 해요!'], ['smile', '아쉬울 땐 간식이에요! 자, 하나 드세요!']],
    mok: [['joy', '여러분, 오늘의 우승자입니다! 박수!'], ['happy', '도전 정신상 드릴게요! 제가 방금 만들었어요!']],
    aryeon: [['smile', '…꽤 하네. 방금 장면, 그려 둘게.'], ['think', '실패한 표정이 더 재밌었어. 칭찬이야.']],
    mona: [['happy', '와… 저, 속으로 엄청 응원했어요.'], ['smile', '저도 그런 거 잘 못해요. 그래서 조금 반가웠어요.']] };
  const has = (month, day) => !!PLAY[`${month}:${day}`];
  const stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);
  const gradeGauge = (p, v) => { const d = Math.abs(v - p.goal) / (p.max - p.min); return d <= .045 ? 3 : d <= .14 ? 2 : 1; };
  const gradeTap = (p, n) => n >= p.good[0] ? 3 : n >= p.good[1] ? 2 : 1;

  function board(p, A) {
    let stop = () => {};
    return A.modal(`<div class="mg"><h3>${p.ic} ${p.t}<small>${p.how}</small></h3><div class="mgb"></div><div class="row mgr"><button class="btn sub" data-skip>건너뛰기</button></div></div>`, (m, done) => {
      const b = m.querySelector('.mgb'), row = m.querySelector('.mgr'); m.querySelector('[data-skip]').onclick = () => { stop(); done(null); };
      const end = r => { stop(); b.classList.add('end'); SND.sfx(r.star >= 3 ? 'fanfare' : 'chime'); row.innerHTML = `<b class="st">${stars(r.star)}</b><button class="btn" data-ok>좋아요</button>`; const o = row.querySelector('[data-ok]'); o.onclick = () => done(r); o.focus(); };
      if (p.kind === 'gauge') {
        const pos = v => (v - p.min) / (p.max - p.min) * 100;
        b.innerHTML = `<div class="gz"><u style="left:${pos(p.goal) - 4.5}%;width:9%"></u><i></i></div><div class="gv">준비</div><button class="btn go">${p.go}</button>`;
        const bar = b.querySelector('i'), txt = b.querySelector('.gv'), go = b.querySelector('.go'), t0 = performance.now(), T = calm() ? 3600 : 2100; let v = p.min, live = true;
        const tick = t => { if (!live || !bar.isConnected) return; const x = ((t - t0) % T) / T, k = x < .5 ? x * 2 : 2 - x * 2; v = p.min + (p.max - p.min) * k; bar.style.left = k * 100 + '%'; txt.textContent = Math.round(v) + p.unit; requestAnimationFrame(tick); };
        stop = () => { live = false; }; requestAnimationFrame(tick);
        go.onclick = () => { if (!live) return; live = false; SND.sfx('stamp'); go.remove(); const star = gradeGauge(p, v); end({ star, text: p.r[3 - star], v: Math.round(v) }); }; go.focus();
      } else if (p.kind === 'tap') {
        b.innerHTML = `<div class="tf ${p.cls}"></div><div class="gv">0 / ${p.n}</div>`;
        const f = b.querySelector('.tf'), txt = b.querySelector('.gv'); let n = 0, made = 0, tm = 0, over = false; const every = p.sec * 1000 / (p.n + 1.5), life = every * 2.4;
        const fin = () => { if (over) return; over = true; clearTimeout(tm); if (!f.isConnected) return; const star = gradeTap(p, n); f.innerHTML = ''; txt.textContent = `${n} / ${p.n}`; end({ star, text: p.r[3 - star], v: n }); };
        const add = () => {
          if (over || !f.isConnected) return; if (made >= p.n) { tm = setTimeout(fin, life); return; } made++;
          const t = document.createElement('button'); t.className = 'th'; t.setAttribute('aria-label', p.name); t.textContent = p.thing; t.style.cssText = `left:${6 + Math.random() * 82}%;top:${p.cls === 'fall' ? 2 : 8 + Math.random() * 66}%;--l:${life}ms`;
          t.onclick = () => { if (t.dataset.x) return; t.dataset.x = 1; n++; SND.sfx('pop'); t.classList.add('got'); txt.textContent = `${n} / ${p.n}`; setTimeout(() => t.remove(), 260); if (made >= p.n && !f.querySelector('.th:not(.got)')) { clearTimeout(tm); tm = setTimeout(fin, 350); } };
          f.appendChild(t); setTimeout(() => { if (!t.dataset.x) t.remove(); }, life); tm = setTimeout(add, every);
        };
        stop = () => { over = true; clearTimeout(tm); }; tm = setTimeout(add, 500);
      } else {
        const list = p.opts.map(o => [Math.random(), o]).sort((x, y) => x[0] - y[0]).map(x => x[1]), vals = p.luck ? p.opts.map((o, i) => [o, i]) : list.map((o, i) => [o, i]);
        b.innerHTML = `<div class="pk">${vals.map(([o], i) => `<div><button class="btn sub pc" data-i="${i}"><span>${o[0]}</span>${o[1]}</button>${p.knock ? `<button class="kn" data-k="${i}" aria-label="두드려 보기">🔊 톡톡</button>` : ''}</div>`).join('')}</div>`;
        b.querySelectorAll('[data-k]').forEach(k => { k.onclick = () => { const o = vals[+k.dataset.k][0]; SND.sfx(o[4] < 200 ? 'knock' : o[4] < 500 ? 'pop' : 'clink'); k.parentNode.classList.remove('hit'); void k.offsetWidth; k.parentNode.classList.add('hit'); }; });
        b.querySelectorAll('[data-i]').forEach(k => { k.onclick = () => { const o = p.luck ? list[+k.dataset.i] : vals[+k.dataset.i][0]; b.querySelectorAll('button').forEach(z => { z.disabled = true; }); k.classList.add('on'); k.querySelector('span').textContent = o[0] === '🏮' ? '🎁' : o[0]; end({ star: o[3], text: o[2] }); }; });
        b.querySelector('[data-i]').focus();
      }
    });
  }
  // 놀이 하나를 진행한다. who = 이번 회차의 사람(없으면 지문만). 결과를 돌려주고, 건너뛰면 null
  async function play(month, day, who, A) {
    const p = PLAY[`${month}:${day}`]; if (!p) return null;
    const r = await board(p, A); if (!r) return null;
    const al = A.album(); al.summer = al.summer || {}; const first = !al.summer[p.id]; al.summer[p.id] = Math.max(al.summer[p.id] || 0, r.star); A.store(A.ALBUM_KEY, al);
    if (r.star >= 3) A.fx(['sparkle']);
    await A.say({ who: null, text: r.text });
    const l = REACT[who]; if (l) { const [x, t] = l[r.star >= 3 ? 0 : 1]; A.show(who, 'center'); await A.say({ who, expr: x, text: t }); }
    A.toast(`<span class="ico">${p.ic}</span><span>여름 수집품 <b>${p.name}</b> ${stars(r.star)}${first ? '' : ' · 이미 있어요'}</span>`);
    return r;
  }
  function album(al) {
    const s = (al && al.summer) || {}, n = ORDER.filter(k => s[PLAY[k].id]).length;
    return `<div class="s2gal"><div class="hd"><b>🌻 여름 수집품 ${n} / ${ORDER.length}</b></div><div class="rows smr">${ORDER.map(k => { const p = PLAY[k], v = s[p.id], [mo, d] = k.split(':'); return `<div class="en${v ? ' on' : ''}"><i>${v ? p.ic : '🔒'}</i><b>${v ? p.name : '???'}</b><small>${v ? stars(v) : `${mo}월 ${d}일 자유 일정`}</small></div>`; }).join('')}</div></div>`;
  }
  return { ART, bgFor, hubBg, cg, cgIds, juneCg, info, table, weather, clear, now: () => cur, has, play, board, album, _t: { PLAY, REACT, CG, CG59, ART59, SWAP, NEWBG, KIND, WET, OUT, gradeGauge, gradeTap } };
})();
if (typeof module === 'object' && module.exports) module.exports = LoveSummer;
