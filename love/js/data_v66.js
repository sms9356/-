// v6.6 「처음 보는 얼굴」 — 우는 · 화난 표정(cry · tear · angry · pout)과 4월 장면 10편의 배치. 장면 원고는 story_v66.js
'use strict';
// 새 그림(표정 44장 · 컷신 10장)을 켜는 스위치. false 면 표정은 지금 있는 비슷한 얼굴로, 컷신은 그림 없이 나온다
const ART66 = true;
const MOOD_FACES = ['cry', 'tear', 'angry', 'pout'];
Object.assign(FACE_FALLBACK, {
  cry: ['cry', 'worry', 'think', 'calm', 'smile'], tear: ['tear', 'warm', 'happy', 'smile'],
  angry: ['angry', 'worry', 'focus', 'think', 'calm', 'smile'], pout: ['pout', 'worry', 'think', 'focus', 'calm', 'smile'],
});
// when: day = 점심 · 퇴근 전에, eve = 퇴근 직후에. dry = 비 오거나 흐린 날에는 나오지 않는다(옥상 노을)
const MOOD66 = {
  meru: { when: 'eve', t: '별표가 지워진 날' }, singyu: { when: 'day', t: '고칠 수 없는 숫자' }, byeong: { when: 'eve', dry: 1, t: '땀이야' },
  itwo: { when: 'eve', t: '휴지를 건네는 쪽' }, quokka: { when: 'day', t: '모니터에 붙은 비밀번호' }, ramu: { when: 'day', t: '웃지 않는 통화' },
  mok: { when: 'eve', t: '주인공이 된 폭죽' }, aryeon: { when: 'day', t: '덮어쓴 원본' }, mona: { when: 'day', t: '처음 해 본 말' }, gpt: { when: 'eve', t: '그 지시는 반려합니다' },
};
const MOOD_RULE = { from: 6, to: 27, aff: 15, gap: 2 };   // 날짜(0 = 4월 1일) · 필요한 호감 · 장면 사이 쉬는 날
if (ART66) for (const id of Object.keys(MOOD66)) { STILLS['mood_' + id] = { t: MOOD66[id].t, who: id, hd: 1 }; CG_IMG.push('ill_mood_' + id); }
// 새 얼굴 파일: 새 기본 얼굴을 쓰는 7명은 e_v2_<표정>, 이투 · 한아련 · 모나양은 e_<표정>, 헤드셋을 벗은 쿼카는 e_nh_<표정>
const BUST_MORE = ART66 ? { 'quokka/nh': MOOD_FACES } : {};
if (ART66) { FACE2.not = { gpt: ['cry'] };   // 지피티 지부장의 우는 얼굴은 만들지 않았다(쓰지 않음)
  FACE2.faces.push(...MOOD_FACES); for (const id of CHAR_IDS) if (!FACE2.ids.includes(id)) CHARS[id].faces.push(...MOOD_FACES); }
