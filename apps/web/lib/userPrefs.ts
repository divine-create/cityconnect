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
// Each address can carry a free-text note (e.g. "Gate code 1234, ring left bell").
export interface SavedAddress {
  address: string;
  note?: string;
}

function readAddresses(): SavedAddress[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ADDRESSES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    // Backward-compat: older entries were plain strings.
    return parsed
      .map((v): SavedAddress | null => {
        if (typeof v === 'string') return { address: v };
        if (v && typeof v.address === 'string') {
          return { address: v.address, note: typeof v.note === 'string' ? v.note : undefined };
        }
        return null;
      })
      .filter((v): v is SavedAddress => v !== null);
  } catch {
    return [];
  }
}

function writeAddresses(list: SavedAddress[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ADDRESSES_KEY, JSON.stringify(list));
  } catch {
    /* quota or disabled storage — non-fatal */
  }
}

export function getSavedAddresses(): SavedAddress[] {
  return readAddresses();
}

export function saveAddress(address: string, note?: string): SavedAddress[] {
  const trimmed = address.trim();
  if (!trimmed) return getSavedAddresses();
  const existing = getSavedAddresses().filter((a) => a.address.toLowerCase() !== trimmed.toLowerCase());
  const next = [{ address: trimmed, note: note?.trim() || undefined }, ...existing].slice(0, 8);
  writeAddresses(next);
  return next;
}

export function removeAddress(address: string): SavedAddress[] {
  const next = getSavedAddresses().filter((a) => a.address !== address);
  writeAddresses(next);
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
