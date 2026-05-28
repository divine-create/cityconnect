'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { EventCard } from '@/components/EventCard';
import { SkeletonRestaurantCard } from '@/components/SkeletonCard';
import { eventsApi } from '@/lib/api';

const CATEGORIES = ['All', 'Music', 'Food', 'Tech', 'Sports', 'Arts', 'Community'];

export default function EventsPage() {
  const [category, setCategory] = useState('All');
  const districtId = process.env.NEXT_PUBLIC_DISTRICT_ID;

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['events', districtId, category],
    queryFn: () => eventsApi.getEvents(districtId, category === 'All' ? undefined : category),
    staleTime: 60000,
  });

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1a1a2e]">🎟️ Events</h1>
        <p className="text-muted-foreground">Discover what&apos;s happening in Yaba</p>
      </div>

      <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              category === c ? 'bg-brand-orange text-white' : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonRestaurantCard key={i} />)}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-lg border bg-white py-16 text-center">
          <p className="text-muted-foreground">No events found.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((e) => <EventCard key={e.id} event={e} />)}
        </div>
      )}
    </div>
  );
}
