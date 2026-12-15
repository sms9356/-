/* 야간 경비 피하기(stealth) 전용 스타일 — 모두 .sl- 접두사, 이 게임 화면 안에서만 */
const STEALTH_CSS = `
.sl-root{position:absolute;inset:0;overflow:hidden;background:#0D1020;user-select:none;-webkit-user-select:none;touch-action:none}
.sl-cv{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
.sl-pad{position:absolute;left:14px;bottom:14px;width:132px;height:132px;z-index:6;display:none}
.sl-pad.sl-on{display:block}
.sl-pb{position:absolute;width:44px;height:44px;border-radius:12px;border:2px solid rgba(243,245,247,.55);background:rgba(24,36,61,.62);color:#F3F5F7;font:900 18px/40px "Malgun Gothic",sans-serif;text-align:center;padding:0;touch-action:none;box-shadow:0 3px 0 rgba(0,0,0,.35)}
.sl-pb.sl-hold{background:rgba(246,191,81,.8);color:#18243D;border-color:#FFE4A1}
.sl-pb.sl-u{left:44px;top:0}.sl-pb.sl-d{left:44px;top:88px}.sl-pb.sl-l{left:0;top:44px}.sl-pb.sl-r{left:88px;top:44px}
`;
