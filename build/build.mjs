// 빌드: node build/build.mjs  →  dist/web (공개용 웹 빌드, 외부 CDN 없이 동작)
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'dist', 'web');
const vendor = path.join(root, 'build', 'vendor');
const ASSETS = [
  ['three.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'],
  ['Galmuri11-Bold.woff2', 'https://cdn.jsdelivr.net/npm/galmuri@2.39.4/dist/Galmuri11-Bold.woff2'],
];
await fs.mkdir(vendor, { recursive: true });
await fs.rm(out, { recursive: true, force: true });
await fs.mkdir(path.join(out, 'assets'), { recursive: true });
let html = await fs.readFile(path.join(root, 'index.html'), 'utf8');
for (const [name, url] of ASSETS) {
  const cached = path.join(vendor, name);
  try { await fs.access(cached); } catch {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${url} → ${r.status}`);
    await fs.writeFile(cached, Buffer.from(await r.arrayBuffer()));
  }
  await fs.copyFile(cached, path.join(out, 'assets', name));
  if (!html.includes(url)) throw new Error('index.html에서 찾지 못함: ' + url);
  html = html.split(url).join('assets/' + name);
}
const meta = `<meta name="description" content="금요일 오후 5시 48분, 6시 전에 업무 12개를 끝내고 부장님을 넘어 퇴근하라. 하나라도 틀리면 1번부터 다시.">
<meta property="og:title" content="부장님, 퇴근하겠습니다">
<meta property="og:description" content="6시 전 퇴근을 위한 12개의 사투. 틀리면 처음부터.">
<meta property="og:type" content="website">`;
if (!html.includes('og:title')) html = html.replace('</title>', '</title>\n' + meta);
await fs.writeFile(path.join(out, 'index.html'), html);
const left = [...html.matchAll(/(?:src|href)="(https?:[^"]+)"|url\('(https?:[^']+)'\)/g)].map(m => m[1] || m[2]);
console.log('dist/web 완료. 남은 외부 참조:', left.length ? left : '없음');
