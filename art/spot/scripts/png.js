// 최소 PNG 인코더(node zlib) — RGBA 버퍼를 PNG 파일로
const zlib = require('zlib'), fs = require('fs');
const crcT = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = b => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(t, d) { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); }
function writePNG(file, w, h, rgba) {
  const raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6; ih[10] = ih[11] = ih[12] = 0;
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
}
// 여러 장을 격자로 모아 배율 s로 키운 시트
function sheet(file, tiles, cols, tw, th, s = 1, bg = [236, 230, 218, 255], gap = 2) {
  const rows = Math.ceil(tiles.length / cols), W = (cols * (tw + gap) + gap) * s, H = (rows * (th + gap) + gap) * s, out = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) out.set(bg, i * 4);
  tiles.forEach((t, i) => { if (!t) return; const ox = (gap + (i % cols) * (tw + gap)) * s, oy = (gap + Math.floor(i / cols) * (th + gap)) * s;
    for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) { const a = (y * tw + x) * 4; if (!t[a + 3]) continue; for (let dy = 0; dy < s; dy++) for (let dx = 0; dx < s; dx++) { const b = ((oy + y * s + dy) * W + ox + x * s + dx) * 4; out[b] = t[a]; out[b + 1] = t[a + 1]; out[b + 2] = t[a + 2]; out[b + 3] = 255; } } });
  writePNG(file, W, H, out);
}
module.exports = { writePNG, sheet };
