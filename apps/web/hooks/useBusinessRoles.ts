'use client';

import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from './useAuth';
import {
  BUSINESS_ROLES,
  getBusinessRoles,
  setBusinessRolesCache,
  type BusinessRole,
} from '@/lib/businessRoles';
import {
  restaurantApi,
  merchantApi,
  healthApi,
  housingApi,
  eventsApi,
  deliveryApi,
} from '@/lib/api';

// Each role is owned by the user iff its "/…/me" lookup resolves (404 = not that role).
const FETCHERS: Record<BusinessRole, () => Promise<unknown>> = {
  restaurant: restaurantApi.getMyRestaurant,
  merchant: merchantApi.getMyMerchant,
  clinic: healthApi.getMyClinic,
  landlord: housingApi.getMyLandlord,
  organiser: eventsApi.getMyOrganiser,
  rider: deliveryApi.getMyRider,
};

async function detectRoles(): Promise<BusinessRole[]> {
  const results = await Promise.allSettled(BUSINESS_ROLES.map((r) => FETCHERS[r]()));
  const roles = BUSINESS_ROLES.filter((_, i) => results[i].status === 'fulfilled');
  setBusinessRolesCache(roles); // keep the local cache in sync with the server
  return roles;
}

export interface UseBusinessRolesResult {
  roles: BusinessRole[];
  isLoading: boolean;
  hasRole: (role: BusinessRole) => boolean;
  refetch: () => void;
}

/**
 * Server-authoritative business roles for the signed-in user. The user's
 * businesses live in the DB tied to their account, so they follow the account
 * across devices/browsers — unlike the old localStorage-only tracking.
 * While the first request is in flight we fall back to the local cache to
 * avoid a flash of "no businesses".
 */
export function useBusinessRoles(): UseBusinessRolesResult {
  const { isAuthenticated } = useAuth();

  const query = useQuery({
    queryKey: ['businessRoles'],
    queryFn: detectRoles,
    enabled: isAuthenticated,
    staleTime: 60_000,
  });

  // When the user signs out, the query is disabled and stale data should not leak.
  useEffect(() => {
    if (!isAuthenticated) return;
  }, [isAuthenticated]);

  const roles: BusinessRole[] = isAuthenticated
    ? query.data ?? getBusinessRoles()
    : [];

  return {
    roles,
    // Only "loading" before we have any answer (data or cache fallback handles the rest).
    isLoading: isAuthenticated && query.isLoading && getBusinessRoles().length === 0,
    hasRole: (role) => roles.includes(role),
    refetch: query.refetch,
  };
}
