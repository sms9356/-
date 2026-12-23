// v6.0 히든 「파티가 끝난 뒤」 자료. 그림 a 마주 봄 · b 눈을 감음 · c 주인공과 둘이 함께(1인칭 예외). 2026-12-22 사용자 승인
'use strict';
const AFTER_ART = true;
const AFTER_KISS = true;   // ③ 주인공과 둘이 함께 나오는 키스 그림(af_<id>_c)도 승인 뒤 켠다
const AFTER_NO_B = ['mok'];   // 눈 감은 그림이 아직 없는 사람: 마주 보는 그림에서 바로 두 사람 그림으로. 그림이 오면 비운다
const AFTER = {
  meru: { t: '관람차에 빈 소원', at: '막차가 떠난 정류장' }, singyu: { t: '관객은 한 명', at: '불 꺼진 재즈 바' }, byeong: { t: '연장전', at: '한강 둔치의 가로등 아래' },
  itwo: { t: '마지막 장부터 읽지 않는 사람', at: '밤 공원의 벤치' }, quokka: { t: '서버실 18도', at: '파란 불빛의 전산실' }, ramu: { t: '별점 여섯 개', at: '편의점 앞 파라솔' },
  mok: { t: '파티가 끝난 자리', at: '아무도 없는 연회장' }, aryeon: { t: '스케치북 뒷장', at: '노란 스탠드의 작업실' }, mona: { t: '떼지 않는 포스트잇', at: '달빛 드는 사무실 창가' },
};
if (AFTER_ART) for (const [id, a] of Object.entries(AFTER)) {
  STILLS['af_' + id + '_a'] = { t: a.t, who: id }; CG_IMG.push('ill_af_' + id + '_a');
  if (!AFTER_NO_B.includes(id)) { STILLS['af_' + id + '_b'] = { t: a.t + ' · 눈을 감으면', who: id }; CG_IMG.push('ill_af_' + id + '_b'); }
  if (AFTER_KISS) { STILLS['af_' + id + '_c'] = { t: a.t + ' · 첫 키스', who: id }; CG_IMG.push('ill_af_' + id + '_c'); }
}
