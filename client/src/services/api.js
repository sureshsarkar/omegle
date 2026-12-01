// Tolerate a trailing slash in VITE_API_URL ("https://x.onrender.com/" would produce "//api/...")
const BASE = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

const TOKEN_KEY = 'guest_token';

const get = () => { try { return sessionStorage.getItem(TOKEN_KEY); } catch { return null; } };
const set = (t) => { try { sessionStorage.setItem(TOKEN_KEY, t); } catch { /* ignore */ } };
export const clearToken = () => { try { sessionStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ } };

/** Create (or refresh) the anonymous guest session. No credentials involved. */
export async function ensureGuestSession(language = 'en') {
  const res = await fetch(`${BASE}/api/session`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: get(), language }),
  });
  if (!res.ok) throw new Error('session_failed');
  const data = await res.json();
  set(data.token);
  return data;
}

export async function fetchIceServers() {
  try {
    const res = await fetch(`${BASE}/api/ice`);
    if (!res.ok) throw new Error();
    const { iceServers } = await res.json();
    return iceServers;
  } catch {
    return [{ urls: 'stun:stun.l.google.com:19302' }];
  }
}

export const socketUrl = () => BASE || undefined;
