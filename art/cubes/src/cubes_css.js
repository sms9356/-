/* 지력상사 재고 실사 v7.1 — 화면(클래스는 모두 iv- 접두사) */
const CUBES_CSS = `
.iv{position:absolute;inset:0;overflow:hidden;background:#1b1f2a;font-family:'Galmuri Display','Galmuri11','Malgun Gothic',sans-serif;color:#1d2233;user-select:none;-webkit-user-select:none;touch-action:none}
.iv *{box-sizing:border-box}
.iv-bg{position:absolute;left:0;top:0;width:852px;height:548px;image-rendering:pixelated;image-rendering:crisp-edges}
.iv-3d{position:absolute;left:0;top:0;width:852px;height:548px;cursor:grab;touch-action:none}
.iv.drag .iv-3d{cursor:grabbing}
.iv.done .iv-3d{cursor:default}
.iv.done .iv-ctl{opacity:.35}
.iv-top{position:absolute;left:0;top:0;width:852px;height:46px;background:#1b2440;border-bottom:2px solid #0d1222;display:flex;align-items:center;gap:10px;padding:0 12px;color:#fff;z-index:4}
.iv-logo{font-size:12px;line-height:1.15;white-space:nowrap;padding-right:10px;border-right:2px solid #34416a}
.iv-logo b{display:block;color:#fff;font-size:13px}.iv-logo span{display:block;color:#7fd6ff}
.iv-mis{flex:1;text-align:center;min-width:0}
.iv-mis b{display:block;font-size:18px;color:#ffe27a;text-shadow:2px 2px 0 #000;white-space:nowrap}
.iv-mis span{display:block;font-size:12px;color:#c9d6f2;margin-top:2px;white-space:nowrap}
.iv-tag{font-size:11px;color:#1b2440;background:#ffd54a;padding:3px 7px;white-space:nowrap}
.iv-time{font-size:15px;font-weight:700;min-width:62px;text-align:right;color:#fff;white-space:nowrap}
.iv-time.warn{color:#ff6b6b}
.iv-opts{position:absolute;left:0;right:0;bottom:14px;display:flex;justify-content:center;gap:14px;z-index:5;pointer-events:none}
.iv-opt{pointer-events:auto;position:relative;min-width:98px;height:52px;padding:0 14px;font:700 26px/1 'Galmuri Display','Galmuri11','Malgun Gothic',sans-serif;color:#1d2233;background:#f7f0dc;border:3px solid #1d2233;box-shadow:inset 3px 3px 0 #fffaf0,inset -3px -3px 0 #d8cdb0,0 5px 0 #1d2233;cursor:pointer;transition:transform .06s,box-shadow .06s}
.iv-opt small{font-size:14px;margin-left:2px}
.iv-opt:hover{transform:translateY(-3px);box-shadow:inset 3px 3px 0 #fffaf0,inset -3px -3px 0 #d8cdb0,0 8px 0 #1d2233;background:#fff7e2}
.iv-opt:active{transform:translateY(4px);box-shadow:inset 3px 3px 0 #fffaf0,inset -3px -3px 0 #d8cdb0,0 1px 0 #1d2233}
.iv-opt:focus-visible{outline:3px solid #7fd6ff;outline-offset:3px}
.iv-opt[disabled]{cursor:default;transform:none}
.iv-opt.dim{opacity:.45}
.iv-opt.ok{background:#4caf62;color:#fff;box-shadow:inset 3px 3px 0 #7fd68f,inset -3px -3px 0 #2e7d42,0 5px 0 #1d2233;opacity:1}
.iv-opt.ng{background:#e05a4f;color:#fff;box-shadow:inset 3px 3px 0 #ff8a7f,inset -3px -3px 0 #a8362d,0 5px 0 #1d2233;opacity:1;animation:ivShake .36s steps(6)}
.iv-opt.ans{opacity:1;outline:3px dashed #4caf62;outline-offset:3px}
.iv-opt i{position:absolute;right:-12px;top:-14px;width:28px;height:28px;font-style:normal;font-size:17px;line-height:22px;text-align:center;color:#fff;border:3px solid #1d2233}
.iv-opt.ok i{background:#2e7d42}.iv-opt.ng i{background:#a8362d}
.iv-sp{position:absolute;width:6px;height:6px;background:#ffd54a;box-shadow:0 0 0 1px #8a6200;pointer-events:none;animation:ivSp .7s steps(7) forwards}
@keyframes ivSp{0%{transform:translate(0,0) scale(1.4);opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(.3);opacity:0}}
@keyframes ivShake{0%,100%{transform:none}20%{transform:translateX(-5px)}40%{transform:translateX(5px)}60%{transform:translateX(-3px)}80%{transform:translateX(3px)}}
.iv-ctl{position:absolute;left:10px;bottom:80px;display:flex;flex-wrap:wrap;width:318px;gap:4px;z-index:5;background:rgba(18,22,36,.78);padding:4px;box-shadow:0 0 0 2px #0d1120}
.iv-ctl button{height:28px;padding:0 8px;font:700 12px/1 'Galmuri Display','Galmuri11','Malgun Gothic',sans-serif;color:#1d2233;background:#f7f0dc;border:2px solid #0d1120;box-shadow:inset 2px 2px 0 #fffaf0,0 2px 0 #0d1120;cursor:pointer;white-space:nowrap}
.iv-ctl button:hover{background:#fff7e2;transform:translateY(-1px)}
.iv-ctl button:active{transform:translateY(2px);box-shadow:inset 2px 2px 0 #fffaf0,0 0 0 #0d1120}
.iv-ctl button.off{background:#ffd54a}
.iv-ctl button[disabled]{opacity:.45;cursor:default;transform:none}
.iv-hint{flex:0 0 100%;font-size:11px;color:#c9d6f2;padding:1px 2px 0;pointer-events:none}
.iv-rot{position:absolute;right:12px;bottom:80px;font-size:11px;color:#fff;background:rgba(18,22,36,.78);padding:5px 8px;box-shadow:0 0 0 2px #0d1120;z-index:5;pointer-events:none;white-space:nowrap}
.iv-rot b{color:#7dff8a}.iv-rot.man b{color:#ffd54a}.iv-rot.off b{color:#ff9a8a}
.iv-num{position:absolute;left:0;top:0;width:26px;height:26px;margin:-13px 0 0 -13px;font:700 14px/20px 'Galmuri Display','Galmuri11','Malgun Gothic',sans-serif;text-align:center;color:#1d2233;background:#ffe27a;border:3px solid #1d2233;box-shadow:2px 2px 0 rgba(0,0,0,.45);z-index:6;pointer-events:none;animation:ivPop .22s steps(4)}
.iv-num.last{background:#7dff8a}
@keyframes ivPop{0%{transform:scale(1.8)}100%{transform:none}}
.iv-cnt{position:absolute;left:0;right:0;top:56px;text-align:center;z-index:6;pointer-events:none;opacity:0}
.iv-cnt.on{opacity:1}
.iv-cnt b{display:inline-block;min-width:150px;padding:4px 14px;font-size:24px;color:#ffe27a;background:rgba(18,22,36,.86);box-shadow:0 0 0 3px #0d1120;text-shadow:2px 2px 0 #000}
.iv-cnt b.fin{color:#7dff8a;animation:ivPop .3s steps(4)}
.iv-big{position:absolute;left:0;right:0;top:366px;text-align:center;z-index:7;pointer-events:none;animation:ivBig .45s steps(5)}
.iv-big b{display:block;font-size:34px;color:#fff;text-shadow:3px 3px 0 #000,-2px -2px 0 #000,2px -2px 0 #000,-2px 2px 0 #000}
.iv-big.ok b{color:#7dff8a}.iv-big.ng b{color:#ff6b6b}
.iv-big div{display:inline-block;margin-top:8px;font-size:15px;color:#fff;background:rgba(18,22,36,.86);padding:5px 12px;box-shadow:0 0 0 2px #0d1120}
@keyframes ivBig{0%{transform:scale(1.6);opacity:0}100%{transform:none;opacity:1}}
.iv-stamp{position:absolute;right:26px;top:118px;z-index:7;pointer-events:none;padding:8px 14px;font-size:22px;font-weight:700;border:4px solid currentColor;transform:rotate(-8deg);background:rgba(255,250,240,.9);text-align:center;animation:ivStamp .32s steps(4)}
.iv-stamp.ok{color:#2e7d42}.iv-stamp.ng{color:#c62828}
.iv-stamp small{display:block;font-size:11px;letter-spacing:2px}
@keyframes ivStamp{0%{transform:rotate(-8deg) scale(2.2);opacity:0}100%{transform:rotate(-8deg);opacity:1}}
`;
