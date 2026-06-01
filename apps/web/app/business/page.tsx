'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, LayoutDashboard } from 'lucide-react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import {
  BUSINESS_ROLES,
  BUSINESS_TYPES,
  getBusinessRoles,
  type BusinessRole,
} from '@/lib/businessRoles';

function BusinessHub() {
  const [roles, setRoles] = useState<BusinessRole[]>([]);

  useEffect(() => {
    setRoles(getBusinessRoles());
  }, []);

  return (
    <div className="container mx-auto max-w-4xl px-4 py-10">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-[#1a1a2e]">Sell on CityConnect</h1>
        <p className="mt-2 text-gray-500">
          Reach residents in your district. Pick what you want to set up — it takes a minute,
          and there&apos;s no sign-up fee.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {BUSINESS_ROLES.map((role) => {
          const meta = BUSINESS_TYPES[role];
          const owned = roles.includes(role);
          return (
            <Link
              key={role}
              href={owned ? meta.dashboard : `/business/${role}`}
              className="group flex items-start gap-4 rounded-2xl border bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#0f9b58]/30 hover:shadow-md"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gray-50 text-2xl">
                {meta.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-[#1a1a2e]">{meta.label}</p>
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-gray-500">
                    {meta.vertical}
                  </span>
                </div>
                <p className="mt-0.5 text-sm text-gray-500">{meta.tagline}</p>
                <span className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-[#0f9b58]">
                  {owned ? (
                    <>
                      <LayoutDashboard className="h-3.5 w-3.5" />
                      Go to dashboard
                    </>
                  ) : (
                    <>
                      Set up
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </>
                  )}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default function BusinessPage() {
  return (
    <ProtectedRoute>
      <BusinessHub />
    </ProtectedRoute>
  );
}
