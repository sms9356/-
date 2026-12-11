const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('path');
app.setName('부장님, 퇴근하겠습니다');
// 실행하자마자 타이틀 음악이 나오도록 자동 재생 허용
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
function create() {
  const win = new BrowserWindow({
    width: 1280, height: 720, minWidth: 960, minHeight: 540,
    useContentSize: true, backgroundColor: '#151C28', autoHideMenuBar: true, show: false,
    title: '부장님, 퇴근하겠습니다',
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  Menu.setApplicationMenu(null);
  win.setAspectRatio(16 / 9);
  win.once('ready-to-show', () => win.show());
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11' || (input.alt && input.key === 'Enter')) { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
  });
  win.loadFile(path.join(__dirname, 'web', 'index.html'));
}
app.whenReady().then(create);
app.on('window-all-closed', () => app.quit());
