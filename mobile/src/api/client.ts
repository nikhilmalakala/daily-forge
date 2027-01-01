// API client layer.
// DEMO MODE (default): EXPO_PUBLIC_API_URL unset -> every call short-circuits
// to local demo behaviour in AppContext; app is fully usable offline.
// API MODE: set EXPO_PUBLIC_API_URL=https://your-backend -> JWT from
// SecureStore is attached; auth/tasks/etc. hit the backend, local state
// remains the offline cache. Settings screen shows which mode is active.
import * as SecureStore from 'expo-secure-store';

export const API_URL: string | undefined = process.env.EXPO_PUBLIC_API_URL;
export const isApiMode = () => !!API_URL;
const TOKEN_KEY = 'daily-forge-jwt';

export async function saveToken(t: string | null) {
  try { t ? await SecureStore.setItemAsync(TOKEN_KEY, t) : await SecureStore.deleteItemAsync(TOKEN_KEY); } catch {}
}
export async function getToken(): Promise<string | null> {
  try { return await SecureStore.getItemAsync(TOKEN_KEY); } catch { return null; }
}

export async function api<T = any>(path: string, opts: { method?: string; body?: unknown } = {}): Promise<T> {
  if (!API_URL) throw new Error('demo-mode');
  const token = await getToken();
  const res = await fetch(`${API_URL.replace(/\/$/, '')}${path}`, {
    method: opts.method ?? 'GET',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${await res.text().catch(() => '')}`);
  return res.json().catch(() => ({} as T));
}

export const AuthApi = {
  login: (email: string, password: string) => api('/api/auth/login', { method: 'POST', body: { email, password } }),
  register: (username: string, email: string, password: string) => api('/api/auth/register', { method: 'POST', body: { username, email, password } }),
  forgot: (email: string) => api('/api/auth/forgot-password', { method: 'POST', body: { email } }),
  reset: (email: string, code: string, password: string) => api('/api/auth/reset-password', { method: 'POST', body: { token: code, password } }),
  // Google sign-in structure: backend exposes /auth/google (OAuth redirect /
  // ID-token exchange). Wire expo-auth-session + Google client IDs here;
  // button exists in UI and explains this in demo mode.
  google: (idToken: string) => api('/api/auth/google', { method: 'POST', body: { idToken } }),
  deleteAccount: () => api('/api/auth/account', { method: 'DELETE', body: { confirm: 'DELETE' } }),
};
export const SyncApi = {
  playerStats: () => api('/api/profile/stats'),
  adminStats: () => api('/api/admin/stats'),
};
