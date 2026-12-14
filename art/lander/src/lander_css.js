/* 드론 택배 전용 스타일 — 모든 선택자는 drn- 접두사(.ld- 는 다른 게임이 씀)(공통 CSS · 다른 게임과 겹치지 않게) */
const LANDER_CSS = [
  '.drn-root{overflow:hidden;background:#15162B;user-select:none;-webkit-user-select:none;touch-action:none}',
  '.drn-cv{position:absolute;left:0;top:0;width:852px;height:548px;touch-action:none;cursor:pointer;image-rendering:pixelated}'
].join('');
