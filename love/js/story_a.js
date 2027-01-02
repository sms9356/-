// 인물별 대본 (1) — 지피티 · 메루 · 싱유 · 김병살 · 이투
// 각 인물: 이야기 1~3화(id1~id3), 평소 대화(id_t1~t3), 메신저(id_msg), 고백 엔딩(id_end)
'use strict';

STORY(`
// ══════════ 지피티 — 퇴근을 모르는 지부장 ══════════
# gpt1 | 30분짜리 회의
@bgm calm
@bg meeting day
점심시간의 회의실. 불이 켜져 있어 들여다보니, 지부장님이 혼자 김밥을 먹으며 서류를 넘기고 있다.
@show gpt center doc
gpt.surprise: {name} 사원. 점심 안 먹습니까.
me: 지부장님이야말로요. 구내식당 제육볶음 날인데.
gpt.think: …제가 가면 직원들이 밥을 빨리 먹습니다. 지부장 앞이라고요. 체할까 봐 여기서 먹는 겁니다.
(무서운 사람인 줄 알았는데, 이유가 그거였어?)
@cut gpt doc 빨간 펜
gpt.focus: 마침 잘 왔습니다. 첫 보고서 봤습니다. 2페이지 표, 출처가 없더군요.
? 빨간 펜이 그어진 보고서를 받았다.
- "죄송합니다. 출처 달아서 오후에 다시 올리겠습니다" | gpt+3
@emo gpt shine
gpt.smile: 변명이 없군요. 좋습니다. 틀리는 건 괜찮습니다. 같은 걸 두 번 틀리지만 않으면.
- "출처는 3페이지 각주에 모아 뒀습니다" | gpt+5
@fx focus
gpt.surprise: …3페이지. 아, 있군요.
@emo gpt sweat
gpt.flustered: 제가 놓쳤습니다. 정정하겠습니다. 근거를 대는 신입은 오랜만입니다.
- "지부장님, 그 김밥 하나만 주시면 고치겠습니다" | gpt+4
gpt.surprise: 협상입니까.
gpt.happy: 하하. 좋습니다. 참치입니다. 두 개 드세요.
?end
@cut off
gpt.smile: 회의는 30분을 넘기면 안 됩니다. 밥도 마찬가지고요. …내일도 여기서 먹을 겁니다. 참고로.
@emo gpt blush
(그건… 같이 먹자는 말로 들어도 되는 걸까.)

# gpt2 | 야근하는 사람
@bgm night
@bg office night
저녁 8시. 두고 온 우산을 가지러 사무실에 올라오니, 한 자리에만 모니터 불빛이 남아 있다.
불빛은 사무실 맨 안쪽, 문이 반쯤 열린 지부장실에서 새어 나온다.
@bg chief night
@show gpt center
@cut gpt laptop 혼자 남은 자리
gpt.tired: …아직 안 갔습니까. 정시 퇴근이 원칙이라고 했을 텐데요.
me: 지부장님은요? 원칙에 지부장은 예외라고 써 있나요?
gpt.think: 써 있습니다. 제가 썼으니까.
@cut off
gpt.worry: 신입 때 제 팀장은 '내가 안 갔는데 어딜 가'가 입버릇이었습니다. 그래서 정했죠. 내가 시킨 일로는 아무도 6시를 넘기지 않게 한다. 남는 일은 내가 한다.
@emo gpt gloom
gpt.think: 지부장 일에, 비어 있는 기획전략팀장 일까지. 두 사람 몫이라 남는 일이 좀 많긴 합니다만.
(그래서 매일 혼자 남았던 거구나.)
? 어떻게 할까?
- 옆자리에 앉아 자료 정리를 돕는다 | gpt+3
gpt.focus: 야근 수당은 결재하지 않겠습니다.
me: 대신 내일 김밥은 지부장님이 사세요.
gpt.happy: …그건 결재하겠습니다.
- 지부장님 노트북을 조용히 덮는다 | gpt+5
@sfx pop
@emo gpt !
@fx focus
gpt.surprise: 지금, 뭘…
me: 지부장님이 안 가시면 저도 발이 안 떨어져요. 그럼 그 원칙, 결국 깨지는 거잖아요.
gpt.flustered: …논리에 빈틈이 없군요. 졌습니다. 10분만 정리하고 나가죠.
- 치킨을 시킨다. 두 마리 | gpt+4
gpt.surprise: 사무실에서 치킨은 규정상…
me: 규정집 찾아봤는데 금지 조항이 없던데요.
gpt.happy: 하하하. 근거가 있으면 할 말이 없습니다. 무는 제가 먹겠습니다.
?end
@emo gpt blush
gpt.smile: {name} 사원. 고맙습니다. 누가 남아 준 건… 지부장 되고 처음입니다.
@emo gpt heart

# gpt3 | 처음 해 보는 정시 퇴근
@bgm love
@bg rooftop eve
@dress coat
@ill gpt3
저녁 6시 5분. 옥상 문을 열자, 난간에 기대선 뒷모습이 보였다. 넥타이가 반쯤 풀려 있다.
@ill off
@show gpt center
@emo gpt gloom
gpt.think: 6시에 나와 봤습니다. 7년 만에. 그런데… 뭘 해야 하는지 모르겠더군요.
gpt.worry: 퇴근 후 계획이라는 걸 세워 본 적이 없습니다. 지부 5개년 계획은 세워 놓고 말입니다.
@fx zoom
? 뭐라고 할까?
- "그럼 오늘 계획은 제가 기안할게요. 일단 걷죠" | gpt+5
gpt.happy: 기안자 {name}, 결재자 지피티. …승인합니다. 처음으로 내용도 안 보고 하는 결재군요.
@bg park eve wipe
(옥상에서 내려와 회사 앞 공원을 걸었다. 지부장님은 산책로에서도 우측통행을 지킨다.)
- "근처에 줄 서는 국숫집 있어요. 혼자서는 못 가는 곳" | gpt+4
gpt.smile: 혼자 못 가는 식당이라. 저한테 꼭 필요한 정보였습니다. 같이 가 주면, 갈 수 있겠죠.
@bg pocha eve dip
@fx steam
(줄 서는 국숫집은 회사 뒷골목 포장마차였다. 지부장님은 번호표를 결재 서류처럼 두 손으로 받았다.)
- "아무것도 안 해도 돼요. 노을이 계획이에요" | gpt+4
gpt.think: 아무것도 안 하는 계획… 성과 지표가 없는데.
gpt.happy: …나쁘지 않군요. 꽤, 좋습니다.
?end
@fx zoom off
@fx bokeh
gpt.smile: 오늘 기획전략팀장 채용 공고를 결재했습니다. 두 사람 몫을 혼자 붙들고 있던 건… 근거 없는 고집이었더군요.
me: 그럼 곧 매일 6시에 나오실 수 있겠네요.
gpt.flustered: 그래서 하나 더 보고할 게 있습니다. 요즘 결재가 안 되는 안건이 하나 있습니다.
me: 지부장님이 못 하는 결재도 있어요?
gpt.smile: 퇴근 시간이 되면 누구 얼굴이 먼저 떠오르는가. 이건 근거도 출처도 없어서… 반려도 승인도 못 하고 있습니다.
@emo gpt heart
@emo gpt blush
(석양 때문인지, 지부장님 귀가 붉다.)

# gpt_t1
gpt.smile: 지금 쓰는 그 표, 열 너비를 맞추면 읽는 사람이 3초를 법니다. 3초가 쌓이면 퇴근이 빨라집니다.
me: 지부장님은 모든 게 퇴근으로 이어지네요.
@emo gpt shine
gpt.happy: 기획의 목적은 원래 퇴근입니다.

# gpt_t2
gpt.think: 커피는 하루 두 잔으로 정해 뒀습니다. 지금이 세 잔째인 건… 비밀로 해 주세요.
@emo gpt nervous
me: 입막음 비용은요?
gpt.wink: 내일 아침 아메리카노 한 잔. 결재하죠.

# gpt_t3
gpt.focus: 안경을 닦을 때 생각이 정리됩니다. 지금도 하나 정리됐습니다.
me: 뭔데요?
@emo gpt blush
gpt.smile: {name} 사원이 온 뒤로 지부 분위기가 좋아졌다는 것. 근거는… 제 기분입니다.

# gpt_msg
@phone open gpt
@msg gpt {name} 사원. 2페이지 표, 수정본 잘 봤습니다.
@msg gpt …업무 시간 외 연락이군요. 죄송합니다. 제가 정한 규칙을 제가 어겼습니다.
? 답장
- 괜찮아요! 그런데 지부장님 아직 회사예요? | gpt+2
@msg me 괜찮아요! 그런데 지부장님 아직 회사예요?
@msg gpt …노코멘트 하겠습니다.
@msg gpt 내일 김밥은 두 줄 사 두겠습니다.
- 규칙 위반 벌금은 아메리카노입니다 | gpt+1
@msg me 규칙 위반 벌금은 아메리카노입니다.
@msg gpt 합리적입니다. 영수증은 제가 처리하죠.
?end

# gpt_end
@bg rooftop night
@dress party
@fx fireworks
@bgm love
난간 끝, 사람들과 조금 떨어진 자리에 지부장님이 서 있다. 손에는 서류 한 장.
@show gpt center pdoc
@wear gpt corsage
gpt.flustered: 왔군요. 마침… 올릴 문서가 하나 있었습니다.
(파티에서 달아 준 코사지가 가슴에 그대로다. 떼는 것도 잊은 모양이다.)
@cut gpt petition 품의서
gpt.focus: 품의서입니다. 제목, '퇴근 후 동행 요청의 건'. 기안자 지피티. 결재자… {name}.
me: 지부장님이 저한테 결재를 올리는 거예요?
@cut off
@fx spot
gpt.worry: 근거는 부족합니다. 한 달이라는 표본도 작고요. 다만 이 한 달 동안, 6시가 기다려졌습니다. 7년 만에 처음으로.
@fx boom
gpt.smile: 반려해도 됩니다. 재기안할 테니까요. 몇 번이든.
? 결재란에 뭐라고 쓸까?
- "승인. 단, 매일 정시 퇴근을 조건으로" | gpt+5
- "승인. 그리고 이제 '지부장님' 말고 이름으로 부를게요" | gpt+5
?end
@fx spot off
@fx hearts
@emo gpt heart
@emo gpt blush
gpt.happy: …승인이군요. 하하. 결재가 이렇게 떨리는 건 처음입니다.
gpt.proud: 그럼 첫 번째 동행 일정을 보고하겠습니다. 지금 이 불꽃놀이를, 끝까지 같이 보는 것.
@fx boom
(풀어진 나비넥타이, 조금 삐뚤어진 안경. 불꽃이 터질 때마다 그의 옆얼굴이 환하게 웃는다.)
@ill end_gpt_a
(품의서를 내민 손끝이 아직도 조금씩 떨리고 있었다. 7년 만의 첫 기안이라고 했다.)
@ill off
@letter gpt
@ill end_gpt_b
(한 달 뒤, 일요일 아침 한강. 「인터벌 3세트」라고 적힌 계획표 맨 아래에 새 줄이 생겼다. 「동행 — {name}」.)
gpt.smile: 계획표에 없는 줄을 처음 적어 봤습니다. 생각보다 기분이 좋군요.
me: 다음 주 줄도 미리 적어 둘까요?
gpt.flustered: …그건 결재 사항입니다. 승인. 단, 페이스는 제가 맞추겠습니다. 이번엔 기록보다 오래 뛰려고요.
(그가 안경을 고쳐 쓰며 먼저 뛰기 시작했다. 반 박자 늦게, 나도 옆에 섰다.)
@ill off
— 엔딩: 퇴근 후 동행 요청의 건, 승인 —

// ══════════ 메루 — 햇살 사수 ══════════
# meru1 | 사수의 아이디어 노트
@bgm calm
@bg cafe day
로비 카페. 창가 자리에서 메루 선배가 손을 크게 흔든다. 테이블에는 딸기라떼와 두꺼운 노트.
@show meru center coffee
@cut meru tablet 아이디어 노트
meru.happy: 왔다! 앉아요, 앉아. 점심은 샌드위치 시켜 놨어. 오늘은 작전 회의니까!
me: 작전이요?
meru.wink: 사내 신사업 공모전. 마감이 다음 주야. 같이 내자, 우리 둘 이름으로!
@emo meru idea
meru.think: 아이디어는 백 개쯤 있는데… 하나를 못 고르겠어. {name} 씨라면 뭐가 끌려요?
? 노트에 적힌 아이디어들 중에서…
- '혼밥 직장인을 위한 도시락 구독' | meru+4
meru.joy: 그거! 나도 그게 일 순위였어! 지부장님 같은 사람들 타깃이지, 푸흡.
- '사무실 반려식물 렌탈' | meru+3
meru.happy: 오, 감성파네? 총무팀 모나양이 좋아하겠다. 메모, 메모!
- "선배가 제일 신나서 말하는 걸로 해요" | meru+5
@emo meru !
meru.flustered: 어… 내가 신나서 말하는 거?
meru.joy: 그런 기준은 처음 들어 봐. 근데 맞네. 그게 정답이네! {name} 씨 기획 센스 있다!
?end
@cut off
남은 점심시간은 20분. 선배는 "아이디어는 걸어야 나와!"라며 회사 앞 공원으로 나를 끌고 나갔다.
@bg park day wipe
@fx leaves
@emo meru blush
meru.smile: 사실 나, 작년에 혼자 냈다가 예선에서 떨어졌거든. 올해는 든든한 후배가 있어서 다르지!
@emo meru sparkle
(리본을 고쳐 묶으며 웃는 선배를 보니, 꼭 붙고 싶어졌다.)

# meru2 | 밝은 사람의 저녁
@bgm night
@bg office night
공모전 결과 발표 날. 우리 기획안은… 본선에 오르지 못했다. 저녁 7시, 선배의 자리만 불이 켜져 있다.
@show meru center
@fx spot
meru.smile: 어, 아직 안 갔어요? 나는 그냥… 정리할 게 좀 있어서. 하하.
(웃고 있는데, 노트 귀퉁이가 젖어 있다.)
@emo meru gloom
meru.think: 괜찮아, 괜찮아. 떨어질 수도 있지. 나 원래 금방 털어내잖아. 밝은 게 장점인데 뭐.
meru.focus: …밝은 사람은 풀 죽어 있으면 안 되는 것 같아서. 다들 걱정하니까.
? 어떻게 할까?
- 아무 말 없이 옆에 앉아, 포스트잇에 '수고했어요'라고 써 붙인다 | meru+5
@emo meru tear
meru.flustered: …뭐야, 이런 거. 반칙이야.
meru.tear: 흑… 고마워. 오늘은 5분만 풀 죽어 있을게. 옆에 있어 줘요.
- "풀 죽어도 돼요. 제 앞에서는 사수 안 해도 되니까" | meru+5
@emo meru !
meru.surprise: …후배가 그런 말도 할 줄 알아?
@fx spot off
(선배가 내 소매를 잡아끌었다. 사무실 밖 비상계단. 방화문이 쿵 닫혔다.)
@bg stairs night cut
@emo meru steam
meru.flustered: 그럼… 오늘만 선배 휴업. 나 사실 엄청 분했어! 진짜 열심히 했는데!
(계단실이 쩌렁쩌렁 울렸다. 적어도 3층까지는 들렸을 것이다.)
- 탈락한 기획안을 펼친다. "어디가 부족했는지 같이 봐요" | meru+3
meru.work: …지금? 와, 독하다.
meru.happy: 근데 그게 맞아. 울 시간에 고치는 게 내 스타일이지. 3페이지부터 보자!
?end
@fx spot off
@bg pocha night dip
@fx steam
회사 앞 포장마차. 선배가 "탈락 기념, 사수가 쏜다"며 우동 두 그릇을 시켰다.
@cut meru hug 다시 웃는 얼굴
meru.happy: 있잖아. 곧 추가 접수가 한 번 더 있대. 그때도… 같이 해 줄 거지?
me: 당연하죠. 저 선배 후배잖아요.
@emo meru blush
meru.wink: 흐흥, 그 말 녹음해 둘걸.
@cut off

# meru3 | 벚꽃 퇴근길
@bgm love
@bg street eve
@dress coat
@fx sakura
퇴근길. 가로수 벚꽃이 한꺼번에 터진 날이다. 선배가 앞에서 뒤로 걸으며 서류를 흔든다.
@show meru center
@fx focus
meru.joy: 통과! 추가 접수 예선 통과! 심사평에 '실행 계획이 구체적'이래! 그거 {name} 씨가 쓴 부분이야!
@fx sparkle
me: 선배 아이디어가 좋았던 거죠.
meru.smile: 아니. 우리 거야. …잠깐, 이리 와 봐요.
@cg meru cg
선배가 머리의 빨간 리본 하나를 풀어, 내 사원증 줄에 묶어 준다.
meru.happy: 이거 내 행운의 부적이거든. 면접 날도, 첫 발표 날도 이거 하고 있었어.
? 뭐라고 할까?
- "이렇게 소중한 걸 저한테 줘도 돼요?" | meru+4
meru.wink: 줘도 되는 사람한테 주는 거야. 무슨 뜻인지는 숙제!
- "그럼 선배 행운은 이제 제가 책임질게요" | meru+5
@emo meru heart
meru.flustered: …그, 그런 멘트는 기획안에 없었는데.
- 말없이 리본을 꼭 쥔다 | meru+4
meru.smile: …표정으로 대답하는 거 반칙이라니까.
?end
@cg off
meru.flustered: 있지. 처음엔 그냥 귀여운 후배였거든. 근데 요즘은 퇴근할 때마다 내일 뭐 가르쳐 줄까가 아니라… 내일도 보겠네, 그 생각부터 해.
@emo meru love
@ill meru3 rise petal
(꽃잎이 선배의 어깨 위에 내려앉았다. 털어 주려다, 손을 멈췄다.)

# meru_t1
meru.happy: 오늘의 꿀팁! 지부장님한테 보고할 땐 결론부터. 그리고 표정은 자신 있게. 틀려도 자신 있게!
me: 틀려도요?
@emo meru shine
meru.wink: 그래야 어디가 틀렸는지 빨리 알려 주시거든. 효율이지, 효율.

# meru_t2
meru.think: 음… 딸기라떼랑 딸기스무디, 뭐가 더 기획자다운 선택일까.
me: 둘 다 시켜서 반씩 나누는 게 기획자다운 거 아닐까요.
@emo meru idea
meru.joy: 천재! 리스크 분산! 그럼 {name} 씨가 스무디 담당이야.

# meru_t3
meru.smile: 나 신입 때 사수가 없었거든. 그래서 후배 오면 진짜 잘해 줘야지 했어.
me: 지금 충분히 잘해 주고 계세요.
meru.flustered: …그런 말 갑자기 하면 선배 심장에 안 좋아.

# meru_msg
@phone open meru
@msg meru {name} 씨 자요? 나 방금 엄청난 거 떠올랐어!!
@msg meru 도시락 구독에 '오늘의 한 줄 응원'을 넣는 거야. 뚜껑 열면 쪽지가 딱!
? 답장
- 좋아요! 첫 쪽지는 선배가 써요 | meru+2
@msg me 좋아요! 첫 쪽지는 선배가 써요.
@msg meru '오늘도 수고했어요, 내 후배' 어때?
@msg meru 아 이건 구독자 말고 한 명한테만 가는 거구나 ㅋㅋㅋ 잘 자요!
- 선배… 지금 새벽 1시예요 | meru+1
@msg me 선배… 지금 새벽 1시예요.
@msg meru 아이디어는 퇴근을 모른다구! 미안 미안, 내일 라떼 살게!
?end

# meru_end
@bg rooftop night
@dress party
@fx fireworks
@bgm love
@show meru center pglass
@wear meru corsage
meru.happy: 여기 있었네! 한참 찾았잖아. 사수를 이렇게 뛰게 만드는 후배가 어디 있어.
(손에 든 샴페인 잔이 아슬아슬하게 찰랑인다. 정말로 뛰어다닌 모양이다.)
me: 선배한테 보고드릴 게 있어서요.
meru.think: 보고? 지금? …결론부터 말해요. 내가 가르쳤잖아.
@fx zoom
@fx spot
me: 결론. 선배를 좋아합니다. 근거는 한 달 치가 있고, 실행 계획은… 지금부터 세우려고요.
@emo meru !
@fx boom
meru.flustered: …와. 진짜 결론부터네. 잘 가르쳤다, 나.
@fx spot off
@cut meru hug 메루
meru.joy: 근거는 됐어. 나도 한 달 치 있으니까. 실행 계획은 같이 세우자. 공동 기안으로!
? 마지막 한마디
- "그럼 이제 '선배' 말고 이름으로 불러도 돼요?" | meru+5
- "리본, 평생 반납 안 할 거예요" | meru+5
?end
@cut off
@fx hearts
@emo meru heart
meru.wink: 승인! 대신 회사에서는 선배야. 퇴근하면… 그때부터는 마음대로 해요.
@fx boom
@ill hands zoom bokeh
(불꽃이 터질 때마다 리본이 붉게 빛났다. 내 사원증 줄에도, 선배의 머리에도.)
@ill end_meru_a
(샴페인 잔이 찰랑일 때마다 그녀가 웃었다. 눈가가 반짝이는 건 불꽃 때문만은 아니었다.)
@ill off
@letter meru
@ill end_meru_b
(한 달 뒤, 주말의 소품 골목. 「사수 명령!」이라며 끌려 들어간 사진 부스에서, 네 컷 모두 그녀가 먼저 웃음을 터뜨렸다.)
meru.joy: 봐, 네 컷 다 내가 먼저 웃었잖아. 후배님 표정이 너무 웃겨서 그래!
me: 다음엔 제가 먼저 웃을게요. 선배 몰래.
meru.wink: 사수 명령. 몰래는 금지, 결론부터 말할 것. …한 장 더 찍자. 이번엔 진지한 얼굴로.
(진지한 얼굴은 셋째 컷에서 무너졌다. 넷째 컷에서는 둘 다 웃고 있었다.)
@ill off
— 엔딩: 공동 기안, 우리의 실행 계획 —

// ══════════ 싱유 — 재무팀의 음표 ══════════
# singyu1 | 300원의 반려
@bgm calm
@bg office day
재무팀 자리. 내 첫 법인카드 영수증이 '반려' 도장이 찍혀 돌아왔다. 도장 주인이 나를 올려다본다.
@show singyu center
@cut singyu desk 반려의 여왕
singyu.focus: 식대 12,300원. 그런데 품의서에는 12,000원. 300원이 어디로 갔을까요.
me: 그게… 반올림을…
@fx focus
singyu.think: 돈에는 반올림이 없어요. 300원이 모이면 회사가 기울어요. 과장이 아니라 역사예요.
? 어떻게 대응할까?
- "죄송합니다. 다시 써 오겠습니다. 이번엔 1원까지 맞춰서" | singyu+4
singyu.smile: 태도는 만점이에요. 5분 드릴게요. 저, 여기서 기다릴 테니까.
- "혹시 이 영수증, 봉사료 300원이 따로 찍힌 거 아닌가요?" | singyu+5
@emo singyu !
singyu.surprise: …잠깐만요. 하단에, 아. 정말이네요.
singyu.flustered: 품의서 양식에 봉사료 칸이 없었군요. 양식 문제예요. 제가 고쳐 둘게요. 꼼꼼하시네요.
- 책상 위 다크초콜릿을 가리킨다. "카카오 72퍼센트 드시네요" | singyu+3
singyu.surprise: 그걸 어떻게… 관찰력이 재무 쪽이네요.
singyu.happy: 하나 드릴게요. 대신 영수증은 다시 써 오세요.
?end
@cut off
singyu.smile: 다들 저를 무서워하는데, 저는 숫자가 맞을 때 기분이 좋을 뿐이에요. 음정이 맞을 때처럼.
me: 음정이요?
@emo singyu blush
singyu.wink: …아니에요. 혼잣말이에요.
@emo singyu shine
(그녀의 머리에서 은색 음표 클립이 반짝였다.)

# singyu2 | 지하의 피아노
@bgm jazz
@bg bar night
퇴근길에 발견한 지하 재즈 바 '블루 레저'. 문을 열자 피아노 소리가 흘러나온다.
@fx spot
(연주자의 뒷모습이… 낯이 익다. 남색 머리, 은색 음표 클립.)
@show singyu cafe
@emo singyu !
singyu.surprise: {name}… 씨?! 여, 여기는 어떻게…
me: 지나가다 소리에 끌려서요. 방금 그 곡, 싱유 씨가 친 거예요?
@fx spot off
@emo singyu sweat
singyu.flustered: …회사에는 비밀이에요. 재무팀 사람이 밤마다 피아노를 친다고 하면, 다들 결산이 불안해질 테니까.
@cut singyu cg 무대 위의 얼굴
singyu.smile: 낮에는 숫자를 맞추고, 밤에는 음을 맞춰요. 둘 다 딱 떨어질 때가 좋아서.
? 뭐라고 할까?
- "한 곡 더 들을 수 있을까요? 신청곡으로" | singyu+5
@emo singyu music
singyu.happy: 신청곡은 처음 받아 봐요. …객석에 아는 사람이 있으니까 손이 떨리네요. 틀려도 반려는 없기예요.
- "비밀은 지킬게요. 영수증처럼 꼼꼼하게" | singyu+4
singyu.joy: 후후, 그 비유 마음에 들어요. 그럼 입막음으로 한 잔 살게요. 무알코올로.
- 말없이 제일 크게 박수를 친다 | singyu+3
singyu.flustered: 조, 조용히 해요… 그래도 고마워요.
?end
@cut off
singyu.think: 원래는 음대에 가려고 했어요. 그런데 악보보다 통장 잔고가 먼저 눈에 들어오는 형편이었거든요.
singyu.smile: 후회는 안 해요. 다만 가끔… 계산 없이 뭔가를 하고 싶어져요. 오늘처럼.

# singyu3 | 계산이 안 되는 것
@bgm love
@bg river eve
@dress casual
@fx leaves
퇴근 후 한강. 벤치에 앉은 싱유 씨가 이어폰 한쪽을 내민다. 재킷을 벗은 모습은 처음 본다.
@show singyu center
singyu.smile: 다음 주 공연 곡이에요. 먼저 들려주고 싶었어요. 관객 1호니까.
(왼쪽 귀에서는 피아노가, 오른쪽에서는 강바람 소리가 들린다.)
@cut singyu coffee 강바람
singyu.think: 저는 뭐든 계산이 돼야 마음이 놓여요. 이번 달 지출, 은퇴까지 남은 개월 수, 이 곡의 박자.
@emo singyu dots
singyu.focus: 그런데 요즘 계산이 안 되는 게 하나 생겼어요.
? 뭘까?
- "저…인가요?" | singyu+5
@emo singyu !
singyu.flustered: …답을 그렇게 빨리 맞히면 어떡해요. 검산할 시간은 줘야죠.
- "혹시 제가 또 영수증을 잘못 냈나요" | singyu+3
singyu.joy: 푸훗… 아니에요. 그건 요즘 완벽해요. 그게 더 문제예요. 볼 핑계가 없어져서.
- 가만히 기다린다 | singyu+4
singyu.smile: …기다려 주는 사람이네요, {name} 씨는. 그게 계산을 더 어렵게 해요.
?end
@cut off
@fx bokeh
singyu.flustered: 왜 영수증도 없는 사람이 자꾸 머릿속에 남는지. 차변도 대변도 안 맞는데… 싫지가 않아요.
@emo singyu heart
@ill singyu3 zoom bokeh
(이어폰 줄이 짧아서, 우리는 벤치에서 조금 더 가까이 앉았다.)

# singyu_t1
singyu.focus: 볼펜은 검정, 숫자는 오른쪽 정렬. 이 두 가지만 지켜도 반려율이 절반으로 줄어요.
me: 통계가 있어요?
@emo singyu shine
singyu.wink: 제가 냈어요. 표본은 저한테 반려당한 사람 전부.

# singyu_t2
singyu.think: 이 계산기, 입사할 때 산 거예요. 숫자 5가 닳아서 안 보여요.
me: 5를 제일 많이 누르셨나 봐요.
@emo singyu music
singyu.smile: 다섯 박자를 좋아하거든요. …아, 이것도 혼잣말이에요.

# singyu_t3
@emo singyu music
singyu.happy: 오늘 결산이 한 번에 맞았어요. 이런 날은 걸음이 3도 화음처럼 가벼워요.
me: 표현이 음악적이네요.
singyu.flustered: …들켰네요. 기분 좋을 때만 나오는 버릇이에요.

# singyu_msg
@phone open singyu
@msg singyu 싱유입니다. 늦은 시간에 죄송해요.
@msg singyu 오늘 주신 영수증, 한 번에 통과예요. 이 말을 꼭 직접 하고 싶었어요.
? 답장
- 칭찬 도장도 있나요? | singyu+2
@msg me 칭찬 도장도 있나요?
@msg singyu 없어요. 그런데 방금 하나 만들고 싶어졌어요.
@msg singyu 🎵 ← 임시로 이걸로 할게요.
- 감사합니다. 싱유 씨 덕분이에요 | singyu+1
@msg me 감사합니다. 싱유 씨 덕분이에요.
@msg singyu 제 덕분이라니. 듣기 좋은 정산이네요. 잘 자요.
?end

# singyu_end
@bg rooftop night
@dress party
@fx fireworks
@bgm love
@show singyu pcross
singyu.smile: 불꽃 한 발에 평균 4만 원이래요. 지금까지 스물세 발. …아, 또 세고 있었네요.
(파티에서 받은 코사지를 그녀는 가슴이 아니라 손목에 묶었다. 드레스에 핀 자국이 남는 건 반려라고 한다.)
me: 그럼 오늘 밤 전부 얼마예요?
singyu.think: 그게… 계산을 못 하겠어요. 옆에 누가 서 있느냐에 따라 값이 달라져서.
@fx zoom
@fx spot
me: 싱유 씨. 저는 계산이 끝났어요. 좋아합니다. 1원도 틀림없이.
@emo singyu !
@fx boom
singyu.flustered: …검산, 해 봐도 돼요?
@fx spot off
@show singyu open
@cut singyu cg 싱유
singyu.joy: 맞네요. 몇 번을 다시 해도 같은 답이에요. 저도, 좋아해요.
? 마지막 한마디
- "다음 공연, 맨 앞줄 예약할게요. 평생 회원으로" | singyu+5
- "이 결재는 반려 안 하실 거죠?" | singyu+5
?end
@cut off
@fx hearts
@emo singyu heart
singyu.wink: 승인이에요. 도장은… 여기 찍을게요.
@fx boom
@ill hands zoom bokeh
(그녀가 내 손등에 손가락으로 작은 음표를 그렸다. 영수증보다 오래 남을 것 같았다.)
@ill end_singyu_a
(손목에 묶은 코사지 너머로 그녀가 얼굴을 가렸다. 불꽃은 스물네 발째. 이번엔 세지 않았다.)
@ill off
@letter singyu
@ill end_singyu_b
(한 달 뒤, 지하의 재즈 바. 신청곡 쪽지에 「1원도 틀림없이」라고 적어 냈더니, 피아노 소리가 한 박자 흔들렸다.)
singyu.flustered: 신청곡에 「1원도 틀림없이」라니… 연주자분이 웃으셨잖아요.
me: 틀린 말은 아니잖아요. 싱유 씨 장부도, 제 마음도.
singyu.smile: …오늘 계산은 제가 할게요. 영수증은 버리지 않을 거예요. 기념이니까요.
(피아노가 다시 박자를 찾았다. 테이블 아래에서, 그녀가 내 손가락을 하나씩 세듯 잡았다.)
@ill off
— 엔딩: 차변과 대변이 맞는 밤 —

// ══════════ 김병살 — 직구만 던지는 마케터 ══════════
# byeong1 | 옥상의 카피라이터
@bgm calm
@bg rooftop day
점심시간의 옥상. 병살 선배가 난간에 기대 에너지드링크를 흔들고 있다. 바닥에는 구겨진 종이가 스무 장쯤.
@show byeong coffee
byeong.tired: 신입. 마침 잘 왔다. 뇌가 하나 더 필요해.
byeong.focus: 우리 회사가 수입하는 제주 꿀차. 캠페인 카피가 안 나와. '달콤한 휴식'… 으, 닭살.
? 한 줄 던져 본다면?
- "퇴근 5분 전의 맛" | byeong+5
@emo byeong !
byeong.surprise: …뭐야. 다시 말해 봐.
@fx focus
byeong.joy: 퇴근 5분 전의 맛! 야, 이거다! 직장인 타깃에 딱이잖아! 신입, 너 마케팅으로 와라.
- "꿀 빠는 하루" | byeong+3
byeong.happy: 푸핫, 아재 감성인데 그게 또 먹히거든. 후보에 올린다.
- "선배가 마셨을 때 처음 한 말이 뭐였어요?" | byeong+4
byeong.think: 내가? …'어, 살 것 같다'였나.
@emo byeong idea
byeong.proud: '살 것 같다'. 오, 그거 진짜네. 질문이 좋았어. 답은 원래 현장에 있는 법이지.
?end
@show byeong center
@emo byeong shine
byeong.smile: 나는 돌려 말하는 거 못 해. 카피도 사람도 직구가 좋아. 너도 방금 직구였어. 마음에 든다.
me: 그런데 선배, 이름은 왜…
byeong.focus: 거기까지. 그건 2루 베이스야. 아직 1루도 안 밟았잖아.
@emo byeong sparkle

# byeong2 | 편의점 파라솔 아래
@bgm night
@bg store night
회사 앞 편의점. 파라솔 테이블 옆에서 병살 선배가 컵라면에 물을 붓고 있다.
@show byeong center
@fx steam
byeong.smile: 어, 신입. 앉아. 3분 남았어. 인생에서 제일 긴 3분.
me: 저번에 못 물어본 거, 물어봐도 돼요? 1루는 밟은 것 같은데.
byeong.think: …하. 그래. 이름 얘기지.
byeong.focus: 아버지가 야구에 미친 사람이야. 내가 태어난 날 응원 팀이 병살 수비 두 번으로 이겼대. '한 번에 둘을 잡는 아이가 돼라.' 그게 내 이름이야.
@emo byeong dots
byeong.tired: 문제는 학교에서는 다들 병살타만 안다는 거지. 찬스에서 죽는 애. 12년을 그렇게 불렸어.
? 뭐라고 할까?
- "수비 입장에선 최고의 플레이잖아요. 멋진 이름인데요" | byeong+5
@emo byeong !
byeong.surprise: …그걸 바로 아는 사람은 처음 본다. 보통은 위로부터 하거든.
byeong.joy: 맞아. 병살은 투수의 가장 좋은 친구야. 너, 야구 좀 보네?
- "그래서 선배가 한 번에 둘씩 해내는군요. 카피랑 디자인이랑" | byeong+4
byeong.proud: 오, 그 해석 마음에 든다. 명함에 써도 되냐?
- "놀린 애들 주소 불러요. 제가 우편함에 전단 500장 넣고 올게요" | byeong+3
byeong.joy: 푸하하! 복사기 담당이 할 수 있는 최고의 복수네. 됐어, 다 지난 일이야.
?end
byeong.smile: 그래서 직구만 던지는 거야. 숨기면 약점이 되는데, 먼저 말하면 캐릭터가 되거든. 마케팅이랑 똑같아.
@emo byeong heart
byeong.flustered: …라면 불었다. 네 탓이야. 하나 더 사 와. 같이 먹게.

# byeong3 | 한강의 캐치볼
@bgm love
@bg river eve
@dress sport
퇴근 후 한강. 병살 선배가 글러브 두 개를 들고 서 있다. 하나를 내 가슴팍에 툭 던진다.
@show byeong center
@wear byeong towel
(목에 수건까지 둘렀다. 작정하고 나온 사람의 차림이다.)
byeong.proud: '퇴근 5분 전의 맛'. 캠페인 첫 주 판매 220퍼센트. 네 카피야. 그래서 오늘은 내가 쏜다. 캐치볼로.
me: 보통은 밥을 쏘지 않나요.
byeong.smile: 밥은 누구랑도 먹어. 캐치볼은 아무하고나 안 해.
@sfx whoosh
@ill byeong3
(공이 포물선을 그리며 날아온다. 생각보다 묵직하다.)
@ill off
byeong.focus: 캐치볼은 말이야, 상대가 받기 좋게 던지는 거야. 세게 던지는 건 쉬워. 받기 좋게 던지는 게 어렵지.
? 공을 돌려주며…
- "선배 공은 받기 좋아요. 말도 그렇고" | byeong+5
@emo byeong !
byeong.flustered: …야. 그건 내가 하려던 멘트 계열인데. 선수 치지 마.
- 일부러 높게 던진다. "받아 보세요!" | byeong+3
byeong.joy: 오, 도발? 좋아, 받았다! 워커 신고도 이 정도야!
- "그럼 저는 아무나가 아닌 거네요" | byeong+5
@emo byeong blush
byeong.think: …그래. 아니야.
?end
@fx bokeh
@fx focus
byeong.focus: 직구 하나 던진다. 피하지 말고 받아.
byeong.flustered: 나 요즘, 카피 쓸 때마다 네가 뭐라고 할지부터 생각해. 타깃이 한 명이 돼 버렸어. 마케터로서는 망한 건데… 기분은 나쁘지 않아.
@emo byeong heart
(글러브 속에서 공이 따뜻했다.)

# byeong_t1
@emo byeong idea
byeong.think: 요즘 뜨는 색이 뭔지 알아? 버터 옐로. 근데 난 평생 보라색 할 거야.
me: 트렌드 헌터가 그래도 돼요?
byeong.proud: 트렌드는 쫓는 거고, 취향은 지키는 거야. 메모해.

# byeong_t2
byeong.tired: 회의 세 개 연속. 다들 '느낌 있게'라는 말만 해. 느낌이 뭔데. 단위가 뭔데.
me: 에너지드링크 사 올까요?
@emo byeong shine
byeong.smile: …너 승진 빠르겠다.

# byeong_t3
byeong.happy: 이 워커, 7년 신었어. 밑창만 세 번 갈았고.
me: 새로 안 사요?
byeong.smile: 길든 게 좋아. 사람도 그래. …뭘 봐. 일반론이야.
@emo byeong blush

# byeong_msg
@phone open byeong
@msg byeong 신입 자냐
@msg byeong 꿀차 카피 2안. '오늘도 수고했다, 달게 자라' 어떰
? 답장
- 좋은데요? 근데 저한테 하는 말 같아요 | byeong+2
@msg me 좋은데요? 근데 저한테 하는 말 같아요.
@msg byeong …
@msg byeong 타깃 테스트 성공. 잘 자라.
- 선배 직구가 요즘 변화구 같아요 | byeong+1
@msg me 선배 직구가 요즘 변화구 같아요.
@msg byeong 헛스윙하지 말고 자. 내일 옥상.
?end

# byeong_end
@bg rooftop night
@dress party
@fx fireworks
@bgm love
@show byeong center pglass
@wear byeong corsage
byeong.smile: 왔네. 자리 맡아 놨어. 불꽃놀이는 여기가 명당이야.
(양손에 잔이 하나씩. 하나는 처음부터 내 몫이었던 모양이다. 선배는 그런 걸 말로 하지 않는다.)
me: 선배. 저 직구 하나 던질게요. 피하지 말고 받으세요.
@emo byeong !
byeong.surprise: …야, 그거 내 대사인데.
@fx zoom
@fx spot
me: 좋아해요. 한 번에 둘을 잡는다면서요. 제 마음이랑, 제 퇴근 후 시간. 둘 다 가져가세요.
@fx boom
@fx spot off
@cg byeong cg
byeong.flustered: …와. 병살로 고백하는 사람은 세상에 너 하나일 거다.
byeong.joy: 받았어. 글러브 한가운데로. 스트라이크야, 완전히.
? 마지막 한마디
- "그럼 이제 이름으로 불러도 돼요? 병살 씨" | byeong+5
- "다음 캐치볼은 매주 토요일로 계약하죠" | byeong+5
?end
@cg off
@fx hearts
@emo byeong heart
byeong.proud: 콜. 대신 계약 조건 하나. 내 이름으로 웃으면 삼진 아웃이지만… 넌 평생 볼넷으로 걸어 나가게 해 줄게.
@fx boom
@ill hands zoom bokeh
(보라색 머리 위로 불꽃이 터졌다. 생전 처음으로, 병살이 세상에서 제일 좋은 말이 됐다.)
@ill end_byeong_a
(내민 잔을 받자 선배가 처음으로 시선을 피했다. 직구는 생각보다 정확히 들어간 모양이다.)
@ill off
@letter byeong
@ill end_byeong_b
(한 달 뒤, 한강 둔치의 캐치볼. 「받아!」 하는 소리와 함께 날아온 공이 글러브 한가운데 꽂혔다. 선배가 크게 웃었다.)
byeong.proud: 나이스 캐치! 봤지? 한가운데. 내 공은 원래 그래.
me: 받는 사람이 잘 받은 거죠.
byeong.joy: …그래, 그건 인정. 다음 공은 더 세게 간다. 놓치면 떡볶이 쏘기. 둘 다 아는 데로.
(공이 다시 날아왔다. 이번에도 글러브 한가운데였다. 선배는 이번에도 크게 웃었다.)
@ill off
— 엔딩: 6-4-3, 마음까지 더블 플레이 —

// ══════════ 이투 — 마음을 읽는 상담사 ══════════
# itwo1 | 수습 1주 차 면담
@bgm calm
@bg meeting day
점심시간, 작은 회의실. 테이블 위에 캐모마일 두 잔. 이투 씨가 질문지를 뒤집어 놓는다.
@show itwo center tea
itwo.smile: 수습 면담이에요. 질문지는 있는데, 안 볼게요. 종이를 보면 사람이 안 보이거든요.
itwo.smile: 일주일 다녀 보니 어때요? 모범 답안 말고요.
? 솔직하게?
- "사실 매일 퇴근할 때 좀 외로워요. 아는 사람이 없어서" | itwo+5
@emo itwo flower
itwo.happy: 고마워요, 진짜 얘기를 해 줘서. 그 마음은 한 달 안에 사라져요. 제가 보증할게요. 제가 그랬거든요.
- "모든 게 좋습니다! 열심히 하겠습니다!" | itwo+1
itwo.smile: 후훗. 어깨에 힘이 꽉 들어갔네요. 그 말은 인사 기록용으로 받고… 진짜 답은 다음에 들을게요.
- "이투 씨는요? 이투 씨는 회사 생활 어때요?" | itwo+5
@emo itwo !
itwo.surprise: 어머. 면담에서 질문을 되받은 건 처음이에요.
itwo.think: 저는… 좋아요. 사람 얘기 듣는 게 일이니까. 제 얘기할 일은 잘 없지만요.
?end
@emo itwo shine
itwo.smile: {name} 씨는 눈을 보고 말하네요. 그런 사람은 금방 자리를 잡아요.
itwo.happy: 면담은 끝이에요. 차는 다 마시고 가요. 여기선 아무도 재촉 안 하니까.
(말을 한 건 나인데, 이상하게 내가 위로를 받고 나왔다.)

# itwo2 | 듣는 사람의 저녁
@bgm night
@bg pantry night
@fx dark
퇴근 시간이 지난 탕비실. 불도 안 켜고, 이투 씨가 식은 찻잔을 쥐고 서 있다.
@show itwo center
@emo itwo dots
itwo.tired: 아, {name} 씨. 저 여기 있는 거 못 본 걸로 해 줘요. 5분만 있다 갈게요.
me: 무슨 일 있었어요?
itwo.tired: 오늘 퇴사 면담이 세 건이었어요. 다들 울고, 화내고… 저는 끄덕이는 게 일이니까요.
@emo itwo gloom
itwo.worry: 다 듣고 나면 가끔 제 안에 남의 한숨이 가득 차 있어요. 그걸 버릴 데가 없네요. 인사팀은 인사팀한테 상담을 못 하거든요.
? 어떻게 할까?
- 물을 끓여 따뜻한 차를 새로 내준다. "오늘은 제가 면담관 할게요" | itwo+5
@fx dark off
@fx steam
@emo itwo tear
itwo.happy: …후훗. 그럼 신청할게요. 상담 주제는 '듣는 사람도 가끔은 말하고 싶다'예요.
itwo.smile: 고마워요. 끄덕여 주는 사람이 앞에 있다는 게, 이런 기분이군요.
- "한숨, 저한테 버리세요. 저 용량 커요" | itwo+4
itwo.happy: 어머, 든든해라. 그럼 하나만 버릴게요. 후우…
itwo.smile: 진짜 가벼워지네요. 신기해라.
- 말없이 불을 켜고 옆에 선다 | itwo+3
@fx dark off
itwo.smile: …아무것도 안 묻네요. 그게 제일 어려운 건데. 고마워요.
?end
@fx dark off
itwo.think: {name} 씨. 저 사실 사람 마음은 잘 읽는데, 제 마음은 잘 못 읽어요. 그런데 지금 건 알겠어요.
@emo itwo heart
@emo itwo blush
itwo.smile: 지금, 꽤 기뻐요.

# itwo3 | 상담 신청서
@bgm love
@bg rooftop eve
@ill itwo3
퇴근 후 옥상. 메신저로 호출을 받고 올라가니, 이투 씨가 서류 한 장을 들고 기다리고 있다.
@ill off
@show itwo center
itwo.smile: 정식으로 신청하려고요. 상담 신청서예요. 상담사 칸에 {name} 씨 이름을 써도 될까요?
me: 제가요? 저 자격증도 없는데요.
itwo.proud: 자격은 제가 심사했어요. 한 달 동안요. 합격이에요.
@fx zoom
@emo itwo nervous
itwo.flustered: 상담 내용은 이거예요. 요즘 누군가의 면담 시간만 기다려져요. 일정을 일부러 그 사람 뒤로 비워 두고요. 이건… 직업윤리 위반일까요?
? 상담사로서 뭐라고 답할까?
- "위반 아닙니다. 그 사람도 그 시간을 기다리니까요" | itwo+5
@emo itwo !
@emo itwo blush
itwo.flustered: …어머. 상담사가 내담자를 설레게 하면 그게 위반인데요.
- "처방을 내릴게요. 그 사람과 매일 차 한 잔" | itwo+5
itwo.happy: 후훗, 복용 기간은요? …'계속'이라고 써 줄래요?
- "그 사람이 누군지 물어봐도 돼요?" | itwo+3
itwo.wink: 지금 제 앞에서 그 질문을 하는 사람이요. 눈치는 수습 기간이네요.
?end
@fx zoom off
@fx bokeh
@emo itwo blush
itwo.smile: 저는 늘 남의 마음을 정리해 주는 쪽이었어요. 그런데 {name} 씨 앞에서는 제 마음이 먼저 말을 해요.
@emo itwo heart
(노을이 지는 동안, 우리는 번갈아 가며 서로의 이야기를 들었다. 처음으로, 공평하게.)

# itwo_t1
@emo itwo shine
itwo.wink: 사람은 거짓말할 때 컵을 만져요. 방금 '점심 맛있었다'고 하면서 컵 만졌죠?
me: …구내식당 미역국이 좀 짰어요.
itwo.happy: 후훗. 영양사님께는 비밀로 할게요.

# itwo_t2
itwo.smile: 제 책상 서랍에는 휴지가 세 통 있어요. 면담용이에요. 이번 달엔 두 통 썼네요.
me: 이투 씨가 울 때는요?
@emo itwo dots
itwo.think: …그건 서랍 말고 다른 데가 필요하겠네요. 생각해 볼게요.

# itwo_t3
itwo.smile: 수습 평가서에 '동료와의 관계' 항목이 있어요. {name} 씨 건 제가 쓰는데요.
me: 뭐라고 쓰실 거예요?
itwo.flustered: '평가자가 객관성을 잃음'이라고 써야 할 것 같아서 고민이에요.
@emo itwo blush

# itwo_msg
@phone open itwo
@msg itwo {name} 씨, 이투예요. 오늘 면담 때 못 한 말이 있어서요.
@msg itwo 차 다 마시고 컵까지 씻어 놓고 갔더라고요. 그런 사람 오랜만이에요.
? 답장
- 다음 면담은 언제예요? | itwo+2
@msg me 다음 면담은 언제예요?
@msg itwo 규정상으론 2주 뒤인데요.
@msg itwo 규정 밖으로는… 내일 점심도 괜찮아요. 후훗.
- 이투 씨 컵도 씻어 놨어요 | itwo+1
@msg me 이투 씨 컵도 씻어 놨어요.
@msg itwo 어머. 인사 기록에 별 하나 추가예요. 잘 자요.
?end

# itwo_end
@bg rooftop night
@dress party
@fx fireworks
@bgm love
@show itwo center pglass
@wear itwo corsage
itwo.smile: 정규직 전환 축하해요. 이제 제 면담 대상이 아니네요. 조금 아쉽다.
(그녀의 잔만 아직 가득하다. 남의 잔부터 채워 주느라 정작 자기는 한 모금도 못 마신 모양이다.)
me: 그래서 왔어요. 면담 말고, 다른 걸 신청하려고요.
itwo.surprise: 어머, 뭘요? 인사팀은 신청서가 있어야 접수돼요.
@fx zoom
@fx spot
me: 구두로 할게요. 이투 씨를 좋아합니다. 매일 퇴근 후에, 이투 씨 얘기를 듣고 싶어요. 이번엔 제가 듣는 쪽으로.
@emo itwo !
@fx boom
@emo itwo tear
itwo.tear: …평생 남의 마음만 읽었는데. 제 마음을 읽어 준 사람은 {name} 씨가 처음이에요.
? 마지막 한마디
- "휴지 세 통, 이제 제 서랍에 둘게요" | itwo+5
- "접수됐나요? 처리 기한은요?" | itwo+5
?end
@fx spot off
@fx hearts
@emo itwo heart
@emo itwo blush
itwo.happy: 접수 완료, 즉시 승인이에요. 처리 기한은… 무기한으로 해 둘게요.
@fx boom
@ill hands zoom bokeh
(그녀가 처음으로, 누구의 표정도 살피지 않고 활짝 웃었다. 불꽃보다 그 얼굴을 오래 봤다.)
@ill end_itwo_a
(그녀의 잔은 여전히 가득했다. 처음으로, 누군가 그녀의 이야기를 먼저 듣겠다고 했으니까.)
@ill off
@letter itwo
@ill end_itwo_b
(한 달 뒤, 심야 영화관. 공포 영화라더니 먼저 팔을 붙잡은 건 그녀였다. 「…이건 면담 기록에 안 남겨요.」)
itwo.flustered: 무, 무서워서가 아니라 갑자기 소리가 커서 그랬어요. 그건 연출 반칙이에요.
me: 이투 씨가 고른 영화잖아요.
itwo.smile: …맞아요. 그러니까 다음 주도 공포 영화예요. 핑계가 있어야 팔을 잡죠.
(스크린 불빛에 비친 옆얼굴이 웃고 있었다. 이것도 면담 기록에는 남기지 않기로 했다.)
@ill off
— 엔딩: 상담 신청, 무기한 승인 —
`);
