import { App } from '@capacitor/app';

async function handleAuthUrl(url) {
  try {
    const callback = new URL(url);
    const client = window.ZEDALIT_AUTH_CLIENT;
    if (!client) return;
    const hash = new URLSearchParams(callback.hash.replace(/^#/, ''));
    const query = callback.searchParams;
    const access_token = hash.get('access_token') || query.get('access_token');
    const refresh_token = hash.get('refresh_token') || query.get('refresh_token');
    const code = query.get('code');
    if (access_token && refresh_token) {
      const { error } = await client.auth.setSession({ access_token, refresh_token });
      if (error) throw error;
    } else if (code) {
      const { error } = await client.auth.exchangeCodeForSession(code);
      if (error) throw error;
    }
  } catch (error) {
    console.error('ZEDALIT auth callback failed:', error);
  }
}

App.addListener('appUrlOpen', ({ url }) => handleAuthUrl(url));
App.getLaunchUrl().then((launch) => {
  if (launch?.url) handleAuthUrl(launch.url);
}).catch((error) => console.error('ZEDALIT launch URL failed:', error));
