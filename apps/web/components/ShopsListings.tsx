'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import { MerchantCard } from '@/components/MerchantCard';
import type { Merchant } from '@/lib/api';

const CATEGORIES = ['All', 'Supermarket', 'Pharmacy', 'Electronics', 'Fashion', 'Hardware', 'Bakery', 'Beauty'];

export function ShopsListings({ initialData }: { initialData: Merchant[] }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const filtered = initialData.filter((m) => {
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === 'All' || m.category.toUpperCase() === category.toUpperCase();
    return matchSearch && matchCat;
  });

  const openCount = initialData.filter((m) => m.is_open).length;

  return (
    <div>
      <div className="mb-6 flex items-center gap-4 text-sm text-gray-500">
        <span><strong className="text-gray-900">{initialData.length}</strong> stores</span>
        <span className="h-1 w-1 rounded-full bg-gray-300" />
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-green-500" />
          <strong className="text-gray-900">{openCount}</strong> open now
        </span>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          className="h-11 w-full rounded-xl border border-gray-200 bg-white pl-10 pr-4 text-sm shadow-sm outline-none transition focus:border-[#0f9b58] focus:ring-2 focus:ring-[#0f9b58]/10 placeholder:text-gray-400"
          placeholder="Search stores..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="mb-6 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-all ${
              category === c
                ? 'bg-[#1a1a2e] text-white shadow-md'
                : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-white py-20 text-center">
          <div className="mb-3 text-5xl">🏪</div>
          <p className="font-medium text-gray-900">No stores found</p>
          <p className="mt-1 text-sm text-gray-500">Try a different category or search term</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((m) => <MerchantCard key={m.id} merchant={m} />)}
        </div>
      )}
    </div>
  );
}
