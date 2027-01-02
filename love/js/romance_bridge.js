/* v4.4 adapter. Base engine remains the owner of scene, affinity and save operations.
   v4.4 changes: DSL scenes (story_v44*.js) are played when present, common events open in each
   character's voice, dates can be offered from office meetings too, and bookings can be moved or
   cancelled from the relationship note without any penalty. */
(function(root,factory){
  const common=typeof module==='object'&&module.exports;
  const value=factory(common?require('./romance_core.js'):root.LoveRomanceCore,
    common?require('./romance_content.js'):root.LoveRomanceContent,
    common?require('./romance_ui.js'):root.LoveRomanceUI,
    common?require('./romance_context.js'):root.LoveRomanceContext,
    common?require('./romance_arc.js'):root.LoveRomanceArc);
  if(common)module.exports=value;else root.LoveRomanceBridge=value;
})(typeof globalThis!=='undefined'?globalThis:this,function(R,C,U,X,A){
  'use strict';
  function create(api){
    const state=()=>api.getState(), roster=()=>api.roster();
    const name=id=>roster()[id]?.name||id;
    const ctx=()=>({allows:api.allows,maxPerDay:api.maxPerDay,dayLabel:api.dayLabel,placeName:api.placeName,noRomance:api.noRomance});
    const hasScene=id=>!!(api.hasScene&&api.hasScene(id));
    let running=false;
    // LOVE_V511_NOROM: 연애 루트가 없는 인물(지피티는 멘토). 새 감정·데이트·공통 장면과 새 갈등은 열지 않는다.
    // 옛 저장에서 이미 시작한 화해(repair)는 마무리할 수 있게 둔다. 기록은 지우지 않는다.
    const noRom=id=>!!(api.noRomance&&api.noRomance(id));   // 게임이 정책을 넘겨준다(엔진: 지피티)
    // v4.5: 갈등·화해는 확장 레지스트리(A)가 판정·기록한다. 나머지는 기존 core(R).
    const model=e=>A&&A.byId[e.id]?A:R;
    const eventOf=id=>C.byId[id]||(A&&A.byId[id])||null;
    const live=new Set();   // v4.4.1: 같은 이벤트가 겹쳐 시작되지 않게
    async function playLive(e,who,o,date=false){
      const g=state(); if(live.has(e.id)||!model(e).eligibility(g,e.id,who,{away:api.isAway(who)}).ok)return false;
      live.add(e.id);
      try{return await playOnce(e,who,o,date,g);}finally{live.delete(e.id);}
    }
    async function playOnce(e,who,o,date,g){
      // v4.4.1: 장면 직전 그 회차의 선택 깃발 · 이름을 찍어 둔다 (기록 성공 때만 저장)
      let before=null;try{before=X?X.capture(g,e.id):null;}catch(err){before=null;}
      await api.prepareScene(who,o.loc,o.time,date);
      let choice;
      if(hasScene(e.id)){
        // Scripted scene: expressions, effects and callbacks live in the story file.
        choice=await api.runScene(e.id,e.choices.length);
      }else{
        await api.narr(e.intro);
        if(e.kind==='emotion'&&R.previousMemory(g,who,e.id))await api.narr('전에 함께한 시간이 문득 떠올랐다.');
        const opening=e.kind==='common'&&C.commonSay?.[e.trigger]?.[who];
        await api.say(who,opening||e.line);
        choice=await api.ask(e.prompt||'어떤 마음을 전할까?',e.choices.map(c=>c.label));
        if(!Number.isInteger(choice)||!e.choices[choice]||state()!==g)return false;
        const v=e.kind==='common'&&C.voice?.[who];
        await api.say(who,v?(choice===0?v.yes:v.no):e.choices[choice].response);
        await api.narr(e.end);
      }
      if(!Number.isInteger(choice)||!e.choices[choice]||state()!==g)return false;
      const result=model(e).commit(g,e.id,who,choice,{away:api.isAway(who)});
      if(!result.ok)return false;
      if(result.affDelta)api.addAff(who,result.affDelta);
      try{if(X&&before)X.persist(g,before,result.receipt);}catch(err){if(typeof console!=='undefined')console.warn('LOVE romance context:',err);}
      api.notify('마음 수첩에 추억을 기록했어요 · '+e.choices[choice].memory);
      return true;
    }
    async function book(who,only,reply=false){
      if(noRom(who))return false;
      const g=state(); const entries=R.dateOptions(g,who,ctx()).filter(x=>!only||x.event.id===only.id);
      if(!entries.length){api.notify('지금 잡을 수 있는 저녁 약속이 없어요.');return false;}
      const place=e=>e.loc&&api.placeName?' · '+api.placeName(e.loc):'';
      const i=await api.ask('어떤 데이트를 제안할까?',entries.map(x=>x.event.title+place(x.event)).concat('다음에 이야기한다'));
      if(!entries[i]||state()!==g)return false;
      const selected=entries[i];
      const j=await api.ask('약속 날짜를 정하자.',selected.days.map(a=>api.dayLabel(a.day)+' · 저녁 6시').concat('취소'));
      if(!selected.days[j]||state()!==g)return false;
      const result=R.bookingCheck(g,selected.event,selected.days[j].day,2,ctx());
      if(!result.ok){api.notify('다른 일정이 생겼어요. 날짜를 다시 선택해 주세요.');return false;}
      api.addBooking(result.appointment);
      if(reply&&C.bookSay?.[who])await api.say(who,C.bookSay[who]);
      return true;
    }
    async function afterMeet(o){
      const g=state();if(running||!g||!o||!C.ids.includes(o.id)||o.kind||o.promise||o.appt||api.isAway(o.id))return;
      const who=o.id, r=R.ensure(g);r.offered=r.offered||{};
      if(r.offered[who]===g.day)return;
      const nr=noRom(who), ae=A?A.next(g,who,{away:api.isAway(who)}):null;
      const event=nr?(ae&&ae.kind==='repair'?ae:null):(R.nextEmotion(g,who,{loc:o.loc})||ae||R.nextCommon(g,who,{out:!!o.out,loc:o.loc,weather:api.weather(),promised:false}));
      // v4.4: a date can be proposed after an office chat as well as after meeting outside.
      const booked=(g.appts||[]).some(a=>R.dateAppt(a)&&a.id===who&&a.day>g.day);
      const dates=booked||nr?[]:R.dateOptions(g,who,ctx());
      if(!event&&!dates.length)return;
      const choices=[], actions=[];
      if(event){choices.push('조금 더 이야기한다 · '+event.title);actions.push(()=>playLive(event,who,o));}
      if(dates.length){choices.push('다음 만남을 약속한다');actions.push(()=>book(who,null,true));}
      choices.push('오늘은 여기까지');r.offered[who]=g.day;
      running=true;
      try{const n=await api.ask(name(who)+'와 어떤 시간을 더 보낼까?',choices);if(actions[n]&&state()===g)await actions[n]();}
      finally{running=false;}
    }
    async function beforeOutside(slot){
      const g=state(), ap=R.due(g,slot);if(!ap||running)return false;
      const event=C.byId[ap.romanceEvent];
      if(R.seen(g,event.id)){ap.kept=1;return false;}
      if(noRom(ap.id)){R.cancelDate(ap,'no_romance');return false;}   // 옛 저장에 잡혀 있던 지피티 데이트는 조용히 내린다(호감 변화 없음)
      if(R.dateConflict(g,ap)||!api.allows({day:g.day,slot,loc:ap.loc,who:ap.id})||
        !R.eligibility(g,event.id,ap.id,{away:api.isAway(ap.id)}).ok){
        R.cancelDate(ap,'deferred_by_schedule');api.notify('오늘의 데이트는 일정에 맞춰 미뤘어요.');return false;
      }
      running=true;
      try{
        await api.prepareInvite();
        await api.narr('오늘은 '+name(ap.id)+'와 '+event.title+' 약속이 있는 날이다.'+(api.placeName?' 장소는 '+api.placeName(ap.loc)+'.':''));
        while(true){
          const n=await api.ask('오늘의 약속을 어떻게 할까?',['약속 장소로 간다','다른 날짜로 변경한다','오늘은 만나지 않는다']);
          if(state()!==g)return false;
          if(n===0){
            const ok=await playLive(event,ap.id,{loc:ap.loc,time:api.time(ap.loc)},true);
            if(ok){ap.kept=1;ap.romanceStatus='completed';return true;}
            R.cancelDate(ap,'deferred');break;
          }
          if(n===1){
            const days=moveDays(g,ap);
            if(!days.length){api.notify('바꿀 수 있는 날이 없어요. 약속은 그대로예요.');continue;}
            const j=await api.ask('어느 날로 옮길까?',days.map(d=>api.dayLabel(d.day)+' · 저녁 6시').concat('그대로 둔다'));
            if(state()!==g)return false;
            if(!days[j])continue;                       // 고르지 않으면 원래 약속 그대로 다시 묻는다
            if(!commitMove(g,ap,days[j].day))continue;
            break;
          }
          R.cancelDate(ap,'cancelled');api.notify('약속을 취소했어요. 호감도는 그대로예요.');
          // v4.5: 상대는 일정을 존중하는 짧은 답장 한 통(점수 변화 없음)
          {const rl=api.respectLine?api.respectLine(ap.id):null;if(rl&&api.pushTalk)api.pushTalk(ap.id,rl);}
          break;
        }
        await api.returnToMap();return false;
      }finally{running=false;}
    }
    function expireNight(){const g=state();return g?R.expireDates(g):[];}
    // v4.5: the night before a booked date the partner sends a short confirmation by private chat.
    function remindTomorrow(){
      const g=state();if(!g||!api.pushTalk)return [];
      const list=(g.appts||[]).filter(a=>R.dateAppt(a)&&a.day===g.day+1&&!a.reminded);
      for(const a of list){
        const e=C.byId[a.romanceEvent], t=(C.remindSay?.[a.id]||'내일 6시에 봐요.').replace('{place}',api.placeName?api.placeName(a.loc):a.loc).replace('{title}',e?e.title:'');
        a.reminded=1;api.pushTalk(a.id,t);
      }
      return list;
    }
    function mergeArchive(al){
      const g=state();if(!g)return al;
      R.mergeArchive(g,al);
      try{if(X)X.mergeIntoAlbum(g,al);}catch(err){if(typeof console!=='undefined')console.warn('LOVE romance context archive:',err);}
      return al;
    }
    function wire(m,done){
      for(const b of m.querySelectorAll('[data-rom-close]'))b.onclick=()=>done(null);
      for(const [attr,type] of [['who','who'],['filter','filter'],['run','run'],['entry','entry'],['reply','reply'],['move','move'],['cancel','cancel'],['pick','pick']]){
        for(const b of m.querySelectorAll('[data-rom-'+attr+']'))b.onclick=()=>done({type,value:b.getAttribute('data-rom-'+attr)});
      }
      for(const img of m.querySelectorAll('.rom-face,.rom-cg'))img.addEventListener('error',()=>{img.hidden=true;},{once:true});
    }
    // v4.4: change or cancel a booked date from the note. Nothing else changes (no affection loss).
    // v4.4.1: 기존 약속을 뺀 가상 일정으로만 후보를 계산한다 (원본은 확정 순간까지 그대로)
    function draftOf(g,a){return {...g,appts:(g.appts||[]).filter(x=>x!==a)};}
    function moveDays(g,a){
      const e=C.byId[a.romanceEvent];if(!e||!R.dateAppt(a))return [];
      const opt=R.dateOptions(draftOf(g,a),a.id,ctx()).find(x=>x.event.id===e.id);
      return opt?opt.days.filter(d=>d.day!==a.day):[];
    }
    function evaluateMove(g,a,day){
      const e=C.byId[a.romanceEvent];
      if(!(g.appts||[]).includes(a)||!R.dateAppt(a))return {ok:false,reason:'not_active'};
      if(day===a.day)return {ok:false,reason:'same_day'};
      return R.bookingCheck(draftOf(g,a),e,day,2,ctx());
    }
    function commitMove(g,a,day){
      const res=evaluateMove(g,a,day);                 // 확정 직전에 현재 상태로 다시 검사
      if(!res.ok){api.notify('그날은 다른 일정과 겹쳐요. 기존 약속은 그대로예요.');return false;}
      a.off=1;a.romanceStatus='rescheduled';api.addBooking(res.appointment);api.notify('약속 날짜를 바꿨어요.');
      return true;
    }
    async function moveBooking(g,a){
      const e=C.byId[a.romanceEvent];if(!e)return;
      const days=moveDays(g,a);
      const pick=await api.modal(U.pick('약속 날짜 변경',name(a.id)+' · '+e.title,
        days.map(d=>({value:String(d.day),label:api.dayLabel(d.day)+' · 저녁 6시'})),'바꿀 수 있는 날이 없어요. 기존 약속은 그대로예요.'),wire);
      if(state()===g&&pick&&pick.type==='pick')commitMove(g,a,Number(pick.value));
    }
    async function cancelBooking(g,a){
      const e=C.byId[a.romanceEvent];if(!e)return;
      const ans=await api.modal(U.pick('약속 취소',name(a.id)+' · '+e.title+' · '+api.dayLabel(a.day),
        [{value:'yes',label:'약속을 취소한다'},{value:'no',label:'그대로 둔다'}],'',
        '취소해도 호감도는 줄지 않아요. 다음에 다시 약속할 수 있어요.'),wire);
      if(state()===g&&ans&&ans.type==='pick'&&ans.value==='yes'){R.cancelDate(a,'cancelled');api.notify('약속을 취소했어요. 호감도는 그대로예요.');}
    }
    async function openNotes(){
      const g=state();if(!g)return;
      let who=null;
      while(state()===g){
        const html=who?U.detail(g,who,roster(),api.faceFor,{...ctx(),arc:A?{memories:A.memories(g,who),words:A.rapportWords(g,who),hint:A.hint(g,who)}:null}):U.note(g,roster(),api.faceFor);
        const action=await api.modal(html,wire);
        if(!action){if(who){who=null;continue;}return;}
        if(action.type==='who'&&C.ids.includes(action.value)&&R.isMet(g,action.value))who=action.value;
        if(action.type==='move'||action.type==='cancel'){
          const a=(g.appts||[])[Number(action.value)];
          if(a&&R.dateAppt(a)&&a.day>g.day)await(action.type==='move'?moveBooking(g,a):cancelBooking(g,a));
        }
      }
    }
    // v4.4.1: 다시 보기는 그 회차 기록만 읽는다. 다른 회차 기록을 섞지 않는다.
    function archiveList(al){
      const base=R.archiveEntries(al), runs=X?X.archiveRuns(al):[], out=[];
      const runNo={};let n=0;for(const r of runs)if(!(r.runId in runNo))runNo[r.runId]=r.run.at||++n;
      for(const {runId,run,rec} of runs){
        const e=eventOf(rec.eventId);if(!e||!e.choices[rec.choice])continue;
        out.push({key:'run:'+runId+':'+e.id,event:e,who:rec.who,receipt:rec,unlocked:true,exact:true,
          runKey:runId,runLabel:(runNo[runId]||'?')+'회차 · '+(rec.playerName||run.playerName||'신입'),playerName:rec.playerName||run.playerName||'신입',flagOn:X.flagFromReceipt(rec)});
      }
      for(const x of base){
        if(x.receipt){
          if(runs.some(r=>r.rec.eventId===x.event.id&&r.rec.who===x.who&&r.rec.choice===x.receipt.choice))continue;
          out.push({...x,legacy:true,runKey:'legacy',runLabel:'이전 기록 · 자세한 내용 없음',playerName:'',flagOn:X?X.none:()=>false});
        }else{
          const a=al?.romanceV2, rid=a?.endRun?.[x.who], run=rid&&a.runs?.[rid];
          out.push({...x,runKey:run?rid:'',runLabel:run?(run.at||'')+'회차 엔딩 · '+(run.playerName||'신입'):'',playerName:run?run.playerName:'',flagOn:run&&X?X.flagFromRun(run):()=>false});
        }
      }
      return out;
    }
    async function openArchive(){
      let filter='all', run='all';
      while(true){
        const al=api.getAlbum(), list=archiveList(al), action=await api.modal(U.archive(al,roster(),api.faceFor,filter,list,run),wire);
        if(!action)return;
        if(action.type==='filter'&&(action.value==='all'||C.ids.includes(action.value))){filter=action.value;continue;}
        if(action.type==='run'&&(action.value==='all'||list.some(x=>x.runKey===action.value))){run=action.value;continue;}   // v4.7 회차 필터
        if(action.type!=='entry')continue;
        const entry=list.find(x=>x.key===action.value&&x.unlocked);if(!entry)continue;
        let selection=null;
        while(true){
          const pick=entry.receipt?entry.receipt.choice:selection;
          const who=entry.playerName||(api.playerName?api.playerName():'')||'신입';
          const lines=api.transcript&&hasScene(entry.event.id)?api.transcript(entry.event.id,pick,entry.flagOn,who):null;
          const reply=await api.modal(U.replay(entry,roster(),api.faceFor,selection,lines,who),wire);
          if(!reply)break;
          if(reply.type==='reply'&&!entry.receipt&&['0','1'].includes(reply.value)){selection=Number(reply.value);continue;}
          break;
        }
      }
    }
    // v4.5: 화해한 날 밤, 그 사람에게서 톡 한 통 (이벤트마다 한 번)
    function followUps(){
      const g=state();if(!g||!A||!api.pushTalk)return [];
      const list=A.pendingFollow(g);
      for(const f of list)if(A.markFollow(g,f.id))api.pushTalk(f.who,f.text);
      return list;
    }
    return Object.freeze({noRom,afterMeet,beforeOutside,expireNight,remindTomorrow,followUps,mergeArchive,openNotes,openArchive});
  }
  return Object.freeze({create});
});
