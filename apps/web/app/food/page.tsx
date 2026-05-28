'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { RestaurantCard } from '@/components/RestaurantCard';
import { SkeletonRestaurantCard } from '@/components/SkeletonCard';
import { foodApi } from '@/lib/api';

const CUISINES = ['All', 'Nigerian', 'Chinese', 'Continental', 'Fast Food'];

export default function FoodPage() {
  const [search, setSearch] = useState('');
  const [cuisine, setCuisine] = useState('All');
  const districtId = process.env.NEXT_PUBLIC_DISTRICT_ID;

  const { data: restaurants = [], isLoading } = useQuery({
    queryKey: ['restaurants', districtId],
    queryFn: () => foodApi.getRestaurants(districtId),
    staleTime: 60000,
  });

  const filtered = restaurants.filter((r) => {
    const matchSearch = r.name.toLowerCase().includes(search.toLowerCase());
    const matchCuisine = cuisine === 'All' || r.cuisine_type.toLowerCase().includes(cuisine.toLowerCase());
    return matchSearch && matchCuisine;
  });

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1a1a2e]">🍔 Food</h1>
        <p className="text-muted-foreground">Order from restaurants near you</p>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Search restaurants or dishes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Cuisine filter */}
      <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
        {CUISINES.map((c) => (
          <button
            key={c}
            onClick={() => setCuisine(c)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              cuisine === c
                ? 'bg-brand-orange text-white'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <SkeletonRestaurantCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border bg-white py-16 text-center">
          <p className="text-muted-foreground">No restaurants found.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((r) => <RestaurantCard key={r.id} restaurant={r} />)}
        </div>
      )}
    </div>
  );
}
