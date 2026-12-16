const PARA_CSS = `
.pc{position:absolute;inset:0;overflow:hidden;background:#171329;font-family:'Galmuri Display','Galmuri11','Malgun Gothic',sans-serif;color:#1d1830;user-select:none;-webkit-user-select:none;touch-action:none}
.pc *{box-sizing:border-box}
.pc canvas{image-rendering:pixelated;image-rendering:crisp-edges;display:block}
.pc-px{box-shadow:0 0 0 2px #0e0b1c,inset 2px 2px 0 rgba(255,255,255,.45),inset -2px -2px 0 rgba(0,0,0,.25)}
.pc-top{position:absolute;left:0;top:0;width:852px;height:46px;background:#2a2148;border-bottom:2px solid #120e24;display:flex;align-items:center;gap:10px;padding:0 12px;color:#fff;z-index:4}
.pc-logo{font-size:12px;line-height:1.15;white-space:nowrap;padding-right:10px;border-right:2px solid #4a3d78}
.pc-logo b{display:block;color:#fff;font-size:13px}.pc-logo span{display:block;color:#ffd34d}
.pc-mis{flex:1;text-align:center;min-width:0}
.pc-mis b{display:block;font-size:17px;color:#ffe27a;text-shadow:2px 2px 0 #000;white-space:nowrap}
.pc-mis b small{font-size:11px;color:#c7b8f2;margin-left:6px;letter-spacing:1px}
.pc-mis span{display:block;font-size:12px;color:#dcd2f6;margin-top:2px;white-space:nowrap}
.pc-tag{font-size:11px;color:#2a2148;background:#ffd34d;padding:3px 7px;white-space:nowrap}
.pc-side{position:absolute;top:52px;height:386px;background:#f4eedf;padding:7px;font-size:12px;line-height:1.3;z-index:3}
.pc-side.l{left:6px;width:116px}.pc-side.r{left:734px;width:112px}
.pc-side h5{margin:0 0 3px;font-size:12px;color:#b23a3a;border-bottom:2px solid #1d1830;padding-bottom:2px}
.pc-face{display:flex;gap:6px;align-items:center;margin-bottom:6px}
.pc-face canvas{width:40px;height:40px;background:#d7cdf2;box-shadow:0 0 0 2px #1d1830}
.pc-face div{font-size:11px;line-height:1.25}.pc-face b{display:block;font-size:13px}
.pc-plq{background:#1d1830;color:#fff;text-align:center;padding:5px 2px 6px;margin-bottom:6px}
.pc-plq small{display:block;font-size:10px;color:#c7b8f2;letter-spacing:1px}
.pc-plq b{display:block;font-size:22px;color:#ffd34d;line-height:1.15}
.pc-plq.low b{color:#7dff8a}
.pc-gauge{width:102px;height:206px;margin:0 auto}
.pc-time{font-size:26px;font-weight:700;text-align:center;margin:1px 0 3px}
.pc-time.warn{color:#c62828}
.pc-tbar{height:8px;background:#ddd4c0;box-shadow:0 0 0 2px #1d1830;margin-bottom:9px}
.pc-tbar i{display:block;height:100%;background:#4caf62;transform-origin:left}
.pc-time.warn+.pc-tbar i{background:#e53935}
.pc-st{font-size:13px;font-weight:700;text-align:center;padding:6px 2px;background:#1d1830;color:#7dff8a;margin-bottom:8px}
.pc-st.warn{color:#ff6b6b}.pc-st.run{color:#ffd34d}
.pc-ev{font-size:11px;text-align:center;padding:5px 2px;margin-bottom:8px;background:#e9e1cc;color:#6a6080;min-height:40px;display:flex;flex-direction:column;justify-content:center}
.pc-ev b{font-size:13px;color:#1d1830}
.pc-ev.on{background:#ffd34d;color:#1d1830;animation:pcBlink .5s steps(2) infinite}
.pc-ev.act{background:#3f7be0;color:#fff}.pc-ev.act b{color:#fff}
@keyframes pcBlink{50%{background:#ffb02e}}
.pc-chute{display:block;margin:0 auto 6px;width:96px;height:48px;background:#2a2148;box-shadow:0 0 0 2px #1d1830}
.pc-side dl{margin:0}.pc-side dt{color:#6a6080;font-size:11px}.pc-side dd{margin:0 0 4px;font-weight:700;font-size:12px}
.pc-play{position:absolute;left:128px;top:52px;width:600px;height:386px;overflow:hidden;z-index:2;box-shadow:0 0 0 2px #0e0b1c;cursor:pointer}
.pc-play canvas{position:absolute;left:0;top:0;width:600px;height:386px}
.pc-half{position:absolute;top:0;bottom:0;width:50%;pointer-events:none;opacity:0;transition:opacity .08s}
.pc-half.l{left:0;background:linear-gradient(90deg,rgba(255,255,255,.2),transparent)}.pc-half.r{right:0;background:linear-gradient(270deg,rgba(255,255,255,.2),transparent)}
.pc-half.on{opacity:1}
.pc-edge{position:absolute;top:0;bottom:0;width:26px;pointer-events:none;opacity:0}
.pc-edge.l{left:0;background:linear-gradient(90deg,rgba(255,196,46,.55),transparent)}.pc-edge.r{right:0;background:linear-gradient(270deg,rgba(255,196,46,.55),transparent)}
.pc-edge.on{opacity:1;animation:pcEdge .4s steps(2) infinite}
@keyframes pcEdge{50%{opacity:.4}}
.pc-warn{position:absolute;left:0;right:0;top:12px;text-align:center;pointer-events:none;opacity:0}
.pc-warn b{display:inline-block;font-size:16px;color:#1d1830;background:#ffd34d;padding:4px 12px;box-shadow:0 0 0 2px #1d1830,3px 3px 0 rgba(0,0,0,.4)}
.pc-warn.on{opacity:1;animation:pcWarn .3s steps(3)}
@keyframes pcWarn{0%{transform:translateY(-10px)}100%{transform:none}}
.pc-bub{position:absolute;left:0;top:0;background:#fffdf8;color:#1d1830;font-size:12px;font-weight:700;padding:5px 9px;white-space:nowrap;box-shadow:0 0 0 2px #1d1830,3px 3px 0 rgba(0,0,0,.35);pointer-events:none;opacity:0}
.pc-bub::after{content:"";position:absolute;top:calc(50% - 5px);border:5px solid transparent}
.pc-bub.lt::after{right:-10px;border-left:5px solid #1d1830}.pc-bub.rt::after{left:-10px;border-right:5px solid #1d1830}
.pc-bub.on{opacity:1}
.pc-flash{position:absolute;inset:0;background:#e53935;opacity:0;pointer-events:none}
.pc-flash.on{animation:pcFl .45s steps(5) forwards}
@keyframes pcFl{0%{opacity:.5}100%{opacity:0}}
.pc-big{position:absolute;left:0;right:0;top:236px;text-align:center;pointer-events:none;z-index:3}
.pc-big b{display:inline-block;font-size:32px;padding:6px 20px;color:#fff;text-shadow:3px 3px 0 #000;background:rgba(23,19,41,.76);box-shadow:0 0 0 3px #0e0b1c}
.pc-big.ng b{color:#ff6b6b}.pc-big.ok{top:60px}.pc-big.ok b{color:#7dff8a}.pc-big.go b{color:#ffe27a;font-size:26px}
.pc-big div{margin-top:8px;font-size:15px;color:#fff;text-shadow:2px 2px 0 #000}
.pc-big div+div{margin-top:4px;font-size:13px;color:#ffe27a}
.pc-big.pop{animation:pcIn .35s steps(5)}
@keyframes pcIn{0%{transform:scale(.4)}100%{transform:none}}
.pc-stamp{position:absolute;left:24px;top:30px;width:124px;height:124px;border:5px solid #e53935;border-radius:50%;color:#e53935;font-size:21px;font-weight:700;display:flex;flex-direction:column;align-items:center;justify-content:center;transform:rotate(-14deg);background:rgba(255,253,248,.88);pointer-events:none;animation:pcSt .3s steps(4);z-index:3}
.pc-stamp small{font-size:11px;letter-spacing:1px}
@keyframes pcSt{0%{transform:rotate(-14deg) scale(2.4);opacity:0}100%{transform:rotate(-14deg) scale(1);opacity:1}}
.pc-bot{position:absolute;left:128px;top:446px;width:600px;height:96px;display:flex;align-items:center;justify-content:space-between;z-index:3}
.pc-btn{width:210px;height:78px;border:0;background:#6a4fd8;color:#fff;font:inherit;font-size:30px;font-weight:700;cursor:pointer;text-shadow:2px 2px 0 #2b1d6e;display:flex;align-items:center;justify-content:center;gap:10px;touch-action:none}
.pc-btn small{font-size:12px;font-weight:400;color:#e2dbff}
.pc-btn:hover{background:#7b61e6}.pc-btn.on{transform:translateY(3px);background:#5940c0}
.pc-mid{text-align:center;font-size:12px;color:#fffdf8;line-height:1.5;text-shadow:1px 1px 0 #000}
.pc-mid kbd{display:inline-block;font:inherit;background:#f4eedf;color:#1d1830;padding:0 6px;margin:1px;box-shadow:0 0 0 2px #1d1830,inset 0 -2px 0 #b9ae98}
.pc-bl{position:absolute;left:6px;top:446px;width:116px;height:96px;background:#f4eedf;z-index:3;padding:6px;font-size:11px;line-height:1.35;text-align:center;display:flex;flex-direction:column;justify-content:center}
.pc-bl.r{left:734px;width:112px}
.pc-bl b{font-size:12px;color:#b23a3a}
`;
