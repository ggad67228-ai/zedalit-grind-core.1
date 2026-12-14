const { app, BrowserWindow, shell, ipcMain, Notification } = require('electron');
const path = require('node:path');
const scheme = 'com.zedalit.grindcore';
const REPO_RELEASES_API = 'https://api.github.com/repos/ggad67228-ai/zedalit-grind-core.1/releases/latest';
let win;
let pendingUrl = null;
const isAuthUrl = value => typeof value === 'string' && value.startsWith(scheme + '://auth-callback');

if (process.defaultApp && process.argv.length >= 2) app.setAsDefaultProtocolClient(scheme, process.execPath, [path.resolve(process.argv[1])]);
else app.setAsDefaultProtocolClient(scheme);

function deliver(url) {
  if (!isAuthUrl(url)) return;
  if (win && !win.webContents.isLoading()) win.webContents.send('zedalit-auth-url', url);
  else pendingUrl = url;
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 860, minWidth: 850, minHeight: 620,
    backgroundColor: '#090912', autoHideMenuBar: true,
    title: 'ZEDALIT — Grind Core',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true, nodeIntegration: false, sandbox: true
    }
  });
  win.loadFile(path.join(__dirname, '..', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('did-finish-load', () => {
    if (pendingUrl) { win.webContents.send('zedalit-auth-url', pendingUrl); pendingUrl = null; }
  });
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    const key = String(input.key || '').toLowerCase();
    if (key === 'f11' || (input.control && input.shift && key === 'f')) {
      event.preventDefault();
      win.setFullScreen(!win.isFullScreen());
    } else if (input.control && (key === '+' || key === '=' || key === '-' || key === '0')) {
      event.preventDefault();
      const current = win.webContents.getZoomFactor();
      const next = key === '0' ? 1 : Math.max(0.8, Math.min(1.4, current + (key === '-' ? -0.1 : 0.1)));
      win.webContents.setZoomFactor(next);
      win.webContents.send('zedalit-zoom-changed', next);
    }
  });
  win.on('closed', () => { win = null; });
}

ipcMain.handle('zedalit:get-desktop-info', () => ({
  version: app.getVersion(),
  platform: process.platform,
  fullscreen: !!win?.isFullScreen(),
  zoom: win?.webContents.getZoomFactor() || 1
}));
ipcMain.handle('zedalit:set-zoom', (_event, value) => {
  if (!win || typeof value !== 'number' || !Number.isFinite(value)) return 1;
  const zoom = Math.max(0.8, Math.min(1.4, value));
  win.webContents.setZoomFactor(zoom);
  return zoom;
});
ipcMain.handle('zedalit:toggle-fullscreen', () => {
  if (!win) return false;
  win.setFullScreen(!win.isFullScreen());
  return win.isFullScreen();
});
ipcMain.handle('zedalit:notify', (_event, payload) => {
  if (!Notification.isSupported()) return { ok: false, message: 'Уведомления Windows недоступны.' };
  const title = String(payload?.title || 'ZEDALIT').slice(0, 80);
  const body = String(payload?.body || '').slice(0, 220);
  new Notification({ title, body }).show();
  return { ok: true };
});
ipcMain.handle('zedalit:check-updates', async () => {
  try {
    const response = await fetch(REPO_RELEASES_API, {
      headers: { 'Accept': 'application/vnd.github+json', 'User-Agent': 'ZEDALIT-Desktop' },
      signal: AbortSignal.timeout(8000)
    });
    if (response.status === 404) return { ok: true, available: false, message: 'Опубликованных релизов пока нет.', releasesUrl: 'https://github.com/ggad67228-ai/zedalit-grind-core.1/releases' };
    if (!response.ok) throw new Error('GitHub вернул статус ' + response.status);
    const release = await response.json();
    return {
      ok: true, available: true, version: release.tag_name || 'Новая версия',
      notes: String(release.body || '').slice(0, 1200),
      url: /^https:\/\//.test(release.html_url || '') ? release.html_url : 'https://github.com/ggad67228-ai/zedalit-grind-core.1/releases'
    };
  } catch (error) {
    return { ok: false, message: 'Не удалось проверить обновления: ' + String(error.message || error) };
  }
});

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', (_event, argv) => {
    const url = argv.find(isAuthUrl);
    if (url) deliver(url);
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
  });
  app.whenReady().then(() => {
    const url = process.argv.find(isAuthUrl);
    if (url) pendingUrl = url;
    createWindow();
    app.on('open-url', (event, url) => { event.preventDefault(); deliver(url); });
  });
  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
}
