const { app, BrowserWindow } = require('electron');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.whenReady().then(() => { const w = new BrowserWindow({ width: 1280, height: 720, useContentSize: true, show: false, backgroundColor: '#151C28', title: '퇴근 게임 속도 시험', webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false } }); w.setMenuBarVisibility(false); w.webContents.setAudioMuted(true); w.once('ready-to-show', () => w.showInactive()); w.loadURL(process.env.AB_URL); });
app.on('window-all-closed', () => app.quit());
