/* 에어컨 온도 전쟁 전용 스타일 — 모든 선택자는 acw- 접두사(공통 CSS · 다른 게임과 겹치지 않게) */
const AIRCON_CSS = [
  '.acw-root{overflow:hidden;background:#241a17;user-select:none;-webkit-user-select:none;touch-action:none}',
  '.acw-cv{position:absolute;left:0;top:0;width:852px;height:548px;touch-action:none;cursor:pointer;image-rendering:pixelated}'
].join('');
