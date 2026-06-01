'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import { ClinicCard } from '@/components/ClinicCard';
import type { Clinic } from '@/lib/api';

const TYPES = ['All', 'Hospital', 'Clinic', 'Pharmacy', 'Laboratory'];

export function HealthListings({ initialData }: { initialData: Clinic[] }) {
  const [search, setSearch] = useState('');
  const [type, setType] = useState('All');

  const filtered = initialData.filter((c) => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase());
    const matchType = type === 'All' || c.type.toUpperCase() === type.toUpperCase();
    return matchSearch && matchType;
  });

  const openCount = initialData.filter((c) => c.is_open).length;

  return (
    <div>
      {/* Stats */}
      <div className="mb-6 flex items-center gap-4 text-sm text-gray-500">
        <span><strong className="text-gray-900">{initialData.length}</strong> providers</span>
        <span className="h-1 w-1 rounded-full bg-gray-300" />
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-cyan-500" />
          <strong className="text-gray-900">{openCount}</strong> open now
        </span>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          className="h-11 w-full rounded-xl border border-gray-200 bg-white pl-10 pr-4 text-sm shadow-sm outline-none transition focus:border-[#0f9b58] focus:ring-2 focus:ring-[#0f9b58]/10 placeholder:text-gray-400"
          placeholder="Find a clinic or doctor..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Filters */}
      <div className="mb-6 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {TYPES.map((t) => (
          <button
            key={t}
            onClick={() => setType(t)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-all ${
              type === t
                ? 'bg-[#1a1a2e] text-white shadow-md'
                : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-white py-20 text-center">
          <div className="mb-3 text-5xl">🏥</div>
          <p className="font-medium text-gray-900">No providers found</p>
          <p className="mt-1 text-sm text-gray-500">
            {search ? `No results for "${search}"` : 'Try a different filter'}
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((c) => <ClinicCard key={c.id} clinic={c} />)}
        </div>
      )}
    </div>
  );
}
