'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import { RestaurantCard } from '@/components/RestaurantCard';
import type { Restaurant } from '@/lib/api';

const CUISINES = ['All', 'Nigerian', 'Chinese', 'Continental', 'Fast Food', 'Grill', 'Seafood'];

type SortKey = 'recommended' | 'rating' | 'fastest';
const SORTS: { key: SortKey; label: string }[] = [
  { key: 'recommended', label: 'Recommended' },
  { key: 'rating', label: 'Top rated' },
  { key: 'fastest', label: 'Fastest' },
];

export function FoodListings({
  initialData,
  initialSearch = '',
}: {
  initialData: Restaurant[];
  initialSearch?: string;
}) {
  const [search, setSearch] = useState(initialSearch);
  const [cuisine, setCuisine] = useState('All');
  const [openOnly, setOpenOnly] = useState(false);
  const [sort, setSort] = useState<SortKey>('recommended');

  const filtered = initialData
    .filter((r) => {
      const matchSearch =
        r.name.toLowerCase().includes(search.toLowerCase()) ||
        r.cuisine_type.toLowerCase().includes(search.toLowerCase());
      const matchCuisine = cuisine === 'All' || r.cuisine_type.toLowerCase().includes(cuisine.toLowerCase());
      const matchOpen = !openOnly || r.is_open;
      return matchSearch && matchCuisine && matchOpen;
    })
    .sort((a, b) => {
      if (sort === 'rating') return (b.avg_rating ?? 0) - (a.avg_rating ?? 0);
      if (sort === 'fastest') return (a.prep_time_min ?? 999) - (b.prep_time_min ?? 999);
      // recommended: open first, then by rating
      if (a.is_open !== b.is_open) return a.is_open ? -1 : 1;
      return (b.avg_rating ?? 0) - (a.avg_rating ?? 0);
    });

  const openCount = initialData.filter((r) => r.is_open).length;

  return (
    <div>
      {/* Stats */}
      <div className="mb-6 flex items-center gap-4 text-sm text-gray-500">
        <span><strong className="text-gray-900">{initialData.length}</strong> restaurants</span>
        <span className="h-1 w-1 rounded-full bg-gray-300" />
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-green-500" />
          <strong className="text-gray-900">{openCount}</strong> open now
        </span>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          className="h-11 w-full rounded-xl border border-gray-200 bg-white pl-10 pr-4 text-sm shadow-sm outline-none transition focus:border-[#0f9b58] focus:ring-2 focus:ring-[#0f9b58]/10 placeholder:text-gray-400"
          placeholder="Search restaurants or cuisines..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Cuisine filters */}
      <div className="mb-3 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {CUISINES.map((c) => (
          <button
            key={c}
            onClick={() => setCuisine(c)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-all ${
              cuisine === c
                ? 'bg-[#1a1a2e] text-white shadow-md'
                : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Sort + open-now */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <button
          onClick={() => setOpenOnly((v) => !v)}
          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
            openOnly
              ? 'bg-green-100 text-green-700 ring-1 ring-green-300'
              : 'bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50'
          }`}
        >
          <span className={`h-2 w-2 rounded-full ${openOnly ? 'bg-green-500' : 'bg-gray-300'}`} />
          Open now
        </button>
        <span className="mx-1 h-4 w-px bg-gray-200" />
        {SORTS.map((s) => (
          <button
            key={s.key}
            onClick={() => setSort(s.key)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
              sort === s.key
                ? 'bg-[#0f9b58]/10 text-[#0f9b58] ring-1 ring-[#0f9b58]/30'
                : 'bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-white py-20 text-center">
          <div className="mb-3 text-5xl">🍽️</div>
          <p className="font-medium text-gray-900">No restaurants found</p>
          <p className="mt-1 text-sm text-gray-500">
            {search ? `No results for "${search}"` : 'Try a different filter'}
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((r) => <RestaurantCard key={r.id} restaurant={r} />)}
        </div>
      )}
    </div>
  );
}
