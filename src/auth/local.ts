import type { Auth } from './port';

type Session = { email: string; token: string };

const key = 'arche.session';
const listeners = new Set<() => void>();

function read(): Session | null {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? 'null') as Partial<Session> | null;
    return value?.email && value.token ? { email: value.email, token: value.token } : null;
  } catch {
    return null;
  }
}

function write(session: Session | null) {
  if (session) localStorage.setItem(key, JSON.stringify(session));
  else localStorage.removeItem(key);
  for (const listener of listeners) listener();
}

/** Development adapter: asks the local API for a token. The deployed API has no such endpoint. */
export const localAuth: Auth = {
  email: () => read()?.email ?? null,
  token: () => Promise.resolve(read()?.token ?? null),
  async signIn(email) {
    const response = await fetch('/api/local/sign-in', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email }),
    }).catch(() => null);
    if (!response?.ok) throw new Error('Sign-in failed. Is the local API running on port 3100?');
    const { token } = (await response.json()) as { token: string };
    write({ email, token });
  },
  signOut: () => {
    if (read()) write(null);
  },
  subscribe(listener) {
    listeners.add(listener);
    window.addEventListener('storage', listener); // sign-outs in other tabs
    return () => {
      listeners.delete(listener);
      window.removeEventListener('storage', listener);
    };
  },
};
