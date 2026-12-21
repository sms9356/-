/* v4.4 adapter. Base engine remains the owner of scene, affinity and save operations.
   v4.4 changes: DSL scenes (story_v44*.js) are played when present, common events open in each
   character's voice, dates can be offered from office meetings too, and bookings can be moved or
   cancelled from the relationship note without any penalty. */
(function(root,factory){
  const common=typeof module==='object'&&module.exports;
  const value=factory(common?require('./romance_core.js'):root.LoveRomanceCore,
    common?require('./romance_content.js'):root.LoveRomanceContent,
    common?require('./romance_ui.js'):root.LoveRomanceUI);
  if(common)module.exports=value;else root.LoveRomanceBridge=value;
})(typeof globalThis!=='undefined'?globalThis:this,function(R,C,U){
  'use strict';
  function create(api){
    const state=()=>api.getState(), roster=()=>api.roster();
    const name=id=>roster()[id]?.name||id;
    const ctx=()=>({allows:api.allows,maxPerDay:api.maxPerDay,dayLabel:api.dayLabel,placeName:api.placeName});
    const hasScene=id=>!!(api.hasScene&&api.hasScene(id));
    let running=false;
    async function playLive(e,who,o,date=false){
      const g=state(); if(!R.eligibility(g,e.id,who,{away:api.isAway(who)}).ok)return false;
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
      const result=R.commit(g,e.id,who,choice,{away:api.isAway(who)});
      if(!result.ok)return false;
      if(result.affDelta)api.addAff(who,result.affDelta);
      api.notify('마음 수첩에 추억을 기록했어요 · '+e.choices[choice].memory);
      return true;
    }
    async function book(who,only,reply=false){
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
      const event=R.nextEmotion(g,who)||R.nextCommon(g,who,{out:!!o.out,loc:o.loc,weather:api.weather(),promised:false});
      // v4.4: a date can be proposed after an office chat as well as after meeting outside.
      const booked=(g.appts||[]).some(a=>R.dateAppt(a)&&a.id===who&&a.day>g.day);
      const dates=booked?[]:R.dateOptions(g,who,ctx());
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
      if(R.dateConflict(g,ap)||!api.allows({day:g.day,slot,loc:ap.loc,who:ap.id})||
        !R.eligibility(g,event.id,ap.id,{away:api.isAway(ap.id)}).ok){
        R.cancelDate(ap,'deferred_by_schedule');api.notify('오늘의 데이트는 일정에 맞춰 미뤘어요.');return false;
      }
      running=true;
      try{
        await api.prepareInvite();
        await api.narr('오늘은 '+name(ap.id)+'와 '+event.title+' 약속이 있는 날이다.'+(api.placeName?' 장소는 '+api.placeName(ap.loc)+'.':''));
        const n=await api.ask('오늘의 약속을 어떻게 할까?',['약속 장소로 간다','다른 날짜로 변경한다','오늘은 만나지 않는다']);
        if(state()!==g)return false;
        if(n===0){
          const ok=await playLive(event,ap.id,{loc:ap.loc,time:api.time(ap.loc)},true);
          if(ok){ap.kept=1;ap.romanceStatus='completed';return true;}
          R.cancelDate(ap,'deferred');
        }else{
          R.cancelDate(ap,n===1?'rescheduled':'cancelled');
          if(n===1)await book(ap.id,event);
          else api.notify('약속을 취소했어요. 호감도는 그대로예요.');
        }
        await api.returnToMap();return false;
      }finally{running=false;}
    }
    function expireNight(){const g=state();return g?R.expireDates(g):[];}
    function mergeArchive(al){const g=state();return g?R.mergeArchive(g,al):al;}
    function wire(m,done){
      for(const b of m.querySelectorAll('[data-rom-close]'))b.onclick=()=>done(null);
      for(const [attr,type] of [['who','who'],['filter','filter'],['entry','entry'],['reply','reply'],['move','move'],['cancel','cancel'],['pick','pick']]){
        for(const b of m.querySelectorAll('[data-rom-'+attr+']'))b.onclick=()=>done({type,value:b.getAttribute('data-rom-'+attr)});
      }
      for(const img of m.querySelectorAll('.rom-face,.rom-cg'))img.addEventListener('error',()=>{img.hidden=true;},{once:true});
    }
    // v4.4: change or cancel a booked date from the note. Nothing else changes (no affection loss).
    async function moveBooking(g,a){
      const e=C.byId[a.romanceEvent];if(!e)return;
      const prevOff=a.off;a.off=1;   // free the slot while looking for another day
      const opt=R.dateOptions(g,a.id,ctx()).find(x=>x.event.id===e.id), days=opt?opt.days.filter(d=>d.day!==a.day):[];
      const pick=await api.modal(U.pick('약속 날짜 변경',name(a.id)+' · '+e.title,
        days.map(d=>({value:String(d.day),label:api.dayLabel(d.day)+' · 저녁 6시'})),'바꿀 수 있는 날이 없어요. 기존 약속은 그대로예요.'),wire);
      if(state()===g&&pick&&pick.type==='pick'){
        const res=R.bookingCheck(g,e,Number(pick.value),2,ctx());
        if(res.ok){a.romanceStatus='rescheduled';api.addBooking(res.appointment);api.notify('약속 날짜를 바꿨어요.');return;}
      }
      if(prevOff===undefined)delete a.off;else a.off=prevOff;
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
        const html=who?U.detail(g,who,roster(),api.faceFor,ctx()):U.note(g,roster(),api.faceFor);
        const action=await api.modal(html,wire);
        if(!action){if(who){who=null;continue;}return;}
        if(action.type==='who'&&C.ids.includes(action.value)&&R.isMet(g,action.value))who=action.value;
        if(action.type==='move'||action.type==='cancel'){
          const a=(g.appts||[])[Number(action.value)];
          if(a&&R.dateAppt(a)&&a.day>g.day)await(action.type==='move'?moveBooking(g,a):cancelBooking(g,a));
        }
      }
    }
    // Read-only replay: the album's recorded choices decide which callbacks show.
    function flagFrom(al){
      const list=Object.values(al?.romanceV1?.receipts||{});
      return f=>{const m=/^rc_(.+)_(\d+)$/.exec(f);return !!m&&list.some(r=>r&&r.eventId===m[1]&&r.choice===Number(m[2]));};
    }
    async function openArchive(){
      let filter='all';
      while(true){
        const al=api.getAlbum(), action=await api.modal(U.archive(al,roster(),api.faceFor,filter),wire);
        if(!action)return;
        if(action.type==='filter'&&(action.value==='all'||C.ids.includes(action.value))){filter=action.value;continue;}
        if(action.type!=='entry')continue;
        const entry=R.archiveEntries(al).find(x=>x.key===action.value&&x.unlocked);if(!entry)continue;
        let selection=null;
        while(true){
          const pick=entry.receipt?entry.receipt.choice:selection;
          const lines=api.transcript&&hasScene(entry.event.id)?api.transcript(entry.event.id,pick,flagFrom(al)):null;
          const reply=await api.modal(U.replay(entry,roster(),api.faceFor,selection,lines,api.playerName?api.playerName():''),wire);
          if(!reply)break;
          if(reply.type==='reply'&&!entry.receipt&&['0','1'].includes(reply.value)){selection=Number(reply.value);continue;}
          break;
        }
      }
    }
    return Object.freeze({afterMeet,beforeOutside,expireNight,mergeArchive,openNotes,openArchive});
  }
  return Object.freeze({create});
});
