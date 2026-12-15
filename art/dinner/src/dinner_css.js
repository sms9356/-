/* 갑작스러운 회식(dinner) 전용 스타일 — 모두 .dn- 접두사, 이 게임 화면 안에서만 */
const DINNER_CSS = `
.dn-root{position:absolute;inset:0;overflow:hidden;font-family:"IBM Plex Sans KR","Malgun Gothic",sans-serif;color:#28212B;user-select:none;-webkit-user-select:none}
.dn-root .dio{position:absolute;inset:0;width:100%;height:100%}
.dn-flatbg{position:absolute;inset:0;background:linear-gradient(#30233F,#493268 62%,#593725 62.2%,#98623D)}
.dn-ov{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:9}
.dn-emb{position:absolute;left:8px;top:8px;width:104px;height:104px;border-radius:18px;background:linear-gradient(160deg,#6947A5,#30233F);border:3px solid #D49A26;box-shadow:0 6px 14px rgba(0,0,0,.45),inset 0 2px 0 rgba(255,225,138,.35);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#FFE18A;font-weight:900;font-size:17px;line-height:1.15;text-align:center;z-index:3}
.dn-emb svg{width:34px;height:34px;margin-bottom:3px}
.dn-cards{position:absolute;left:122px;top:6px;width:616px;height:110px;display:flex;gap:8px;z-index:4}
.dn-card{position:relative;width:96px;height:106px;border-radius:14px;background:linear-gradient(170deg,#493268,#30233F 70%);border:2px solid #9a86c4;box-shadow:0 5px 10px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.25);opacity:0;transform:translateY(22px);transition:opacity .22s,transform .26s cubic-bezier(.2,1.4,.4,1)}
.dn-card.dn-in{opacity:1;transform:none}
.dn-card .dn-pf{position:absolute;left:6px;top:5px;width:80px;height:72px;border-radius:10px;overflow:hidden;background:radial-gradient(circle at 50% 35%,#6947A5,#30233F)}
.dn-card .dn-pf img{position:absolute;left:0;top:0;width:80px;height:80px;image-rendering:auto;transform-origin:50% 90%}
.dn-card .dn-nm{position:absolute;left:6px;right:6px;bottom:5px;height:22px;border-radius:8px;background:linear-gradient(#FFF8E9,#F2E8DF);font-weight:800;font-size:13.5px;line-height:22px;text-align:center;box-shadow:0 2px 0 rgba(0,0,0,.25)}
.dn-card.dn-boss{border:3px solid #F6BD45;background:linear-gradient(170deg,#8a5a1a,#30233F 75%);box-shadow:0 0 16px rgba(246,189,69,.55),0 5px 10px rgba(0,0,0,.45)}
.dn-card.dn-boss.dn-in{animation:dnGlow 2.4s ease-in-out infinite}
.dn-card.dn-boss .dn-nm{background:linear-gradient(#FFE18A,#F6BD45)}
.dn-card .dn-crown{position:absolute;left:-6px;top:-10px;padding:1px 7px 1px 24px;border-radius:9px;background:linear-gradient(#FFE18A,#D49A26);font-size:11px;font-weight:900;color:#30233F;box-shadow:0 2px 4px rgba(0,0,0,.4);z-index:2}
.dn-card .dn-crown svg{position:absolute;left:4px;top:1px;width:17px;height:14px}
.dn-card .dn-ck{position:absolute;right:-6px;top:-6px;width:26px;height:26px;border-radius:50%;background:#176447;border:2px solid #B5F2DD;display:none;z-index:3}
.dn-card .dn-ck svg{width:22px;height:22px;margin:0}
.dn-card.dn-ok .dn-ck{display:block;animation:dnPop .3s}
.dn-card .dn-emo{position:absolute;right:4px;top:4px;width:30px;height:30px;z-index:2;pointer-events:none;opacity:0}
.dn-card .dn-emo.dn-on{animation:dnEmo 1.1s forwards}
.dn-card .dn-shine{position:absolute;inset:0;border-radius:12px;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.45) 50%,transparent 65%);background-size:250% 100%;background-position:150% 0;pointer-events:none}
.dn-card.dn-in .dn-shine{animation:dnShine .7s .1s}
.dn-bub{position:absolute;top:112px;z-index:8;max-width:150px;padding:5px 9px;border-radius:10px;background:#FFF8E9;border:2px solid #30233F;font-size:12px;font-weight:700;box-shadow:0 3px 6px rgba(0,0,0,.35);pointer-events:none;animation:dnBub 1.8s forwards;white-space:nowrap}
.dn-bub:before{content:"";position:absolute;left:18px;top:-8px;border:6px solid transparent;border-bottom-color:#30233F}
.dn-board{position:absolute;left:118px;top:122px;width:618px;height:412px;border-radius:20px;background:linear-gradient(#9aa0aa,#5b6470);padding:7px;box-shadow:0 12px 24px rgba(0,0,0,.5),inset 0 2px 0 rgba(255,255,255,.4);z-index:3}
.dn-board:before,.dn-board:after{content:"";position:absolute;top:-12px;width:46px;height:24px;border-radius:7px;background:linear-gradient(#e6e8ec,#8e959f);box-shadow:0 3px 5px rgba(0,0,0,.4)}
.dn-board:before{left:70px}.dn-board:after{right:70px}
.dn-panel{position:relative;width:100%;height:100%;border-radius:14px;background:linear-gradient(#FFF6E8,#F2E8DF);box-shadow:inset 0 0 0 2px rgba(212,154,38,.35),inset 0 3px 8px rgba(0,0,0,.12);padding:10px 12px}
.dn-head{display:flex;align-items:center;gap:8px;height:36px}
.dn-head .dn-t{font-size:21px;font-weight:900;color:#30233F;white-space:nowrap}
.dn-head .dn-s{font-size:11.5px;color:#4b3f55;flex:1;line-height:1.25}
.dn-head .dn-s b{background:#FFE18A;padding:0 2px;border-radius:3px}
.dn-dice{display:flex;align-items:center;gap:6px;height:34px;padding:0 12px 0 6px;border-radius:12px;border:2px solid #B47CFF;background:linear-gradient(#8A4CFF,#6535CB);color:#fff;font-weight:900;font-size:13px;box-shadow:0 4px 0 #3d1f86,0 0 12px rgba(180,124,255,.55);cursor:pointer;font-family:inherit;white-space:nowrap}
.dn-dice:active{transform:translateY(3px);box-shadow:0 1px 0 #3d1f86}
.dn-dice svg{width:26px;height:26px}
.dn-dice.dn-roll svg.dn-d{animation:dnRoll .6s cubic-bezier(.3,.7,.4,1)}
.dn-dice[aria-disabled=true]{filter:saturate(.45) brightness(.9);box-shadow:0 4px 0 #3d1f86}
.dn-grid{display:grid;grid-template-columns:118px repeat(5,minmax(0,1fr));gap:5px 6px;margin-top:6px}
.dn-dh{height:28px;border-radius:8px;background:linear-gradient(#D9CAD0,#c4b3bb);font-weight:800;font-size:14px;display:flex;align-items:center;justify-content:center;gap:5px;color:#30233F}
.dn-dh svg{width:16px;height:16px}
.dn-dh.dn-who{background:linear-gradient(#493268,#30233F);color:#FFF8E9}
.dn-rh{height:38px;display:flex;align-items:center;gap:6px;font-weight:800;font-size:14.5px;padding-left:3px;border-radius:8px;opacity:0;transition:opacity .15s}
.dn-rh img{width:32px;height:32px;border-radius:7px;background:#493268}
.dn-rh.dn-boss{color:#8a5a1a}
.dn-rh.dn-boss img{box-shadow:0 0 0 2px #F6BD45}
.dn-rh.dn-in{opacity:1}
.dn-cell{height:38px;border-radius:9px;display:flex;align-items:center;justify-content:center;gap:5px;font-weight:900;font-size:15px;opacity:0;transform:scale(.6);transition:opacity .14s,transform .2s cubic-bezier(.2,1.5,.4,1);position:relative;cursor:default}
.dn-cell.dn-in{opacity:1;transform:none}
.dn-cell.dn-y{background:linear-gradient(#c9f7e7,#B5F2DD 55%,#9be6cb);color:#176447;box-shadow:inset 0 2px 0 rgba(255,255,255,.7),inset 0 -2px 0 rgba(23,100,71,.25),0 2px 3px rgba(0,0,0,.15)}
.dn-cell.dn-n{background:linear-gradient(#ffe0dd,#FFD0CD 55%,#f7b9b6);color:#B72D38;box-shadow:inset 0 2px 0 rgba(255,255,255,.7),inset 0 -2px 0 rgba(183,45,56,.25),0 2px 3px rgba(0,0,0,.15)}
.dn-cell svg{width:17px;height:17px}
.dn-cell.dn-hl{animation:dnHl .5s forwards}
.dn-cell.dn-bad{animation:dnBad .4s 3}
.dn-tip{position:absolute;z-index:12;padding:4px 9px;border-radius:8px;background:#28212B;color:#FFF8E9;font-size:12px;font-weight:700;pointer-events:none;white-space:nowrap;box-shadow:0 3px 8px rgba(0,0,0,.4);opacity:0;transition:opacity .12s}
.dn-tip.dn-on{opacity:1}
.dn-pick{height:44px;margin-top:4px;border-radius:12px;border:2px solid #9a6a14;background:linear-gradient(#FFE18A,#F6BD45 55%,#D49A26);box-shadow:0 4px 0 #8a5a10,inset 0 2px 0 rgba(255,255,255,.6);font-family:inherit;font-weight:900;font-size:14.5px;color:#30233F;display:flex;align-items:center;justify-content:center;gap:4px;padding:0 2px;white-space:nowrap;cursor:pointer;position:relative;transition:filter .12s,transform .08s}
.dn-pick svg{width:16px;height:16px;flex:0 0 16px}
.dn-pick:hover:not([disabled]){filter:brightness(1.08);transform:translateY(-1px)}
.dn-pick:active:not([disabled]),.dn-pick.dn-press{transform:translateY(3px);box-shadow:0 1px 0 #8a5a10}
.dn-pick[disabled]{cursor:default}
.dn-pick.dn-win{background:linear-gradient(#b5f2dd,#74D6B5);border-color:#176447;box-shadow:0 4px 0 #176447,0 0 16px rgba(116,214,181,.8)}
.dn-pick.dn-lose{background:linear-gradient(#ffd0cd,#F49A98);border-color:#B72D38;box-shadow:0 4px 0 #8a1f28}
.dn-pick .dn-mk{position:absolute;right:-9px;top:-13px;width:30px;height:30px;animation:dnPop .35s;z-index:2}.dn-pick .dn-mk svg{width:30px;height:30px}
.dn-pick.dn-wait{filter:saturate(.3) brightness(.92)}
.dn-rl{height:44px;margin-top:4px;display:flex;align-items:center;gap:6px;font-weight:900;font-size:14.5px;padding-left:3px}
.dn-rl svg{width:24px;height:24px}
.dn-side{position:absolute;left:744px;width:102px;z-index:3}
.dn-memo{top:128px;padding:8px 7px 9px;background:linear-gradient(#FFE9A0,#FFE18A);border-radius:3px;box-shadow:0 6px 10px rgba(0,0,0,.4);transform:rotate(2deg)}
.dn-memo:before{content:"";position:absolute;left:44px;top:-7px;width:14px;height:14px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ff7a7a,#B72D38);box-shadow:0 2px 3px rgba(0,0,0,.4)}
.dn-memo h4{margin:0 0 4px;font-size:12.5px;font-weight:900;text-align:center}
.dn-memo li{list-style:none;display:flex;gap:4px;align-items:flex-start;font-size:11px;font-weight:700;line-height:1.25;margin:4px 0;color:#4b3f55}
.dn-memo li i{flex:0 0 13px;height:13px;border:2px solid #28212B;border-radius:2px;position:relative;background:#fff8e0}
.dn-memo li.dn-on{color:#176447}
.dn-memo li.dn-on i:after{content:"";position:absolute;left:2px;top:-5px;width:6px;height:11px;border:solid #176447;border-width:0 3px 3px 0;transform:rotate(40deg)}
.dn-memo ul{margin:0;padding:0}
.dn-photo{top:300px;padding:6px 6px 16px;background:#FFF8E9;box-shadow:0 6px 12px rgba(0,0,0,.45);transform:rotate(-3deg);transition:box-shadow .3s}
.dn-photo canvas{display:block;width:90px;height:70px;border-radius:2px}
.dn-photo b{position:absolute;left:0;right:0;bottom:2px;text-align:center;font-size:9.5px;color:#4b3f55}
.dn-photo.dn-hot{box-shadow:0 0 0 3px #F6BD45,0 0 22px rgba(246,189,69,.8);animation:dnPhoto .9s 2}
.dn-big{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%) scale(.7);z-index:11;padding:12px 26px;border-radius:16px;font-size:26px;font-weight:900;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .2s,transform .3s cubic-bezier(.2,1.5,.4,1)}
.dn-big.dn-on{opacity:1;transform:translate(-50%,-50%) scale(1)}
.dn-big.dn-ok{background:linear-gradient(#FFE18A,#F6BD45);color:#30233F;border:3px solid #fff8e9;box-shadow:0 0 26px rgba(246,189,69,.85),0 8px 16px rgba(0,0,0,.4)}
.dn-big.dn-bad{background:linear-gradient(#ff8d82,#E44843);color:#fff;border:3px solid #ffd0cd;box-shadow:0 8px 16px rgba(0,0,0,.45)}
.dn-big small{display:block;font-size:13px;font-weight:700;margin-top:3px;text-align:center}
.dn-flash{position:absolute;inset:0;pointer-events:none;z-index:10;opacity:0}
.dn-flash.dn-bad{animation:dnFlash .7s}
.dn-flash.dn-ok{animation:dnFlashOk .9s}
.dn-gen{position:absolute;left:50%;top:52%;transform:translate(-50%,-50%);z-index:6;padding:7px 16px;border-radius:12px;background:rgba(48,35,63,.92);color:#FFE18A;font-weight:900;font-size:15px;border:2px solid #B47CFF;opacity:0;transition:opacity .2s;pointer-events:none}
.dn-gen.dn-on{opacity:1}
.dn-card.a-idle img{animation:dnIdle 2.6s ease-in-out infinite}
.dn-card.a-breath img{animation:dnBreath 1.4s ease-in-out 2}
.dn-card.a-smile img{animation:dnHop .5s 1}
.dn-card.a-think img{animation:dnTilt 1.2s ease-in-out 1}
.dn-card.a-check img{animation:dnLook 1.1s ease-in-out 1}
.dn-card.a-worry img{animation:dnSway 1.2s ease-in-out 1}
.dn-card.a-surprise img{animation:dnJump .35s 1}
.dn-card.a-pout img{animation:dnPout .8s 1}
.dn-card.a-nod img{animation:dnNod .32s 3}
.dn-card.a-shake img{animation:dnShake .28s 3}
.dn-card.a-sigh img{animation:dnSigh 1.2s 1}
.dn-card.a-joy img{animation:dnJump .42s 3}
.dn-card.a-clap img{animation:dnHop .22s 5}
.dn-card.a-thumb img{animation:dnHop .5s 1}
.dn-card.a-party img{animation:dnJump .5s infinite}
.dn-card.a-panic img{animation:dnShake .16s 6}
.dn-card.a-down img{animation:dnDown .6s forwards;filter:saturate(.45) brightness(.8)}
@keyframes dnIdle{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}
@keyframes dnBreath{0%,100%{transform:scale(1)}50%{transform:scale(1.035,1.02)}}
@keyframes dnHop{0%,100%{transform:translateY(0)}40%{transform:translateY(-5px)}}
@keyframes dnTilt{0%,100%{transform:rotate(0)}40%,70%{transform:rotate(-8deg)}}
@keyframes dnLook{0%,100%{transform:translateY(0) rotate(0)}35%,75%{transform:translateY(4px) rotate(4deg)}}
@keyframes dnSway{0%,100%{transform:rotate(0)}25%{transform:rotate(-5deg)}75%{transform:rotate(5deg)}}
@keyframes dnJump{0%,100%{transform:translateY(0) scale(1)}35%{transform:translateY(-9px) scale(1.04)}}
@keyframes dnPout{0%,100%{transform:scale(1)}30%,70%{transform:scale(1.06,.96)}}
@keyframes dnNod{0%,100%{transform:translateY(0)}50%{transform:translateY(5px) rotate(2deg)}}
@keyframes dnShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px) rotate(-3deg)}75%{transform:translateX(4px) rotate(3deg)}}
@keyframes dnSigh{0%{transform:scale(1)}30%{transform:scale(1.05,1.05)}100%{transform:scale(1,.97) translateY(2px)}}
@keyframes dnDown{to{transform:translateY(8px) rotate(-4deg)}}
@keyframes dnEmo{0%{opacity:0;transform:translateY(6px) scale(.6)}20%,75%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-6px)}}
@keyframes dnShine{to{background-position:-50% 0}}
@keyframes dnGlow{0%,100%{box-shadow:0 0 12px rgba(246,189,69,.45),0 5px 10px rgba(0,0,0,.45)}50%{box-shadow:0 0 22px rgba(246,189,69,.85),0 5px 10px rgba(0,0,0,.45)}}
@keyframes dnPop{0%{transform:scale(.3);opacity:0}70%{transform:scale(1.15);opacity:1}100%{transform:scale(1)}}
@keyframes dnRoll{0%{transform:rotate(0) scale(1)}50%{transform:rotate(300deg) scale(1.25)}100%{transform:rotate(720deg) scale(1)}}
@keyframes dnBub{0%{opacity:0;transform:translateY(6px)}12%,80%{opacity:1;transform:none}100%{opacity:0}}
@keyframes dnHl{0%{transform:scale(1)}50%{transform:scale(1.08);box-shadow:0 0 0 3px #F6BD45,0 0 14px rgba(246,189,69,.9)}100%{transform:scale(1);box-shadow:0 0 0 3px #F6BD45,0 0 10px rgba(246,189,69,.7)}}
@keyframes dnBad{0%,100%{transform:none}50%{transform:scale(1.07);box-shadow:0 0 0 3px #E44843,0 0 12px rgba(228,72,67,.8)}}
@keyframes dnFlash{0%{opacity:1;box-shadow:inset 0 0 0 10px rgba(228,72,67,.85),inset 0 0 80px rgba(228,72,67,.5)}100%{opacity:0}}
@keyframes dnFlashOk{0%{opacity:1;background:radial-gradient(circle,rgba(255,225,138,.35),transparent 70%)}100%{opacity:0}}
@keyframes dnPhoto{0%,100%{transform:rotate(-3deg) scale(1)}50%{transform:rotate(0) scale(1.08)}}
`;
