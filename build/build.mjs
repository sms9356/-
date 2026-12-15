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
const meta = `<meta name="description" content="금요일 오후 5시 46분, 6시 전에 업무 14개를 끝내고 부장님을 넘어 퇴근하라. 하나라도 틀리면 1번부터 다시.">
<meta property="og:title" content="부장님, 퇴근하겠습니다">
<meta property="og:description" content="6시 전 퇴근을 위한 14개의 사투. 틀리면 처음부터.">
<meta property="og:type" content="website">`;
if (!html.includes('og:title')) html = html.replace('</title>', '</title>\n' + meta);
await fs.writeFile(path.join(out, 'index.html'), html);
// 패치노트: index.html의 <script id="patch-data">가 유일한 원본. 사이트의 version.json으로 내보내면 실행 중인 게임이 새 패치를 알아챈다.
const pd = html.match(/<script type="application\/json" id="patch-data">([\s\S]*?)<\/script>/);
if (!pd) throw new Error('index.html에서 patch-data를 찾지 못함');
const patch = JSON.parse(pd[1]);
if (!html.includes(`ver ${patch.ver} ·`)) throw new Error(`patch-data의 버전(${patch.ver})과 화면의 ver 표기가 다름`);
await fs.writeFile(path.join(out, 'version.json'), JSON.stringify(patch));
// 앱 설치·오프라인(PWA): 매니페스트, 아이콘, 서비스 워커. 페이지는 항상 네트워크 먼저(새 패치가 바로 보이도록), 끊겼을 때만 저장본.
for (const n of ['icon-192.png', 'icon-512.png']) await fs.copyFile(path.join(root, 'build', n), path.join(out, 'assets', n));
await fs.writeFile(path.join(out, 'manifest.webmanifest'), JSON.stringify({
  name: '부장님, 퇴근하겠습니다', short_name: '퇴근하겠습니다', description: '6시 전에 업무 14개를 끝내고 퇴근하라. 틀리면 1번부터 다시.',
  lang: 'ko', start_url: './', scope: './', display: 'fullscreen', orientation: 'landscape', background_color: '#151C28', theme_color: '#151C28',
  icons: [{ src: 'assets/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'assets/icon-512.png', sizes: '512x512', type: 'image/png' }],
}));
await fs.writeFile(path.join(out, 'sw.js'), `const C = 'toegun-${patch.ver}', SHELL = ['./', 'manifest.webmanifest', ${ASSETS.map(([n]) => `'assets/${n}'`).join(', ')}, 'assets/icon-192.png', 'assets/icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(SHELL))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), font = /^fonts\\.(googleapis|gstatic)\\.com$/.test(u.hostname);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !font) || u.pathname.endsWith('version.json') || u.pathname.includes('/love/')) return;
  if (e.request.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('index.html'))
    e.respondWith(fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put('./', cp)); } return r; }).catch(() => caches.match('./')));
  else e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(n => { if (n.ok || n.type === 'opaque') { const cp = n.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return n; })));
});
`);
// 같은 사이트의 다른 게임: love/ (내 마음, 결재 바랍니다) 를 그대로 dist/web/love 로 복사한다
await fs.cp(path.join(root, 'love'), path.join(out, 'love'), { recursive: true });
// 보안 인증(captcha) 미니게임의 사진·렌더: captcha/ 를 그대로 dist/web/captcha 로 복사한다
await fs.cp(path.join(root, 'captcha'), path.join(out, 'captcha'), { recursive: true });
const left = [...html.matchAll(/(?:src|href)="(https?:[^"]+)"|url\('(https?:[^']+)'\)/g)].map(m => m[1] || m[2]);
console.log('dist/web 완료. 남은 외부 참조:', left.length ? left : '없음');
