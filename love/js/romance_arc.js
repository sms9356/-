/* v4.5 감정 루트의 깊이 — 갈등 · 화해 확장 레지스트리 (romanceV1 의 78+20 구조와 validate 는 건드리지 않는다)
   저장: G.romanceArc = { schema:1, receipts:{ id:{eventId,who,kind,day,choice,memory,tags,bounds} }, rapport:{who:{tag:n}}, bounds:{who:{b:n}}, follow:{id:0|1}, lastDay }
   - 호감도는 바꾸지 않는다(affDelta 0). 보상 방식은 사용자 검토 뒤 정한다.
   - rapport / bounds 는 점수가 아니라 기록. 수첩에는 말로만 보여 준다.
   - 화해 뒤 후속 톡은 이벤트마다 한 번(follow[id]). 같은 날 로맨스 장면은 하나만(romanceV1.bonusDay 공유). */
(function(root,factory){
  const common=typeof module==='object'&&module.exports;
  const value=factory(common?require('./romance_content.js'):root.LoveRomanceContent,common?require('./romance_core.js'):root.LoveRomanceCore);
  if(common)module.exports=value;else root.LoveRomanceArc=value;
})(typeof globalThis!=='undefined'?globalThis:this,function(C,R){
  'use strict';
  if(!C||!R)throw new Error('LoveRomanceContent and LoveRomanceCore must load first');
  const KEY='romanceArc', SCHEMA=1;
  const isObj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  const own=(o,k)=>!!o&&Object.prototype.hasOwnProperty.call(o,k);
  const TAGS=Object.freeze({listen:'들어 주기',respect_space:'거리 존중',shared_interest:'같은 관심사',honest_talk:'솔직한 대화'});
  const BOUNDS=Object.freeze({consent_asked:'먼저 물어보기',space_respected:'시간 존중',work_personal_separated:'일과 마음 구분'});
  // [who, kind, title, intro, line, end, [label, response, memory, tags, bounds] ×2, follow]
  const DATA=/*GEN*/[["meru","conflict","사수와 동료 사이","회의가 끝나고 메루 씨가 아이디어 노트를 조용히 덮었다.","후배님이 혼자 발표한 거, 멋있었어요. 그런데 좀 이상해요. 제가 없어도 되는 것 같아서.","노트 옆에 새 별표가 하나 그려졌다.",[["배운 걸 바탕으로 혼자 해 보고 싶었어요.","아, 제가 너무 사수 모드였나 봐요. 그건 정말 좋은 소식인데.","「배운 걸 바탕으로 혼자 해 보고 싶었어요.」라고 말했다.",["honest_talk"],[]],["퇴근 후에 편하게 얘기할까요?","좋아요. 지금은 일부터 마무리해요. 저도 조금 생각해 볼게요.","「퇴근 후에 편하게 얘기할까요?」라고 말했다.",["respect_space"],["space_respected"]]],null],["meru","repair","별표 옆의 빈칸","잠깐 짬이 난 사이, 메루 씨가 노트 한쪽을 펼쳤다.","사수랑 후배 말고, 다른 칸도 하나 있으면 좋겠어요. 아직 이름은 안 붙였지만.","서로의 속도가 조금씩 맞춰졌다.",[["우리 서로 잘하는 걸 배우죠.","좋아요! 그럼 이번엔 동료 모드네요.","「우리 서로 잘하는 걸 배우죠.」라고 말했다.",["shared_interest"],[]],["속도를 천천히 맞춰요.","좋아요. 여유 있는 빈칸도 좋은 기획이니까.","「속도를 천천히 맞춰요.」라고 말했다.",["respect_space"],["consent_asked"]]],"오늘 노트에 새 칸 하나 만들었어요. 이름은 아직 비워 둘게요 ✏️"],["singyu","conflict","맞지 않는 1원","월말 결산 마감 전날. 싱유 씨 모니터에 같은 표가 열두 번째 열려 있다.","1원이 안 맞아요. 1원. 제가 어디서 틀렸는지 모르겠어요.","밤 9시, 1원은 반올림 칸에서 나왔다. 싱유 씨는 웃지도 화내지도 않고 한참 그 칸을 바라봤다.",[["틀려도 도움을 청해도 괜찮아요.","…그 말, 결산표에는 없는 항목이네요.","「틀려도 도움을 청해도 괜찮아요.」라고 말했다.",["honest_talk"],[]],["끝나면 따뜻한 차 한 잔 가져올게요.","네. 그 차, 식기 전에 끝낼게요.","「끝나면 따뜻한 차 한 잔 가져올게요.」라고 말했다.",["listen","respect_space"],["space_respected"]]],null],["singyu","repair","틀린 음 다음 마디","싱유 씨가 휴대폰을 내밀었다. 동호회 작은 연주회 녹음이라고 했다.","여기, 2분 10초요. 틀렸어요. 그런데 멈추지 않고 그냥 다음 마디로 갔어요. 처음이에요.","녹음은 2분 10초에서 아주 조금 흔들리고, 다시 단단해졌다.",[["틀린 음도 연주의 일부였어요.","그렇게 들렸어요? …다음엔 일부러 틀려 볼까 봐요. 농담이에요.","「틀린 음도 연주의 일부였어요.」라고 말했다.",["listen"],[]],["끝까지 이어 간 게 제일 좋았어요.","네. 정산도 연주도, 멈추지만 않으면 다음 칸이 있더라고요.","「끝까지 이어 간 게 제일 좋았어요.」라고 말했다.",["shared_interest"],[]]],"오늘 연습하다 또 틀렸어요. 그래도 끝까지 쳤어요. 🎹"],["mona","conflict","아무거나 괜찮아요","팀 간식 주문. 모두 한마디씩 고르는데 모나양 씨 차례에서 펜이 멈췄다.","저, 저는 아무거나 괜찮아요. 다들 고른 걸로요.","주문서 맨 아래, 모나양 씨 이름 옆 칸은 이번에도 비어 있었다.",[["다음엔 모나양 씨 것도 꼭 적어 주세요.","제, 제 것도요…?","「다음엔 모나양 씨 것도 꼭 적어 주세요.」라고 말했다.",["honest_talk"],[]],["지금 대답 안 해도 괜찮아요.","…고마워요. 재촉하지 않아 줘서요.","「지금 대답 안 해도 괜찮아요.」라고 말했다.",["respect_space"],["space_respected"]]],null],["mona","repair","내가 고른 화분","모나양 씨가 손바닥만 한 화분 하나를 두 손으로 들고 왔다.","남들이 추천한 거 말고, 제가 보기에 예쁜 걸로요. 잎이 동그란 게 좋아요.","총무팀 책상 한쪽에 작은 화분이 놓였다. 비품 목록에는 없는, 모나양 씨만의 물건이다.",[["모나양 씨가 고른 게 제일 잘 어울려요.","…네! 제 책상에 둘 거예요. 이름도 제가 지을래요.","「모나양 씨가 고른 게 제일 잘 어울려요.」라고 말했다.",["honest_talk"],[]],["다음엔 어떤 걸 고를지 궁금해요.","다음이요? …그럼 다음에도 제가 고를게요. 보여 드릴게요.","「다음엔 어떤 걸 고를지 궁금해요.」라고 말했다.",["listen"],[]]],"화분 이름 지었어요…! 「동글이」예요. 비, 비밀이에요 🌱"],["gpt","conflict","평가 기간","수습 평가 서류를 든 지부장님이 복도에서 걸음을 멈췄다.","{name} 씨. 이번 주는 수습 평가 기간입니다. 그동안은 사적인 대화를 줄이겠습니다.","평가서에는 업무 기록만 적혔다. 지부장님은 서류를 세 번 다시 읽었다.",[["평가는 엄격하게 해 주세요. 저도 그게 좋아요.","…그렇게 말해 줄 줄은 몰랐습니다.","「평가는 엄격하게 해 주세요. 저도 그게 좋아요.」라고 말했다.",["honest_talk"],["work_personal_separated"]],["지부장님이 편한 방식으로 해요. 기다릴게요.","기다린다, 라. 결재 대기라는 말은 많이 들었지만, 이런 뜻으로는 처음입니다.","「지부장님이 편한 방식으로 해요. 기다릴게요.」라고 말했다.",["respect_space"],["work_personal_separated","space_respected"]]],null],["gpt","repair","결재가 끝난 뒤","평가서를 인사팀에 넘긴 날, 지부장님이 넥타이를 조금 느슨하게 했다.","이제부터는 지부장 말고, 그냥 커피 한 잔 같이 마시는 사람으로 말해도 되겠습니까.","그날 오후, 지부장실 문은 평소보다 조금 더 열려 있었다.",[["네, 그 사람이랑 이야기하고 싶었어요.","…그렇습니까. 그럼, 블랙 말고 오늘은 달달한 걸로 하겠습니다.","「네, 그 사람이랑 이야기하고 싶었어요.」라고 말했다.",["honest_talk"],[]],["천천히요. 회사 밖에서부터요.","좋습니다. 일과 사람을 구분하는 건, 제가 제일 잘하는 일이니까요.","「천천히요. 회사 밖에서부터요.」라고 말했다.",["respect_space"],["work_personal_separated"]]],"오늘 커피, 잘 마셨습니다. 다음 결재는 제가 먼저 올리겠습니다."],["byeong","conflict","회의실의 한마디","아이디어 회의 직후. 김병살 씨가 회의실 문 앞에서 머뭇거렸다.","…아까 네 안. 「그건 안 돼」라고 한 거. 다들 웃었지.","김병살 씨는 회의록 여백에 「이유 먼저」라고 크게 적었다.",[["솔직히 조금 서운했어요.","…그렇지. 서운했겠지.","「솔직히 조금 서운했어요.」라고 말했다.",["honest_talk"],[]],["이유를 들으니 괜찮아졌어요.","…그래도 다음 회의 땐 이유부터 말할게. 경기도 사인부터 맞추고 던지는 거니까.","「이유를 들으니 괜찮아졌어요.」라고 말했다.",["listen"],[]]],null],["byeong","repair","제대로 된 사과","김병살 씨가 캔커피 두 개를 들고 왔다. 하나를 말없이 내밀었다.","미안해. 회의에서 그렇게 말한 거. 네 안, 다음 분기 예산으로 다시 올려 보자.","캔커피가 부딪히는 소리가 회의실보다 조금 더 크게 울렸다.",[["사과 받을게요. 같이 다시 올려요.","좋아! 이번엔 내가 네 편에서 발표 박자 맞춰 줄게.","「사과 받을게요. 같이 다시 올려요.」라고 말했다.",["shared_interest"],[]],["다음엔 저도 이유를 먼저 물어볼게요.","그래. 서로 이유부터. 그게 팀이지.","「다음엔 저도 이유를 먼저 물어볼게요.」라고 말했다.",["listen"],["consent_asked"]]],"캔커피 맛있었다. 다음 회의 땐 이유부터. 약속."],["itwo","conflict","상담 모드","이투 씨에게 요즘 어떻게 지내는지 물었더니, 대답 대신 질문이 돌아왔다.","저요? 음, 그보다 {name} 씨는 요즘 잠은 잘 자요? 회사 적응은요?","면담 일지 귀퉁이에 이름 없는 메모가 하나 늘었다. 「나는 요즘 어떤가」.",[["오늘은 이투 씨 이야기가 듣고 싶어요.","제 이야기요? …그런 말 들으면 오히려 할 말이 없어지네요.","「오늘은 이투 씨 이야기가 듣고 싶어요.」라고 말했다.",["honest_talk"],[]],["말하고 싶어질 때까지 기다릴게요.","…고마워요. 기다려 주는 건 원래 제 일인데. 이상하게 편하네요.","「말하고 싶어질 때까지 기다릴게요.」라고 말했다.",["respect_space"],["space_respected"]]],null],["itwo","repair","면담 기록에 없는 이야기","이투 씨가 먼저 말을 꺼냈다. 질문이 아니라 이야기였다.","사실 저, 남의 이야기 들어 주는 게 좋아서 이 일 시작했는데요. 가끔은 저도 누가 들어 줬으면 했어요.","그날 이투 씨는 질문을 하나도 하지 않았다.",[["이제 제가 들을 차례예요.","…네. 그럼 오늘은 제가 내담자예요. 길어질 거예요.","「이제 제가 들을 차례예요.」라고 말했다.",["listen"],[]],["말해 줘서 고마워요.","고맙다는 말, 듣는 쪽이 되니까 좋네요. 다음에도 해도 돼요?","「말해 줘서 고마워요.」라고 말했다.",["honest_talk"],[]]],"오늘은 제가 듣는 쪽이 아니라 말하는 쪽이었어요. 고마워요 :)"],["quokka","conflict","밤샘 레이드","김쿼카 씨 눈 밑이 까맣다. 헬프데스크 티켓을 처리하는 손이 평소보다 빠르다.","어제 길드 레이드에서 제가 실수했어요. 공략 순서를 틀려서 다 같이 전멸했어요.","헬프데스크 화면 구석의 길드 채팅창에 「오늘은 휴식」 공지가 올라왔다.",[["실수 하나로 길드 마스터가 바뀌진 않아요.","…그쵸? 다들 괜찮다고 했는데, 제가 안 괜찮았나 봐요.","「실수 하나로 길드 마스터가 바뀌진 않아요.」라고 말했다.",["honest_talk"],[]],["오늘 티켓, 하나는 제가 받아 볼게요.","프린터 걸려 있는 거요? 그거 진짜 어려운데… 그럼 같이 봐요.","「오늘 티켓, 하나는 제가 받아 볼게요.」라고 말했다.",["shared_interest"],[]]],null],["quokka","repair","로그아웃","퇴근 시간. 김쿼카 씨가 노트북을 닫고 기지개를 켰다.","오늘은 접속 안 해요. 로그아웃! 화면 말고 진짜 하늘 보면서 걸을래요.","김쿼카 씨 상태 메시지가 바뀌었다. 「휴식 중 · 내일 봐요」.",[["그럼 같이 걸어요.","좋아요! 걷기도 협동 플레이예요. 보폭 맞추기 미션!","「그럼 같이 걸어요.」라고 말했다.",["shared_interest"],[]],["오늘은 푹 쉬어요.","네. 푹 자고, 내일 재접속할게요. 회사에도요.","「오늘은 푹 쉬어요.」라고 말했다.",["respect_space"],["space_respected"]]],"로그아웃 성공! 오늘 하늘 진짜 파랬어요 ☁️"],["ramu","conflict","괜찮아요의 개수","외근에서 돌아온 라무 씨가 웃으며 들어왔다. 점심은 건너뛰고 바로 전화를 건다.","괜찮아요! 계약은 다음에 하면 되죠. 괜찮아요, 진짜로요!","라무 씨 수첩에 오늘은 맛집 대신 한 줄이 적혔다. 「괜찮아요 4번」.",[["괜찮지 않아도 괜찮아요.","…그 말은 반칙이에요.","「괜찮지 않아도 괜찮아요.」라고 말했다.",["honest_talk"],[]],["전화 끝나면 밥부터 먹어요. 기다릴게요.","아, 점심. 까먹었어요.","「전화 끝나면 밥부터 먹어요. 기다릴게요.」라고 말했다.",["respect_space"],["space_respected"]]],null],["ramu","repair","쉬는 식사","외근 다음 날, 라무 씨가 조용한 밥집으로 앞장섰다. 별점 얘기는 하지 않았다.","여긴 별점 안 매기는 집이에요. 맛있는지 따지지 않고, 그냥 쉬러 오는 곳이요.","라무 씨 맛집 지도에 별점 없는 집이 하나 생겼다.",[["오늘은 말없이 먹어도 좋아요.","…네. 이런 밥, 진짜 오랜만이에요.","「오늘은 말없이 먹어도 좋아요.」라고 말했다.",["respect_space"],[]],["다음 계약 땐 제가 응원할게요.","진짜요? 그럼 이번엔 「괜찮아요」 말고 「해 볼게요」라고 할게요!","「다음 계약 땐 제가 응원할게요.」라고 말했다.",["honest_talk"],[]]],"별점 없는 밥집, 오늘부터 제 최애예요 🍚"],["mok","conflict","행사가 끝난 다음 날","행사 다음 날 아침. 목츄리 씨가 남은 풍선 끈을 하나씩 감고 있다.","어제는 정말 대단했잖아요. 근데 오늘은… 아무도 얘기 안 해요. 원래 그래요. 행사는 끝나면 끝.","감던 풍선 끈이 책상 서랍에 들어갔다. 버리지 않았다.",[["저는 기억해요. 풍선 개수까지요.","개수까지요? …몇 개였는데요?","「저는 기억해요. 풍선 개수까지요.」라고 말했다.",["listen"],[]],["오늘은 아무것도 안 해도 되는 날이에요.","…아무것도요? 그런 날, 저한테 있었나?","「오늘은 아무것도 안 해도 되는 날이에요.」라고 말했다.",["respect_space"],["space_respected"]]],null],["mok","repair","평범한 날","아무 행사도 없는 수요일. 목츄리 씨가 아무 이유 없이 웃고 있었다.","오늘은 그냥 평범한 날이에요. 그런데 이상하게 기념하고 싶어요.","목츄리 씨 달력 빈칸에 작은 동그라미가 하나 그려졌다.",[["평범한 날도 같이 기념해요.","좋아요! 이름은 「아무 날」! 케이크 없음, 풍선 없음, 대신 같이 있음!","「평범한 날도 같이 기념해요.」라고 말했다.",["shared_interest"],[]],["특별하지 않아도 좋은 날이에요.","…네. 오늘은 범인도 사건도 없는 날. 그것도 좋네요.","「특별하지 않아도 좋은 날이에요.」라고 말했다.",["listen"],[]]],"「아무 날」 기념 완료! 내일도 평범하게 만나요 🎈"],["aryeon","conflict","표지 색","보고서 표지 시안. 한아련 씨가 고른 회색과 내가 부탁한 주황색이 나란히 놓였다.","주황은 너무 시끄러워. 내용보다 표지가 먼저 말하잖아.","두 시안은 그날 밤 같은 폴더에 나란히 저장됐다.",[["제 이유도 말해도 될까요?","이유? …들어 볼게. 말해 봐.","「제 이유도 말해도 될까요?」라고 말했다.",["honest_talk"],["consent_asked"]],["아련 씨 생각부터 더 듣고 싶어요.","…그래. 회색은 비어 보이지만 글자를 앞으로 꺼내 줘. 그게 내 이유야.","「아련 씨 생각부터 더 듣고 싶어요.」라고 말했다.",["listen"],[]]],null],["aryeon","repair","두 시선","한아련 씨가 새 시안을 내밀었다. 회색 바탕 아래쪽에 아주 얇은 주황 선이 있었다.","둘 다 맞는 시선이었어. 하나만 고를 필요는 없더라.","표지 파일 이름이 바뀌었다. 「최종_진짜최종」 대신 「둘이_고른_색」.",[["이 선 하나로 충분해요.","그치? 구체적으로 칭찬하니까 좋네. 이 선, 2포인트야.","「이 선 하나로 충분해요.」라고 말했다.",["honest_talk"],[]],["다음엔 처음부터 같이 골라요.","좋아. 다음 시안은 처음부터 둘이서. 대신 마감은 지켜.","「다음엔 처음부터 같이 골라요.」라고 말했다.",["shared_interest"],[]]],"표지 선 2포인트, 인쇄해 보니까 딱이야. 내일 보러 와."]]/*END*/;
  const events=DATA.map(([who,kind,title,intro,line,end,choices,follow])=>Object.freeze({
    id:'love2_'+who+'_'+kind,who,kind,title,intro,line,end,prompt:kind==='conflict'?'어떻게 할까?':'뭐라고 할까?',
    firstDay:kind==='conflict'?13:14,lastDay:28,minAff:35,cgKey:null,
    requires:kind==='conflict'?['rom_'+who+'_2']:['love2_'+who+'_conflict'],
    choices:Object.freeze(choices.map(([label,response,memory,tags,bounds])=>Object.freeze({label,response,memory,aff:0,tags:Object.freeze(tags),bounds:Object.freeze(bounds)}))),
    follow:follow||null}));
  const byId=Object.freeze(Object.fromEntries(events.map(e=>[e.id,e])));
  const fresh=()=>({schema:SCHEMA,receipts:{},rapport:{},bounds:{},follow:{},lastDay:-1});
  function ensure(g){
    if(!isObj(g))throw new TypeError('Expected current game state');
    const old=g[KEY];
    if(isObj(old)&&Number.isInteger(old.schema)&&old.schema>SCHEMA)throw new Error('Unsupported future romance arc schema');
    if(!isObj(old))g[KEY]=fresh();
    const a=g[KEY];
    for(const k of ['receipts','rapport','bounds','follow'])if(!isObj(a[k]))a[k]={};
    if(!Number.isInteger(a.lastDay))a.lastDay=-1;
    return a;
  }
  function read(g){return isObj(g?.[KEY])&&isObj(g[KEY].receipts)?g[KEY]:fresh();}
  const seen=(g,id)=>own(read(g).receipts,id)||R.seen(g,id);
  function eligibility(g,id,who,opts={}){
    const e=byId[id], d=opts.day===undefined?g?.day:opts.day;
    if(!e||e.who!==who||!C.ids.includes(who))return {ok:false,reason:'unknown_event'};
    if(isObj(g?.[KEY])&&Number.isInteger(g[KEY].schema)&&g[KEY].schema>SCHEMA)return {ok:false,reason:'future_schema'};
    if(!Number.isInteger(d)||d<e.firstDay||d>e.lastDay)return {ok:false,reason:'date_window'};
    if(own(read(g).receipts,id))return {ok:false,reason:'already_seen'};
    if(R.aff(g,who)<e.minAff)return {ok:false,reason:'affection'};
    if(e.requires.some(x=>!seen(g,x)))return {ok:false,reason:'requires_previous'};
    if(e.kind==='repair'){const c=read(g).receipts[e.requires[0]];if(!c||c.day>=d)return {ok:false,reason:'next_day'};}
    if(opts.away)return {ok:false,reason:'away'};
    if(R.read(g).bonusDay===d||read(g).lastDay===d)return {ok:false,reason:'daily_bonus_used'};
    return {ok:true,event:e};
  }
  function next(g,who,opts={}){
    for(const k of ['conflict','repair']){const e=byId['love2_'+who+'_'+k];if(e&&eligibility(g,e.id,who,opts).ok)return e;}
    return null;
  }
  function commit(g,id,who,choiceIndex,opts={}){
    const e=byId[id], check=eligibility(g,id,who,opts);
    if(!check.ok)return check;
    if(!Number.isInteger(choiceIndex)||!e.choices[choiceIndex])return {ok:false,reason:'invalid_choice'};
    const a=ensure(g), c=e.choices[choiceIndex];
    const rec={eventId:id,who,kind:e.kind,day:g.day,choice:choiceIndex,memory:c.memory,tags:[...c.tags],bounds:[...c.bounds]};
    a.receipts[id]=rec;a.lastDay=g.day;
    const add=(box,list)=>{const m=box[who]=isObj(box[who])?box[who]:{};for(const t of list)m[t]=(Number.isInteger(m[t])?m[t]:0)+1;};
    add(a.rapport,c.tags);add(a.bounds,c.bounds);
    if(e.follow&&!own(a.follow,id))a.follow[id]=0;
    // 같은 날 다른 로맨스 장면이 겹치지 않게 (romanceV1 의 하루 한 번 규칙을 함께 쓴다)
    R.ensure(g).bonusDay=g.day;
    return {ok:true,receipt:rec,affDelta:0};
  }
  // 밤에 보낼 후속 톡: 화해 다음 날 밤까지, 이벤트마다 한 번
  function pendingFollow(g){
    const a=read(g), out=[];
    for(const [id,v] of Object.entries(a.follow||{})){
      const e=byId[id], r=a.receipts[id];
      if(v!==0||!e||!e.follow||!r||r.day>g.day)continue;
      out.push({id,who:e.who,text:e.follow});
    }return out;
  }
  function markFollow(g,id){const a=ensure(g);if(a.follow[id]===0){a.follow[id]=1;return true;}return false;}
  function memories(g,who){
    return Object.values(read(g).receipts).filter(r=>isObj(r)&&r.who===who&&byId[r.eventId])
      .map(r=>({day:r.day,kind:r.kind,title:byId[r.eventId].title,memory:r.memory})).sort((x,y)=>x.day-y.day);
  }
  // 수첩용: 점수 대신 쌓인 것의 이름만
  function rapportWords(g,who){
    const a=read(g), t=Object.keys(a.rapport?.[who]||{}).filter(k=>TAGS[k]).map(k=>TAGS[k]);
    const b=Object.keys(a.bounds?.[who]||{}).filter(k=>BOUNDS[k]).map(k=>BOUNDS[k]);
    return {tags:t,bounds:b};
  }
  function hint(g,who){
    const c=read(g).receipts['love2_'+who+'_conflict'], r=byId['love2_'+who+'_repair'];
    if(!c||!r||own(read(g).receipts,r.id))return null;
    return {title:r.title,ready:eligibility(g,r.id,who).ok};
  }
  function validate(){
    const errors=[];
    for(const id of C.ids)for(const k of ['conflict','repair'])if(!byId['love2_'+id+'_'+k])errors.push('missing love2_'+id+'_'+k);
    for(const e of events){
      if(C.byId[e.id])errors.push('clash '+e.id);
      if(!e.title||!e.intro||!e.line||!e.end||e.choices.length!==2)errors.push('dialogue '+e.id);
      for(const c of e.choices){
        if(!c.label||!c.response||!c.memory)errors.push('choice '+e.id);
        if(c.tags.some(t=>!TAGS[t])||c.bounds.some(b=>!BOUNDS[b])||!c.tags.length)errors.push('tags '+e.id);
      }
      if(e.kind==='repair'&&!e.follow)errors.push('follow '+e.id);
    }return {ok:!errors.length,errors,total:events.length};
  }
  return Object.freeze({KEY,SCHEMA,TAGS,BOUNDS,events,byId,ensure,read,eligibility,next,commit,pendingFollow,markFollow,memories,rapportWords,hint,validate});
});
