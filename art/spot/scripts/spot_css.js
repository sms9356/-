/* 인물 찾기 전용 스타일 — 모든 선택자는 sp- 접두사(공통 CSS와 겹치지 않게) */
const SPOT_CSS = [
  '.sp-root{overflow:hidden;background:#1d1a24;user-select:none;-webkit-user-select:none;touch-action:none}',
  '.sp-stage{position:absolute;left:0;top:0;width:852px;height:548px;opacity:0;transition:opacity .2s}',
  '.sp-ready .sp-stage{opacity:1}',
  '.sp-cv{position:absolute;left:0;top:0;width:852px;height:548px;touch-action:none;cursor:default}',
  '.sp-cv.sp-hand{cursor:pointer}',
  '.sp-cv.sp-loupe{cursor:none}'
].join('');
