const BOSS_CSS = `
.bs{position:absolute;inset:0;overflow:hidden;background:#141236;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;color:#fff}
.bs-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.bs-hud{position:absolute;inset:0;pointer-events:none}
.bs-life{position:absolute;left:12px;top:10px;display:flex;gap:2px;align-items:center;padding:4px 7px 4px 6px;background:rgba(14,10,30,.66);border:1px solid rgba(255,255,255,.14);border-radius:8px}
.bs-life b{font-size:11px;color:#ffd6c8;margin-right:4px;letter-spacing:-.3px}
.bs-life img{width:24px;height:24px;image-rendering:pixelated;transition:transform .2s}
.bs-life img.lost{animation:bs-lost .45s}
.bs-life img.heal{animation:bs-heal .6s}
@keyframes bs-lost{30%{transform:scale(1.35) rotate(-8deg)}60%{transform:scale(.8)}}
@keyframes bs-heal{40%{transform:scale(1.4)}}
.bs-life.low img:first-of-type{animation:bs-beat .8s infinite}
@keyframes bs-beat{50%{transform:scale(1.18)}}
.bs-bombs{position:absolute;left:12px;top:46px;display:flex;gap:3px;align-items:center;padding:3px 7px 3px 6px;background:rgba(14,10,30,.6);border-radius:7px;font-size:11px;color:#ffe9a8}
.bs-bombs img{width:18px;height:21px;image-rendering:pixelated}
.bs-bombs small{margin-left:3px;color:#c8bfe8;font-size:10px}
.bs-roll{position:absolute;left:12px;top:76px;display:flex;gap:6px;align-items:center;padding:3px 7px;background:rgba(14,10,30,.55);border-radius:7px;font-size:10px;color:#c8f4ff}
.bs-roll i{display:block;width:70px;height:6px;border-radius:3px;background:#2a2848;overflow:hidden}
.bs-roll i b{display:block;height:100%;width:100%;background:linear-gradient(90deg,#1aa6a0,#7af0e8);transform-origin:left;transition:none}
.bs-roll.ready i b{background:linear-gradient(90deg,#3fd4a0,#c8fff0)}
.bs-boss{position:absolute;left:50%;top:8px;width:380px;margin-left:-190px;text-align:center;padding:4px 10px 6px;background:rgba(14,10,30,.7);border:1px solid rgba(255,214,120,.25);border-radius:9px;transition:opacity .5s}
.bs-boss header{display:flex;justify-content:space-between;align-items:baseline;font-size:12px;color:#ffe2a8;margin-bottom:3px}
.bs-boss header em{font-style:normal;font-size:11px;color:#fff;font-variant-numeric:tabular-nums}
.bs-bar{position:relative;height:14px;border-radius:4px;background:#261c38;border:2px solid #0c0816;overflow:hidden}
.bs-bar i,.bs-bar b{position:absolute;left:0;top:0;bottom:0;width:100%;transform-origin:left}
.bs-bar b{background:#fff3b0;transition:transform .5s ease-out .45s}
.bs-bar i{background:linear-gradient(#ff8a6a,#e8433a 55%,#b82a22);transition:transform .2s ease-out}
.bs-bar.fin i{background:linear-gradient(#ffd27a,#e89a2a 55%,#b86a12);transition:transform .6s ease-out}
.bs-bar s{position:absolute;top:0;bottom:0;width:2px;background:#0c0816;z-index:2}
.bs-bar s.blink{animation:bs-sep .5s 4}
@keyframes bs-sep{50%{background:#fff}}
.bs-boss.weak .bs-bar{box-shadow:0 0 0 2px #ffd24a}
.bs-boss.gone{opacity:0}
.bs-ph{position:absolute;right:12px;top:10px;text-align:right;padding:4px 9px;background:rgba(14,10,30,.66);border-radius:8px;border:1px solid rgba(255,255,255,.14)}
.bs-ph b{display:block;font-size:13px;letter-spacing:.5px;color:#fff}
.bs-ph small{display:block;font-size:10px;color:#ffc8a8}
.bs-ph em{display:block;font-style:normal;font-size:12px;color:#c8f4ff;font-variant-numeric:tabular-nums;margin-top:1px}
.bs-ph.p2 b{color:#ffb070}.bs-ph.p3 b{color:#ff6a4a}
.bs-guide{position:absolute;left:0;right:0;bottom:0;height:20px;line-height:20px;text-align:center;font-size:10.5px;color:#c8c0e8;letter-spacing:-.2px;white-space:nowrap}
.bs-guide kbd{font:inherit;color:#fff;background:rgba(255,255,255,.12);border-radius:3px;padding:0 4px;margin:0 2px}
.bs-say,.bs-me{position:absolute;max-width:250px;padding:6px 10px;border-radius:10px;font-size:13px;line-height:1.35;color:#2a1d14;background:#fffaf0;border:2px solid #2a1d14;box-shadow:0 3px 0 rgba(0,0,0,.3);white-space:pre-line;opacity:0;transform:translateY(6px);transition:opacity .15s,transform .15s;pointer-events:none;z-index:3}
.bs-say.on,.bs-me.on{opacity:1;transform:none}
.bs-say::after,.bs-me::after{content:'';position:absolute;left:50%;bottom:-8px;margin-left:-6px;border:6px solid transparent;border-top-color:#2a1d14;border-bottom:0}
.bs-say.p3{background:#fff0e8;border-color:#7a1a10;color:#5a0e08}
.bs-me{background:#e8fffb;border-color:#0e4a46;color:#0e3a36}
.bs-banner{position:absolute;left:0;right:0;top:318px;text-align:center;pointer-events:none;opacity:0;z-index:4}
.bs-banner b{display:inline-block;padding:8px 28px;font-size:30px;letter-spacing:2px;color:#fff;background:linear-gradient(90deg,transparent,rgba(20,10,40,.86) 15%,rgba(20,10,40,.86) 85%,transparent);text-shadow:0 2px 0 #000}
.bs-banner small{display:block;margin-top:4px;font-size:13px;color:#ffe2a8;text-shadow:0 1px 0 #000}
.bs-banner.on{animation:bs-ban 2.2s forwards}
.bs-banner.p2 b{color:#ffb070}.bs-banner.p3 b{color:#ff6a4a}
.bs-banner.big b{font-size:24px;color:#fff;background:linear-gradient(90deg,transparent,rgba(160,20,10,.9) 15%,rgba(160,20,10,.9) 85%,transparent)}
@keyframes bs-ban{0%{opacity:0;transform:scale(1.25)}10%{opacity:1;transform:none}82%{opacity:1}100%{opacity:0}}
.bs-pop{position:absolute;left:50%;top:282px;transform:translateX(-50%);padding:3px 12px;border-radius:12px;font-size:13px;color:#2a1d14;background:#ffd24a;border:2px solid #7a4a0a;opacity:0;pointer-events:none;z-index:3;white-space:nowrap}
.bs-pop.on{animation:bs-pop 1.3s forwards}
.bs-pop.weak{background:#fff3b0}
@keyframes bs-pop{0%{opacity:0;transform:translate(-50%,8px)}12%{opacity:1;transform:translate(-50%,0)}80%{opacity:1}100%{opacity:0}}
.bs-skip{position:absolute;right:12px;bottom:26px;font-size:11px;color:#e8e0ff;background:rgba(14,10,30,.6);padding:3px 9px;border-radius:9px;pointer-events:none;transition:opacity .3s}
.bs-skip.off{opacity:0}
.bs-flash{position:absolute;inset:0;pointer-events:none;background:#fff;opacity:0}
.bs-flash.on{animation:bs-fl .35s}
.bs-flash.red{background:#ff2a1a}
@keyframes bs-fl{0%{opacity:.45}100%{opacity:0}}
.bs-vig{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 90px rgba(255,30,20,.0);transition:box-shadow .4s}
.bs-vig.on{box-shadow:inset 0 0 90px rgba(255,30,20,.55);animation:bs-vg .5s infinite alternate}
@keyframes bs-vg{to{box-shadow:inset 0 0 60px rgba(255,30,20,.3)}}
.bs-touch{position:absolute;right:10px;bottom:28px;display:none;grid-template-columns:repeat(2,62px);gap:8px;pointer-events:auto;z-index:5}
body.touch .bs-touch{display:grid}
.bs-touch button{height:52px;border-radius:14px;border:2px solid rgba(255,255,255,.5);background:rgba(20,14,40,.55);color:#fff;font:inherit;font-size:13px;touch-action:none}
.bs-touch button.on{background:rgba(26,166,160,.75)}
.bs-touch button.fire{grid-row:span 2;height:112px;background:rgba(200,140,30,.55)}
.bs-touch button.fire.on{background:rgba(255,200,60,.85);color:#2a1d14}
body.touch .bs-guide{display:none}
`;
