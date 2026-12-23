// v6.5 새 기본 얼굴: 대사창 초상화 img/ch/<id>/e_v2_<표정>.webp, 작은 얼굴 f_v2_<표정>.webp
//  원래 그림(e_ · f_)은 그대로 둔다. on 을 false 로 바꾸면 예전 얼굴로 돌아간다. 옷차림별 얼굴(nh · hr1)은 바뀌지 않는다.
const FACE2 = {
  on: true,
  ids: ['meru', 'singyu', 'byeong', 'quokka', 'ramu', 'mok', 'gpt'],
  faces: ['smile', 'happy', 'surprise', 'think', 'flustered', 'worry', 'tired', 'proud', 'wink', 'focus', 'joy', 'warm', 'calm'],
  only: { mona: ['surprise'] }   // 정수리가 비쳐 보이던 한 장만 바꾼다
};
