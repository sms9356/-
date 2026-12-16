/* 지부장님의 메시지 v7.2 — 화면 스타일(접두사 jm-) · 852×548 모니터 화면 안 */
const JM_CSS = `
.jm{position:absolute;inset:0;overflow:hidden;font-family:'Galmuri Display','Malgun Gothic',sans-serif;color:#1d2233;user-select:none;-webkit-user-select:none;font-size:13px;line-height:1.38}
.jm *{box-sizing:border-box}
.jm canvas,.jm img.px{image-rendering:pixelated;image-rendering:crisp-edges}
.jm-bg{position:absolute;left:0;top:0;width:852px;height:548px}
.jm-top{position:absolute;left:0;top:0;right:0;height:46px;background:#1d2233;color:#fff;display:flex;align-items:center;padding:0 12px;gap:10px;border-bottom:3px solid #0d1120;z-index:5}
.jm-top .ic{width:28px;height:28px;flex:none}
.jm-mis{flex:1;min-width:0}
.jm-mis b{display:block;font-size:17px;letter-spacing:.5px;color:#ffe27a;white-space:nowrap}
.jm-mis span{display:block;font-size:12px;color:#c9d2ea;white-space:nowrap}
.jm-tm{width:132px;height:32px;background:#0d1120;border:2px solid #4b5578;display:flex;align-items:center;gap:6px;padding:0 6px;position:relative}
.jm-tm img{width:20px;height:20px}
.jm-tm b{font-size:16px;color:#fff;width:40px}
.jm-tm i{flex:1;height:8px;background:#2b3350;position:relative;overflow:hidden}
.jm-tm i u{position:absolute;inset:0;background:#4fd58a;transform-origin:left;text-decoration:none}
.jm-tm.warn{border-color:#ff5a4d;animation:jm-blink .5s steps(2) infinite}
.jm-tm.warn i u{background:#ff5a4d}
.jm-tm.hold i u{background:#7fb6ff}
@keyframes jm-blink{50%{border-color:#ffd34d}}
/* 왼쪽: 포스트잇 · 내 상황 */
.jm-note{position:absolute;left:12px;top:158px;width:240px;height:136px;background:#fff39a;border:2px solid #1d2233;box-shadow:4px 4px 0 rgba(29,34,51,.35);padding:8px 10px 6px;z-index:2}
.jm-note::before{content:'';position:absolute;left:92px;top:-9px;width:52px;height:14px;background:rgba(255,255,255,.65);border:1px solid rgba(0,0,0,.12)}
.jm-note h4{margin:0 0 4px;font-size:13px;display:flex;justify-content:space-between}
.jm-note h4 em{font-style:normal;color:#8a6a00;font-size:12px}
.jm-note ul{list-style:none;margin:0;padding:0}
.jm-note li{display:flex;align-items:center;gap:5px;font-size:12px;height:19px;white-space:nowrap;overflow:hidden}
.jm-note li img{width:16px;height:16px;flex:none}
.jm-note li.no{color:#a2401c}
.jm-note li.ok s{text-decoration-color:rgba(29,34,51,.5)}
.jm-prog{position:absolute;left:10px;right:10px;bottom:7px;height:20px;display:flex;align-items:center;gap:6px;font-size:11px}
.jm-prog i{flex:1;height:8px;background:#fff;border:1px solid #1d2233;position:relative}
.jm-prog i u{position:absolute;left:0;top:0;bottom:0;background:#2fae66}
.jm-ctx{position:absolute;left:12px;top:302px;width:240px;min-height:64px;max-height:150px;background:#f7f9ff;border:2px solid #1d2233;box-shadow:4px 4px 0 rgba(29,34,51,.35);z-index:2;display:flex;flex-direction:column}
.jm-ctx h4{margin:0;padding:4px 8px;font-size:12px;background:#3f7be0;color:#fff;display:flex;justify-content:space-between}
.jm-ctx h4 em{font-style:normal;color:#d6e4ff}
.jm-ctx ul{list-style:none;margin:0;padding:5px 7px;overflow:auto;flex:1;scrollbar-width:thin}
.jm-ctx li{display:flex;gap:5px;font-size:11.5px;line-height:1.35;margin-bottom:4px}
.jm-ctx li img{width:16px;height:16px;flex:none;margin-top:1px}
.jm-ctx li.none{color:#5a6178}
.jm-ctx li.new{animation:jm-hl 1.2s 2}
@keyframes jm-hl{50%{background:#fff3a8}}
/* 메신저 창 */
.jm-win{position:absolute;left:268px;top:54px;width:576px;height:486px;background:#fff;border:3px solid #1d2233;box-shadow:6px 6px 0 rgba(13,17,32,.45);display:flex;flex-direction:column;z-index:3;transform:translateY(10px);opacity:0;transition:transform .25s,opacity .25s}
.jm-win.open{transform:none;opacity:1}
.jm-tb{height:28px;flex:none;background:linear-gradient(#5b8ff0,#3f7be0);color:#fff;display:flex;align-items:center;gap:6px;padding:0 4px 0 8px;border-bottom:2px solid #1d2233}
.jm-tb b{font-size:13px}
.jm-tb .on{font-size:11px;color:#d9ffe8;display:flex;align-items:center;gap:3px;margin-left:4px}
.jm-tb .on::before{content:'';width:7px;height:7px;background:#4fe08f;border:1px solid #1d2233}
.jm-tb .sp{flex:1}
.jm-tb button{width:20px;height:18px;border:2px solid #1d2233;background:#e9edf6;font:inherit;font-size:11px;line-height:12px;padding:0;color:#1d2233;cursor:pointer}
.jm-tb button.x{background:#e2483d;color:#fff}
.jm-body{flex:1;min-height:0;display:flex}
.jm-rail{width:64px;flex:none;background:#24304f;display:flex;flex-direction:column;align-items:center;padding-top:8px;gap:6px}
.jm-rail button{width:54px;height:50px;border:2px solid transparent;background:none;color:#c9d2ea;font:inherit;font-size:10.5px;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;position:relative;padding:3px 0}
.jm-rail button img{width:26px;height:20px;object-fit:contain}
.jm-rail button:hover,.jm-rail button.on{background:#34447a;border-color:#6f86c9;color:#fff}
.jm-rail button .bd:empty{display:none}
.jm-rail button .bd{position:absolute;right:4px;top:1px;min-width:16px;height:16px;background:#e2483d;color:#fff;font-size:10px;line-height:14px;border:1px solid #fff;padding:0 3px}
.jm-main{flex:1;min-width:0;display:flex;flex-direction:column;position:relative}
.jm-hd{height:48px;flex:none;display:flex;align-items:center;gap:8px;padding:0 10px;border-bottom:2px solid #d5dbea;background:#f4f6fb}
.jm-av{width:36px;height:36px;flex:none;border:2px solid #1d2233;background:#e8ecf5;position:relative;overflow:hidden}
.jm-av img{width:100%;height:100%;object-fit:cover;display:block}
.jm-av.sm{width:30px;height:30px}
.jm-av .ov{position:absolute;right:-2px;top:-2px;width:18px;height:18px;object-fit:contain}
.jm-av.dark img.f{filter:brightness(.78) saturate(.8)}
.jm-av.grey img.f{filter:grayscale(1) brightness(.95)}
.jm-hd .nm{flex:1;min-width:0}
.jm-hd .nm b{font-size:14px}
.jm-hd .nm b small{font-size:11px;color:#5a6178;margin-left:5px;font-weight:normal}
.jm-hd .nm span{display:block;font-size:11px;color:#2fae66}
.jm-hd .mem{display:flex}
.jm-hd .mem img{width:22px;height:22px;border:1px solid #1d2233;margin-left:-5px;background:#e8ecf5;object-fit:cover}
.jm-hd .tools{display:flex;gap:6px}
.jm-hd .tools img{width:20px;height:20px;opacity:.7}
.jm-list{flex:1;min-height:0;overflow-y:auto;padding:8px 12px 6px;background:#eef2fa repeat-x left bottom;background-size:320px 80px;scrollbar-width:thin;display:flex;flex-direction:column;gap:6px;position:relative}
.jm-day{align-self:center;font-size:10.5px;color:#5a6178;background:#dde3f0;padding:1px 10px;margin:2px 0}
.jm-row{display:flex;gap:6px;align-items:flex-start;animation:jm-in .22s ease-out}
.jm-row.prev{opacity:.62}
.jm-row.me{flex-direction:row-reverse}
.jm-row .jm-av{margin-top:2px}
.jm-row .sp{width:30px;flex:none}
@keyframes jm-in{from{transform:translateY(6px);opacity:0}}
.jm-col{max-width:76%;display:flex;flex-direction:column;align-items:flex-start}
.jm-row.me .jm-col{align-items:flex-end}
.jm-who{font-size:11px;color:#3a4158;margin-bottom:2px}
.jm-who small{color:#7b839a;margin-left:3px}
.jm-line{display:flex;align-items:flex-end;gap:5px}
.jm-row.me .jm-line{flex-direction:row-reverse}
.jm-bub{background:#fff;border:2px solid #1d2233;padding:5px 9px;font-size:13px;line-height:1.42;white-space:pre-wrap;word-break:keep-all;overflow-wrap:anywhere;box-shadow:2px 2px 0 rgba(29,34,51,.18)}
.jm-row.me .jm-bub{background:#ffe27a}
.jm-row.boss .jm-bub{background:#fff}
.jm-row.staff .jm-bub{background:#f0f4ff}
.jm-bub.del{color:#7b839a;font-style:italic;background:#e9edf6!important;border-style:dashed}
.jm-bub.edited{animation:jm-hl .6s 2}
.jm-bub .ed{display:block;font-size:10.5px;color:#3f7be0;margin-top:2px}
.jm-bub .q{display:block;border-left:3px solid #9aa3b8;padding:1px 6px;margin-bottom:4px;font-size:11.5px;color:#5a6178;background:#f1f3f8}
.jm-bub .q b{color:#3a4158;font-size:11px}
.jm-tm2{font-size:10px;color:#7b839a;white-space:nowrap;display:flex;flex-direction:column;align-items:flex-end}
.jm-row.me .jm-tm2{align-items:flex-start}
.jm-tm2 .rd{color:#3f7be0}
.jm-att{display:flex;align-items:center;gap:8px;background:#fff;border:2px solid #1d2233;padding:6px 8px;cursor:pointer;min-width:240px;box-shadow:2px 2px 0 rgba(29,34,51,.18)}
.jm-att:hover{background:#f4f8ff;border-color:#3f7be0}
.jm-att img{width:24px;height:22px}
.jm-att div{flex:1;min-width:0}
.jm-att b{display:block;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.jm-att span{font-size:10.5px;color:#5a6178}
.jm-att em{font-style:normal;font-size:11px;background:#3f7be0;color:#fff;padding:2px 7px;border:1px solid #1d2233}
.jm-att.seen em{background:#2fae66}
.jm-typing{height:22px;flex:none;font-size:11px;color:#5a6178;padding:0 14px;display:flex;align-items:center;gap:4px;background:#eef2fa;visibility:hidden}
.jm-typing.on{visibility:visible}
.jm-typing i{width:5px;height:5px;background:#5a6178;display:inline-block;animation:jm-dot 1s infinite}
.jm-typing i:nth-of-type(2){animation-delay:.15s}.jm-typing i:nth-of-type(3){animation-delay:.3s}
@keyframes jm-dot{30%{transform:translateY(-3px);background:#3f7be0}}
.jm-rep{flex:none;border-top:2px solid #d5dbea;background:#f7f8fc;padding:5px 8px 7px}
.jm-rep .lb{font-size:11px;color:#5a6178;margin:0 0 4px 2px;display:flex;justify-content:space-between}
.jm-rep .lb em{font-style:normal;color:#3f7be0}
.jm-opt{display:flex;align-items:center;gap:8px;width:100%;min-height:44px;margin-bottom:5px;border:2px solid #1d2233;background:#fff;font:inherit;font-size:12.5px;line-height:1.38;color:#1d2233;text-align:left;padding:4px 8px 4px 5px;cursor:pointer;box-shadow:2px 2px 0 rgba(29,34,51,.25);transition:transform .08s}
.jm-opt:last-child{margin-bottom:0}
.jm-opt .n{width:24px;height:24px;flex:none;background:#1d2233;color:#ffe27a;font-size:14px;display:flex;align-items:center;justify-content:center}
.jm-opt img{width:20px;height:20px;flex:none}
.jm-opt span{flex:1;word-break:keep-all;overflow-wrap:anywhere}
.jm-opt:hover:not(:disabled),.jm-opt:focus-visible{border-color:#3f7be0;background:#f2f7ff;transform:translateX(2px);outline:none}
.jm-opt:hover:not(:disabled) .n{background:#3f7be0;color:#fff}
.jm-opt:disabled{cursor:default;opacity:.5;box-shadow:none}
.jm-opt.pick{opacity:1;background:#ffe27a;border-color:#1d2233}
.jm-opt.wait span{color:#7b839a}
.jm-rep.lock .jm-opt{opacity:.45}
/* 메뉴 덧창 · 첨부 미리보기 */
.jm-pane{position:absolute;inset:0;background:rgba(244,246,251,.97);z-index:6;display:flex;flex-direction:column;animation:jm-in .15s}
.jm-pane h5{margin:0;height:34px;flex:none;display:flex;align-items:center;gap:6px;padding:0 10px;font-size:13px;background:#24304f;color:#fff}
.jm-pane h5 .sp{flex:1}
.jm-pane h5 button{font:inherit;font-size:11px;color:#1d2233;background:#e9edf6;border:2px solid #1d2233;padding:1px 8px;cursor:pointer}
.jm-pane .pb{flex:1;overflow:auto;padding:10px 12px;font-size:12px;scrollbar-width:thin}
.jm-pane .pb p{margin:0 0 6px}
.jm-org{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.jm-org .tm{border:2px solid #1d2233;background:#fff;padding:4px}
.jm-org .tm b{display:block;font-size:11.5px;background:#e9edf6;margin:-4px -4px 4px;padding:2px 5px}
.jm-org .pp{display:flex;align-items:center;gap:5px;font-size:11px;margin-bottom:3px}
.jm-org .pp img{width:22px;height:22px;border:1px solid #1d2233;object-fit:cover}
.jm-org .pp.off{opacity:.55}
.jm-org .pp em{font-style:normal;color:#e2483d;font-size:10px}
.jm-boss{display:flex;align-items:center;gap:8px;border:2px solid #1d2233;background:#fff;padding:5px;margin-bottom:6px;font-size:12px}
.jm-boss img{width:34px;height:34px;border:1px solid #1d2233}
.jm-modal{position:absolute;left:50%;top:50%;width:440px;transform:translate(-50%,-50%);background:#fff;border:3px solid #1d2233;box-shadow:6px 6px 0 rgba(13,17,32,.45);z-index:8;animation:jm-pop .16s}
@keyframes jm-pop{from{transform:translate(-50%,-46%);opacity:0}}
.jm-modal h5{margin:0;height:28px;display:flex;align-items:center;gap:6px;padding:0 6px 0 8px;font-size:12px;background:#2fae66;color:#fff;border-bottom:2px solid #1d2233}
.jm-modal h5 .sp{flex:1}
.jm-modal h5 button{width:20px;height:18px;border:2px solid #1d2233;background:#e2483d;color:#fff;font:inherit;font-size:11px;line-height:12px;padding:0;cursor:pointer}
.jm-modal .pb{padding:10px;font-size:12px;max-height:260px;overflow:auto}
.jm-modal table{border-collapse:collapse;width:100%;font-size:12px}
.jm-modal th,.jm-modal td{border:1px solid #9aa3b8;padding:3px 6px;text-align:left}
.jm-modal th{background:#e2f5ea}
.jm-modal .ln{padding:3px 4px;border-bottom:1px dashed #c8cfe0}
.jm-modal .ft{padding:6px 10px;font-size:10.5px;color:#5a6178;border-top:1px solid #d5dbea;text-align:right}
/* 결과 */
.jm-res{position:absolute;left:10px;right:16px;bottom:8px;min-height:132px;background:#fff;border:3px solid #1d2233;box-shadow:6px 6px 0 rgba(13,17,32,.5);z-index:9;text-align:left;padding:12px 110px 12px 104px;animation:jm-up .22s ease-out}
@keyframes jm-up{from{transform:translateY(24px);opacity:0}}
.jm-res .face{position:absolute;left:12px;top:50%;margin-top:-41px;width:82px;height:82px;border-width:3px}
.jm-res b{display:block;font-size:20px;margin-bottom:3px}
.jm-res.ok b{color:#1f8f52}
.jm-res.bad b{color:#d23a30}
.jm-res span{display:block;font-size:13px;color:#3a4158}
.jm-res q{display:block;font-size:12.5px;color:#1d2233;background:#f1f3f8;margin:7px 0 0;padding:5px 8px;quotes:'“' '”'}
.jm-stamp{position:absolute;right:10px;top:50%;margin-top:-48px;width:96px;height:96px;border:4px solid #d23a30;color:#d23a30;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:15px;line-height:1.15;white-space:pre;transform:rotate(-14deg);background:rgba(255,255,255,.85);animation:jm-stamp .3s cubic-bezier(.2,1.8,.4,1)}
.jm-stamp.ok{border-color:#1f8f52;color:#1f8f52}
@keyframes jm-stamp{from{transform:rotate(-14deg) scale(2.2);opacity:0}}
.jm-toast{position:absolute;left:50%;bottom:190px;transform:translateX(-50%);background:#1d2233;color:#fff;font-size:12px;padding:5px 12px;z-index:7;white-space:nowrap;animation:jm-in .15s}
.jm-win.warn{border-color:#d23a30}
.jm-shake{animation:jm-shake .3s}
@keyframes jm-shake{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
`;
