/* v4.4.1 회차별 선택 맥락(romanceV2). romanceV1 과 저장 키는 그대로 두고 확장 데이터만 더한다.
   - G.romanceV2 = { schema:1, runId, receipts: { '<eventId>:<who>': {...receipt, runId, playerName, flagsBefore, contextStatus:'exact'} } }
   - album.romanceV2 = { schema:1, byRun: { <runId>: { '<eventId>:<who>': receipt } }, runs: { <runId>: { playerName, endedWho, finalFlags, at } }, endRun: { <who>: runId } }
   회차를 알 수 없는 옛(v1) 기록은 합치거나 추정하지 않고 「맥락 미확인」으로만 보여 준다. */
(function(root,factory){
  const value=factory();
  if(typeof module==='object'&&module.exports)module.exports=value;else root.LoveRomanceContext=value;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const KEY='romanceV2', SCHEMA=1, FLAG=/^rc_[a-z0-9_]+_\d$/;
  const isObj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const clone=v=>JSON.parse(JSON.stringify(v));
  function newRunId(){
    const r=Math.random().toString(36).slice(2,8);
    return 'run_'+Date.now().toString(36)+'_'+r;
  }
  function ensure(g,makeRunId=newRunId){
    if(!isObj(g))throw new TypeError('game state required');
    const old=g[KEY];
    if(old&&old.schema>SCHEMA)throw new Error('Unsupported future romance context schema');
    if(!isObj(old))g[KEY]={schema:SCHEMA,runId:makeRunId(),receipts:{}};
    const r=g[KEY];
    if(typeof r.runId!=='string'||!r.runId)r.runId=makeRunId();
    if(!isObj(r.receipts))r.receipts={};
    return r;
  }
  // rc_ 선택 깃발만 모은 스냅샷 (장면 시작 직전에 찍는다)
  function flagSnapshot(g){
    const out={};
    for(const [k,v] of Object.entries(isObj(g?.flags)?g.flags:{}))if(FLAG.test(k)&&v)out[k]=true;
    return out;
  }
  function capture(g,eventId,makeRunId){
    const r=ensure(g,makeRunId);
    return {runId:r.runId,eventId,day:g.day,playerName:String(g.name||'신입'),flags:flagSnapshot(g)};
  }
  function persist(g,before,receipt,makeRunId){
    if(!before||!receipt)return false;
    const r=ensure(g,makeRunId);
    if(r.runId!==before.runId||receipt.eventId!==before.eventId)return false;
    if(!Number.isInteger(receipt.choice)||receipt.choice<0||!Number.isInteger(receipt.day))return false;
    const key=receipt.eventId+':'+receipt.who;
    if(own(r.receipts,key))return false;
    r.receipts[key]={...clone(receipt),runId:r.runId,playerName:before.playerName,flagsBefore:{...before.flags},day:before.day,contextStatus:'exact'};
    return true;
  }
  function ensureArchive(al){
    if(!isObj(al))throw new TypeError('album required');
    if(isObj(al[KEY])&&al[KEY].schema>SCHEMA)throw new Error('Unsupported romance context archive');
    if(!isObj(al[KEY]))al[KEY]={schema:SCHEMA,byRun:{},runs:{},endRun:{}};
    const a=al[KEY];
    for(const k of ['byRun','runs','endRun'])if(!isObj(a[k]))a[k]={};
    return a;
  }
  // 엔딩 때 이번 회차 기록을 앨범에 옮긴다. 이미 있는 기록은 덮지 않는다.
  function mergeIntoAlbum(g,al){
    const r=g?.[KEY];if(!isObj(r)||!r.runId)return al;
    const a=ensureArchive(al), dst=a.byRun[r.runId]=isObj(a.byRun[r.runId])?a.byRun[r.runId]:{};
    for(const [k,v] of Object.entries(isObj(r.receipts)?r.receipts:{}))if(!own(dst,k))dst[k]=clone(v);
    if(!isObj(a.runs[r.runId]))a.runs[r.runId]={playerName:String(g.name||'신입'),endedWho:g.ended||null,finalFlags:flagSnapshot(g),at:Object.keys(a.runs).length+1};
    if(g.ended&&typeof g.ended==='string')a.endRun[g.ended]=r.runId;
    return al;
  }
  // 정확한 기록: 장면 직전 깃발만 참. 그 밖의 회차 기록은 보지 않는다.
  function flagFromReceipt(rec){
    return f=>rec?.contextStatus==='exact'&&isObj(rec.flagsBefore)&&own(rec.flagsBefore,f)&&rec.flagsBefore[f]===true;
  }
  function flagFromRun(run){
    return f=>isObj(run?.finalFlags)&&own(run.finalFlags,f)&&run.finalFlags[f]===true;
  }
  const none=()=>false;
  function fmtReplay(text,playerName){return String(text).replace(/\{name\}/g,()=>String(playerName||'신입'));}
  // 앨범 목록용: 회차 기록(정확) + 회차 기록으로 덮이지 않은 옛 기록(맥락 미확인)
  function archiveRuns(al){
    const a=isObj(al?.[KEY])?al[KEY]:null, out=[];
    if(!a)return out;
    for(const [runId,recs] of Object.entries(isObj(a.byRun)?a.byRun:{})){
      const run=isObj(a.runs?.[runId])?a.runs[runId]:{};
      for(const rec of Object.values(isObj(recs)?recs:{}))if(isObj(rec)&&rec.contextStatus==='exact')out.push({runId,run,rec});
    }
    return out;
  }
  return Object.freeze({KEY,SCHEMA,newRunId,ensure,flagSnapshot,capture,persist,ensureArchive,mergeIntoAlbum,flagFromReceipt,flagFromRun,none,fmtReplay,archiveRuns});
});
