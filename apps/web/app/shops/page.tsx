'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { MerchantCard } from '@/components/MerchantCard';
import { SkeletonRestaurantCard } from '@/components/SkeletonCard';
import { commerceApi } from '@/lib/api';

const CATEGORIES = ['All', 'Supermarket', 'Pharmacy', 'Electronics', 'Fashion'];

export default function ShopsPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const districtId = process.env.NEXT_PUBLIC_DISTRICT_ID;

  const { data: merchants = [], isLoading } = useQuery({
    queryKey: ['merchants', districtId],
    queryFn: () => commerceApi.getMerchants(districtId),
    staleTime: 60000,
  });

  const filtered = merchants.filter((m) => {
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === 'All' || m.category.toUpperCase() === category.toUpperCase();
    return matchSearch && matchCat;
  });

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1a1a2e]">🛒 Shops</h1>
        <p className="text-muted-foreground">Browse local merchants and stores</p>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Search stores..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              category === c ? 'bg-purple-600 text-white' : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonRestaurantCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border bg-white py-16 text-center">
          <p className="text-muted-foreground">No stores found.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((m) => <MerchantCard key={m.id} merchant={m} />)}
        </div>
      )}
    </div>
  );
}
