/**
 * Lightweight access token holder.
 * - Keeps the token in memory for requests.
 * - Mirrors it to sessionStorage so a tab refresh can rehydrate.
 * Never store the refresh token here – it stays in the httpOnly cookie.
 */
const STORAGE_KEY = 'sano:accessToken';

let inMemoryToken: string | null = null;

const hasWindow = () => typeof window !== 'undefined';

export const tokenManager = {
  get(): string | null {
    if (inMemoryToken) {
      return inMemoryToken;
    }
    if (!hasWindow()) {
      return null;
    }
    const fromStorage = window.sessionStorage.getItem(STORAGE_KEY);
    inMemoryToken = fromStorage;
    return fromStorage;
  },

  set(token: string | null) {
    inMemoryToken = token;
    if (!hasWindow()) {
      return;
    }
    if (token) {
      window.sessionStorage.setItem(STORAGE_KEY, token);
    } else {
      window.sessionStorage.removeItem(STORAGE_KEY);
    }
  },

  clear() {
    this.set(null);
  },
};

export type AccessToken = string;

