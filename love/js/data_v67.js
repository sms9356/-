// v6.7 흠을 고친 서 있는 그림. 예전 그림(a_<옷>.webp)은 그대로 두고 새 파일(a_v2_<옷>.webp)을 쓴다
'use strict';
// 그림 4장 사용자 승인 2026-12-23. false 로 바꾸면 예전 그림이 나온다
const ART67 = true;
const STAND2 = ART67 ? ['itwo/cs1', 'mok/pballoon', 'mok/wcamera', 'ramu/cs4'] : [];
// 풍선처럼 머리 위로 그림이 길어진 만큼 크게 그려 몸 크기를 그대로 둔다
const LOOK_H = ART67 ? { 'mok/pballoon': 1.096 } : {};
if (ART67) {
  Object.assign(OUTFIT_ANCH, { 'mok/pballoon': [-1.6, 15.3, 22.3, 26.7, 14.4], 'itwo/cs1': [.7, .9, 10.6, 14.5, 13.8] });
  FACEX_SKIP.push('itwo/cs1');   // 새 얼굴에는 예전 얼굴에서 오린 표정 조각을 겹치지 않는다
}

// ── 두 번째 묶음: 이투 13장(대사창과 같은 얼굴) · 신발 구멍 4장. 새 파일은 a_v3_<옷>.webp · x_v2_<표정>.webp
// 그림 17장 · 표정 12개 사용자 승인 2026-12-24. false 로 바꾸면 예전 그림이 나온다
const ART67B = true;
const ITWO3 = ["stand", "cs1", "cs2", "cs3", "cs4", "cs5", "dt1", "dt2", "dt3", "dt4", "dt5", "sm1", "sm2"];
const STAND3 = ART67B ? [...ITWO3.map(k => 'itwo/' + k), 'meru/cs1', 'meru/cs5', 'mona/cs5', 'ramu/cs1'] : [];
// 새 얼굴 전용 표정 조각: 옷이 달라도 얼굴 크기가 같아 자리도 하나다
const FACEX2 = ART67B ? { itwo: { looks: ITWO3, reg: Object.fromEntries("happy surprise worry think flustered cry tear angry pout proud wink tired".split(' ').map(k => [k, [-0.9018, -0.6443, 1.7916, 1.6365]])) } } : {};
if (ART67B) Object.assign(OUTFIT_ANCH, {
  'itwo/': [0.56, 0.26, 9.58, 14.99, 14.34],
  'itwo/cs1': [0.13, 0.25, 9.58, 15.0, 14.36],
  'itwo/cs2': [0.38, 0.25, 9.59, 15.01, 14.38],
  'itwo/cs3': [0.23, 0.23, 9.42, 14.75, 14.14],
  'itwo/cs4': [0.16, 0.25, 9.59, 15.01, 14.38],
  'itwo/cs5': [-0.04, 0.25, 9.58, 15.0, 14.36],
  'itwo/dt1': [0.3, 0.23, 9.42, 14.75, 14.14],
  'itwo/dt2': [0.11, 0.25, 9.58, 15.0, 14.37],
  'itwo/dt3': [-0.16, 0.25, 9.59, 15.01, 14.38],
  'itwo/dt4': [0.13, 0.25, 9.58, 15.0, 14.36],
  'itwo/dt5': [-0.28, 0.23, 9.41, 14.75, 14.14],
  'itwo/sm1': [-0.48, 0.24, 9.57, 15.0, 14.38],
  'itwo/sm2': [0.28, 0.24, 9.59, 15.03, 14.41],
});
