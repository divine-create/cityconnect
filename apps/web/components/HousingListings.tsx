'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import { PropertyCard } from '@/components/PropertyCard';
import type { Property } from '@/lib/api';

const TYPES = ['All', 'Apartment', 'House', 'Room', 'Studio', 'Duplex'];

export function HousingListings({ initialData }: { initialData: Property[] }) {
  const [type, setType] = useState('All');
  const [minRent, setMinRent] = useState('');
  const [maxRent, setMaxRent] = useState('');

  const filtered = initialData.filter((p) => {
    const matchType = type === 'All' || p.type.toUpperCase() === type.toUpperCase();
    const matchMin = !minRent || Number(p.rent_amount) >= parseInt(minRent);
    const matchMax = !maxRent || Number(p.rent_amount) <= parseInt(maxRent);
    return matchType && matchMin && matchMax;
  });

  return (
    <div>
      <div className="mb-6 flex items-center gap-4 text-sm text-gray-500">
        <span><strong className="text-gray-900">{initialData.length}</strong> properties</span>
        <span className="h-1 w-1 rounded-full bg-gray-300" />
        <span><strong className="text-gray-900">{filtered.length}</strong> matching filters</span>
      </div>

      {/* Type filters */}
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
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

      {/* Rent range */}
      <div className="mb-6 flex gap-3">
        <div className="flex-1">
          <input
            type="number"
            className="h-11 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm shadow-sm outline-none transition focus:border-[#0f9b58] focus:ring-2 focus:ring-[#0f9b58]/10 placeholder:text-gray-400"
            placeholder="Min rent (₦)"
            value={minRent}
            onChange={(e) => setMinRent(e.target.value)}
          />
        </div>
        <div className="flex-1">
          <input
            type="number"
            className="h-11 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm shadow-sm outline-none transition focus:border-[#0f9b58] focus:ring-2 focus:ring-[#0f9b58]/10 placeholder:text-gray-400"
            placeholder="Max rent (₦)"
            value={maxRent}
            onChange={(e) => setMaxRent(e.target.value)}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-white py-20 text-center">
          <div className="mb-3 text-5xl">🏠</div>
          <p className="font-medium text-gray-900">No properties found</p>
          <p className="mt-1 text-sm text-gray-500">Try adjusting your filters</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => <PropertyCard key={p.id} property={p} />)}
        </div>
      )}
    </div>
  );
}
