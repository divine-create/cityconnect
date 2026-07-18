'use client';

import { ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { BUSINESS_TYPES, type BusinessRole } from '@/lib/businessRoles';
import { useBusinessRoles } from '@/hooks/useBusinessRoles';

/**
 * Gates a business dashboard against the SERVER-known roles for this user.
 * If the signed-in user doesn't own this business type, send them to the
 * onboarding form. Pairs with ProtectedRoute (which handles auth) — this only
 * checks the business role. Because the check is API-backed, a user's
 * dashboards work on any device, not just the browser they onboarded in.
 */
export function BusinessGuard({ role, children }: { role: BusinessRole; children: ReactNode }) {
  const router = useRouter();
  const { hasRole, isLoading } = useBusinessRoles();
  const allowed = hasRole(role);

  useEffect(() => {
    if (!isLoading && !allowed) {
      router.replace(`/business/${role}`);
    }
  }, [isLoading, allowed, role, router]);

  if (isLoading || !allowed) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mb-2 text-4xl">{BUSINESS_TYPES[role].emoji}</div>
          <p className="text-sm text-gray-400">Loading your {BUSINESS_TYPES[role].label.toLowerCase()}…</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
