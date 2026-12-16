/* 지부장님, 먼저 퇴근하겠습니다! v7.5 — 화면(클래스는 모두 fn- 접두사) */
const FINAL_CSS = `
.fn{position:absolute;inset:0;overflow:hidden;background:#1b1838;font-family:'Galmuri Display','Galmuri11','Malgun Gothic',sans-serif;color:#2a1d14;user-select:none;-webkit-user-select:none;touch-action:manipulation}
.fn *{box-sizing:border-box}
.fn-bg,.fn-fx{position:absolute;left:0;top:0;width:852px;height:548px}
.fn-fx{pointer-events:none;z-index:30}
.fn-top{position:absolute;left:10px;top:6px;width:832px;height:52px;display:flex;align-items:center;gap:10px;padding:0 10px;border-radius:12px;background:linear-gradient(#3b3170,#2a2356);border:2px solid #8c7ad0;box-shadow:0 3px 0 #120f28,inset 0 1px 0 rgba(255,255,255,.18);z-index:5}
.fn-logo{flex:none;display:flex;align-items:center;gap:6px;padding:4px 9px;border-radius:8px;background:#1d1838;border:2px solid #e7b64c;color:#ffd36a;font-size:15px;letter-spacing:1px}
.fn-logo img{width:22px;height:22px;image-rendering:pixelated}
.fn-title{flex:1;min-width:0;text-align:center;color:#fff;line-height:1.05}
.fn-title b{display:block;font-size:22px;font-weight:400;letter-spacing:.5px;text-shadow:0 2px 0 #120f28}
.fn-title b em{font-style:normal;color:#ffcf3f}
.fn-title small{display:block;font-size:12px;color:#d9d0ff;margin-top:3px}
.fn-chip{flex:none;padding:5px 9px;border-radius:8px;background:#fffaf0;border:2px solid #e7b64c;font-size:14px;color:#2a1d14;white-space:nowrap}
.fn-chip.d{background:#2a2356;color:#ffd36a;border-color:#8c7ad0;font-size:12px}
/* 대화 영역 */
.fn-bossbox{position:absolute;left:12px;top:64px;width:172px;height:152px;z-index:4}
.fn-face{position:absolute;left:0;top:0;width:172px;height:130px;border-radius:14px;overflow:hidden;border:3px solid #e7b64c;background:radial-gradient(circle at 50% 35%,#b9b4e6,#6c62b0 70%,#4b4290);box-shadow:0 4px 0 #120f28}
.fn-face canvas{position:absolute;left:3px;top:0;width:160px;height:124px}
.fn-name{position:absolute;left:26px;top:116px;width:120px;height:30px;border-radius:9px;background:linear-gradient(#3b3170,#231c4a);border:2px solid #e7b64c;color:#fff;font-size:14px;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 0 #120f28}
.fn-bline{position:absolute;left:198px;top:64px;width:640px;height:36px;border-radius:12px;background:#ece6ff;border:2px solid #8c7ad0;padding:0 14px 0 34px;display:flex;align-items:center;font-size:16px;color:#3a2d6a;z-index:4;box-shadow:0 3px 0 rgba(18,15,40,.6);transition:transform .12s}
.fn-bline:before{content:'';position:absolute;left:-12px;top:10px;border:7px solid transparent;border-right:12px solid #8c7ad0}
.fn-bline i{position:absolute;left:10px;top:8px;width:18px;height:18px;border-radius:50%;background:#8c7ad0;color:#fff;font-style:normal;font-size:11px;display:flex;align-items:center;justify-content:center}
.fn-bline.pop{transform:translateY(-3px) scale(1.01)}
.fn-bline.alert{background:#fff0d6;border-color:#e7963a;color:#7a3a10}
.fn-target{position:absolute;left:198px;top:104px;width:640px;height:34px;border-radius:9px;background:rgba(20,16,44,.78);border:2px dashed #e7b64c;display:flex;align-items:center;gap:10px;padding:0 10px;z-index:4;color:#fff6dc;font-size:17px;white-space:nowrap;overflow:hidden}
.fn-target span{flex:none;padding:2px 8px;border-radius:6px;background:#e7b64c;color:#2a1d14;font-size:12px}
.fn-target em{font-style:normal}
.fn-target p{margin:0;white-space:pre}
.fn-target em.got{color:#ffd36a}
.fn-say{position:absolute;left:198px;top:142px;width:640px;height:74px;border-radius:16px;background:#fffaf0;border:3px solid #2a1d14;box-shadow:0 4px 0 #120f28,inset 0 0 0 3px #f3e3bf;z-index:4;display:flex;align-items:center;padding:0 46px;font-size:25px;line-height:1.15;color:#2a1d14;overflow:hidden}
.fn-say:before,.fn-say:after{position:absolute;top:8px;font-size:40px;color:#5a4a8a;line-height:1}
.fn-say:before{content:'“';left:12px}.fn-say:after{content:'”';right:14px}
.fn-line{white-space:normal;word-break:keep-all;max-width:100%}
.fn-say .ph{color:#b9ad95;letter-spacing:4px}
.fn-say .t{display:inline-block;animation:fn-in .18s ease-out}
.fn-say .t.bad{color:#d23a2e;text-decoration:underline wavy #d23a2e;animation:fn-shake .3s}
.fn-say .car{display:inline-block;width:3px;height:28px;background:#3b6fb0;margin-left:3px;vertical-align:-4px;animation:fn-blink 1s steps(1) infinite}
.fn-say.gold{border-color:#c98a1a;box-shadow:0 4px 0 #120f28,inset 0 0 0 3px #ffd36a,0 0 18px #ffd36a}
.fn-say.long{font-size:21px}.fn-say.xlong{font-size:18px}
.fn-stamp{position:absolute;right:54px;top:118px;width:112px;height:112px;z-index:31;pointer-events:none;opacity:0;transform:scale(2.4) rotate(-14deg)}
.fn-stamp.on{animation:fn-stamp .32s cubic-bezier(.3,1.6,.6,1) forwards}
/* 낱말 버튼 */
.fn-grid{position:absolute;left:0;top:0;width:852px;height:548px;pointer-events:none;z-index:6;transition:opacity .3s}
.fn-grid.gone{opacity:0}
.fn-w{position:absolute;width:150px;height:60px;border-radius:12px;border:3px solid #c9a14a;background:linear-gradient(#fffaf0,#f6e8c8);box-shadow:0 4px 0 #6b4a1e,inset 0 0 0 2px #fff6dc;color:#2a1d14;font-family:inherit;font-size:20px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer;pointer-events:auto;padding:0 4px;transition:left .34s ease-in-out,top .34s ease-in-out,transform .08s,background .12s,opacity .2s;line-height:1;white-space:nowrap}
.fn-w img{width:22px;height:22px;image-rendering:pixelated;pointer-events:none}
.fn-w b{font-weight:400;pointer-events:none}
.fn-w.s{font-size:17px}.fn-w.xs{font-size:15px}
.fn-w.pop{animation:fn-pop .26s ease-out backwards}
@media (hover:hover){.fn-w:not(.sel):not(.off):not(.bad):hover{background:linear-gradient(#fff3b0,#ffd45c);border-color:#f2a81a;box-shadow:0 4px 0 #8a5a10,0 0 0 3px rgba(255,214,90,.45)}}
.fn-w:not(.sel):not(.off):active,.fn-w.down{transform:translateY(3px);box-shadow:0 1px 0 #6b4a1e}
.fn-w.sel{background:#d9cfb6;border-color:#9a8a68;color:#7a6c52;box-shadow:inset 0 3px 0 rgba(0,0,0,.18);transform:translateY(3px);cursor:default}
.fn-w.sel img{opacity:.45}
.fn-w.sel:after{content:attr(data-n);position:absolute;right:5px;top:4px;width:18px;height:18px;border-radius:50%;background:#3b6fb0;color:#fff;font-size:11px;display:flex;align-items:center;justify-content:center}
.fn-w.undo{animation:fn-undo .3s}
.fn-w.bad{background:#ffd9d4;border-color:#d23a2e;color:#a42a20;animation:fn-shake .32s;box-shadow:0 4px 0 #7a1a12,0 0 0 3px rgba(210,58,46,.4)}
.fn-w.off{opacity:.45;cursor:default;filter:saturate(.5)}
.fn-w.done{background:linear-gradient(#fff3b0,#ffd45c);border-color:#c98a1a}
.fn-w.wob{animation:fn-wob .25s 4}
.fn-fly{position:absolute;z-index:32;pointer-events:none;padding:6px 10px;border-radius:9px;background:#fffaf0;border:2px solid #c9a14a;box-shadow:0 4px 10px rgba(0,0,0,.35);font-size:20px;color:#2a1d14;white-space:nowrap;transition:transform .26s cubic-bezier(.4,.1,.3,1),opacity .26s}
/* 아래 영역 */
.fn-bot{position:absolute;left:10px;top:440px;width:832px;height:100px;z-index:4;pointer-events:none}
.fn-staff{position:absolute;right:0;top:0;width:150px;height:100px;border-radius:12px;background:rgba(20,16,44,.82);border:2px solid #8c7ad0;overflow:hidden}
.fn-staff canvas{position:absolute;left:4px;top:2px;width:96px;height:96px;image-rendering:pixelated}
.fn-staff b{position:absolute;left:98px;top:16px;width:48px;font-weight:400;font-size:12px;color:#ffd36a;text-align:center;line-height:1.3}
.fn-staff small{position:absolute;left:98px;top:52px;width:48px;font-size:10px;color:#cfc6f5;text-align:center;line-height:1.3}
.fn-prog{position:absolute;left:150px;top:10px;width:520px}
.fn-bar{height:16px;border-radius:9px;background:#1d1838;border:2px solid #e7b64c;overflow:hidden}
.fn-bar i{display:block;height:100%;width:0;background:linear-gradient(#ffe48a,#f2b93a);transition:width .25s}
.fn-bar.full i{background:linear-gradient(#a6f0b8,#3a9a5a)}
.fn-guide{margin-top:8px;min-height:44px;padding:6px 12px;border-radius:10px;background:rgba(20,16,44,.82);border:2px solid #8c7ad0;color:#fff6dc;font-size:14px;line-height:1.35;text-align:center}
.fn-guide em{font-style:normal;color:#ffd36a}
.fn-guide.bad{border-color:#d23a2e;color:#ffd0c8}
.fn-undo{position:absolute;left:0;top:14px;width:136px;height:56px;border-radius:12px;border:3px solid #8c7ad0;background:linear-gradient(#ece6ff,#c9bff2);color:#2a2356;font-family:inherit;font-size:15px;line-height:1.1;cursor:pointer;pointer-events:auto;box-shadow:0 4px 0 #120f28}
.fn-undo small{display:block;font-size:10px;color:#5a4a8a}
.fn-undo:active{transform:translateY(3px);box-shadow:0 1px 0 #120f28}
.fn-undo.need{border-color:#d23a2e;animation:fn-wob .3s 3}
.fn-undo[disabled]{opacity:.45;cursor:default}
.fn-cat{position:absolute;left:28px;top:500px;width:72px;height:36px;background-repeat:no-repeat;background-size:144px 36px;image-rendering:pixelated;z-index:3;pointer-events:none}
.fn-zz{position:absolute;left:92px;top:484px;font-size:12px;color:#d9d0ff;z-index:3;pointer-events:none;animation:fn-zz 2.4s infinite}
/* 퇴근하기 버튼 구역 */
.fn-zone{position:absolute;left:22px;top:222px;width:808px;height:212px;border-radius:16px;border:3px dashed rgba(127,208,143,.7);background:rgba(16,40,28,.38);z-index:7;opacity:0;pointer-events:none;transition:opacity .3s}
.fn-zone.on{opacity:1}
.fn-zone:before{content:'퇴근 동선';position:absolute;left:12px;top:6px;font-size:11px;color:#a6f0b8}
.fn-zone i{position:absolute;left:12px;right:12px;top:140px;height:2px;background:rgba(166,240,184,.35)}
.fn-msg{position:absolute;left:256px;top:296px;width:340px;padding:8px 0;border-radius:14px;background:rgba(20,16,44,.88);border:3px solid #e7b64c;text-align:center;z-index:33;font-size:28px;color:#ffd36a;text-shadow:0 3px 0 #120f28,0 0 12px #ff9a3a;pointer-events:none;opacity:0}
.fn-msg.on{animation:fn-msg 1.1s ease-out forwards}
.fn-msg.stay{animation:fn-msgin .3s ease-out forwards}
.fn-exit,.fn-fake{position:absolute;left:0;top:0;width:160px;height:64px;border-radius:14px;font-family:inherit;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;z-index:9;touch-action:none;will-change:transform}
.fn-exit{background:linear-gradient(#5fd07c,#2f9a4e);border:3px solid #ffd36a;color:#fff;font-size:23px;text-shadow:0 2px 0 #1a5a2c;box-shadow:0 5px 0 #14502a,0 8px 14px rgba(0,0,0,.4),0 0 0 2px #1a5a2c}
.fn-exit img{width:30px;height:24px;image-rendering:pixelated;pointer-events:none}
.fn-exit span{pointer-events:none}
.fn-exit:after{content:'';position:absolute;left:-30%;top:0;width:22%;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);transform:skewX(-20deg);animation:fn-shine 1.6s infinite;pointer-events:none}
.fn-exit{overflow:hidden}
.fn-exit.hit{background:linear-gradient(#a6f0b8,#3a9a5a);transform-origin:center}
.fn-exit.in{animation:fn-pop .3s ease-out}
.fn-fake{background:linear-gradient(#d9cfe8,#b0a4cc);border:3px solid #6c62b0;color:#2a2356;font-size:19px;box-shadow:0 4px 0 #2a2356}
.fn-fake img{width:22px;height:22px;image-rendering:pixelated;pointer-events:none}
.fn-fake span{pointer-events:none}
.fn-fake.bad{background:#ffd9d4;border-color:#d23a2e;animation:fn-shake .32s}
.fn-door{position:absolute;left:736px;top:236px;width:84px;height:188px;z-index:8;opacity:0;transition:opacity .25s;perspective:300px;pointer-events:none}
.fn-door.on{opacity:1}
.fn-door:before{content:'';position:absolute;inset:0;border-radius:6px 6px 0 0;background:linear-gradient(#fff3c0,#ffd36a 60%,#f2a83a);box-shadow:0 0 30px #ffd36a;border:4px solid #3a2a18}
.fn-door b{position:absolute;inset:4px 4px 0 4px;background:linear-gradient(90deg,#8a5a30,#a8743f);border:2px solid #3a2a18;transform-origin:left center;transition:transform .5s ease-in;display:block}
.fn-door b:after{content:'';position:absolute;right:8px;top:90px;width:8px;height:8px;border-radius:50%;background:#ffd36a}
.fn-door.open b{transform:rotateY(-78deg)}
.fn-door span{position:absolute;left:0;top:-20px;width:84px;text-align:center;font-size:11px;color:#a6f0b8}
.fn-walk{position:absolute;left:0;top:0;width:92px;height:96px;z-index:9;pointer-events:none;image-rendering:pixelated}
.fn-res{position:absolute;left:0;top:250px;width:852px;text-align:center;z-index:34;font-size:44px;color:#fff;text-shadow:0 4px 0 #1a5a2c,0 0 18px #7fd08f;pointer-events:none;opacity:0}
.fn-res.on{animation:fn-msgin .3s ease-out forwards}
.fn-res small{display:block;font-size:18px;color:#ffd36a;margin-top:6px;text-shadow:0 2px 0 #120f28}
.fn-warn{position:absolute;left:276px;top:300px;width:300px;height:56px;border-radius:14px;background:#fff0d6;border:3px solid #e7963a;color:#7a3a10;font-size:22px;display:flex;align-items:center;justify-content:center;z-index:33;pointer-events:none;opacity:0}
.fn-warn.on{animation:fn-warn 1s ease-in-out forwards}
.fn.shake{animation:fn-shake .32s}
.fn.flash:after{content:'';position:absolute;inset:0;background:rgba(210,58,46,.18);z-index:40;pointer-events:none;animation:fn-fade .4s forwards}
@keyframes fn-in{from{transform:translateY(-6px);opacity:0}}
@keyframes fn-pop{from{scale:.6;opacity:0}}
@keyframes fn-shake{0%,100%{translate:0}20%{translate:-6px}40%{translate:6px}60%{translate:-4px}80%{translate:3px}}
@keyframes fn-wob{0%,100%{rotate:0deg}30%{rotate:-3deg}70%{rotate:3deg}}
@keyframes fn-undo{from{background:#e6f0ff}}
@keyframes fn-blink{50%{opacity:0}}
@keyframes fn-stamp{0%{opacity:0;transform:scale(2.4) rotate(-14deg)}70%{opacity:1;transform:scale(.92) rotate(-8deg)}100%{opacity:.95;transform:scale(1) rotate(-8deg)}}
@keyframes fn-msg{0%{opacity:0;transform:scale(.7)}18%{opacity:1;transform:scale(1.06)}30%{transform:scale(1)}80%{opacity:1}100%{opacity:0;transform:translateY(-10px)}}
@keyframes fn-msgin{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:scale(1)}}
@keyframes fn-warn{0%{opacity:0;transform:scale(.8)}15%,85%{opacity:1;transform:scale(1)}100%{opacity:0}}
@keyframes fn-shine{0%{left:-30%}60%,100%{left:120%}}
@keyframes fn-zz{0%{opacity:0;transform:translate(0,4px)}30%{opacity:1}100%{opacity:0;transform:translate(8px,-14px)}}
@keyframes fn-fade{to{opacity:0}}
`;
