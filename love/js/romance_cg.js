/* v4.6 romance CG registry. Only approved, existing files go in RELEASED; until then every key is "planned".
 * Live (@romcg) and album replay both resolve through resolve(), so a key never maps to a free-form URL. */
(function(root,factory){
  const value=factory();if(typeof module==='object'&&module.exports)module.exports=value;else root.LoveRomanceCG=value;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  // 승인된 그림만 여기에 적는다: key → 'img/cg/<key>.webp'. 승인 전에는 비워 둔다.
  // 2026-12-21 사용자 승인(「CG 10장 승인할게 게임에 넣어줘」) · Meta AI 캐릭터별 기존 채팅에서 생성 · 1인칭 · 원본 src_sheets/cg_rom
  const RELEASED=Object.freeze({
    rom_date_gpt_b:'img/cg/rom_date_gpt_b.webp',
    rom_emotion_meru:'img/cg/rom_emotion_meru.webp',
    rom_date_singyu_b:'img/cg/rom_date_singyu_b.webp',
    rom_date_byeong_b:'img/cg/rom_date_byeong_b.webp',
    rom_date_itwo_b:'img/cg/rom_date_itwo_b.webp',
    rom_date_quokka_b:'img/cg/rom_date_quokka_b.webp',
    rom_date_ramu_a:'img/cg/rom_date_ramu_a.webp',
    rom_date_mok_a:'img/cg/rom_date_mok_a.webp',
    rom_date_aryeon_b:'img/cg/rom_date_aryeon_b.webp',
    rom_date_mona_b:'img/cg/rom_date_mona_b.webp'
  });
  // 우선 제작 10장(아트 가이드). scene = 이 CG가 나오는 대본 장면.
  const PRIORITY=Object.freeze([
    {key:'rom_date_gpt_b',scene:'date_gpt_b',who:'gpt',title:'한강의 느린 걸음'},
    {key:'rom_emotion_meru',scene:'rom_meru_3',who:'meru',title:'사수 모드 종료'},
    {key:'rom_date_singyu_b',scene:'date_singyu_b',who:'singyu',title:'작은 재즈의 밤'},
    {key:'rom_date_byeong_b',scene:'date_byeong_b',who:'byeong',title:'경기 끝난 뒤 한 끼'},
    {key:'rom_date_itwo_b',scene:'date_itwo_b',who:'itwo',title:'공포 영화 뒤의 평온'},
    {key:'rom_date_quokka_b',scene:'date_quokka_b',who:'quokka',title:'둘의 협력 플레이'},
    {key:'rom_date_ramu_a',scene:'date_ramu_a',who:'ramu',title:'골목 빵집의 신메뉴'},
    {key:'rom_date_mok_a',scene:'date_mok_a',who:'mok',title:'포토부스의 네 장'},
    {key:'rom_date_aryeon_b',scene:'date_aryeon_b',who:'aryeon',title:'빛이 머무는 스케치'},
    {key:'rom_date_mona_b',scene:'date_mona_b',who:'mona',title:'꽃과 공원 벤치'}
  ].map(Object.freeze));
  const byKey=Object.freeze(Object.fromEntries(PRIORITY.map(p=>[p.key,p])));
  const KEY=/^rom_[a-z0-9_]+$/, PATH=/^img\/cg\/rom_[a-z0-9_]+\.webp$/;
  function resolve(key,registry=RELEASED){
    if(typeof key!=='string'||!KEY.test(key)||!Object.prototype.hasOwnProperty.call(registry,key))return null;
    const p=registry[key];
    return typeof p==='string'&&PATH.test(p)&&p==='img/cg/'+key+'.webp'?p:null;
  }
  // released: 감상 가능 · production: 우선 제작 대상(승인 대기) · planned: 제작 예정 · none: CG 없는 장면
  function state(key,registry=RELEASED){
    if(!key)return 'none';
    if(resolve(key,registry))return 'released';
    return byKey[key]?'production':'planned';
  }
  const LABEL=Object.freeze({released:'CG 감상 가능',production:'CG 준비 중',planned:'CG 제작 예정',none:''});
  const title=key=>byKey[key]?byKey[key].title:'';
  // content: LoveRomanceContent. scenesOf: id → 대본 텍스트(선택). 등록 규칙을 한 번에 검사한다.
  function validate(content,registry=RELEASED,sceneText=null){
    const errors=[], keys=new Set(content.scenes.map(e=>e.cgKey).filter(Boolean));
    if(keys.size!==40)errors.push('expected 40 cg keys, got '+keys.size);
    for(const p of PRIORITY){
      if(!keys.has(p.key))errors.push('priority key not in content: '+p.key);
      const e=content.byId[p.scene];if(!e||e.cgKey!==p.key)errors.push('priority scene mismatch: '+p.key+' ↔ '+p.scene);
      if(sceneText){const t=sceneText(p.scene)||'';
        const ops=t.split('\n').map(l=>l.trim().split(/\s+/)).filter(w=>w[0]==='@romcg'), on=ops.filter(w=>w[1]===p.key).length, off=ops.filter(w=>w[1]==='off').length;
        if(on!==1||off!==1)errors.push('scene '+p.scene+' needs one @romcg '+p.key+' and one @romcg off');}
    }
    for(const k of Object.keys(registry)){if(!keys.has(k))errors.push('released key not in content: '+k);if(!resolve(k,registry))errors.push('unsafe path for '+k);}
    return {ok:!errors.length,errors};
  }
  return Object.freeze({RELEASED,PRIORITY,byKey,resolve,state,LABEL,title,validate});
});
