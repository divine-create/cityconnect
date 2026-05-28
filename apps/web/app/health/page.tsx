'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { ClinicCard } from '@/components/ClinicCard';
import { SkeletonRestaurantCard } from '@/components/SkeletonCard';
import { healthApi } from '@/lib/api';

const TYPES = ['All', 'Hospital', 'Clinic', 'Pharmacy', 'Laboratory'];

export default function HealthPage() {
  const [search, setSearch] = useState('');
  const [type, setType] = useState('All');
  const districtId = process.env.NEXT_PUBLIC_DISTRICT_ID;

  const { data: clinics = [], isLoading } = useQuery({
    queryKey: ['clinics', districtId],
    queryFn: () => healthApi.getClinics(districtId),
    staleTime: 60000,
  });

  const filtered = clinics.filter((c) => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase());
    const matchType = type === 'All' || c.type.toUpperCase() === type.toUpperCase();
    return matchSearch && matchType;
  });

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1a1a2e]">🏥 Health</h1>
        <p className="text-muted-foreground">Book appointments with clinics and doctors</p>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Find a clinic or doctor..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
        {TYPES.map((t) => (
          <button
            key={t}
            onClick={() => setType(t)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              type === t ? 'bg-blue-600 text-white' : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonRestaurantCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border bg-white py-16 text-center">
          <p className="text-muted-foreground">No clinics found.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((c) => <ClinicCard key={c.id} clinic={c} />)}
        </div>
      )}
    </div>
  );
}
