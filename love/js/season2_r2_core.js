/* LOVE Season 2 - independent May data/state. No writes to April save or album. */
(function(root, factory) {
  const C = typeof module === 'object' && module.exports ? require('./season2_r2_content.js') : root.LoveSeason2R2Content;
  const api = factory(C);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LoveSeason2R2 = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function(C) {
  'use strict';
  const KEY = 'jr-love-s2-v2', VERSION = 2, DAYS = 31;
  const STAT = ['work','trust','balance','affection','friendship'];
  const copy = x => JSON.parse(JSON.stringify(x));
  const object = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const idok = x => typeof x === 'string' && !['__proto__','prototype','constructor'].includes(x) && /^[A-Za-z0-9_-]{1,100}$/.test(x);
  const known = x => C.routes.some(r => r.id === x);
  const routeOf = id => C.routes.find(r=>r.id===id);
  function routeIdFor(characterId,type){return C.routes.find(r=>r.characterId===characterId&&r.relationship===type)?.id||null;}
  const relationsFor = characterId => C.routes.filter(r=>r.characterId===characterId).map(r=>r.relationship);
  const validName = x => typeof x === 'string' && x.trim().length > 0 && x.length <= 24;
  function fail(s) { throw new Error(s); }
  function makeId() {
    if (typeof globalThis.crypto?.randomUUID === 'function') return globalThis.crypto.randomUUID();
    // Identifier is for local records, not authentication or security.
    return 's2-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  }
  const startStats = () => ({work:35,trust:35,balance:45,affection:35,friendship:35});
  const action = [
    {label:'업무 역량을 다듬는다',reply:'업무를 정리하고 다음 날 필요한 자료를 준비했다.',memory:'업무 역량을 다듬음',effect:{work:3,balance:-1}},
    {label:'함께 쉬는 시간을 보낸다',reply:'부담 없는 대화를 나누며 서로의 하루를 들었다.',memory:'편안한 대화',effect:{trust:3,balance:1}},
    {label:'나만의 저녁을 보낸다',reply:'오늘은 서두르지 않고 충분히 쉬었다.',memory:'회복을 위한 시간',effect:{trust:1,balance:3}}
  ];
  function dayScene(route,day) {
    if (!known(route) || !Number.isInteger(day) || day<1 || day>DAYS) fail('invalid_day_or_route');
    const scene = C.scenes.find(e => e.day===day && (e.route==='common' || e.route===route));
    const rel=routeOf(route).relationship;
    const social=rel==='friendship'?{...action[1],label:'친구와 가볍게 교류한다',reply:'친구와 취미와 근황을 나누었다.',memory:'친구와 나눈 일상 대화'}:rel==='workplace'||rel==='team'?{...action[1],label:'동료와 가볍게 교류한다',reply:'동료와 부담 없이 대화하며 서로의 업무와 근황을 들었다.',memory:'동료와 나눈 일상 대화'}:action[1];
    return scene || {id:'s2_free_'+day,day,route,kind:'free',title:'퇴근 후, 나의 선택',place:'home',
      intro:'정규직의 하루가 끝났다. 오늘 저녁은 어떻게 보내고 싶을까?',speaker:'me',expression:'smile',
      line:'(남은 시간은 내 선택이다.)',choices:[action[0],social,action[2]]};
  }
  function result(s,route) {
    const r=routeOf(route);if(!r.legacy)return 'main';
    const relationScore=r.relationship==='romance'?s.affection:s.trust;
    if (s.work>=55 && relationScore>=65 && s.balance>=55) return 'together';
    if (relationScore>=55) return 'steady';
    return 'pace';
  }
  function applyEffect(stats,effect,route) {
    const next={...stats};
    const rel=routeOf(route).relationship;effect={...effect};
    if(rel==='romance')effect.affection=effect.trust||0;
    if(rel==='friendship'){effect.friendship=(effect.friendship||0)+(effect.trust||0);effect.trust=0;}
    for (const k of STAT) next[k]=Math.max(0,Math.min(100,next[k]+(effect[k]||0)));
    return next;
  }
  function validateContent() {
    if (!C || C.version!=='s2-v2-r2' || C.routes.length!==30 || C.scenes.length!==157) fail('invalid_content_shape');
    if(C.routes.filter(r=>r.relationship==='romance').length!==9||C.routes.filter(r=>r.relationship==='friendship').length!==10||C.routes.filter(r=>r.relationship==='workplace').length!==10||C.routes.filter(r=>r.relationship==='team').length!==1||routeIdFor('gpt','romance')!==null||C.femaleIds.some(id=>relationsFor(id).sort().join(',')!=='friendship,romance,workplace'))fail('relationship_contract');
    if (new Set(C.routes.map(x=>x.id)).size!==30 || new Set(C.scenes.map(x=>x.id)).size!==157) fail('duplicate_content');
    const commonDays=[1,5,10,14,20,25,31], routeDays=[3,8,15,22,29];
    if (JSON.stringify(C.scenes.filter(x=>x.route==='common').map(x=>x.day))!==JSON.stringify(commonDays)) fail('common_days');
    for(const r of C.routes) {
      if(JSON.stringify(C.scenes.filter(x=>x.route===r.id).map(x=>x.day))!==JSON.stringify(routeDays)) fail('route_days');
      if(!(r.legacy?['together','steady','pace']:['main']).every(k=>typeof r.endings[k]?.title==='string' && typeof r.endings[k]?.text==='string')) fail('endings');
    }
    for(const e of C.scenes) {
      if(!idok(e.id)||!e.title||!e.intro||!e.line||!e.place||!(known(e.speaker))||e.choices.length!==2) fail('invalid_scene');
      for(const a of e.choices) {
        if(!a.label||!a.reply||!a.memory||!object(a.effect)||Object.keys(a.effect).some(k=>!STAT.includes(k)||!Number.isInteger(a.effect[k])||Math.abs(a.effect[k])>3)) fail('invalid_choice');
      }
    }
    return {scenes:157,common:7,route:150,endingVariants:52,choiceBranches:314,routes:30};
  }
  function empty() { return {schema:VERSION,contentVersion:C.version,revision:0,transfers:{},runs:{},active:null}; }
  function validateTransfer(t) {
    if (!object(t)||!idok(t.id)||!known(t.route)||t.relationshipType!==routeOf(t.route).relationship||t.characterId!==routeOf(t.route).characterId||!validName(t.name)||!['live','legacy'].includes(t.source)||!Array.isArray(t.memoryIds)||t.memoryIds.length>3||!t.memoryIds.every(idok)||new Set(t.memoryIds).size!==t.memoryIds.length||(t.source==='legacy'&&t.memoryIds.length)) fail('invalid_transfer');
  }
  function validateSave(s) {
    if (!object(s)||s.schema!==VERSION||s.contentVersion!==C.version||!Number.isInteger(s.revision)||s.revision<0||!object(s.transfers)||!object(s.runs)) fail('unknown_or_corrupt_save');
    for(const [k,t] of Object.entries(s.transfers)) { validateTransfer(t); if(k!==t.id) fail('transfer_key'); }
    for(const [k,r] of Object.entries(s.runs)) {
      if (!object(r)||k!==r.id||!idok(k)||!Object.hasOwn(s.transfers,r.transferId)||r.route!==s.transfers[r.transferId].route||r.relationshipType!==routeOf(r.route).relationship||r.characterId!==routeOf(r.route).characterId||!validName(r.name)||r.name!==s.transfers[r.transferId].name||!Number.isInteger(r.day)||r.day<1||r.day>32||!Array.isArray(r.receipts)||r.receipts.length!==r.day-1||!object(r.stats)) fail('invalid_run');
      let stats=startStats();
      for(let n=0;n<r.receipts.length;n++) {
        const a=r.receipts[n], e=dayScene(r.route,n+1);
        if(!object(a)||a.day!==n+1||a.sceneId!==e.id||!Number.isInteger(a.choice)||!e.choices[a.choice]) fail('invalid_receipt');
        const ch=e.choices[a.choice];if(a.memory!==ch.memory) fail('receipt_memory');
        stats=applyEffect(stats,ch.effect,r.route);
      }
      if(STAT.some(k=>r.stats[k]!==stats[k])) fail('invalid_stats');
      if(r.day===32 ? r.phase!=='finished'||r.category!==result(stats,r.route) : r.phase!=='playing'||r.category!==null) fail('invalid_phase');
    }
    if(s.active!==null&&!Object.hasOwn(s.runs,s.active)) fail('invalid_active');
    return s;
  }
  function read(storage) {
    const raw=storage.getItem(KEY);
    if(raw===null) return empty();
    try {return validateSave(JSON.parse(raw));}
    catch(e) { fail('시즌 2 저장을 읽을 수 없습니다. 원본 보존 후 백업을 확인하세요: '+e.message); }
  }
  // JS localStorage is synchronous but not a cross-tab database transaction.
  // UI must listen for storage changes and stop stale writes; consider Web Locks for shipped adapter.
  function write(storage,next,expectedRevision) {
    if(read(storage).revision!==expectedRevision || next.revision!==expectedRevision) fail('stale_save');
    const out=copy(next);out.revision++;
    validateSave(out);const encoded=JSON.stringify(out);
    storage.setItem(KEY,encoded);
    if(storage.getItem(KEY)!==encoded) fail('write_verification_failed');
    return out;
  }
  function transferLive(storage,g,album,completionId) {
    if(!object(g)||g.day!==29||!known(g.ended)||!album?.ends?.[g.ended]||!validName(g.name)||!idok(completionId))fail('not_completed_april');
    const target=routeOf(g.ended);if(g.s2RelationshipType!==target.relationship||(target.relationship==='romance'&&g.s2RomanceAgreed!==true))fail('relationship_consent_or_type');
    const s=read(storage);
    const memories=Object.values(g.romanceV1?.receipts||{}).filter(r=>r?.who===target.characterId&&idok(r.eventId)).sort((a,b)=>(b.day||0)-(a.day||0)).map(r=>r.eventId);
    const t={id:completionId,route:g.ended,relationshipType:target.relationship,characterId:target.characterId,name:g.name,source:'live',memoryIds:[...new Set(memories)].slice(0,3)};
    if(Object.hasOwn(s.transfers,t.id)) {
      const old=s.transfers[t.id];if(JSON.stringify(old)!==JSON.stringify(t)) fail('transfer_id_conflict');
      return s;
    }
    s.transfers[t.id]=t;return write(storage,s,s.revision);
  }
  function transferLegacy(storage,album,route,name,id=makeId()) {
    if(!known(route)||!album?.ends?.[route]||!validName(name)||!idok(id)) fail('locked_or_invalid_legacy');
    const s=read(storage);
    if(Object.hasOwn(s.transfers,id)) fail('transfer_id_conflict');
    s.transfers[id]={id,route,relationshipType:routeOf(route).relationship,characterId:routeOf(route).characterId,name,source:'legacy',memoryIds:[]};return write(storage,s,s.revision);
  }
  function begin(storage,transferId,runId=makeId(),expectedRevision=undefined) {
    const s=read(storage);
    if(expectedRevision!==undefined&&s.revision!==expectedRevision) fail('stale_save');
    const t=Object.hasOwn(s.transfers,transferId)?s.transfers[transferId]:null;
    if(!t||!idok(runId)||Object.hasOwn(s.runs,runId))fail('invalid_run_request');
    const existing=Object.values(s.runs).find(r=>r.transferId===transferId&&r.phase==='playing');
    if(existing) {s.active=existing.id;return write(storage,s,s.revision);}
    s.runs[runId]={id:runId,transferId,route:t.route,relationshipType:t.relationshipType,characterId:t.characterId,name:t.name,day:1,phase:'playing',stats:startStats(),receipts:[],category:null};
    s.active=runId;return write(storage,s,s.revision);
  }
  function selectRun(storage,runId,expectedRevision) {
    const s=read(storage);if(s.revision!==expectedRevision) fail('stale_save');
    if(!Object.hasOwn(s.runs,runId))fail('unknown_run');
    s.active=runId;return write(storage,s,s.revision);
  }
  function commitDay(storage,runId,expectedDay,choice,expectedRevision) {
    const s=read(storage);
    if(s.revision!==expectedRevision) fail('stale_save');
    const r=Object.hasOwn(s.runs,runId)?s.runs[runId]:null;
    if(!r||s.active!==runId||r.phase!=='playing'||r.day!==expectedDay) fail('stale_day');
    const e=dayScene(r.route,r.day);
    if(!Number.isInteger(choice)||!e.choices[choice]) fail('invalid_choice');
    const ch=e.choices[choice];
    r.stats=applyEffect(r.stats,ch.effect,r.route);r.receipts.push({day:r.day,sceneId:e.id,choice,memory:ch.memory});r.day++;
    if(r.day===32){r.phase='finished';r.category=result(r.stats,r.route);}
    return write(storage,s,s.revision);
  }
  function ending(r) {
    if(r.phase!=='finished') fail('not_finished');
    return copy(C.routes.find(x=>x.id===r.route).endings[r.category]);
  }
  function exportBackup(storage){return JSON.stringify(read(storage),null,2);}
  function importBackup(storage,raw,accepted,expectedRevision) {
    if(!accepted)fail('confirmation_required');
    const previous=read(storage);if(previous.revision!==expectedRevision)fail('stale_save');
    const v=validateSave(JSON.parse(raw));v.revision=previous.revision;
    // Replace Season 2 only, after user has separately exported old Season 2 data.
    return write(storage,v,previous.revision);
  }
  function migrateR1(storage,raw,accepted,expectedRevision){
    if(!accepted)fail('confirmation_required');
    const current=read(storage);if(current.revision!==expectedRevision||Object.keys(current.transfers).length||Object.keys(current.runs).length)fail('nonempty_or_stale_r2');
    const source=JSON.parse(raw);if(source.schema!==1||source.contentVersion!=='s2-v1-r1'||!object(source.transfers)||!object(source.runs))fail('unsupported_r1');
    const next=empty();next.revision=current.revision;next.active=source.active;
    for(const [id,t] of Object.entries(source.transfers)){
      const route=routeOf(t.route);if(!route?.legacy||!idok(id))fail('unsupported_r1_route');
      next.transfers[id]={...t,characterId:route.characterId,relationshipType:route.relationship};
    }
    for(const [id,r] of Object.entries(source.runs)){
      const route=routeOf(r.route);if(!route?.legacy||!idok(id)||!Array.isArray(r.receipts))fail('unsupported_r1_run');
      let stats=startStats();for(const [i,receipt] of r.receipts.entries()){
        const event=dayScene(r.route,i+1);const choice=event.choices[receipt.choice];
        if(!choice||receipt.day!==i+1||receipt.sceneId!==event.id||receipt.memory!==choice.memory)fail('r1_receipt_mismatch');
        stats=applyEffect(stats,choice.effect,r.route);
      }
      if(['work','trust','balance'].some(k=>stats[k]!==r.stats?.[k]))fail('r1_stats_mismatch');
      if(r.phase==='finished'&&r.category!==result(stats,r.route))fail('r1_ending_mismatch');
      next.runs[id]={...r,characterId:route.characterId,relationshipType:route.relationship,stats};
    }
    return write(storage,next,current.revision);
  }
  return Object.freeze({KEY,VERSION,DAYS,makeId,validateContent,read,dayScene,routeIdFor,relationsFor,transferLive,transferLegacy,begin,selectRun,commitDay,ending,exportBackup,importBackup,migrateR1});
});
