'use client';

import Cookies from 'js-cookie';

const TOKEN_KEY = 'cc_token';
const REFRESH_KEY = 'cc_refresh';

export function saveToken(token: string): void {
  Cookies.set(TOKEN_KEY, token, { expires: new Date(Date.now() + 15 * 60 * 1000) });
}

export function saveRefreshToken(token: string): void {
  Cookies.set(REFRESH_KEY, token, { expires: 30 });
}

export function getToken(): string | undefined {
  return Cookies.get(TOKEN_KEY);
}

export function clearTokens(): void {
  Cookies.remove(TOKEN_KEY);
  Cookies.remove(REFRESH_KEY);
}

export function isAuthenticated(): boolean {
  return !!Cookies.get(TOKEN_KEY);
}
