/**
 * auth-store.ts
 *
 * Client-side view of the login state.
 *
 * The real session is a signed HttpOnly cookie that scripts cannot read, and
 * the server checks it on every API call (src/api/auth.ts). The flag kept here
 * only decides whether to show the app or the login page.
 */

import { create } from 'zustand';
import { resetReminder } from '@/lib/deadline-reminder';

const LS_AUTH_KEY = 'athena_logged_in';

function readAuthFlag(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(LS_AUTH_KEY) === 'true';
  } catch {
    return false;
  }
}

function writeAuthFlag(value: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (value) {
      window.localStorage.setItem(LS_AUTH_KEY, 'true');
    } else {
      window.localStorage.removeItem(LS_AUTH_KEY);
    }
  } catch {
    // ignore
  }
}

interface AuthState {
  isAuthenticated: boolean;
  /** Resolves to null once logged in, or to the message to show. */
  login: (password: string) => Promise<string | null>;
  logout: () => Promise<void>;
  /** Returns to the login page if the server no longer accepts the session. */
  checkSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => {
  const setAuthenticated = (value: boolean) => {
    writeAuthFlag(value);
    set({ isAuthenticated: value });
  };

  return {
    isAuthenticated: readAuthFlag(),

    login: async (password) => {
      try {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password }),
        });
        if (response.ok) {
          resetReminder();
          setAuthenticated(true);
          return null;
        }
        const payload: any = await response.json().catch(() => null);
        return payload?.error || 'Could not log in. Please try again.';
      } catch {
        return 'Could not reach the server. Check your connection and try again.';
      }
    },

    logout: async () => {
      const response = await fetch('/api/auth/logout', { method: 'POST' }).catch(() => null);
      // 401 means the session had already ended, so there is nothing left to clear.
      if (response?.ok || response?.status === 401) {
        setAuthenticated(false);
        return;
      }
      // Only the server can clear the cookie, so don't claim to be locked while it still works.
      window.dispatchEvent(
        new CustomEvent('add-toast', {
          detail: { message: 'Could not lock Athena. Check your connection and try again.', type: 'error' },
        }),
      );
    },

    checkSession: async () => {
      // Being offline is not being logged out: only a 401 ends the session.
      const response = await fetch('/api/auth/session', { cache: 'no-store' }).catch(() => null);
      if (response?.status === 401) setAuthenticated(false);
    },
  };
});
