'use client';

// Lightweight client-side preferences persisted in localStorage. These are
// conveniences that don't warrant a backend schema change for the web launch:
//   - saved delivery addresses (reused at checkout + managed in profile)
//   - which orders the user has already rated (the API has no per-order rating
//     flag, so we remember locally to hide the rating prompt after submitting)

const ADDRESSES_KEY = 'cc.savedAddresses';
const RATED_KEY = 'cc.ratedOrders';

function readList(key: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function writeList(key: string, list: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(list));
  } catch {
    /* quota or disabled storage — non-fatal */
  }
}

// ─── Saved delivery addresses ───────────────────────────────────────────────
export function getSavedAddresses(): string[] {
  return readList(ADDRESSES_KEY);
}

export function saveAddress(address: string): string[] {
  const trimmed = address.trim();
  if (!trimmed) return getSavedAddresses();
  const existing = getSavedAddresses().filter((a) => a.toLowerCase() !== trimmed.toLowerCase());
  const next = [trimmed, ...existing].slice(0, 8); // most-recent first, cap at 8
  writeList(ADDRESSES_KEY, next);
  return next;
}

export function removeAddress(address: string): string[] {
  const next = getSavedAddresses().filter((a) => a !== address);
  writeList(ADDRESSES_KEY, next);
  return next;
}

// ─── Rated orders ───────────────────────────────────────────────────────────
export function isOrderRated(orderId: string): boolean {
  return readList(RATED_KEY).includes(orderId);
}

export function markOrderRated(orderId: string): void {
  const list = readList(RATED_KEY);
  if (!list.includes(orderId)) writeList(RATED_KEY, [orderId, ...list].slice(0, 200));
}
