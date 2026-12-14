const { app, BrowserWindow, shell } = require('electron');
const path = require('node:path');
const scheme = 'com.zedalit.grindcore';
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
  win = new BrowserWindow({width:1180,height:820,minWidth:850,minHeight:620,backgroundColor:'#090912',autoHideMenuBar:true,title:'ZEDALIT — Grind Core',webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true}});
  win.loadFile(path.join(__dirname,'..','index.html'));
  win.webContents.setWindowOpenHandler(({url}) => { if (url.startsWith('https://')) shell.openExternal(url); return {action:'deny'}; });
  win.webContents.on('did-finish-load', () => { if (pendingUrl) { win.webContents.send('zedalit-auth-url',pendingUrl); pendingUrl=null; } });
  win.on('closed',()=>{win=null;});
}
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance',(_event,argv)=>{ const url=argv.find(isAuthUrl); if(url) deliver(url); if(win){if(win.isMinimized())win.restore();win.focus();} });
  app.whenReady().then(()=>{ const url=process.argv.find(isAuthUrl); if(url)pendingUrl=url; createWindow(); app.on('open-url',(event,url)=>{event.preventDefault();deliver(url);}); });
  app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit();});
  app.on('activate',()=>{if(BrowserWindow.getAllWindows().length===0)createWindow();});
}
