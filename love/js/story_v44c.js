// v4.4 로맨스 확장 대본 ③ — 목츄리 · 한아련 · 모나양 (규칙은 story_v44a.js 머리말과 같다)
'use strict';

STORY(`
# rom_mok_1 | 준비물 사이의 메모
(츄리 씨가 행사용 소품 상자를 뒤적이다가 작은 메모지 묶음을 꺼냈다. 색이 열두 가지다.)
mok.joy: 짜잔! 운영팀에서 안내 말씀 드립니다~ 찾았습니다! 오늘 남은 행사 메모지 하나 있어요.
mok.happy: 오늘 만난 기념으로 하나 드릴까요? 첫날 로비에서 사원증 건네준 사람이 주는 거니까 의미 있어요!
? 어떻게 답할까?
- 좋아요, 잘 간직할게요. | flag:rc_rom_mok_1_0
mok.surprise: 정말요? 간직까지?
mok.joy: 그럼 별표까지 그려 드릴게요! 쓱쓱. 이건 한정판이에요. 세상에 한 장!
- 같이 다른 메모를 골라요. | flag:rc_rom_mok_1_1
mok.happy: 오! 서로한테 어울리는 색 고르기죠? 저는 이미 정했어요. {name} 씨는 하늘색!
?end
(작은 종이 한 장이 주머니 안으로 들어갔다. 하루 종일 주머니가 조금 따뜻했다.)

# rom_mok_2 | 행사가 끝난 뒤
(행사가 끝난 다목적홀. 풍선이 반쯤 바람 빠진 채 천장에 붙어 있다. 츄리 씨가 접이식 의자에 털썩 앉았다.)
mok.smile: 헤헤, 오늘도 성공! 다들 즐거워했죠?
mok.focus: …근데요. 다 끝나고 나면 가끔 갑자기 허전해요. 다들 즐거우면 좋은데, 저는 다음 행사를 준비해야 하니까. 박수는 금방 끝나고요.
@if flag:rc_rom_mok_1_0
mok.smile: 그 메모지, 아직 갖고 있어요? …아, 됐어요. 그냥 물어본 거예요.
@endif
? 어떻게 답할까?
- 이제 편히 앉아요. 저도 옆에 있을게요. | flag:rc_rom_mok_2_0
mok.surprise: ……
mok.smile: 오늘은 더 꾸밀 필요 없어서 좋네요. 풍선 안 불어도 되고, 박수 안 쳐도 되고.
- 혼자 정리할 시간이 필요해요? | flag:rc_rom_mok_2_1
mok.smile: 물어봐 줘서 고마워요. 조금만 쉬고, 같이 가요. 정리는 같이 하면 금방이에요.
?end
(화려한 장식 대신, 조용한 숨소리가 들렸다. 츄리 씨가 처음으로 「!」 없이 말한 날이었다.)

# rom_mok_3 | 둘이면 충분한 날
(츄리 씨가 휴대폰 카메라를 들었다가, 찍지 않고 내려놓았다.)
mok.focus: 이상하죠? 저 원래 뭐든 진행하고 사진 찍고 목소리 바꾸면서 장난치는데요.
mok.smile: 오늘은 특별한 이벤트가 없는데도 기억에 남을 것 같아요. 그냥… 같이 있어서요. 이런 건 사진으로 안 남겨도 될 것 같아요.
@if flag:rc_rom_mok_2_0
mok.happy: 행사 끝나고 옆에 있어 준 날 있잖아요. 그날부터 행사가 끝나는 게 덜 무서워졌어요.
@endif
? 어떻게 답할까?
- 평범한 날도 같이 보내요. | flag:rc_rom_mok_3_0
@emo mok heart
mok.joy: 좋아요! 그런 날이 더 많으면 좋겠다. 기획서 필요 없는 날!
- 오늘은 사진 없이 기억해요. | flag:rc_rom_mok_3_1
mok.wink: 네! 마음에 저장 완료! 용량 무제한이에요.
?end
(둘은 아무 계획 없이 조금 더 걸었다. 츄리 씨가 처음으로 다음 일정을 확인하지 않았다.)

# date_mok_a | 포토부스의 네 장
@fx confetti
(놀이공원. 관람차 아래 포토부스 앞에서 츄리 씨가 손짓했다. 머리띠가 두 개다.)
@fx confetti off
@romcg rom_date_mok_a zoom
mok.joy: 자, 포토부스 촬영 안내드립니다~! 같이 찍어도 괜찮아요? 아니면 그냥 구경하러 가도 돼요!
@romcg off
? 어떻게 답할까?
- 좋아요. 포즈 하나씩 골라요. | flag:rc_date_mok_a_0
mok.happy: 콜! 첫 장은 평범하게, 둘째는 놀란 척, 셋째는 마음대로, 넷째는… 비밀!
@sfx shutter
(네 번째 컷에서 츄리 씨는 포즈를 안 잡고 그냥 웃었다. 그게 제일 잘 나왔다.)
- 오늘은 풍경만 찍어요. | flag:rc_date_mok_a_1
mok.smile: 좋아요! 함께 본 풍경도 추억이죠. 관람차 꼭대기 찍으러 가요!
?end
(조명 사이를 걸으며 웃음이 이어졌다. 츄리 씨는 사진 한 장을 지갑 사원증 뒤에 꽂았다.)

# date_mok_b | 작은 공예 워크숍
(번화가의 아담한 공예 가게. 색종이와 리본, 작은 비즈가 가지런히 놓여 있다.)
mok.happy: 우리 각자 소품 하나 만들어 볼래요? 선물 안 해도 괜찮아요. 만드는 게 재밌는 거니까!
? 어떻게 답할까?
- 서로에게 어울리는 색만 추천해요. | flag:rc_date_mok_b_0
mok.joy: 완전 좋아요! 취향 발견 미션! {name} 씨는… 역시 하늘색. 저는요? 저는요?
- 제 소품은 제 마음대로 만들래요. | flag:rc_date_mok_b_1
mok.wink: 네! 나도 내 스타일대로 해 볼게요. 다 만들고 나서 동시에 공개!
?end
(서로 다른 모양의 작은 소품이 완성됐다. 츄리 씨 것에는 리본이 일곱 개 달려 있었다.)

# pov_mok_01 | 기획서에 없는 기념일
@bg office night
@show mok center
(퇴근 후 빈 사무실. 츄리는 새 기획서의 빈 페이지를 띄워 놓고 웃었다.)
mok.focus: 행사는 사람을 많이 모으는 일이라고 생각했는데.
mok.smile: 한 사람이랑 조용히 있는 것도 좋구나. 이건 기획서에 어떻게 쓰지. 참가 인원 2명. 예산 0원. 만족도… 측정 불가.
? 무엇을 적을까
- 작은 메모를 기억한다. | flag:rc_pov_mok_01_0
mok.happy: 하늘색 메모지. 그 색이 참 좋았다. 특별한 이유는 없어도.
- 평범한 날을 기억한다. | flag:rc_pov_mok_01_1
mok.joy: 그냥 같이 있는 시간도 기념일이다! 기념일 목록에 날짜 없는 칸 하나 추가.
?end
(기획서 맨 뒤에, 작은 별 스티커가 하나 붙었다.)

# after_mok_01 | 둘의 평범한 기념일
@bg cafe eve
@show mok center casual
(카페 구석 테이블. 장식 하나 없이, 작은 조각 케이크 하나에 초 하나.)
mok.smile: 오늘은 거창한 계획 없어요. 풍선도 없고, 현수막도 없어요.
mok.happy: 우리 둘이면 충분해서요! …이 말 하려고 일주일 연습했어요.
? 어떻게 할까
- 작은 케이크면 좋아요. | flag:rc_after_mok_01_0
mok.joy: 좋아요! 사진은 원하면 한 장만. 원하면!
- 다음엔 제가 계획해도 돼요? | flag:rc_after_mok_01_1
mok.surprise: 진짜요? 저 기획만 하고 기획당해 본 적 없어요!
mok.happy: 부담 없이 해요. 같이 정해도 되고요!
?end
(촛불 하나만으로도 그날은 충분했다.)

# rom_aryeon_1 | 스케치의 여백
(아련 씨가 반쯤 그린 스케치 한 장을, 내가 다가가자 반으로 접었다.)
aryeon.flustered: 아, 아직 끝난 거 아니야! 잠깐만, 보여 줄 부분은 내가 골라 줄게. 기대는 조금만 해.
aryeon.think: 미완성은 남한테 안 보여 줘. 여백이 덜 정리됐거든.
? 어떻게 답할까?
- 완성하면 보고 싶어요. | flag:rc_rom_aryeon_1_0
aryeon.smile: 그래. 네가 보고 싶다면, 그때 보여 줄게. 대신 칭찬은 구체적으로 해. 「예쁘다」 금지.
- 지금은 안 보여 줘도 괜찮아요. | flag:rc_rom_aryeon_1_1
aryeon.surprise: …….
aryeon.smile: 그 말 좋네. 부담 없어서. 보통은 「뭐 그렸어? 보여 줘」부터 하거든.
?end
(스케치북이 조용히 닫혔다. 표지 모서리에 연필 가루가 묻어 있었다.)

# rom_aryeon_2 | 서로 다른 색
(아련 씨가 색상표를 한참 들여다보고 있었다. 시안 두 개가 모니터에 나란히 떠 있다.)
aryeon.think: 이 색이 맞다고 생각했어. 근데 네 취향은 다르더라. 지난번 회의 때.
aryeon.flustered: …틀렸다는 뜻은 아니야. 그냥, 신경 쓰였어. 같은 걸 보는데 다르게 보인다는 게.
@if flag:rc_rom_aryeon_1_1
aryeon.smile: 안 보여 줘도 된다고 했던 그 스케치. 거기도 이 색 썼어.
@endif
? 어떻게 답할까?
- 다른 시선도 재미있어요. | flag:rc_rom_aryeon_2_0
aryeon.smile: 응. 같은 풍경인데 다르게 보인다는 게 좋아. 디자이너한테는 그게 제일 귀한 거야.
- 각자 좋아하는 색을 골라요. | flag:rc_rom_aryeon_2_1
aryeon.happy: 좋아. 그럼 두 가지로 남기자. A안, B안 말고. 네 색, 내 색.
?end
(색상표 위에 두 가지 색이 나란히 남았다. 아련 씨는 그 칩 두 개를 잘라 모니터 옆에 붙였다.)

# rom_aryeon_3 | 보여 주고 싶은 그림
(아련 씨가 먼저 스케치북을 펼쳤다. 누가 시키지도 않았는데.)
aryeon.flustered: 있잖아. 지난번 네가 웃던 표정이 계속 생각나더라. 그려도 되는지 먼저 물어보고 싶었어.
@if flag:rc_rom_aryeon_1_0
aryeon.think: 완성하면 보여 주기로 했잖아. 이건 아직 미완성인데… 이번엔 먼저 보여 주고 싶었어.
@endif
aryeon.think: 허락 없이 그리는 건 싫어. 사람 얼굴은 그 사람 거니까.
@fx blush
? 어떻게 답할까?
- 괜찮아요. 어떤 느낌으로요? | flag:rc_rom_aryeon_3_0
@fx blush off
@emo aryeon heart
aryeon.smile: 빛이 들어온 순간. 오래 기억하고 싶어서. …창가에서 웃던 거.
aryeon.flustered: 그러니까 지금 그렇게 웃지 마. 집중 안 돼.
- 오늘은 기억만 해 주세요. | flag:rc_rom_aryeon_3_1
@fx blush off
aryeon.smile: 응. 그럴게. 보여 주는 게 전부는 아니니까.
aryeon.think: 기억은 내가 제일 잘하는 거야. 그림보다.
?end
(아련 씨는 더 서두르지 않았다. 스케치북을 무릎 위에 두고, 창밖의 빛이 옮겨 가는 걸 같이 봤다.)

# date_aryeon_a | 전시의 두 시선
(조용한 미술관. 둘은 서로 다른 그림 앞에 멈춰 섰다.)
@ill gallery_aryeon pan dust
aryeon.think: 오, 난 이 그림보다 저쪽 여백이 좋다! 넌 왜 거기 섰어? 감상 한번 들어 보자.
@if flag:rc_rom_aryeon_2_0
aryeon.smile: 같은 걸 다르게 보는 거, 재밌다고 했지. 오늘 그거 실험해 보자.
@endif
@ill off
? 어떻게 답할까?
- 색이 차분해서 좋아요. | flag:rc_date_aryeon_a_0
aryeon.surprise: 차분해서.
aryeon.smile: 그렇구나. 네 설명 들으니까 다르게 보이네. 난 이 그림, 시끄러운 줄 알았거든.
- 설명하기보다 잠깐 보고 싶어요. | flag:rc_date_aryeon_a_1
aryeon.smile: 응. 천천히 봐. 나도 옆에 있을게. 말 안 해도 돼.
?end
(전시장을 나서며 각자 가장 기억에 남는 작품을 말했다. 둘 다 같은 그림을 골랐다. 아련 씨가 작게 웃었다.)

# date_aryeon_b | 빛이 머무는 스케치
@fx leaves
(공원 벤치. 나무 사이로 늦은 빛이 비친다. 아련 씨는 스케치북을 가져왔지만 펴지 않았다.)
@romcg rom_date_aryeon_b pan
aryeon.smile: 오늘은 그림 안 그려도 돼. 그냥, 보고 싶은 풍경이 있었어. 이 시간에만 이렇게 비쳐.
@romcg off
? 어떻게 답할까?
- 같이 풍경을 봐요. | flag:rc_date_aryeon_b_0
aryeon.smile: …좋네. 다음에도 이 시간에 오고 싶어. 같이.
- 한 장 그려 볼까요? | flag:rc_date_aryeon_b_1
aryeon.happy: 좋아. 서로 허락한 것만 그리자. 너는 나무, 나는 벤치. 사람은 빼고.
aryeon.flustered: …아니다. 사람도 그려. 허락할게.
?end
(스케치북 위에, 조용한 오후가 내려앉았다.)

# pov_aryeon_01 | 공개하지 않은 페이지
@bg home night
@show aryeon center casual
(아련은 스케치북 맨 뒷장, 연필 자국이 가장 진한 페이지를 손가락으로 짚었다.)
aryeon.think: 회사 사람들을 다 그렸어. 따뜻하게. 아무도 모르게.
aryeon.flustered: 그런데 이 페이지만 몇 번을 지웠는지 몰라. 표정이 안 잡혀서. …아니, 잡혔는데 너무 잘 잡혀서.
? 무엇을 할까
- 그림의 여백을 기억한다. | flag:rc_pov_aryeon_01_0
aryeon.smile: 그 여백에, 그 사람 말도 조금 들어 있어. 「안 보여 줘도 괜찮아요」.
- 이 페이지는 혼자 간직한다. | flag:rc_pov_aryeon_01_1
aryeon.smile: 이건 안 보여 줘도 돼. 나만 아는 페이지도 하나쯤은 있어야지.
?end
(스케치북은 소중한 기록처럼 조용히 닫혔다.)

# after_aryeon_01 | 두 사람이 본 풍경
@bg home day
@show aryeon center casual
(작은 액자에 공원 벤치 스케치가 들어 있었다. 늦은 빛이 연필 선 사이로 비친다.)
aryeon.smile: …너랑 봤던 빛이야. 마음에 들면, 같이 걸어 두자.
? 어떻게 할까
- 우리 둘만의 기억 같아요. | flag:rc_after_aryeon_01_0
aryeon.happy: 응. 같이 본 풍경이니까. 서명도 두 개 넣을 거야.
- 천천히 어디에 둘지 골라요. | flag:rc_after_aryeon_01_1
aryeon.smile: 좋아. 서로 편한 곳에. 여백도 생각해야 하고. 벽도 캔버스야.
?end
(그림은 두 사람이 함께한 시간을 조용히 보여 줬다.)

# rom_mona_1 | 이름 없는 포스트잇
(모나 씨가 수첩 사이에서 노란 포스트잇 한 장을 꺼냈다가, 다시 넣으려다, 결국 내밀었다.)
mona.flustered: 어우, 이거 직접 드리려니 조금 민망하네요! 고맙다는 말 적어 놨어요. 이름은 안 썼지만요.
? 어떻게 답할까?
- 읽어도 괜찮을까요? | flag:rc_rom_mona_1_0
mona.surprise: 네, 네…!
mona.smile: 직접 보여 드리고 싶었어요. 그래서 이번엔 책상에 몰래 안 붙이고 들고 왔어요.
(「늘 탕비실 컵 제자리에 놓아 주셔서 고마워요.」 작은 고양이 그림이 같이 있었다.)
- 말하고 싶을 때 직접 들어도 좋아요. | flag:rc_rom_mona_1_1
mona.think: …직접.
mona.smile: 그렇게 기다려 주시면, 더 용기가 날 것 같아요. 조금만요.
?end
(메모는 손끝에서 손끝으로, 살며시 전해졌다.)

# rom_mona_2 | 먼저 고르는 취향
(비품 주문서를 쓰던 모나 씨가 펜 색 고르는 칸에서 오래 멈췄다.)
mona.think: 보통은 다른 분들 추천대로 골라요. 그게 제일 편하니까요.
mona.flustered: 오늘은… 제가 좋아하는 걸 먼저 말해 볼래요. 연습이에요.
@if flag:rc_rom_mona_1_1
mona.smile: 직접 말할 때까지 기다려 주신다고 했잖아요. 그래서 연습하고 있어요.
@endif
? 어떻게 답할까?
- 어떤 게 좋아요? | flag:rc_rom_mona_2_0
mona.happy: 이, 이 연한 분홍색이요. 보기만 해도 편안해요.
mona.surprise: …말했다. 제가 먼저 말했어요.
- 천천히 골라도 괜찮아요. | flag:rc_rom_mona_2_1
mona.smile: 네. 이번에는 제 마음대로 골라 보려고요. 5분만 주세요. 아니, 3분이요.
?end
(모나 씨는 조심스럽게 자기 선택을 주문서에 적었다. 글씨가 평소보다 조금 컸다.)

# rom_mona_3 | 직접 건네는 말
(모나 씨가 봉투 하나를 두 손으로 쥐고 있었다. 내밀지 않고, 대신 고개를 들었다.)
mona.flustered: 편지를 써 왔거든요. 근데 오늘은 말로 해볼래요. 마음 한 번 전해 봅시다요!
@if flag:rc_rom_mona_2_0
mona.smile: 분홍색 고른 날 이후로, 좋아하는 걸 말하는 게 조금 쉬워졌어요.
@endif
mona.happy: 같이 보내는 시간이 좋아요. …그게 다예요. 다 말했어요.
? 어떻게 답할까?
- 저도 좋아해요. | flag:rc_rom_mona_3_0
@emo mona heart
mona.surprise: …정말요?
mona.happy: 고맙습니다. 말하길 잘했어요. 포스트잇이었으면 이 대답 못 들었겠죠.
- 편한 속도로 알아가요. | flag:rc_rom_mona_3_1
mona.smile: 네. 천천히라도, 솔직하게 말하고 싶어요. 이제는 메모 말고 말로.
?end
(편지 봉투는 끝내 열리지 않았다. 둘 다 웃고 있었으니까 괜찮았다.)

# date_mona_a | 작은 편지의 시간
(서점 문구 코너. 편지지와 색색의 봉투가 놓여 있다. 모나 씨의 눈이 반짝였다.)
@ill pl_mona breathe bokeh
mona.happy: 서로 한 줄씩 적어 볼까요? 꼭 보여 주지 않아도 괜찮아요.
@ill off
? 어떻게 답할까?
- 고마웠던 순간을 적어요. | flag:rc_date_mona_a_0
mona.smile: 좋아요. 저도 꼭 한 줄 적고 싶어요. 제 건 이미 정했어요.
- 각자 간직할 편지를 써요. | flag:rc_date_mona_a_1
mona.smile: 네. 나중에 보여 주고 싶을 때 보여 줘요. 그날이 오면 제가 먼저 말할게요.
?end
(작은 봉투 두 개가 빈 테이블 위에 나란히 놓였다. 모나 씨 봉투에는 고양이 스티커가 붙어 있었다.)

# date_mona_b | 꽃과 공원 벤치
(꽃집 앞. 모나 씨가 화분 하나하나에 눈을 맞췄다.)
@romcg rom_date_mona_b breathe
@ill flower_mona zoom petal
mona.smile: 꽃 구경 가자구요! 공원 벤치에 앉아서도 좋겠어요. 무슨 꽃 좋아하세요?
@if flag:rc_rom_mona_2_0
mona.flustered: 저는 분홍이요. 이제 먼저 말할 수 있어요.
@endif
@ill off
@romcg off
? 어떻게 답할까?
- 분홍 꽃이 참 예뻐요. | flag:rc_date_mona_b_0
mona.happy: 저도요. 다음에 다시 보러 와요. 피는 거 보러.
- 꽃을 사지 않아도 구경하면 좋아요. | flag:rc_date_mona_b_1
mona.smile: 네! 같이 보는 것만으로도 즐거워요. 꽃도 사람 구경할 거예요.
?end
(꽃 냄새가 바람을 타고 오래 머물렀다. 공원 벤치까지 따라왔다.)

# pov_mona_01 | 쓰고 지웠던 저녁
@bg home night
@show mona center casual
(모나는 포스트잇에 쓴 말을 지우고, 다시 적었다. 발밑에서 고양이 「결재」가 하품을 했다.)
mona.think: …직접 말하면 더 좋을까.
mona.flustered: 포스트잇은 안전해. 대답을 기다리지 않아도 되니까. 근데 요즘은 대답이 듣고 싶어.
? 무엇을 할까
- 지금까지 쓴 메모를 떠올린다. | flag:rc_pov_mona_01_0
mona.smile: 한 줄만으로도 마음이 조금은 전해졌으면 좋겠어.
- 다음엔 먼저 말해 보기로 한다. | flag:rc_pov_mona_01_1
mona.smile: 다음엔 제가 먼저 말해 볼게요. 결재야, 들었지. 증인이야.
?end
(포스트잇은 조심스럽게 수첩에 꽂혔다. 결재가 그 위에 앞발을 얹었다.)

# after_mona_01 | 두 사람의 작은 화분
@bg home day
@show mona center casual
(창가의 작은 화분에 새순이 돋았다. 모나가 물뿌리개를 두 손으로 들고 있었다.)
mona.happy: 같이 본 꽃 생각이 나서요. 이 화분, 서로 편한 날 돌봐도 좋을 것 같아요.
? 어떻게 할까
- 함께 물 주는 날을 정해요. | flag:rc_after_mona_01_0
mona.smile: 네! 무리하지 않고 천천히 잘 키워요. 달력에 적어 둘게요. 포스트잇 말고 달력에.
- 각자 좋아하는 식물을 가꿔요. | flag:rc_after_mona_01_1
mona.smile: 그것도 좋아요. 사진을 보내면서 이야기해요. 자라는 속도 비교하기.
?end
(창가에 작은 초록빛이 자리 잡았다. 결재가 그 옆에서 낮잠을 잤다.)
`);
