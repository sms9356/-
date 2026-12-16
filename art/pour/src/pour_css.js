/* 탕비실 커피 심부름 v7.4 — 화면(클래스는 모두 po- 접두사) */
const POUR_CSS = `
.po{position:absolute;inset:0;overflow:hidden;background:#1b1f2a;font-family:'Galmuri Display','Galmuri11','Malgun Gothic',sans-serif;color:#2a1d14;user-select:none;-webkit-user-select:none;touch-action:none;cursor:pointer}
.po *{box-sizing:border-box}
.po-bg,.po-3d{position:absolute;left:0;top:0;width:852px;height:548px}
.po-3d{touch-action:none}
.po.lock{cursor:default}
.po-top{position:absolute;left:0;top:0;width:852px;height:50px;background:linear-gradient(#ffd45c,#f2b93a);border-bottom:3px solid #6b4513;display:flex;align-items:center;gap:10px;padding:0 12px;z-index:4;box-shadow:0 3px 0 rgba(0,0,0,.18)}
.po-logo{font-size:11px;line-height:1.15;white-space:nowrap;padding-right:10px;border-right:2px solid #c48a22;color:#5a3410}
.po-logo b{display:block;font-size:13px;color:#2B3A55}
.po-mis{flex:1;text-align:center;min-width:0}
.po-mis b{display:block;font-size:19px;color:#3a1f0a;text-shadow:1px 1px 0 #ffe9a8;white-space:nowrap}
.po-mis span{display:block;font-size:11px;color:#6b4513;margin-top:2px;white-space:nowrap}
.po-tag{font-size:11px;color:#fff;background:#2B3A55;padding:3px 7px;white-space:nowrap}
.po-time{font-size:16px;font-weight:700;min-width:64px;text-align:right;color:#3a1f0a;white-space:nowrap}
.po-time.warn{color:#c62f2a}
.po-cnt{position:absolute;left:12px;top:60px;z-index:4;background:#fffaf0;border:3px solid #3a1f0a;box-shadow:0 4px 0 rgba(0,0,0,.25);padding:6px 10px 6px 10px;display:flex;align-items:center;gap:8px}
.po-cnt b{font-size:17px;white-space:nowrap}
.po-cnt i{display:inline-block;width:18px;height:22px;border:2px solid #3a1f0a;border-top-width:3px;background:#fff;clip-path:polygon(0 0,100% 0,84% 100%,16% 100%);position:relative}
.po-cnt i.on{background:linear-gradient(#fff 0 24%,#a8703f 24%)}
.po-cnt i.on::after{content:'';position:absolute;left:3px;right:3px;top:3px;height:3px;background:#e6c79a}
.po-card{position:absolute;right:12px;top:60px;z-index:4;width:186px;background:rgba(255,250,240,.95);border:3px solid #3a1f0a;box-shadow:0 4px 0 rgba(0,0,0,.25);padding:6px 9px}
.po-card small{display:block;font-size:10px;color:#8a5a2a}
.po-card b{display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.po-card .po-chip{margin-top:5px}
.po-chip{display:inline-block;font-size:11px;padding:2px 6px;background:#2B3A55;color:#fff;white-space:nowrap}
.po-chip.ev{background:#c62f2a;animation:poBlink .5s steps(2) 3}
.po-chip.calm{background:#3d755d}
.po-here{position:absolute;z-index:3;pointer-events:none;transform:translate(0,-50%);display:flex;align-items:center;gap:2px;transition:opacity .15s}
.po-here i{display:block;width:0;height:0;border:9px solid transparent;border-right:13px solid #2fae55;border-left:0}
.po-here b{display:block;background:#2fae55;color:#fff;font-size:13px;padding:3px 7px;border:2px solid #17592b;box-shadow:0 3px 0 rgba(0,0,0,.25);white-space:nowrap}
.po-here.off{opacity:0}
.po-here.ok b{background:#ffd54a;color:#3a1f0a;border-color:#8a5a12}.po-here.ok i{border-right-color:#ffd54a}
.po-warn{position:absolute;z-index:5;left:50%;top:118px;transform:translateX(-50%);font-size:22px;color:#fff;background:#c62f2a;border:3px solid #5a0f0a;padding:4px 14px;display:none;animation:poBlink .24s steps(2) infinite}
.po-warn.on{display:block}
.po-ev{position:absolute;z-index:5;left:50%;top:62px;transform:translateX(-50%);font-size:14px;color:#fff;background:rgba(43,58,85,.94);border:3px solid #0f1830;padding:6px 14px;white-space:nowrap;opacity:0;transition:opacity .2s}
.po-ev.on{opacity:1}
.po-grade{position:absolute;z-index:6;left:50%;top:150px;transform:translateX(-50%) scale(.6);font-size:36px;font-weight:700;letter-spacing:2px;opacity:0;white-space:nowrap;text-shadow:3px 3px 0 #000;transition:transform .18s cubic-bezier(.2,1.6,.4,1),opacity .12s}
.po-grade small{display:block;font-size:13px;letter-spacing:0;text-align:center;text-shadow:1px 1px 0 #000;margin-top:2px}
.po-grade.on{opacity:1;transform:translateX(-50%) scale(1)}
.po-grade.p{color:#ffe14a}.po-grade.g{color:#7cf08a}.po-grade.f{color:#ff6b5a}
.po-bar{position:absolute;left:0;right:0;bottom:10px;z-index:5;display:flex;justify-content:center;align-items:flex-end;gap:16px;pointer-events:none}
.po-hold{pointer-events:auto;position:relative;width:280px;height:62px;font:700 19px/1.1 'Galmuri Display','Galmuri11','Malgun Gothic',sans-serif;color:#fff;background:#d8443a;border:3px solid #3a1f0a;box-shadow:inset 3px 3px 0 #ff8a7a,inset -3px -3px 0 #8a2018,0 6px 0 #3a1f0a;cursor:pointer;touch-action:none}
.po-hold small{display:block;font-size:11px;font-weight:400;margin-top:3px;color:#ffe3dc}
.po-hold.on{transform:translateY(5px);box-shadow:inset 3px 3px 0 #ff8a7a,inset -3px -3px 0 #8a2018,0 1px 0 #3a1f0a;background:#f0574b}
.po-hold[disabled]{background:#8a8076;box-shadow:inset 3px 3px 0 #a89e94,inset -3px -3px 0 #5a524a,0 6px 0 #3a1f0a;cursor:default}
.po-hold:focus-visible{outline:3px solid #7fd6ff;outline-offset:3px}
.po-msg{position:absolute;left:50%;bottom:80px;transform:translateX(-50%);z-index:5;font-size:13px;color:#fff;background:rgba(20,16,12,.72);padding:4px 12px;white-space:nowrap;pointer-events:none}
.po-big{position:absolute;left:50%;top:170px;transform:translateX(-50%);z-index:7;min-width:380px;text-align:center;padding:14px 22px;border:4px solid #3a1f0a;box-shadow:0 8px 0 rgba(0,0,0,.35);animation:poPop .3s cubic-bezier(.2,1.6,.4,1)}
.po-big b{display:block;font-size:26px}.po-big div{font-size:13px;margin-top:6px}
.po-big.ok{background:#fff6d8;color:#3a1f0a}.po-big.ng{background:#3a1f0a;color:#fff}
.po-stamp{position:absolute;right:120px;top:260px;z-index:8;transform:rotate(-12deg);border:5px solid #c62f2a;color:#c62f2a;padding:6px 14px;font-size:24px;font-weight:700;text-align:center;background:rgba(255,250,240,.85);animation:poStamp .25s ease-out}
.po-stamp small{display:block;font-size:11px}
.po-stamp.ng{border-color:#555;color:#555}
@keyframes poBlink{50%{opacity:.35}}
@keyframes poPop{0%{transform:translateX(-50%) scale(.5);opacity:0}100%{transform:translateX(-50%) scale(1);opacity:1}}
@keyframes poStamp{0%{transform:rotate(-12deg) scale(2.2);opacity:0}100%{transform:rotate(-12deg) scale(1);opacity:1}}
`;
