// v2.9.2 데이터: 호칭 변화 · 업적
'use strict';

// ── 호칭 변화: 그 사람의 호감도가 오르면 나를 부르는 말이 바뀐다 ──
// ADDR_AT = [가까워짐, 아주 가까워짐] 호감도 기준. 고백 엔딩의 상대는 언제나 「아주 가까워짐」
const ADDR_AT = [50, 85];
// [대본 속 원래 말, 가까워졌을 때, 아주 가까워졌을 때]. {name} = 내 이름 전체, {given} = 성을 뺀 이름
// 뒤에 붙는 조사(이/가 · 은/는 · 을/를 · 과/와 · 이랑/랑 · 이에요/예요)는 엔진이 새 호칭에 맞게 고친다
const ADDR = {
  gpt: [['{name} 사원', '{name} 씨', '{given} 씨']],
  meru: [['{name} 씨', '{given} 씨', '{given} 씨'], ['후배님', '후배님', '{given} 후배님']],
  singyu: [['{name} 씨', '{name} 씨', '{given} 씨']],
  itwo: [['{name} 씨', '{given} 씨', '우리 {given} 씨']],
  quokka: [['{name} 님', '{given} 님', '듀오 {given} 님']],
  ramu: [['{name} 씨', '{given} 씨', '꿀{given} 씨']],
  mok: [['{name} 씨', '{given} 씨', '단짝 {given} 씨'], ['{name} 님', '{given} 님', '단짝 {given} 씨']],
  mona: [['{name} 님', '{name} 씨', '{given} 씨'], ['{name} 씨', '{name} 씨', '{given} 씨']],
  // 반말하는 두 사람은 「신입」이라고 부르다가, 아주 가까워지면 이름을 부른다({ya} = 아/야)
  byeong: [['신입', '신입', '{given}{ya}', 'voc']],
  aryeon: [['신입', '신입', '{given}{ya}', 'voc']],
};
// 호칭이 바뀔 때 알림에 쓰는 한마디
const ADDR_SAY = {
  gpt: ['이제 사원 대신 「{a}」라고 부른다', '사무실 밖에서는 「{a}」라고 부른다'],
  meru: ['성을 빼고 「{a}」라고 부른다', '「{a}」 — 사수의 특별 호칭'],
  singyu: ['', '드디어 「{a}」라고 부른다. 장부에도 그렇게 적혀 있다'],
  itwo: ['성을 빼고 「{a}」라고 부른다', '어느새 「{a}」라고 부른다'],
  quokka: ['닉네임처럼 「{a}」라고 부른다', '게임 파티 이름표처럼 「{a}」'],
  ramu: ['성을 빼고 「{a}」라고 부른다', '꿀처럼 달게 「{a}」라고 부른다'],
  mok: ['성을 빼고 「{a}」라고 부른다', '행사장에서도 「{a}」라고 외친다'],
  mona: ['「님」 대신 「{a}」라고 부른다', '조금 떨리는 목소리로 「{a}」'],
  byeong: ['', '「신입」 대신 처음으로 「{a}」라고 부른다'],
  aryeon: ['', '「신입」이 아니라 「{a}」. …다시는 안 바꾼대'],
};

// ── 업적: 회차를 넘어 앨범에 남는다. t = 이름, d = 조건, ic = 그림 글자, ok(g, al) = 달성했는지 ──
const CNT = (g, k) => ((g && g.cnt) || {})[k] || 0;
const ACH = [
  { k: 'end1', ic: '🎓', t: '첫 결재', d: '엔딩을 처음으로 본다', ok: (g, al) => Object.keys(al.ends).length >= 1 },
  { k: 'love', ic: '💌', t: '마음 결재, 승인', d: '누군가에게 마음을 전하는 엔딩을 본다', ok: (g, al) => CHAR_IDS.some(id => al.ends[id]) },
  { k: 'normal', ic: '🤝', t: '모두의 동료', d: '「모두의 동료」 엔딩을 본다', ok: (g, al) => !!al.ends.normal },
  { k: 'end5', ic: '📚', t: '결재 서류 절반', d: '엔딩 5개를 모은다', ok: (g, al) => Object.keys(al.ends).length >= 5 },
  { k: 'endall', ic: '👑', t: '전원 결재 완료', d: '엔딩 11개를 모두 모은다', ok: (g, al) => Object.keys(al.ends).length >= CHAR_IDS.length + 1 },
  { k: 'cake', ic: '🍰', t: '다 같이, 케이크', d: '창립기념일에 모두와 케이크를 자른다', ok: (g, al) => !!al.ills.cake_all },
  { k: 'reel', ic: '🎞', t: '4월의 앨범', d: '엔딩 뒤 흐르는 앨범을 끝까지 본다', ok: (g, al) => !!al.reelDone },
  { k: 'bday', ic: '🎂', t: '생일 요정', d: '한 번의 4월에 생일 4명을 모두 먼저 축하한다', ok: g => CNT(g, 'bday') >= 4 },
  { k: 'hob', ic: '📰', t: '사내 기자', d: '한 번의 4월에 10명의 취미를 모두 알아낸다', ok: g => !!g && Object.keys(g.hob || {}).length >= 10 },
  { k: 'facts', ic: '📒', t: '인사 수첩 마스터', d: '한 번의 4월에 수첩 사실 30개를 채운다', ok: g => !!g && Object.values(g.facts || {}).reduce((s, l) => s + l.length, 0) >= 30 },
  { k: 'aff100', ic: '💯', t: '마음 만점', d: '누군가의 호감도를 100까지 올린다', ok: g => !!g && CHAR_IDS.some(id => g.aff[id] >= 100) },
  { k: 'pop5', ic: '💕', t: '사내 인기인', d: '한 번의 4월에 5명의 호감도를 50 이상으로 만든다', ok: g => !!g && CHAR_IDS.filter(id => g.aff[id] >= 50).length >= 5 },
  { k: 'all30', ic: '🌸', t: '모두와 친구', d: '10명 모두의 호감도를 30 이상으로 만든다', ok: g => !!g && CHAR_IDS.every(id => g.aff[id] >= 30) },
  { k: 'name1', ic: '💬', t: '이름으로 불러 줘', d: '누군가 나를 애칭으로 부르기 시작한다', ok: g => !!g && CHAR_IDS.some(id => ((g.addr || {})[id] || 0) >= 2) },
  { k: 'name10', ic: '🗣️', t: '이름 부자', d: '10명 모두의 호칭이 바뀐다', ok: g => !!g && CHAR_IDS.every(id => ((g.addr || {})[id] || 0) >= (ADDR_SAY[id][0] ? 1 : 2)) },
  { k: 'keep', ic: '🤙', t: '약속은 지킨다', d: '약속을 7번 지킨다', ok: g => CNT(g, 'kept') >= 7 },
  { k: 'ot', ic: '🌙', t: '야근 동지', d: '야근을 5번 한다', ok: g => !!g && (g.ot || 0) >= 5 },
  { k: 'gift', ic: '🎁', t: '센스쟁이', d: '가장 좋아하는 선물을 5번 건넨다', ok: g => CNT(g, 'gift') >= 5 },
  { k: 'date3', ic: '🎢', t: '주말이 기다려져', d: '한 번의 4월에 주말 데이트를 3번 한다', ok: g => !!g && Object.keys(g.flags || {}).filter(k => /^date_[a-z]+$/.test(k)).length >= 3 },
  { k: 'rich', ic: '💰', t: '알뜰 수습', d: '돈을 10만 원 모은다', ok: g => !!g && g.money >= 100000 },
  { k: 'gradeS', ic: '📈', t: '우수 수습사원', d: '수습 평가에서 S를 받는다', ok: g => !!g && g.grade === 'S' },
  { k: 'ills', ic: '🎬', t: '컷신 수집가', d: '컷신의 절반을 앨범에 모은다', ok: (g, al) => Object.keys(STILLS).filter(k => al.ills[k]).length >= Math.ceil(Object.keys(STILLS).length / 2) },
  { k: 'hidden', ic: '📷', t: '히든 컷 헌터', d: '히든 컷을 모두 찾는다', ok: (g, al) => Object.keys(HIDDEN).every(k => al.cgs[k]) },
];
