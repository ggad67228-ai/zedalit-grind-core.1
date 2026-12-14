const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('zedalitDesktop', {
  onAuthUrl(callback) {
    if (typeof callback !== 'function') return;
    ipcRenderer.on('zedalit-auth-url', async (_event, url) => {
      try {
        const client = window.ZEDALIT_AUTH_CLIENT;
        if (!client) throw new Error('Auth client is not ready');
        const parsed = new URL(url);
        const hash = new URLSearchParams(parsed.hash.replace(/^#/, ''));
        const access_token = hash.get('access_token') || parsed.searchParams.get('access_token');
        const refresh_token = hash.get('refresh_token') || parsed.searchParams.get('refresh_token');
        const code = parsed.searchParams.get('code');
        if (access_token && refresh_token) {
          const { error } = await client.auth.setSession({ access_token, refresh_token });
          if (error) throw error;
        } else if (code) {
          const { error } = await client.auth.exchangeCodeForSession(code);
          if (error) throw error;
        }
        callback({ok:true});
      } catch (error) {
        console.error('ZEDALIT desktop auth callback failed:', error);
        callback({ok:false,message:String(error.message || error)});
      }
    });
  },
  getInfo() { return ipcRenderer.invoke('zedalit:get-desktop-info'); },
  setZoom(value) { return ipcRenderer.invoke('zedalit:set-zoom', value); },
  toggleFullscreen() { return ipcRenderer.invoke('zedalit:toggle-fullscreen'); },
  notify(payload) { return ipcRenderer.invoke('zedalit:notify', payload); },
  checkUpdates() { return ipcRenderer.invoke('zedalit:check-updates'); },
  onZoomChanged(callback) {
    if (typeof callback === 'function') ipcRenderer.on('zedalit-zoom-changed', (_event, value) => callback(value));
  }
});
