'use client';

import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FeedEventCard } from '@/components/FeedEventCard';
import { SkeletonCard } from '@/components/SkeletonCard';
import { useFeed } from '@/hooks/useFeed';

const FEED_TYPES = [
  { value: 'all', label: 'All' },
  { value: 'RESTAURANT_SPECIAL_TODAY', label: 'Food' },
  { value: 'DOCTOR_SLOT_AVAILABLE', label: 'Health' },
  { value: 'STORE_NOW_OPEN', label: 'Shops' },
  { value: 'PROPERTY_LISTED', label: 'Housing' },
  { value: 'EVENT_CREATED', label: 'Events' },
  { value: 'CITY_NOTICE', label: 'Notices' },
];

export default function FeedPage() {
  const [activeType, setActiveType] = useState('all');
  const districtId = process.env.NEXT_PUBLIC_DISTRICT_ID;
  const { events, isLoading, refetch } = useFeed(districtId);

  const filtered =
    activeType === 'all' ? events : events.filter((e) => e.type === activeType);

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1a1a2e]">City Feed</h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
            <span className="inline-block h-2 w-2 rounded-full bg-[#0f9b58] animate-pulse" />
            Live · Updates every 30s
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()} className="gap-1.5">
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      {/* Filter tabs */}
      <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
        {FEED_TYPES.map((type) => (
          <button
            key={type.value}
            onClick={() => setActiveType(type.value)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              activeType === type.value
                ? 'bg-[#1a1a2e] text-white'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            {type.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border bg-white py-16 text-center">
          <p className="text-muted-foreground">No events in this category yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((event) => (
            <FeedEventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
}
