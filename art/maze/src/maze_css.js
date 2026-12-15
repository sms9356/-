/* 파티션 미로 전용 스타일 — 모든 선택자는 mz- 접두사(공통 CSS · 다른 게임과 겹치지 않게) */
const MAZE_CSS = [
  '.mz-root{overflow:hidden;background:#161B35;user-select:none;-webkit-user-select:none;touch-action:none}',
  '.mz-cv{position:absolute;left:0;top:0;width:852px;height:548px;touch-action:none;cursor:pointer;image-rendering:pixelated}'
].join('');
