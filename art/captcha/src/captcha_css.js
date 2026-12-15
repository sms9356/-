/* ==== 보안 인증(captcha) v6.6 화면 스타일 — 모든 클래스 cp- 접두사 ==== */
const CAPTCHA_CSS = `
.cp-root{position:absolute;inset:0;display:flex;flex-direction:column;overflow:hidden;font-family:'IBM Plex Sans KR','Malgun Gothic',sans-serif;color:#e6eefb;
  background:radial-gradient(120% 90% at 50% 0%,#1d3a66 0%,#10203d 46%,#0a1428 100%);user-select:none;-webkit-user-select:none;touch-action:manipulation}
.cp-root *{box-sizing:border-box}
.cp-root:before{content:'';position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(255,255,255,.025) 0 1px,transparent 1px 3px);z-index:0}
.cp-top{position:relative;z-index:1;height:46px;flex:none;display:flex;align-items:center;gap:10px;padding:0 12px;background:linear-gradient(#173158,#112645);border-bottom:1px solid #2d5d9c}
.cp-logo{display:flex;align-items:center;gap:7px;min-width:170px}
.cp-logo i{width:26px;height:26px;border-radius:6px;background:linear-gradient(135deg,#3fa2ff,#1c5fc7);display:grid;place-items:center;font:800 11px/1 'IBM Plex Sans KR',sans-serif;color:#fff;font-style:normal;box-shadow:0 0 10px rgba(63,162,255,.5)}
.cp-logo b{display:block;font-size:12.5px;color:#fff;letter-spacing:-.2px}
.cp-logo small{display:block;font-size:10.5px;color:#8fb2e3}
.cp-title{flex:1;text-align:center;line-height:1.15}
.cp-title b{display:block;font-size:17px;color:#fff;letter-spacing:-.3px;text-shadow:0 0 12px rgba(80,170,255,.55)}
.cp-title small{display:block;font-size:11.5px;color:#9cc0f0}
.cp-help{min-width:170px;display:flex;justify-content:flex-end;gap:6px}
.cp-ib{height:26px;padding:0 9px;border-radius:6px;border:1px solid #3b6eb0;background:#16335c;color:#cfe2ff;font:600 11.5px 'IBM Plex Sans KR',sans-serif;cursor:pointer}
.cp-ib:hover{background:#1f4479}
.cp-body{position:relative;z-index:1;flex:1;min-height:0;display:grid;grid-template-columns:150px 1fr 140px;gap:10px;padding:10px}
.cp-pn{background:rgba(10,24,48,.78);border:1px solid #284e85;border-radius:10px;padding:10px 10px;display:flex;flex-direction:column;gap:7px;min-height:0;box-shadow:inset 0 0 18px rgba(40,110,220,.12)}
.cp-pn h4{margin:0;font-size:12px;color:#7fb4ff;letter-spacing:.3px;border-bottom:1px solid #284e85;padding-bottom:5px}
.cp-kv{font-size:11px;color:#8fb2e3;line-height:1.25}
.cp-kv b{display:block;font-size:13px;color:#fff;font-weight:700;word-break:keep-all}
.cp-kv b.cp-tg{color:#ffd166}
.cp-steps{display:flex;gap:5px;margin-top:2px}
.cp-steps i{flex:1;height:22px;border-radius:5px;border:1px solid #2c5a95;background:#0d1d38;display:grid;place-items:center;font:700 11px/1 'IBM Plex Sans KR',sans-serif;color:#6f8fbd;font-style:normal;transition:all .3s}
.cp-steps i.on{border-color:#4aa3ff;color:#fff;background:#1a4a86;box-shadow:0 0 8px rgba(74,163,255,.6)}
.cp-steps i.ok{border-color:#2fbf71;background:#155c3a;color:#d6ffe6}
.cp-mid{display:flex;flex-direction:column;align-items:center;min-height:0;gap:8px}
.cp-ask{width:100%;max-width:420px;flex:none;border-radius:8px;padding:7px 12px;background:linear-gradient(90deg,#1f6fd6,#1a59b5);box-shadow:0 2px 0 #0f3b7a,0 0 14px rgba(40,130,255,.35);color:#fff;line-height:1.2}
.cp-ask small{display:block;font-size:11px;color:#cfe3ff}
.cp-ask b{display:block;font-size:16px;letter-spacing:-.3px}
.cp-ask b em{font-style:normal;color:#ffe08a}
.cp-q{position:relative;flex:none;width:378px;height:378px}
.cp-btns{flex:none;display:flex;gap:10px}
.cp-bt{height:36px;min-width:120px;padding:0 16px;border-radius:8px;border:0;font:700 14px 'IBM Plex Sans KR',sans-serif;cursor:pointer;transition:transform .08s,filter .15s}
.cp-bt:active{transform:translateY(1px)}
.cp-bt.go{background:linear-gradient(#3aa0ff,#1e6fdc);color:#fff;box-shadow:0 3px 0 #0f4a9a,0 0 12px rgba(58,160,255,.4)}
.cp-bt.re{background:#203a63;color:#cfe2ff;border:1px solid #3c6aa8}
.cp-bt:disabled{filter:grayscale(.7) brightness(.7);cursor:default}
.cp-grid{position:absolute;inset:0;display:grid;gap:5px}
.cp-grid.g3{grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr)}
.cp-t{position:relative;border:0;padding:0;border-radius:6px;overflow:hidden;background:#0b1730 center/cover no-repeat;cursor:pointer;outline:2px solid transparent;transition:transform .14s,outline-color .14s,box-shadow .14s;opacity:0;animation:cpIn .32s ease-out forwards}
.cp-t:after{content:'';position:absolute;inset:0;border-radius:6px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}
.cp-t.sel{transform:scale(.93);outline-color:#3fb0ff;box-shadow:0 0 0 3px rgba(63,176,255,.55),0 0 16px rgba(63,176,255,.9)}
.cp-t.sel:before{content:'✓';position:absolute;left:5px;top:5px;z-index:2;width:22px;height:22px;border-radius:50%;background:#1f8bff;color:#fff;font:800 14px/22px 'IBM Plex Sans KR',sans-serif;text-align:center;box-shadow:0 0 6px rgba(0,0,0,.4)}
.cp-t.hint{animation:cpHint .7s ease-in-out 4 alternate}
.cp-t.bad{box-shadow:0 0 0 3px rgba(255,70,70,.8),0 0 14px rgba(255,60,60,.9)}
.cp-t.good{box-shadow:0 0 0 3px rgba(60,220,130,.9),0 0 14px rgba(60,220,130,.9)}
.cp-split{position:absolute;inset:0;border-radius:6px;overflow:hidden;background:#0b1730 center/100% 100% no-repeat;opacity:0;animation:cpIn .4s ease-out forwards}
.cp-split .cp-c{position:absolute;border:0;padding:0;background:transparent;cursor:pointer;box-shadow:inset 0 0 0 1px rgba(255,255,255,.55);transition:background .14s,box-shadow .14s}
.cp-split .cp-c.sel{background:rgba(40,150,255,.32);box-shadow:inset 0 0 0 3px #3fb0ff,inset 0 0 18px rgba(63,176,255,.9)}
.cp-split .cp-c.sel:before{content:'✓';position:absolute;left:4px;top:4px;width:19px;height:19px;border-radius:50%;background:#1f8bff;color:#fff;font:800 12px/19px 'IBM Plex Sans KR',sans-serif;text-align:center}
.cp-split .cp-c.hint{animation:cpHint .7s ease-in-out 4 alternate}
.cp-split .cp-c.bad{background:rgba(255,60,60,.35)}
.cp-split .cp-c.good{background:rgba(60,220,130,.32)}
.cp-pz{position:absolute;inset:0;display:flex;gap:10px}
.cp-pzimg{position:relative;width:282px;height:282px;flex:none;align-self:center;border-radius:6px;overflow:hidden;background:#0b1730 center/100% 100% no-repeat;opacity:0;animation:cpIn .4s ease-out forwards;box-shadow:0 0 0 1px #2c5a95}
.cp-hole{position:absolute;background:rgba(6,12,24,.72);box-shadow:inset 0 0 10px #000;pointer-events:none}
.cp-hole.hint{animation:cpHole .6s ease-in-out 4 alternate}
.cp-tray{flex:1;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:8px;border-radius:8px;background:rgba(8,20,40,.6);border:1px dashed #2f5d99;padding:6px}
.cp-pc{position:relative;flex:none;cursor:grab;touch-action:none;filter:drop-shadow(0 3px 4px rgba(0,0,0,.55));transition:transform .18s;opacity:0;animation:cpIn .35s ease-out forwards}
.cp-pc.drag{cursor:grabbing;transition:none;z-index:9;filter:drop-shadow(0 8px 10px rgba(0,0,0,.6)) drop-shadow(0 0 6px rgba(63,176,255,.9))}
.cp-pc.pick{filter:drop-shadow(0 0 5px #3fb0ff) drop-shadow(0 0 9px rgba(63,176,255,.8))}
.cp-pc.hint{animation:cpHint .7s ease-in-out 4 alternate}
.cp-pc i{position:absolute;inset:0;background-repeat:no-repeat}
.cp-rot{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}
.cp-disc{position:relative;width:282px;height:282px;border-radius:50%;overflow:hidden;box-shadow:0 0 0 4px #1f4a86,0 0 0 6px #3fa2ff55,0 0 24px rgba(40,140,255,.45);opacity:0;animation:cpIn .4s ease-out forwards}
.cp-disc i{position:absolute;inset:0;background:#0b1730 center/cover no-repeat;transition:transform .32s cubic-bezier(.3,.7,.3,1)}
.cp-rbtn{display:flex;gap:16px}
.cp-rb{width:58px;height:40px;border-radius:20px;border:1px solid #3c6aa8;background:#1a3a68;color:#fff;font:800 20px/1 'IBM Plex Sans KR',sans-serif;cursor:pointer}
.cp-rb:active{transform:scale(.95)}
.cp-rhint{font-size:12px;color:#ffd166;height:16px}
.cp-tm{font:800 30px/1 'IBM Plex Mono',ui-monospace,Consolas,monospace;color:#fff;text-align:center;letter-spacing:1px;text-shadow:0 0 10px rgba(80,170,255,.6)}
.cp-tm.warn{color:#ff5252;text-shadow:0 0 12px rgba(255,60,60,.8);animation:cpBlink .5s steps(2) infinite}
.cp-tmbar{height:6px;border-radius:3px;background:#0b1a33;overflow:hidden}
.cp-tmbar i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#2fbf71,#3fa2ff);transform-origin:0 0;transition:transform .25s linear}
.cp-tmbar.warn i{background:linear-gradient(90deg,#ff4d4d,#ff8a3d)}
.cp-life{display:flex;gap:5px;justify-content:center}
.cp-life i{width:26px;height:22px;display:grid;place-items:center;border-radius:5px;background:#132a4f;border:1px solid #2c5a95;font-style:normal;font-size:13px;transition:all .3s}
.cp-life i.on{background:#3b1730;border-color:#ff6b8a;color:#ff6b8a;box-shadow:0 0 6px rgba(255,90,130,.5)}
.cp-life i.off{color:#3c5378}
.cp-hb{height:30px;border-radius:7px;border:1px solid #c8a13a;background:linear-gradient(#5a4614,#3d300d);color:#ffe08a;font:700 12px 'IBM Plex Sans KR',sans-serif;cursor:pointer}
.cp-hb:disabled{border-color:#3c5378;background:#132a4f;color:#5f7aa3;cursor:default}
.cp-prog{height:8px;border-radius:4px;background:#0b1a33;overflow:hidden}
.cp-prog i{display:block;height:100%;width:0;background:linear-gradient(90deg,#2fbf71,#7ef0b0);transition:width .5s}
.cp-bot{margin-top:auto;display:flex;flex-direction:column;align-items:center;gap:4px}
.cp-say{position:relative;font-size:11px;line-height:1.3;color:#0d1f3c;background:#e8f2ff;border-radius:8px;padding:5px 7px;min-height:30px;width:100%;text-align:center;word-break:keep-all}
.cp-say:after{content:'';position:absolute;left:50%;bottom:-6px;margin-left:-6px;border:6px solid transparent;border-bottom:0;border-top-color:#e8f2ff}
.cp-bot svg{width:74px;height:74px;overflow:visible}
.cp-bot .eye{transform-box:fill-box;transform-origin:center;animation:cpEye 4.2s infinite}
.cp-bot.happy .mo{d:path('M30 47 Q37 54 44 47')}
.cp-bot.sad .mo{d:path('M30 51 Q37 45 44 51')}
.cp-bot.scan .vis{animation:cpVis 1s linear infinite}
.cp-bot.happy svg{animation:cpHop .5s ease-out 2}
.cp-bot.sad svg{animation:cpShake .4s}
.cp-ov{position:absolute;inset:0;z-index:5;display:grid;place-items:center;pointer-events:none}
.cp-load{pointer-events:auto;background:rgba(6,14,30,.82);text-align:center;font-size:14px;color:#cfe2ff}
.cp-load b{display:block;font-size:16px;color:#fff;margin-bottom:8px}
.cp-load i{display:block;margin:0 auto 10px;width:46px;height:46px;border-radius:50%;border:4px solid #1d3d6c;border-top-color:#3fa2ff;animation:cpSpin .8s linear infinite}
.cp-scan{position:absolute;left:0;right:0;height:46px;top:-46px;background:linear-gradient(transparent,rgba(80,190,255,.35),rgba(140,220,255,.85) 92%,transparent);mix-blend-mode:screen;animation:cpScan .8s ease-in-out forwards;pointer-events:none;z-index:4}
.cp-scan.ok{background:linear-gradient(transparent,rgba(60,230,140,.35),rgba(140,255,190,.85) 92%,transparent)}
.cp-q.shake{animation:cpShake .42s}
.cp-q.redfx:after{content:'';position:absolute;inset:-4px;border-radius:9px;box-shadow:0 0 0 3px #ff4d4d,0 0 22px rgba(255,60,60,.8);animation:cpFade .9s forwards;pointer-events:none}
.cp-q.greenfx:after{content:'';position:absolute;inset:-4px;border-radius:9px;box-shadow:0 0 0 3px #2fd67c,0 0 22px rgba(60,230,140,.8);animation:cpFade .9s forwards;pointer-events:none}
.cp-toast{position:absolute;left:50%;bottom:62px;transform:translateX(-50%);z-index:6;padding:7px 14px;border-radius:8px;background:rgba(10,22,44,.95);border:1px solid #3c6aa8;color:#fff;font-size:13px;white-space:nowrap;animation:cpToast 1.6s forwards;pointer-events:none}
.cp-toast.bad{border-color:#ff5c5c;color:#ffd6d6}
.cp-stamp{pointer-events:auto;background:rgba(4,14,30,.55)}
.cp-stamp div{transform:rotate(-8deg) scale(2.2);opacity:0;animation:cpStamp .45s cubic-bezier(.2,1.4,.4,1) forwards;border:5px double #2fd67c;border-radius:14px;padding:12px 26px;background:rgba(6,40,24,.85);color:#7ef0b0;text-align:center;box-shadow:0 0 30px rgba(60,230,140,.5)}
.cp-stamp div b{display:block;font-size:30px;letter-spacing:2px;color:#b6ffd4}
.cp-stamp div small{display:block;font-size:14px;color:#d6ffe6;margin-top:4px}
.cp-stamp.fail div{border-color:#ff5c5c;background:rgba(48,8,12,.88);color:#ffb0b0;box-shadow:0 0 30px rgba(255,60,60,.5)}
.cp-stamp.fail div b{color:#ffd0d0}
.cp-howto{pointer-events:auto;background:rgba(6,14,30,.88)}
.cp-howto div{max-width:430px;padding:16px 18px;border-radius:10px;background:#102446;border:1px solid #3c6aa8;font-size:12.5px;line-height:1.55;color:#dbe8ff}
.cp-howto b{color:#fff;font-size:14px}
@keyframes cpIn{from{opacity:0;transform:scale(.86)}to{opacity:1;transform:none}}
@keyframes cpHint{from{box-shadow:0 0 0 0 rgba(255,209,102,0)}to{box-shadow:0 0 0 4px #ffd166,0 0 18px rgba(255,209,102,.9)}}
@keyframes cpHole{from{box-shadow:inset 0 0 10px #000}to{box-shadow:inset 0 0 10px #000,0 0 0 3px #ffd166,0 0 16px #ffd166}}
@keyframes cpScan{to{top:100%}}
@keyframes cpShake{0%,100%{transform:none}20%{transform:translateX(-8px)}40%{transform:translateX(7px)}60%{transform:translateX(-5px)}80%{transform:translateX(3px)}}
@keyframes cpFade{from{opacity:1}to{opacity:0}}
@keyframes cpBlink{50%{opacity:.55}}
@keyframes cpSpin{to{transform:rotate(360deg)}}
@keyframes cpToast{0%{opacity:0;transform:translate(-50%,6px)}12%,80%{opacity:1;transform:translate(-50%,0)}100%{opacity:0}}
@keyframes cpStamp{to{opacity:1;transform:rotate(-8deg) scale(1)}}
@keyframes cpEye{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
@keyframes cpVis{0%{transform:translateX(-6px)}50%{transform:translateX(6px)}100%{transform:translateX(-6px)}}
@keyframes cpHop{50%{transform:translateY(-6px)}}
`;
