/* Pure mechanics. Browser global + CommonJS for node:test. No DOM/storage access. */
(function(root,factory){
  const content=typeof module==='object'&&module.exports?require('./romance_content.js'):root.LoveRomanceContent;
  const value=factory(content); if(typeof module==='object'&&module.exports)module.exports=value;else root.LoveRomanceCore=value;
})(typeof globalThis!=='undefined'?globalThis:this,function(C){
  'use strict';
  if(!C)throw new Error('LoveRomanceContent must load first');
  const KEY='romanceV1', SCHEMA=1;
  const isObj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  const own=(o,k)=>!!o&&Object.prototype.hasOwnProperty.call(o,k);
  const known=id=>C.ids.includes(id);
  const validDay=d=>Number.isInteger(d)&&d>=0&&d<=29;
  const validSlot=s=>Number.isInteger(s)&&s>=0&&s<=2;
  const aff=(g,id)=>Math.max(0, Number.isFinite(g?.aff?.[id])?g.aff[id]:0);
  const isMet=(g,id)=>known(id)&&!!(g?.met?.[id]||g?.talk?.[id]||g?.ev?.[id]||aff(g,id)>0);
  const fresh=()=>({schema:SCHEMA,receipts:{},bonusDay:-1});
  // Do not reset historical fields or touch base game fields. Unknown newer schema is blocked.
  function ensure(g){
    if(!isObj(g))throw new TypeError('Expected current game state');
    const existing=g[KEY];
    if(isObj(existing)&&Number.isInteger(existing.schema)&&existing.schema>SCHEMA)throw new Error('Unsupported future romance schema');
    if(!isObj(existing))g[KEY]=fresh();
    const r=g[KEY]; r.schema=SCHEMA;
    if(!isObj(r.receipts))r.receipts={};
    if(!Number.isInteger(r.bonusDay))r.bonusDay=-1;
    return r;
  }
  function read(g){return isObj(g?.[KEY])&&isObj(g[KEY].receipts)?g[KEY]:fresh();}
  const receipt=(g,id)=>own(read(g).receipts,id)?read(g).receipts[id]:null;
  const seen=(g,id)=>!!receipt(g,id);
  function listMemories(g,who){
    return Object.values(read(g).receipts).filter(r=>isObj(r)&&r.who===who&&C.byId[r.eventId]&&validDay(r.day))
      .sort((a,b)=>a.day-b.day||(a.seq||0)-(b.seq||0));
  }
  function previousMemory(g,who,except){return listMemories(g,who).filter(r=>r.eventId!==except).at(-1)||null;}
  function eligibility(g,id,who,opts={}){
    const e=C.byId[id], d=opts.day===undefined?g?.day:opts.day;
    if(!e||!known(who)||(e.who&&e.who!==who))return {ok:false,reason:'unknown_event'};
    if(e.kind==='pov'||e.kind==='after')return {ok:false,reason:'archive_only'};
    if(!validDay(d)||d<e.firstDay||d>e.lastDay)return {ok:false,reason:'date_window'};
    if(!isMet(g,who))return {ok:false,reason:'not_met'};
    if(seen(g,e.id))return {ok:false,reason:'already_seen'};
    if(aff(g,who)<e.minAff)return {ok:false,reason:'affection'};
    if(e.requires.some(x=>!seen(g,x)))return {ok:false,reason:'requires_previous'};
    if(opts.away)return {ok:false,reason:'away'};
    if((e.kind==='emotion'||e.kind==='common')&&read(g).bonusDay===d)return {ok:false,reason:'daily_bonus_used'};
    return {ok:true,event:e};
  }
  function stage(g,who){
    if(g?.ended===who)return '연인';
    if(!isMet(g,who))return '미발견';
    const memories=listMemories(g,who);
    if(seen(g,`rom_${who}_3`)||seen(g,`date_${who}_b`))return '마음 확인';
    if(aff(g,who)>=45&&(memories.length||g?.ev?.[who]>=2))return '친밀';
    if(aff(g,who)>=15||memories.length)return '관심';
    return '낯섦';
  }
  function nextEmotion(g,who,opts={}){
    // v4.5 사이드: 그 사람을 지정 장소에서 만났을 때만(opts.loc). 수첩 힌트처럼 장소와 상관없이 볼 때는 anyLoc.
    const here=e=>!e.sideLocations||opts.anyLoc||e.sideLocations.includes(opts.loc);
    return C.scenes.find(e=>e.kind==='emotion'&&e.who===who&&here(e)&&eligibility(g,e.id,who,opts).ok)||null;
  }
  function commonMatch(e,g,who,ctx){
    switch(e.trigger){
      case 'rain':return !!ctx.out&&ctx.weather==='r';
      case 'lift':return !ctx.out&&['office','lobby','elevator','stairs','pantry'].includes(ctx.loc);
      case 'remember':return !!previousMemory(g,who,e.id);
      // These are narrated incident premises, not claims of a recorded unread text.
      case 'message':return g.day>=8&&!!previousMemory(g,who,e.id);
      case 'tenmin':return g.day>=5&&!ctx.promised;
      case 'photo':return ctx.out&&['park','river','downtown','gallery','amuse','nightmkt','flower'].includes(ctx.loc);
      case 'overlap':return (g.appts||[]).some(a=>a.day>=g.day&&!a.off&&!a.kept);
      case 'last':return g.day>=25;
      default:return false;
    }
  }
  function nextCommon(g,who,ctx={}){
    // Prefer rare/context-specific events to generic ten-minute scene.
    const order=['last','rain','remember','message','photo','overlap','lift','tenmin'];
    for(const trigger of order){
      const e=C.scenes.find(s=>s.kind==='common'&&s.trigger===trigger);
      if(e&&eligibility(g,e.id,who,ctx).ok&&commonMatch(e,g,who,ctx))return e;
    }return null;
  }
  const active=a=>isObj(a)&&!a.off&&!a.kept;
  const dateAppt=a=>active(a)&&a.kind==='out'&&typeof a.romanceEvent==='string'&&C.byId[a.romanceEvent]?.kind==='date';
  function bookingCheck(g,e,day,slot,ctx={}){
    if(!e||e.kind!=='date'||!validDay(day)||!validSlot(slot)||slot!==2)return {ok:false,reason:'invalid_slot'};
    if(!validDay(g?.day)||day<=g.day||day>g.day+6||day>28)return {ok:false,reason:'booking_window'};
    const check=eligibility(g,e.id,e.who,{day});if(!check.ok)return check;
    const list=(Array.isArray(g.appts)?g.appts:[]).filter(active);
    if(list.some(a=>dateAppt(a)&&a.romanceEvent===e.id))return {ok:false,reason:'already_booked'};
    if(list.some(a=>a.day===day&&a.slot===slot))return {ok:false,reason:'conflict'};
    if(list.filter(a=>a.day===day).length>=(ctx.maxPerDay||3))return {ok:false,reason:'day_full'};
    if(typeof ctx.allows==='function'&&!ctx.allows({day,slot,loc:e.loc,who:e.who}))return {ok:false,reason:'calendar_or_location'};
    return {ok:true,appointment:{kind:'out',id:e.who,day,slot,loc:e.loc,romanceEvent:e.id}};
  }
  function dateOptions(g,who,ctx={}){
    const out=[];
    for(const e of C.scenes.filter(e=>e.who===who&&e.kind==='date')){
      const days=[];for(let d=g.day+1;d<=Math.min(g.day+6,28);d++){const p=bookingCheck(g,e,d,2,ctx);if(p.ok)days.push(p.appointment);}
      if(days.length)out.push({event:e,days});
    }return out;
  }
  function due(g,slot){
    if(!validDay(g?.day)||slot!==2)return null;
    return (Array.isArray(g.appts)?g.appts:[]).find(a=>dateAppt(a)&&a.day===g.day&&a.slot===slot)||null;
  }
  function dateConflict(g,a){return (g.appts||[]).some(x=>x!==a&&active(x)&&x.day===a.day&&x.slot===a.slot);}
  function cancelDate(a,reason='deferred'){
    if(!dateAppt(a))return false;
    a.off=1; a.romanceStatus=reason; return true;
  }
  function expireDates(g){
    const expired=[];for(const a of g.appts||[]){if(dateAppt(a)&&a.day<=g.day){cancelDate(a,'deferred_by_schedule');expired.push(a);}}return expired;
  }
  function commit(g,id,who,choiceIndex,opts={}){
    const e=C.byId[id], check=eligibility(g,id,who,opts);
    if(!check.ok)return check;
    if(!Number.isInteger(choiceIndex)||!e.choices[choiceIndex])return {ok:false,reason:'invalid_choice'};
    const r=ensure(g);if(own(r.receipts,id))return{ok:false,reason:'already_seen'};
    const choice=e.choices[choiceIndex];
    const rec={eventId:id,who,kind:e.kind,day:g.day,seq:Object.keys(r.receipts).length+1,choice:choiceIndex,
      memory:choice.memory,tag:choice.tag,cgKey:e.cgKey||null};
    r.receipts[id]=rec;
    if(e.kind==='common'||e.kind==='emotion')r.bonusDay=g.day;
    // The adapter invokes the existing addAff() exactly once; do not alter aff here.
    return {ok:true,receipt:rec,affDelta:choice.aff};
  }
  function ensureArchive(al){
    if(!isObj(al))throw new TypeError('Expected existing album object');
    if(isObj(al[KEY])&&al[KEY].schema>SCHEMA)throw new Error('Unsupported future romance archive');
    if(!isObj(al[KEY]))al[KEY]={schema:SCHEMA,receipts:{}};
    if(!isObj(al[KEY].receipts))al[KEY].receipts={};al[KEY].schema=SCHEMA;return al[KEY];
  }
  function mergeArchive(g,al){
    const dest=ensureArchive(al).receipts;
    for(const r of Object.values(read(g).receipts)){
      if(!isObj(r)||!C.byId[r.eventId]||!known(r.who)||!validDay(r.day)||!Number.isInteger(r.choice)||!C.byId[r.eventId].choices[r.choice])continue;
      // Each recorded branch is preserved across runs. No duplicate unlock or game changes.
      const key=`${r.eventId}:${r.who}:${r.choice}`;
      if(!own(dest,key))dest[key]={...r};
    }return al;
  }
  function archiveEntries(al){
    const raw=al?.[KEY]?.receipts, out=[];
    for(const r of Object.values(isObj(raw)?raw:{})){
      const e=C.byId[r?.eventId];if(!e||!known(r.who)||!e.choices[r.choice])continue;
      out.push({key:`${e.id}:${r.who}:${r.choice}`,event:e,who:r.who,receipt:r,unlocked:true});
    }
    for(const e of C.scenes.filter(s=>s.kind==='pov'||s.kind==='after')){
      const unlocked=!!al?.ends?.[e.who];
      out.push({key:e.id,event:e,who:e.who,receipt:null,unlocked});
    }return out;
  }
  function validate(){
    const errors=[], unique=new Set(),counts={emotion:0,date:0,pov:0,after:0,common:0},cg=new Set();
    for(const e of C.scenes){
      if(unique.has(e.id))errors.push('duplicate '+e.id);unique.add(e.id);
      if(!(e.kind in counts))errors.push('kind '+e.id);else counts[e.kind]++;
      if(e.who!==null&&!known(e.who))errors.push('character '+e.id);
      if(!e.title||!e.intro||!e.line||!e.end||e.choices.length!==2)errors.push('dialogue '+e.id);
      if(e.choices.some(c=>!c.label||!c.response||!c.memory||!Number.isInteger(c.aff)||c.aff<0))errors.push('choice '+e.id);
      for(const req of e.requires||[]){if(!C.byId[req]||req===e.id)errors.push('required '+req);}
      if(e.kind==='date'&&!e.loc)errors.push('location '+e.id);
      if(e.cgKey){if(cg.has(e.cgKey))errors.push('duplicate CG '+e.cgKey);cg.add(e.cgKey);}
    }return {ok:!errors.length,errors,counts,total:C.scenes.length,cgCount:cg.size};
  }
  return Object.freeze({KEY,SCHEMA,ensure,read,receipt,seen,listMemories,previousMemory,eligibility,stage,nextEmotion,nextCommon,
    dateOptions,bookingCheck,due,dateConflict,cancelDate,expireDates,dateAppt,commit,mergeArchive,archiveEntries,validate,isMet,aff});
});
