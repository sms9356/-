/* 파일이 사라졌다 v6.7 — 픽셀 탐색기 화면(클래스는 모두 fe- 접두사) */
const FE_CSS = `
.fe{position:absolute;inset:0;overflow:hidden;font-family:'Galmuri Display','Malgun Gothic',sans-serif;color:#1d2233;user-select:none;-webkit-user-select:none;image-rendering:pixelated}
.fe *{box-sizing:border-box}
.fe canvas,.fe img{image-rendering:pixelated;image-rendering:crisp-edges}
.fe-bg{position:absolute;left:0;top:0;width:852px;height:548px}
.fe-px{box-shadow:0 0 0 2px #141826,inset 2px 2px 0 rgba(255,255,255,.55),inset -2px -2px 0 rgba(0,0,0,.25)}
.fe-top{position:absolute;left:0;top:0;width:852px;height:48px;background:#1b2440;border-bottom:2px solid #0d1222;display:flex;align-items:center;gap:10px;padding:0 10px;color:#fff}
.fe-logo{display:flex;align-items:center;gap:6px;font-size:12px;line-height:1.1;color:#cfe0ff;white-space:nowrap}
.fe-logo i{display:block;width:24px;height:24px;background-size:100% 100%}
.fe-logo b{display:block;color:#fff;font-size:13px}
.fe-logo span{display:block;color:#ffd54a}
.fe-mis{flex:1;text-align:center;min-width:0}
.fe-mis b{display:block;font-size:18px;color:#ffe27a;text-shadow:2px 2px 0 #000;letter-spacing:.5px;white-space:nowrap}
.fe-mis span{display:block;font-size:12px;color:#c9d6f2;margin-top:3px;white-space:nowrap}
.fe-tbtn{font:inherit;font-size:12px;color:#1b2440;background:#e9e2d0;border:0;padding:5px 9px;cursor:pointer}
.fe-tbtn:hover{background:#fff6dc}
.fe-clip{position:absolute;left:8px;top:58px;width:156px;height:294px;background:#a8743f;padding:16px 7px 7px}
.fe-clip::before{content:"";position:absolute;left:50%;top:-6px;width:58px;height:16px;margin-left:-29px;background:#9aa3ad;box-shadow:0 0 0 2px #141826,inset 0 -3px 0 #6c747e}
.fe-paper{height:100%;background:#fffaf0;padding:8px 8px;font-size:12px;line-height:1.35;box-shadow:0 0 0 2px #5c3d1e;background-image:repeating-linear-gradient(#fffaf0 0 17px,#e6eefb 17px 18px)}
.fe-paper h4{margin:0 0 5px;font-size:13px;color:#b23a3a;border-bottom:2px solid #1d2233;padding-bottom:3px}
.fe-paper dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:2px 6px}
.fe-paper dt{color:#5a6075}
.fe-paper dd{margin:0;font-weight:700;text-align:right}
.fe-cond{margin-top:5px;font-size:11px;color:#2b3047}
.fe-prog{margin-top:6px;display:flex;gap:4px;align-items:center;font-size:12px}
.fe-prog i{width:22px;height:16px;background:#e7e2d4;box-shadow:0 0 0 2px #1d2233;position:relative}
.fe-prog i.on{background:#4caf62}
.fe-prog i.on::after{content:"";position:absolute;left:6px;top:2px;width:5px;height:8px;border:solid #fff;border-width:0 3px 3px 0;transform:rotate(40deg)}
.fe-prog b{margin-left:auto}
.fe-now{margin-top:6px;font-size:11px;color:#1d4f9a;min-height:30px}
.fe-char{position:absolute;left:8px;top:362px;width:160px;height:178px}
.fe-char canvas{position:absolute;left:0;top:0;width:160px;height:178px}
.fe-bub{position:absolute;left:4px;top:-2px;width:152px;padding:5px 7px;font-size:11px;line-height:1.3;background:#fff;color:#1d2233;box-shadow:0 0 0 2px #141826;opacity:0;transition:opacity .15s;pointer-events:none;z-index:2}
.fe-bub::after{content:"";position:absolute;left:66px;bottom:-8px;border:6px solid transparent;border-top-color:#141826;border-bottom:0}
.fe-bub.on{opacity:1}
.fe-win{position:absolute;left:174px;top:58px;width:516px;height:398px;background:#c9c3b5;display:flex;flex-direction:column}
.fe-win.open{animation:fe-open .22s steps(5) both}
@keyframes fe-open{from{transform:scale(.6);opacity:0}to{transform:none;opacity:1}}
.fe-win.warn{animation:fe-warn .5s steps(2) infinite}
@keyframes fe-warn{50%{box-shadow:0 0 0 2px #141826,0 0 0 5px #e53b3b}}
.fe-tt{height:24px;background:#24356b;color:#fff;font-size:12px;display:flex;align-items:center;gap:6px;padding:0 4px 0 6px}
.fe-tt i{width:16px;height:13px;background-size:100% 100%}
.fe-tt span{flex:1;white-space:nowrap;overflow:hidden}
.fe-tt em{width:16px;height:14px;background:#c9c3b5;box-shadow:inset -2px -2px 0 #7d7769,inset 2px 2px 0 #fff;font-style:normal;color:#1d2233;font-size:10px;line-height:14px;text-align:center}
.fe-tool{height:32px;display:flex;align-items:center;gap:4px;padding:0 6px;border-bottom:2px solid #8f897b}
.fe-nb{width:26px;height:22px;font:inherit;font-size:12px;background:#e9e4d6;border:0;box-shadow:inset -2px -2px 0 #7d7769,inset 2px 2px 0 #fff;cursor:pointer;color:#1d2233;padding:0}
.fe-nb:disabled{color:#a39d8f;cursor:default}
.fe-nb:not(:disabled):active{box-shadow:inset 2px 2px 0 #7d7769}
.fe-path{flex:1;height:22px;background:#fff;box-shadow:inset 2px 2px 0 #7d7769;font-size:12px;line-height:22px;padding:0 6px;white-space:nowrap;overflow:hidden;color:#2b3047}
.fe-body{flex:1;display:flex;min-height:0;background:#fbf8f0}
.fe-tree{width:118px;border-right:2px solid #8f897b;background:#f1ecdf;padding:6px 4px;font-size:12px}
.fe-tn{display:flex;align-items:center;gap:4px;width:100%;font:inherit;font-size:12px;border:0;background:none;padding:4px 3px;cursor:pointer;text-align:left;color:#1d2233;margin-bottom:2px}
.fe-tn.sub{padding-left:12px}
.fe-tn img{width:20px;height:17px;flex:none}
.fe-tn span{flex:1;word-break:break-all;line-height:1.2}
.fe-tn:hover{background:#e3eefc}
.fe-tn[aria-current="true"]{background:#2f6fd0;color:#fff}
.fe-tn .ok{flex:none;width:12px;height:12px;background:#4caf62;box-shadow:0 0 0 1px #1d2233;position:relative}
.fe-tn .ok::after{content:"";position:absolute;left:3px;top:0;width:3px;height:7px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(40deg)}
.fe-list{flex:1;display:flex;flex-direction:column;min-width:0;position:relative}
.fe-head,.fe-row{display:grid;grid-template-columns:16px 26px 1fr 104px 50px 50px;align-items:center;column-gap:4px;padding:0 6px}
.fe-head{height:24px;background:#e9e2d0;border-bottom:2px solid #8f897b;font-size:11px;color:#3b4058}
.fe-head button{font:inherit;font-size:11px;border:0;background:none;color:#3b4058;cursor:pointer;text-align:left;padding:2px 0;white-space:nowrap}
.fe-head button:hover{color:#2f6fd0}
.fe-head button[aria-sort="ascending"]::after{content:" ▲"}
.fe-head button[aria-sort="descending"]::after{content:" ▼"}
.fe-rows{flex:1;overflow:hidden;position:relative}
.fe-row{height:34px;width:100%;font:inherit;font-size:12px;border:0;background:none;cursor:pointer;text-align:left;color:#1d2233;border-bottom:1px solid #ebe5d6}
.fe-row:hover{background:#e3eefc}
.fe-row.sel{background:#2f6fd0;color:#fff}
.fe-row .cb{width:14px;height:14px;background:#fff;box-shadow:0 0 0 2px #59607a;position:relative}
.fe-row.sel .cb{background:#ffd54a;box-shadow:0 0 0 2px #141826}
.fe-row.sel .cb::after{content:"";position:absolute;left:4px;top:0;width:4px;height:8px;border:solid #141826;border-width:0 3px 3px 0;transform:rotate(40deg)}
.fe-row img{width:24px;height:28px}
.fe-row .nm{line-height:1.2;word-break:keep-all;overflow-wrap:anywhere;max-height:30px;overflow:hidden}
.fe-row .tm,.fe-row .sz,.fe-row .ty{font-size:11px;white-space:nowrap}
.fe-row .sz{text-align:right}
.fe-row.in{animation:fe-in .2s steps(4) both}
@keyframes fe-in{from{opacity:0;transform:translateX(-6px)}to{opacity:1;transform:none}}
.fe-root{padding:26px 18px;display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.fe-big{font:inherit;font-size:12px;border:0;background:none;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px 4px;color:#1d2233}
.fe-big img{width:64px;height:52px}
.fe-big:hover{background:#e3eefc}
.fe-big span{word-break:break-all;text-align:center;line-height:1.25}
.fe-root-msg{grid-column:1/-1;text-align:center;font-size:12px;color:#5a6075;margin-top:10px}
.fe-load{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;font-size:12px;color:#3b4058;background:#fbf8f0}
.fe-load i{display:block;width:150px;height:14px;box-shadow:0 0 0 2px #1d2233;background:#fff;position:relative;overflow:hidden}
.fe-load i::after{content:"";position:absolute;left:0;top:0;bottom:0;width:0;background:repeating-linear-gradient(90deg,#2f6fd0 0 10px,#fff 10px 12px);animation:fe-bar .2s steps(6) forwards}
@keyframes fe-bar{to{width:100%}}
.fe-stat{height:20px;border-top:2px solid #8f897b;font-size:11px;line-height:18px;padding:0 8px;color:#3b4058;display:flex;justify-content:space-between;background:#e9e2d0}
.fe-side{position:absolute;left:698px;top:58px;width:146px;height:398px;background:#1e2a4a;color:#fff;padding:8px;display:flex;flex-direction:column;gap:8px}
.fe-side h5{margin:0 0 3px;font-size:11px;color:#9fb3df;font-weight:400}
.fe-time b{display:block;font-size:30px;line-height:1;color:#ffd54a;text-shadow:2px 2px 0 #000;letter-spacing:1px}
.fe-time.warn b{color:#ff5b5b;animation:fe-blink .5s steps(2) infinite}
@keyframes fe-blink{50%{opacity:.45}}
.fe-tbar{margin-top:5px;height:8px;background:#0d1222;box-shadow:0 0 0 2px #0d1222}
.fe-tbar i{display:block;height:100%;background:#4caf62;transform-origin:0 50%}
.fe-time.warn .fe-tbar i{background:#ff5b5b}
.fe-hint{font:inherit;font-size:12px;width:100%;padding:6px 4px;border:0;cursor:pointer;background:#ffcf4a;color:#1d2233;box-shadow:inset -2px -3px 0 #c2902a,inset 2px 2px 0 #fff2b8}
.fe-hint:disabled{background:#6b7390;color:#c3c9db;box-shadow:none;cursor:default}
.fe-chk{list-style:none;margin:0;padding:0;font-size:11px}
.fe-chk li{display:flex;gap:5px;align-items:center;padding:2px 0;color:#c3c9db;word-break:break-all;line-height:1.2}
.fe-chk li i{flex:none;width:12px;height:12px;box-shadow:0 0 0 2px #9fb3df;position:relative}
.fe-chk li.on{color:#fff}
.fe-chk li.on i{background:#4caf62;box-shadow:0 0 0 2px #fff}
.fe-chk li.on i::after{content:"";position:absolute;left:3px;top:0;width:3px;height:7px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(40deg)}
.fe-prev{flex:1;background:#141c33;box-shadow:inset 0 0 0 2px #33406a;padding:6px;font-size:11px;line-height:1.35;color:#c3c9db;min-height:0;overflow:hidden}
.fe-prev img{display:block;width:36px;height:42px;margin:2px auto 4px}
.fe-prev b{display:block;color:#fff;word-break:keep-all;overflow-wrap:anywhere;font-size:11px}
.fe-prev .no{display:block;text-align:center;margin-top:30px;color:#7c86a6}
.fe-bot{position:absolute;left:174px;top:464px;width:670px;height:76px;background:#2a2f45;color:#fff;display:flex;align-items:center;gap:10px;padding:8px 10px}
.fe-selbox{flex:1;height:56px;background:#141c33;box-shadow:inset 0 0 0 2px #33406a;display:flex;align-items:center;gap:8px;padding:0 10px;min-width:0}
.fe-selbox img{width:24px;height:28px;flex:none}
.fe-selbox .t{min-width:0;font-size:12px;line-height:1.35}
.fe-selbox .t b{display:block;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fe-selbox .t span{color:#9fb3df;font-size:11px}
.fe-selbox .t em{font-style:normal;color:#ffd54a}
.fe-clr{font:inherit;font-size:12px;height:40px;padding:0 10px;border:0;cursor:pointer;background:#c9c3b5;color:#1d2233;box-shadow:inset -2px -3px 0 #7d7769,inset 2px 2px 0 #fff}
.fe-clr:disabled{opacity:.45;cursor:default}
.fe-go{font:inherit;font-size:17px;height:52px;width:150px;border:0;cursor:pointer;background:#3fae5a;color:#fff;text-shadow:2px 2px 0 #1d5e2c;box-shadow:inset -3px -4px 0 #25803c,inset 3px 3px 0 #8fe3a2,0 0 0 2px #141826;position:relative}
.fe-go small{display:block;font-size:10px;text-shadow:none;color:#e6ffe9}
.fe-go:hover{background:#4cc068}
.fe-go.off{background:#6b7390;text-shadow:none;box-shadow:inset -3px -4px 0 #4c5370,0 0 0 2px #141826;cursor:not-allowed;color:#d6dbea}
.fe-go.off small{color:#d6dbea}
.fe-pop{position:absolute;z-index:5;background:#c9c3b5;box-shadow:0 0 0 2px #141826,6px 6px 0 rgba(0,0,0,.35);animation:fe-open .2s steps(4) both}
.fe-pop .fe-tt{height:22px}
.fe-pop .in{padding:12px 14px;font-size:12px;line-height:1.5;background:#fbf8f0;color:#1d2233}
.fe-pop.help{left:250px;top:120px;width:352px}
.fe-pop.help ul{margin:0;padding-left:16px}
.fe-pop.hintp{left:372px;top:170px;width:310px}
.fe-pop.send{left:276px;top:190px;width:300px}
.fe-pop.send .bar{height:16px;margin-top:8px;box-shadow:0 0 0 2px #1d2233;background:#fff;position:relative;overflow:hidden}
.fe-pop.send .bar i{position:absolute;left:0;top:0;bottom:0;width:0;background:repeating-linear-gradient(90deg,#2f6fd0 0 12px,#fff 12px 14px);animation:fe-bar .7s steps(10) forwards}
.fe-pop.res{left:236px;top:150px;width:380px;text-align:center}
.fe-pop.res .in{padding:16px 14px}
.fe-pop.res b{display:block;font-size:20px;margin:6px 0}
.fe-pop.res.ok .fe-tt{background:#2f8a46}
.fe-pop.res.ok b{color:#2f8a46}
.fe-pop.res.bad .fe-tt{background:#b23a3a}
.fe-pop.res.bad b{color:#c03434}
.fe-pop.res.bad{animation:fe-open .2s steps(4) both,fe-shake .35s steps(6) .2s}
@keyframes fe-shake{20%{transform:translateX(-8px)}40%{transform:translateX(7px)}60%{transform:translateX(-5px)}80%{transform:translateX(3px)}}
.fe-pop.res .ic{width:48px;height:48px;margin:0 auto}
.fe-stamp{position:absolute;right:-22px;top:-30px;width:76px;height:76px;border:4px solid #c03434;color:#c03434;font-size:15px;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1.15;transform:rotate(-14deg);background:rgba(255,255,255,.55);animation:fe-stamp .25s steps(3) both .25s}
.fe-stamp.ok{border-color:#2f8a46;color:#2f8a46}
@keyframes fe-stamp{from{transform:rotate(-14deg) scale(2.2);opacity:0}to{transform:rotate(-14deg) scale(1);opacity:1}}
.fe-toast{position:absolute;left:174px;top:430px;width:516px;text-align:center;font-size:12px;pointer-events:none;z-index:4}
.fe-toast span{display:inline-block;background:#141826;color:#ffe27a;padding:5px 10px;box-shadow:0 0 0 2px #ffe27a;opacity:0;transition:opacity .15s}
.fe-toast.on span{opacity:1}
.fe-scan{position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(rgba(0,0,0,0) 0 3px,rgba(0,0,0,.05) 3px 4px);z-index:6}
`;
