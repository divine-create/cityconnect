'use client';

// A user becomes a "business" by onboarding an entity (restaurant, shop, etc).
// The User table has no role column, so for the web launch we remember which
// business types the signed-in user has set up in localStorage and use that to
// surface their dashboard(s). The server remains the source of truth for the
// business data itself (every onboard POST ties the entity to the JWT user).

export type BusinessRole =
  | 'restaurant'
  | 'merchant'
  | 'clinic'
  | 'landlord'
  | 'organiser'
  | 'rider';

export interface BusinessTypeMeta {
  label: string;
  emoji: string;
  tagline: string;
  vertical: string;
  dashboard: string;
}

export const BUSINESS_TYPES: Record<BusinessRole, BusinessTypeMeta> = {
  restaurant: { label: 'Restaurant', emoji: '🍔', tagline: 'Receive food orders and manage your menu', vertical: 'CitiEats', dashboard: '/dashboard/restaurant' },
  merchant:   { label: 'Shop', emoji: '🛒', tagline: 'Sell products and fulfil deliveries', vertical: 'CitiMarket', dashboard: '/dashboard/merchant' },
  clinic:     { label: 'Clinic', emoji: '🏥', tagline: 'Offer appointments and manage doctors', vertical: 'CitiHealth', dashboard: '/dashboard/clinic' },
  landlord:   { label: 'Landlord', emoji: '🏠', tagline: 'List properties and handle enquiries', vertical: 'CitiHomes', dashboard: '/dashboard/landlord' },
  organiser:  { label: 'Event Organiser', emoji: '🎟️', tagline: 'Create events and sell tickets', vertical: 'CitiLive', dashboard: '/dashboard/organiser' },
  rider:      { label: 'Delivery Rider', emoji: '🛵', tagline: 'Accept delivery jobs and earn', vertical: 'CitiMove', dashboard: '/dashboard/rider' },
};

export const BUSINESS_ROLES = Object.keys(BUSINESS_TYPES) as BusinessRole[];

const KEY = 'cc.businessRoles';

export function getBusinessRoles(): BusinessRole[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((r): r is BusinessRole => BUSINESS_ROLES.includes(r as BusinessRole));
  } catch {
    return [];
  }
}

export function addBusinessRole(role: BusinessRole): BusinessRole[] {
  const current = getBusinessRoles();
  if (current.includes(role)) return current;
  const next = [...current, role];
  setBusinessRolesCache(next);
  return next;
}

// Overwrite the local cache with the authoritative set from the server.
export function setBusinessRolesCache(roles: BusinessRole[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(roles));
  } catch {
    /* storage disabled — non-fatal */
  }
}

export function clearBusinessRolesCache(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* non-fatal */
  }
}

export function hasBusinessRole(role: BusinessRole): boolean {
  return getBusinessRoles().includes(role);
}
