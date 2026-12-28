// v3.2 대본 — 새 돌발 상황 12개(sud13~sud24) · 장소 소리와 새 효과음(@sfx)·연출(@fx)을 쓴다
// 문법은 story_main.js 와 같다
'use strict';

STORY(`
# sud13
@bgm tense
@title 돌발 상황 | 4층과 5층 사이
@bg elevator day
@sfx ding
@show itwo center
점심을 먹고 올라오는 엘리베이터. 이투 씨와 단둘이 탔다. 4층을 지나는 순간, 덜컹 소리와 함께 멈췄다.
@fx shake
@fx dark
itwo.surprise: …멈췄네요.
itwo.smile: 괜찮아요. 좀비 영화였으면 지금쯤 천장 뚜껑이 열렸을 거예요. 아직은 평화로운 장르예요.
? 어떻게 할까?
- 비상 버튼을 누르고 침착하게 상황을 알린다 | itwo+3
@sfx ring
(관리실 아저씨 목소리가 스피커에서 흘러나왔다. 「5분만 기다리세요!」)
itwo.proud: 침착하시네요. 인사팀 메모장에 적어 둘게요. 「위기 대응: 상」.
- 「무서운 이야기 하나 해 주세요」 하고 분위기를 바꾼다 | itwo+4
@fx blush
itwo.wink: 지금요? 여기서요? …좋아요. 옛날 옛적, 4층과 5층 사이에 갇힌 두 사람이 있었는데요—
itwo.happy: 둘이 너무 재밌게 떠들어서, 문이 열렸는데도 아무도 안 내렸대요. 끝.
me: 그게 무서운 이야기예요?
itwo.flustered: …저한테는요. 좀 무서웠어요.
@fx blush off
- 쿼카 씨에게 메신저를 보낸다 | quokka+2, itwo+1
@phone open quokka
@msg me 쿼카 님, 엘리베이터 4층에서 멈췄어요…!
@msg quokka 엘리베이터는 제 담당 아니라니까요!!! …관리실에 바로 전화했어요 ㅠㅠ 3분!
@phone close
?end
@fx dark off
@sfx ding
문이 열렸다. 5층 복도 불빛이 이렇게 반가운 줄 몰랐다.
@emo itwo heart
itwo.smile: 다음에 엘리베이터 탈 때, {name} 씨랑 타면 덜 무섭겠어요.

# sud14
@bgm fun
@title 돌발 상황 | 복사기의 반란
@bg copy day
@show singyu left
@show mok right
@sfx shock
복사기가 삐— 하고 비명을 지른다. 화면에 「용지 걸림 (B, C, D, E)」. 알파벳이 너무 많다.
singyu.surprise: 결산 보고서 120부가 그 안에 있어요…! 오후 3시 회의 자료예요.
mok.focus: 운영팀이 이 복사기랑 3년 싸웠어요. 약점은 알아요. 옆구리 D 커버!
? 어떻게 할까?
- 목츄리 씨와 복사기 옆구리를 연다 | mok+3
@sfx rustle
mok.joy: 나왔다! 구겨진 종이 세 장! 이 녀석, 오늘은 순순히 졌네요.
mok.wink: {name} 씨, 손재주 있는데요? 운영팀 영입 1순위 올려 둘게요.
- 싱유 씨와 이미 나온 장수를 세어 둔다 | singyu+3
singyu.focus: 47부… 48부. 남은 건 72부. 회의까지 2시간이니까 충분해요.
singyu.happy: 숫자로 보니까 하나도 안 급하네요. 고마워요, 마음이 1원도 안 깎였어요.
- 2층 복사기로 원본을 들고 뛰어간다 | singyu+2, mok+1
@sfx steps
(계단 두 층. 2층 복사기는 조용하고 성실했다.)
?end
@sfx stamp
보고서 120부는 회의 10분 전에 스테이플러까지 찍혀 나왔다.

# sud15
@bgm walk
@title 돌발 상황 | 옥상 도시락
@bg rooftop day
@show meru center
점심시간. 구내식당 줄이 계단까지 늘어섰다. 메루 선배가 손짓한다. 손에 보자기가 들려 있다.
meru.joy: 후배님, 이쪽! 오늘 엄마가 도시락을 두 개 싸 주셨어요. 하나는 「사수 노릇 잘하라」고.
meru.smile: 옥상 벤치, 바람 좋아요. 반찬은 계란말이랑… 비밀.
? 어떻게 할까?
- 고맙게 받고 반찬 하나하나 감탄한다 | meru+4
@sfx clink
meru.happy: 이 계란말이, 사실 제가 아침에 말았어요. 엄마는 칼질만 하셨고요.
meru.flustered: …방금 그 말은 못 들은 걸로! 엄마 도시락이라고 해야 덜 부끄러워요.
- 「다음엔 제가 싸 올게요」 하고 약속한다 | meru+3
meru.wink: 진짜요? 그럼 사수 평가표에 「도시락 교환 가능」 체크할게요.
- 커피 두 잔을 사 와서 디저트로 내민다 | meru+2
@sfx pour
meru.smile: 와, 사수가 후배한테 얻어먹다니. 이번만이에요. 다음엔 제가 살게요.
?end
@fx leaves
바람이 불 때마다 보자기 끝이 펄럭였다. 오후 업무가 조금 늦게 시작됐다.
@fx leaves off

# sud16
@bgm tense
@title 돌발 상황 | 회의실 더블 부킹
@bg meeting day
@show byeong left
@show ramu right
대회의실 문 앞. 김병살 씨와 라무 씨가 예약 화면을 가리키며 서 있다. 같은 시간, 같은 방, 예약 두 개.
byeong.focus: 마케팅 2시. 광고주 영상 리뷰. 예약은 어제 했어.
ramu.smile: 영업팀 2시예요! 거래처 대표님이 벌써 로비에 오셨어요!
? 어떻게 할까?
- 소회의실 두 곳을 찾아 나눠 준다 | byeong+2, ramu+2
@sfx page
(소회의실 A와 창가 라운지. 둘 다 비어 있었다.)
byeong.proud: …신입, 일정 정리 잘하네. 회의 끝나면 커피 산다.
ramu.happy: {name} 씨 최고! 대표님이 창가 라운지 보시고 계약서에 더 빨리 사인하실 거예요.
- 손님이 있는 영업팀에 양보하자고 말한다 | ramu+3, byeong-1
byeong.tired: …그래. 손님이 우선이지. 대신 내 영상 리뷰 같이 봐 줘. 15초짜리야.
ramu.wink: 김병살 씨, 고마워요! 다음 회의실은 제가 예약해 드릴게요!
- 「합동 회의」를 제안한다 | byeong+1, ramu+1, gpt+2
@show gpt center
gpt.think: 광고 영상과 영업 거래처. …교집합이 있군요. 대표님께 영상을 보여 드리죠.
gpt.proud: 우연이 근거가 되는 경우도 있습니다.
?end
@hide all
그날 대회의실 예약 시스템에는 「중복 예약 방지」 기능이 생겼다. 쿼카 씨가 30분 만에 만들었다고 한다.

# sud17
@bgm fun
@title 돌발 상황 | 사원증 사진 다시 찍기
@bg studio day
@show aryeon left
@show gpt right
사내 스튜디오. 사원증 사진을 새로 찍는 날이다. 카메라 뒤에 한아련 씨, 의자 위에 지부장님.
@sfx shutter
@fx flash
gpt.focus: …한 장 더 부탁합니다. 방금은 눈을 감았습니다. 근거는 조명입니다.
aryeon.tired: 지금 스물세 번째예요. 지부장님은 웃으면 돼요. 그게 다예요.
? 어떻게 할까?
- 지부장님을 웃기기 위해 카메라 뒤에서 표정을 짓는다 | gpt+3, aryeon+2
@emo gpt dots
gpt.flustered: …{name} 사원. 지금 그 얼굴은 업무 범위를 벗어났습니다.
@sfx shutter
@fx flash
aryeon.proud: 찍혔어요. 지부장님, 웃으셨어요. 이게 스물네 번째고 마지막이에요.
- 조명 각도를 바꿔 보자고 한다 | aryeon+3
aryeon.surprise: …어, 그러네. 위에서 내려오면 눈이 덜 부셔. 너, 사진 좀 아네.
@sfx shutter
@fx flash
aryeon.smile: 됐다. 한 장에 끝났어. …고마워.
- 「자연스러운 게 제일이에요」 하고 지부장님께 말을 건다 | gpt+2
gpt.think: 자연스러움. …데이터로 측정할 수 없는 항목이군요.
@sfx shutter
gpt.smile: 그렇다면 오늘은 측정하지 않겠습니다.
?end
@hide all
@show aryeon center
aryeon.wink: 너도 앉아. 네 사원증 사진, 입사 첫날이라 긴장한 얼굴이잖아.
@sfx shutter
@fx flash
(새 사원증 사진 속의 나는, 처음보다 조금 덜 긴장해 있었다.)

# sud18
@bgm fun
@title 돌발 상황 | 계단 오르기 챌린지
@bg stairs day
@show ramu left
@show quokka right
「건강한 지력상사! 엘리베이터 대신 계단으로!」 총무팀 포스터가 붙은 날. 라무 씨가 운동화 끈을 묶고 있다.
ramu.happy: {name} 씨! 1층부터 5층까지, 누가 먼저 가나 내기해요! 진 사람이 음료수!
quokka.tired: 저는… 길드 레이드에서는 민첩 스탯 만렙인데요… 현실은 아니에요.
? 어떻게 할까?
- 라무 씨와 진지하게 달린다 | ramu+3
@sfx steps
@fx focus
ramu.joy: 와, 빠르다! 영업팀 외근으로 다진 다리인데!
ramu.smile: …비겼다! 그럼 음료수는 둘 다 사요. 서로한테!
- 쿼카 씨 속도에 맞춰 천천히 오른다 | quokka+4
@sfx steps
quokka.happy: {name} 님… 버프 걸어 주시는 거죠? 「동행」 버프. 이동 속도 감소, 체력 회복 증가.
quokka.flustered: …5층 도착. 꼴찌인데 기분이 1등이에요.
- 응원 담당을 자처한다 | ramu+1, quokka+1, mona+2
@show mona center
mona.happy: 아, 응원 담당이 있으면 포스터를 붙인 보람이 있어요…! 물도 있어요, 여기.
?end
@hide all
그날 5층 사무실은 오후 내내 다리가 아프다는 이야기로 가득했다.

# sud19
@bgm calm
@title 돌발 상황 | 시들어 가는 화분
@bg office day
@show mona left
@show aryeon right
창가에 놓인 몬스테라의 잎이 축 처졌다. 모나양 씨가 물뿌리개를 들고 어쩔 줄 몰라 한다.
mona.worry: 제가 총무팀이라 화분 담당인데요… 지난주 연차 다녀온 사이에 이렇게…
aryeon.think: 잎 색이 노래. 물이 많았던 거야, 적었던 게 아니라.
? 어떻게 할까?
- 화분을 해가 드는 자리로 옮기자고 한다 | mona+3
@sfx steps
mona.smile: 아… 여기, 햇볕이 좋네요. 고양이도 늘 이런 자리에 누워요.
mona.flustered: {name} 님은 생명체를 잘 아시는 것 같아요. 고양이도, 화분도… 사람도요.
- 한아련 씨에게 노란 잎을 정리해 달라고 한다 | aryeon+3
aryeon.focus: 가위 줘. …이렇게 자르면 새잎이 나와. 그림도 그래. 망친 데를 잘라 내야 남은 게 살아.
aryeon.smile: 너, 지금 내 말 받아 적었지. …적어도 돼.
- 둘에게 「같이 키워요」 하고 물 주기 당번표를 만든다 | mona+2, aryeon+2
@sfx page
(당번표에 세 사람의 이름이 적혔다. 한아련 씨가 귀퉁이에 작은 잎사귀를 그려 넣었다.)
?end
@hide all
일주일 뒤, 몬스테라는 새잎을 하나 밀어 올렸다. 당번표 귀퉁이의 잎사귀 그림보다 조금 컸다.

# sud20
@bgm fun
@title 돌발 상황 | 구내식당 미스터리 메뉴
@bg cafeteria day
@show quokka left
@show byeong right
오늘의 특식: 「민트초코 떡볶이」. 구내식당 앞에 정적이 흐른다.
quokka.surprise: 이건… 패치 노트에 없던 콘텐츠예요.
byeong.think: 광고 카피로는 최고야. 「상상 그 이상」. 맛은… 모르겠고.
? 어떻게 할까?
- 용감하게 한 입 먹어 본다 | byeong+3, quokka+2
@sfx gulp
@fx shake
me: ……생각보다 괜찮은데요?
byeong.surprise: 진짜냐? …거짓말하는 얼굴이네.
quokka.joy: {name} 님 칭호 획득! 「민초 떡볶이 생존자」!
- 셋이서 옆 분식집으로 탈출한다 | quokka+2, byeong+2
@sfx chime
byeong.proud: 탈출 성공. 신입, 판단 빠르다. 오늘 점심은 내가 쏜다.
quokka.happy: 순대도 시켜요! 레이드 끝나면 보상 루팅이죠!
- 사진을 찍어 사내 게시판에 올린다 | mok+2, byeong+1
@sfx shutter
@show mok center
mok.joy: 「오늘의 구내식당」 조회수 300 돌파! {name} 씨, 사내 소식지 기자 해요!
?end
@hide all
그날 구내식당 설문지에는 「민트초코 떡볶이 다시 나오면 좋겠다」에 한 표가 있었다. 누구인지는 끝까지 아무도 몰랐다.

# sud21
@bgm love
@title 돌발 상황 | 주인 없는 꽃다발
@bg lobby day
@sfx chime
@show ramu center
로비 안내 데스크에 작은 꽃다발이 놓여 있다. 카드에는 딱 한 줄. 「지력상사 막내에게 — 적응 잘하고 있어요.」
ramu.surprise: 막내면… {name} 씨잖아요! 누가 보냈을까요? 이름이 없어요!
ramu.wink: 영업 3년 차의 감으로 추리해 볼까요? 꽃집 위치가 회사 뒷골목, 결제는 아침 8시 반…
? 어떻게 할까?
- 「라무 씨 아니에요?」 하고 슬쩍 떠본다 | ramu+3
ramu.flustered: 저, 저요?! 아니에요! …아니, 아니었으면 좋겠어요? 그런 거 아니죠?
ramu.happy: 진짜 아니에요. 근데 다음엔 제가 먼저 보낼까 봐요. 막내한테.
- 꽃을 내 자리에 꽂아 두고 모두에게 고맙다고 메신저를 보낸다 | meru+1, mona+1, singyu+1, itwo+1
@sfx msg
(단톡방에 「꽃 감사합니다!」를 올렸다. 하트가 아홉 개 달렸다. 보낸 사람은 끝까지 조용했다.)
- 카드 필체를 수첩의 포스트잇과 비교해 본다 | ramu+1
@sfx rustle
(비슷한 필체가 있는 것도 같고, 없는 것도 같다. 이런 수수께끼는 모르는 채로 두는 게 더 좋을 때도 있다.)
?end
@fx sakura
꽃다발은 사흘 동안 내 모니터 옆에서 피어 있었다.
@fx sakura off

# sud22
@bgm tense
@title 돌발 상황 | 키보드 위의 아메리카노
@bg office day
@show quokka center
@sfx pour
@fx shake
팔꿈치가 컵을 쳤다. 아메리카노 한 잔이 고스란히 노트북 키보드 위로 쏟아졌다.
quokka.surprise: 멈춰요! 전원 끄지 말고, 아니 꺼요! 아니 일단 뒤집어요!
? 어떻게 할까?
- 쿼카 씨 말대로 노트북을 바로 뒤집는다 | quokka+3
quokka.focus: 좋아요, 텐트 모양으로. 물기가 안으로 안 들어가게. …골든타임 사수!
quokka.happy: 살렸어요! 내일 아침까지 말리면 돼요. 오늘은 예비 노트북 드릴게요. 레벨 낮은 장비지만요.
- 「파일이…!」 하고 얼어붙는다 | quokka+1, gpt+1
@show gpt left
gpt.smile: 자동 저장은 10분 간격입니다. IT팀 백업 정책을 결재한 사람이 접니다.
gpt.wink: 오늘 처음으로 그 결재에 근거가 생겼군요.
- 휴지를 잔뜩 가져와 닦기부터 한다 | mona+2
@show mona right
mona.happy: 아, 휴지 여기요…! 그리고 이건 키보드 덮개예요. 총무팀 비품, 하나 남았었어요.
?end
@hide all
그날 이후 내 책상에는 뚜껑 달린 텀블러가 생겼다. 누가 놓고 갔는지는 짐작이 간다.

# sud23
@bgm party
@title 돌발 상황 | 회사 홍보 영상 촬영
@bg hall day
@show byeong left
@show mok right
강당에 조명과 카메라가 섰다. 창립기념일에 틀 회사 홍보 영상을 찍는 날이다.
byeong.focus: 컨셉은 「사람이 보이는 회사」. 그래서 오늘 주인공이 필요해. 신입.
mok.joy: {name} 씨, 대사는 한 줄이에요! 「지력상사에서, 오늘도 퇴근합니다!」
? 어떻게 할까?
- 크게 웃으며 대사를 외친다 | byeong+3, mok+2
me: 지력상사에서, 오늘도 퇴근합니다!
@sfx applause
byeong.proud: …오케이. 원 테이크. 신입, 너 광고 체질이다.
- 「다 같이 찍어요」 하고 모두를 부른다 | mok+3, meru+1, ramu+1, quokka+1
@sfx steps
mok.happy: 오, 좋다! 단체 컷이 훨씬 따뜻해요! 다들 모여 주세요!
@sfx shutter
@fx flash
@sfx applause
- 지부장님께 마지막 대사를 양보한다 | gpt+3
@show gpt center
gpt.flustered: 제가 말입니까. …지력상사에서, 오늘도, 퇴근합니다. 정시에.
@sfx applause
byeong.happy: 「정시에」 애드리브 살린다. 그게 카피다.
?end
@hide all
영상은 창립기념일 아침에 로비 전광판에서 처음 공개된다고 한다.

# sud24
@bgm calm
@title 돌발 상황 | 정류장의 스케치북
@bg busstop eve
@show aryeon center
퇴근길 버스 정류장. 벤치 끝에 한아련 씨가 앉아 스케치북에 무언가를 그리고 있다. 버스는 12분 뒤에 온다.
aryeon.surprise: …어, 너구나. 보지 마. 아직 선만 있어.
? 어떻게 할까?
- 옆에 앉아 아무 말 없이 노을을 본다 | aryeon+4
@fx bokeh
aryeon.smile: …좋네. 말 안 걸어서. 그림 그릴 때 옆에 누가 있는 거, 원래 싫어하는데.
aryeon.wink: 너는 예외로 해 줄게. 이번 달만.
- 「뭐 그리는 거예요?」 하고 묻는다 | aryeon+2
aryeon.think: 정류장. 사람들 퇴근하는 뒷모습. 다들 어깨가 조금씩 내려가 있어.
aryeon.flustered: …방금 너도 그렸어. 왼쪽 끝. 어깨, 안 내려가 있더라.
- 버스 시간표를 확인해 알려 준다 | aryeon+1
aryeon.smile: 12분? 그럼 한 장 더 그릴 수 있네. 고마워.
?end
@sfx ding
버스가 왔다. 한아련 씨는 스케치북을 덮으며 말했다.
aryeon.smile: 내일 보자. …「내일 보자」 같은 말, 잘 안 하는데.
`);
