// dist/web → desktop/web 복사 후 Electron으로 Windows exe 패키징
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mod = await import('@electron/packager');
const packager = mod.packager || mod.default;
await fs.rm(path.join(root, 'desktop', 'web'), { recursive: true, force: true });
await fs.cp(path.join(root, 'dist', 'web'), path.join(root, 'desktop', 'web'), { recursive: true });
const paths = await packager({
  dir: path.join(root, 'desktop'), out: path.join(root, 'dist'), overwrite: true,
  name: 'BujangToegun', platform: 'win32', arch: 'x64', asar: true, icon: path.join(root, 'build', 'icon.ico'),
  electronVersion: require('electron/package.json').version,
  appCopyright: 'Joseph Game Studio',
  win32metadata: { CompanyName: 'Joseph Game Studio', ProductName: '부장님, 퇴근하겠습니다', FileDescription: '부장님, 퇴근하겠습니다' },
});
console.log('exe:', paths);
