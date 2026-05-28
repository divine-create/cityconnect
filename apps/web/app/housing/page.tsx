'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PropertyCard } from '@/components/PropertyCard';
import { SkeletonRestaurantCard } from '@/components/SkeletonCard';
import { housingApi } from '@/lib/api';

const TYPES = ['All', 'Apartment', 'House', 'Room', 'Studio'];

export default function HousingPage() {
  const [type, setType] = useState('All');
  const [minRent, setMinRent] = useState('');
  const [maxRent, setMaxRent] = useState('');
  const districtId = process.env.NEXT_PUBLIC_DISTRICT_ID;

  const { data: properties = [], isLoading } = useQuery({
    queryKey: ['properties', districtId],
    queryFn: () => housingApi.getProperties(districtId),
    staleTime: 60000,
  });

  const filtered = properties.filter((p) => {
    const matchType = type === 'All' || p.type.toUpperCase() === type.toUpperCase();
    const matchMin = !minRent || Number(p.rent_amount) >= parseInt(minRent);
    const matchMax = !maxRent || Number(p.rent_amount) <= parseInt(maxRent);
    return matchType && matchMin && matchMax;
  });

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1a1a2e]">🏠 Housing</h1>
        <p className="text-muted-foreground">Find your next home in Yaba</p>
      </div>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-2">
        {TYPES.map((t) => (
          <button
            key={t}
            onClick={() => setType(t)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              type === t ? 'bg-purple-600 text-white' : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mb-6 flex gap-4">
        <div className="flex-1 space-y-1">
          <Label htmlFor="minRent">Min Rent (₦)</Label>
          <Input
            id="minRent"
            type="number"
            placeholder="0"
            value={minRent}
            onChange={(e) => setMinRent(e.target.value)}
          />
        </div>
        <div className="flex-1 space-y-1">
          <Label htmlFor="maxRent">Max Rent (₦)</Label>
          <Input
            id="maxRent"
            type="number"
            placeholder="Any"
            value={maxRent}
            onChange={(e) => setMaxRent(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonRestaurantCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border bg-white py-16 text-center">
          <p className="text-muted-foreground">No properties found.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => <PropertyCard key={p.id} property={p} />)}
        </div>
      )}
    </div>
  );
}
