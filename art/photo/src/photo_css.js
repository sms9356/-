/* 워크숍 단체사진 v6.9 — 카메라 뷰파인더 화면(클래스는 모두 gp- 접두사) */
const PHOTO_CSS = `
.gp{position:absolute;inset:0;overflow:hidden;font-family:'Galmuri Display','Malgun Gothic',sans-serif;color:#1d2233;user-select:none;-webkit-user-select:none;touch-action:manipulation}
.gp *{box-sizing:border-box}
.gp canvas{image-rendering:pixelated;image-rendering:crisp-edges}
.gp-bg{position:absolute;left:0;top:0;width:852px;height:548px}
.gp-ch{position:absolute;left:0;top:0;width:852px;height:549px}
.gp-px{box-shadow:0 0 0 2px #141826,inset 2px 2px 0 rgba(255,255,255,.5),inset -2px -2px 0 rgba(0,0,0,.25)}
.gp-hole{position:absolute;left:96px;top:54px;width:660px;height:390px;box-shadow:0 0 0 900px rgba(14,16,26,.6);pointer-events:none;z-index:1}
.gp-top{position:absolute;left:0;top:0;width:852px;height:48px;background:#1b2440;border-bottom:2px solid #0d1222;display:flex;align-items:center;gap:10px;padding:0 12px;color:#fff;z-index:3}
.gp-logo{font-size:12px;line-height:1.15;color:#cfe0ff;white-space:nowrap}
.gp-logo b{display:block;color:#fff;font-size:13px}
.gp-logo span{display:block;color:#ffd54a}
.gp-mis{flex:1;text-align:center;min-width:0}
.gp-mis b{display:block;font-size:18px;color:#ffe27a;text-shadow:2px 2px 0 #000;white-space:nowrap}
.gp-mis span{display:block;font-size:12px;color:#c9d6f2;margin-top:3px;white-space:nowrap}
.gp-logo2{width:70px}
.gp-vf{position:absolute;left:96px;top:54px;width:660px;height:390px;cursor:crosshair;z-index:2}
.gp-vf::before{content:"";position:absolute;inset:-4px;box-shadow:0 0 0 4px #141826;pointer-events:none}
.gp-cor{position:absolute;width:30px;height:30px;border:0 solid #fffdf8;pointer-events:none;filter:drop-shadow(2px 2px 0 rgba(0,0,0,.5))}
.gp-cor.a{left:12px;top:12px;border-left-width:4px;border-top-width:4px}.gp-cor.b{right:12px;top:12px;border-right-width:4px;border-top-width:4px}
.gp-cor.c{left:12px;bottom:12px;border-left-width:4px;border-bottom-width:4px}.gp-cor.d{right:12px;bottom:12px;border-right-width:4px;border-bottom-width:4px}
.gp-hud{position:absolute;left:18px;right:18px;top:14px;display:flex;justify-content:space-between;align-items:flex-start;font-size:13px;color:#fffdf8;text-shadow:2px 2px 0 #000;pointer-events:none}
.gp-hud i{font-style:normal;display:inline-flex;align-items:center;gap:6px;padding-left:24px}
.gp-rec{width:10px;height:10px;background:#e53935;display:inline-block}
.gp-bat{display:inline-block;width:26px;height:12px;border:2px solid #fffdf8;position:relative;vertical-align:-1px}
.gp-bat::before{content:"";position:absolute;left:1px;top:1px;bottom:1px;width:16px;background:#7dff8a}
.gp-bat::after{content:"";position:absolute;right:-5px;top:2px;width:3px;height:4px;background:#fffdf8}
.gp-state{position:absolute;left:0;right:0;bottom:16px;text-align:center;font-size:15px;color:#fffdf8;text-shadow:2px 2px 0 #000;pointer-events:none;letter-spacing:1px}
.gp-state.wait{color:#ffd54a}
.gp-flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}
.gp-flash.on{animation:gpFl .32s steps(4) forwards}
@keyframes gpFl{0%{opacity:1}100%{opacity:0}}
.gp-side{position:absolute;top:54px;width:84px;height:390px;background:#f3ecdc;padding:8px 7px;font-size:12px;line-height:1.35;z-index:3}
.gp-side.l{left:6px}.gp-side.r{left:762px}
.gp-side h5{margin:0 0 4px;font-size:12px;color:#b23a3a;border-bottom:2px solid #1d2233;padding-bottom:2px}
.gp-side p{margin:0 0 8px}
.gp-side dl{margin:0 0 8px}.gp-side dt{color:#5a6075;font-size:11px}.gp-side dd{margin:0 0 5px;font-weight:700}
.gp-time{font-size:24px;font-weight:700;text-align:center;color:#1d2233;margin:2px 0 4px}
.gp-time.warn{color:#c62828}
.gp-tbar{height:8px;background:#d9d1bf;box-shadow:0 0 0 2px #1d2233;margin-bottom:10px}
.gp-tbar i{display:block;height:100%;background:#4caf62;transform-origin:left}
.gp-time.warn+.gp-tbar i{background:#e53935}
.gp-st{font-size:13px;font-weight:700;text-align:center;padding:6px 2px;background:#1d2233;color:#7dff8a;margin-top:6px}
.gp-st.wait{color:#ffd54a}.gp-st.bad{color:#ff6b6b}
.gp-bot{position:absolute;left:96px;top:458px;width:660px;height:82px;display:flex;align-items:center;gap:14px;z-index:3}
.gp-shut{width:150px;height:70px;border:0;background:#e53935;color:#fff;font:inherit;font-size:17px;font-weight:700;cursor:pointer;text-shadow:2px 2px 0 #7a1010}
.gp-shut:hover{background:#ff5248}.gp-shut:active{transform:translateY(2px)}
.gp-shut:disabled{background:#8a8f99;cursor:default;text-shadow:none}
.gp-shut small{display:block;font-size:11px;font-weight:400;margin-top:2px}
.gp-key{font-size:12px;color:#fffdf8;text-shadow:1px 1px 0 #000;line-height:1.4;width:120px}
.gp-key kbd{display:inline-block;font:inherit;background:#f3ecdc;color:#1d2233;padding:1px 8px;box-shadow:0 0 0 2px #1d2233,inset 0 -2px 0 #b9ae98}
.gp-slots{flex:1;display:flex;gap:12px;justify-content:flex-end}
.gp-slot{width:116px;height:80px;background:#f3ecdc;padding:4px 4px 12px;position:relative}
.gp-slot canvas{width:108px;height:64px;display:block;background:#3a3f4d}
.gp-slot span{position:absolute;left:0;right:0;bottom:0;font-size:10px;text-align:center;color:#5a6075}
.gp-slot.on{animation:gpIn .35s steps(5)}
.gp-slot.off{opacity:.35}
@keyframes gpIn{0%{transform:translateY(-40px) scale(1.3)}100%{transform:none}}
.gp-res{position:absolute;inset:0;z-index:8;background:rgba(10,12,20,.72);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}
.gp-res .ph{display:flex;gap:16px}
.gp-print{background:#fffdf8;padding:8px 8px 22px;box-shadow:0 0 0 2px #141826,6px 6px 0 rgba(0,0,0,.4);position:relative}
.gp-print canvas{display:block}
.gp-print span{position:absolute;left:0;right:0;bottom:4px;text-align:center;font-size:11px;color:#5a6075}
.gp-print.bad{transform:rotate(-1.5deg)}
.gp-msg{background:#fffdf8;padding:10px 16px;max-width:680px;text-align:center;font-size:14px;line-height:1.5;box-shadow:0 0 0 2px #141826}
.gp-msg b{display:block;font-size:20px;margin-bottom:2px}
.gp-msg.ok b{color:#2e7d32}.gp-msg.ng b{color:#c62828}
`;
