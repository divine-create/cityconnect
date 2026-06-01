'use client';

import { ReactNode, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { hasBusinessRole, BUSINESS_TYPES, type BusinessRole } from '@/lib/businessRoles';

/**
 * Gates a business dashboard: if the signed-in user hasn't onboarded this
 * business type, send them to the onboarding form for it. Pairs with
 * ProtectedRoute (which handles auth) — this only checks the business role.
 */
export function BusinessGuard({ role, children }: { role: BusinessRole; children: ReactNode }) {
  const router = useRouter();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (hasBusinessRole(role)) {
      setChecked(true);
    } else {
      router.replace(`/business/${role}`);
    }
  }, [role, router]);

  if (!checked) {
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
