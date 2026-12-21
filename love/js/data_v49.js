// v4.9 옷장: 여자 직원 9명의 데이트룩(dt1~5)·일상룩(cs1~5). 사용자 검토·승인을 받은 옷만 아래 WARDROBE 에 넣는다.
// 태그: day 낮 나들이 · night 저녁·밤 · act 몸을 쓰는 곳(자전거·등산·볼링 등). 원래 옷(date/casual)도 후보에 남는다.
const WARDROBE = {
  // 예: mona: { date: [['dt1', 'day'], ['dt2', 'night']], casual: [['cs1', 'act']] },
};
const WARDROBE_ACT = ['hike', 'bike', 'gym', 'batting', 'bowling', 'camp', 'amuse'];
const WARDROBE_NIGHT = ['bar', 'pocha', 'cinema', 'karaoke', 'nightmkt', 'river', 'pcbang'];
// 승인된 옷은 그 인물의 옷 목록에도 넣어 초상화 아래 옷 가림(dressed)·대본 @show 가 그대로 통하게 한다
for (const id in WARDROBE) for (const base in WARDROBE[id]) for (const [k] of WARDROBE[id][base]) if (CHARS[id] && !CHARS[id].outfits.includes(k)) CHARS[id].outfits.push(k);
// v4.9 표정 얼굴 조각: 승인된 인물만 넣는다. [얼굴 중심에서 왼쪽, 눈높이에서 위, 너비, 높이] (얼굴 높이 = 눈~턱 단위)
const FACEX = {
};
// 얼굴 각도가 달라 조각이 어긋나는 옷(검수에서 걸러 낸 것) 'id/look'
const FACEX_SKIP = [];
