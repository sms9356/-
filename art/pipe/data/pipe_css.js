/* 정수기 배관 전용 스타일 — 모든 선택자는 pp- 접두사(공통 CSS와 겹치지 않게) */
const PIPE_CSS = [
  '.pp-root{overflow:hidden;background:#20242c;user-select:none;-webkit-user-select:none;touch-action:none}',
  '.pp-cv{position:absolute;left:0;top:0;width:852px;height:548px;image-rendering:pixelated;image-rendering:crisp-edges;cursor:pointer;opacity:0;transition:opacity .2s}',
  '.pp-ready .pp-cv{opacity:1}',
  '.pp-hud{position:absolute;left:50%;top:22px;transform:translateX(-50%);display:flex;align-items:center;gap:8px;padding:7px 16px 7px 11px;background:#fbf6e9;border:3px solid #2a2f3a;border-radius:6px;box-shadow:0 4px 0 #2a2f3a;font:400 19px/1 var(--display,inherit);color:#24304a;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .2s,background .2s}',
  '.pp-ready .pp-hud{opacity:1}',
  '.pp-hud.ok{background:#dff3ff;color:#1d5f9e}.pp-hud.win{background:#fff1b8;color:#7a4b00}',
  '.pp-hud.pop{animation:ppPop .26s cubic-bezier(.2,1.6,.4,1)}',
  '.pp-drop{width:12px;height:16px;background:#2f8fe0;border:2px solid #1b4f86;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;clip-path:polygon(50% 0,100% 55%,100% 100%,0 100%,0 55%);box-sizing:border-box}',
  '.pp-tm{position:absolute;right:20px;top:22px;display:flex;align-items:center;gap:6px;padding:6px 11px;background:rgba(251,246,233,.94);border:3px solid #2a2f3a;border-radius:6px;box-shadow:0 4px 0 #2a2f3a;font:400 18px/1 var(--display,inherit);color:#24304a;pointer-events:none;opacity:0;transition:opacity .2s}',
  '.pp-ready .pp-tm{opacity:1}',
  '.pp-tm.warn{color:#d8453a;animation:ppBlink .5s steps(2) infinite}',
  '.pp-watch{display:inline-block;width:14px;height:14px;border:2px solid currentColor;border-radius:50%;box-sizing:border-box;position:relative}',
  '.pp-watch::after{content:"";position:absolute;left:4px;top:1px;width:2px;height:5px;background:currentColor;box-shadow:2px 3px 0 currentColor}',
  '@keyframes ppPop{0%{transform:translateX(-50%) scale(.86)}100%{transform:translateX(-50%) scale(1)}}',
  '@keyframes ppBlink{50%{opacity:.45}}'
].join('\n');
