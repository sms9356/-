/* 퇴근길 비상계단 v7.0 — 화면(클래스는 모두 sr- 접두사) */
const STAIRS_CSS = `
.sr{position:absolute;inset:0;overflow:hidden;background:#141826;font-family:'Galmuri Display','Galmuri11','Malgun Gothic',sans-serif;color:#1d2233;user-select:none;-webkit-user-select:none;touch-action:manipulation}
.sr *{box-sizing:border-box}
.sr canvas{image-rendering:pixelated;image-rendering:crisp-edges;display:block}
.sr-px{box-shadow:0 0 0 2px #0d1120,inset 2px 2px 0 rgba(255,255,255,.45),inset -2px -2px 0 rgba(0,0,0,.25)}
.sr-top{position:absolute;left:0;top:0;width:852px;height:46px;background:#1b2440;border-bottom:2px solid #0d1222;display:flex;align-items:center;gap:10px;padding:0 12px;color:#fff;z-index:4}
.sr-logo{font-size:12px;line-height:1.15;white-space:nowrap;padding-right:10px;border-right:2px solid #34416a}
.sr-logo b{display:block;color:#fff;font-size:13px}.sr-logo span{display:block;color:#7fd6ff}
.sr-mis{flex:1;text-align:center;min-width:0}
.sr-mis b{display:block;font-size:17px;color:#ffe27a;text-shadow:2px 2px 0 #000;white-space:nowrap}
.sr-mis b small{font-size:11px;color:#9fb6e6;margin-left:6px;letter-spacing:1px}
.sr-mis span{display:block;font-size:12px;color:#c9d6f2;margin-top:2px;white-space:nowrap}
.sr-tag{font-size:11px;color:#1b2440;background:#ffd54a;padding:3px 7px;white-space:nowrap}
.sr-side{position:absolute;top:52px;height:414px;background:#f3ecdc;padding:7px 7px;font-size:12px;line-height:1.3;z-index:3}
.sr-side.l{left:6px;width:116px}.sr-side.r{left:734px;width:112px}
.sr-side h5{margin:0 0 3px;font-size:12px;color:#b23a3a;border-bottom:2px solid #1d2233;padding-bottom:2px}
.sr-face{display:flex;gap:6px;align-items:center;margin-bottom:5px}
.sr-face canvas{width:40px;height:40px;background:#cfe3f7;box-shadow:0 0 0 2px #1d2233}
.sr-face div{font-size:11px;line-height:1.25}.sr-face b{display:block;font-size:13px}
.sr-fl{display:flex;align-items:baseline;justify-content:space-between;margin:2px 0 1px}
.sr-fl b{font-size:26px;color:#1d2233;line-height:1}.sr-fl span{font-size:11px;color:#5a6075}
.sr-fst{font-size:12px;font-weight:700;color:#2e7d32;margin-bottom:4px;min-height:16px}
.sr-gauge{width:102px;height:236px;margin:0 auto}
.sr-rem{margin-top:6px;text-align:center;font-size:12px;background:#1d2233;color:#fff;padding:4px 2px}
.sr-rem b{font-size:18px;color:#ffd54a;margin:0 2px}
.sr-time{font-size:26px;font-weight:700;text-align:center;margin:1px 0 3px}
.sr-time.warn{color:#c62828}
.sr-tbar{height:8px;background:#d9d1bf;box-shadow:0 0 0 2px #1d2233;margin-bottom:9px}
.sr-tbar i{display:block;height:100%;background:#4caf62;transform-origin:left}
.sr-time.warn+.sr-tbar i{background:#e53935}
.sr-cb{text-align:center;background:#1d2233;color:#fff;padding:4px 2px 5px;margin-bottom:9px}
.sr-cb small{display:block;font-size:10px;color:#9fb6e6;letter-spacing:2px}
.sr-cb b{display:block;font-size:24px;color:#ffd54a;line-height:1.1}
.sr-cb.pop b{animation:srPop .3s steps(4)}
@keyframes srPop{0%{transform:scale(1.6)}100%{transform:none}}
.sr-exit{display:block;margin:0 auto 8px;width:96px;height:40px}
.sr-st{font-size:13px;font-weight:700;text-align:center;padding:6px 2px;background:#1d2233;color:#7dff8a;margin-bottom:8px}
.sr-st.warn{color:#ff6b6b}.sr-st.run{color:#ffd54a}
.sr-side dl{margin:0}.sr-side dt{color:#5a6075;font-size:11px}.sr-side dd{margin:0 0 4px;font-weight:700;font-size:12px}
.sr-play{position:absolute;left:128px;top:52px;width:600px;height:414px;overflow:hidden;cursor:pointer;z-index:2;box-shadow:0 0 0 2px #0d1120}
.sr-play canvas{position:absolute;left:0;top:0;width:600px;height:414px}
.sr-half{position:absolute;top:0;bottom:0;width:50%;pointer-events:none;opacity:0;transition:opacity .08s}
.sr-half.l{left:0;background:linear-gradient(90deg,rgba(255,255,255,.18),transparent)}.sr-half.r{right:0;background:linear-gradient(270deg,rgba(255,255,255,.18),transparent)}
.sr-half.on{opacity:1}
.sr-combo{position:absolute;left:0;right:0;top:20px;text-align:center;font-size:26px;font-weight:700;color:#ffe27a;text-shadow:3px 3px 0 #000,-1px -1px 0 #000;pointer-events:none;opacity:0}
.sr-combo.on{animation:srCb 1.1s steps(11) forwards}
.sr-combo small{display:block;font-size:13px;color:#fff;letter-spacing:2px}
@keyframes srCb{0%{opacity:1;transform:scale(1.7)}15%{opacity:1;transform:scale(1)}80%{opacity:1}100%{opacity:0;transform:translateY(-14px)}}
.sr-bub{position:absolute;left:0;top:0;background:#fffdf8;color:#1d2233;font-size:12px;font-weight:700;padding:5px 9px;white-space:nowrap;box-shadow:0 0 0 2px #1d2233,3px 3px 0 rgba(0,0,0,.35);pointer-events:none;opacity:0;transform-origin:50% 100%}
.sr-bub::after{content:"";position:absolute;left:calc(50% - 5px);bottom:-8px;border:5px solid transparent;border-top:5px solid #1d2233}
.sr-bub.on{opacity:1}
.sr-flash{position:absolute;inset:0;background:#e53935;opacity:0;pointer-events:none}
.sr-flash.on{animation:srFl .45s steps(5) forwards}
@keyframes srFl{0%{opacity:.55}100%{opacity:0}}
.sr-big{position:absolute;left:0;right:0;top:226px;text-align:center;pointer-events:none;z-index:3}
.sr-big b{display:inline-block;font-size:34px;padding:6px 20px;color:#fff;text-shadow:3px 3px 0 #000;background:rgba(20,24,38,.72);box-shadow:0 0 0 3px #0d1120}
.sr-big.ng b{color:#ff6b6b}.sr-big.ok b{color:#7dff8a}
.sr-big div{margin-top:8px;font-size:15px;color:#fff;text-shadow:2px 2px 0 #000}
.sr-big div+div{margin-top:4px;font-size:13px;color:#ffe27a}
.sr-big.pop{animation:srIn .35s steps(5)}
@keyframes srIn{0%{transform:scale(.4)}100%{transform:none}}
.sr-stamp{position:absolute;left:24px;top:262px;width:130px;height:130px;border:5px solid #e53935;border-radius:50%;color:#e53935;font-size:22px;font-weight:700;display:flex;flex-direction:column;align-items:center;justify-content:center;transform:rotate(-14deg);background:rgba(255,253,248,.85);pointer-events:none;animation:srSt .3s steps(4);z-index:3}
.sr-stamp small{font-size:11px;letter-spacing:1px}
@keyframes srSt{0%{transform:rotate(-14deg) scale(2.4);opacity:0}100%{transform:rotate(-14deg) scale(1);opacity:1}}
.sr-card{position:absolute;left:170px;top:322px;width:260px;padding:8px;background:#fffdf8;box-shadow:0 0 0 2px #1d2233,4px 4px 0 rgba(0,0,0,.4);display:flex;gap:8px;align-items:center;font-size:12px;line-height:1.4;pointer-events:none;z-index:3}
.sr-card canvas{position:static;width:48px;height:72px;flex:none}
.sr-card b{display:block;font-size:14px;color:#c62828}
.sr-bot{position:absolute;left:128px;top:472px;width:600px;height:70px;display:flex;align-items:center;justify-content:space-between;z-index:3}
.sr-btn{width:220px;height:62px;border:0;background:#6a4fd8;color:#fff;font:inherit;font-size:30px;font-weight:700;cursor:pointer;text-shadow:2px 2px 0 #2b1d6e;display:flex;align-items:center;justify-content:center;gap:10px;touch-action:none}
.sr-btn small{font-size:12px;font-weight:400;color:#e2dbff}
.sr-btn:hover{background:#7b61e6}.sr-btn.on,.sr-btn:active{transform:translateY(3px);background:#5940c0}
.sr-mid{text-align:center;font-size:12px;color:#fffdf8;line-height:1.45;text-shadow:1px 1px 0 #000}
.sr-mid kbd{display:inline-block;font:inherit;background:#f3ecdc;color:#1d2233;padding:0 6px;margin:1px;box-shadow:0 0 0 2px #1d2233,inset 0 -2px 0 #b9ae98}
.sr-side.l .sr-bl,.sr-side.r .sr-bl{position:absolute;left:0;right:0;bottom:-76px;height:70px;background:#f3ecdc;box-shadow:0 0 0 2px #0d1120;display:flex;align-items:center;justify-content:center;font-size:11px;text-align:center;padding:4px;line-height:1.35}
`;
