'use client';

import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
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

const DISTRICT_NAME = process.env.NEXT_PUBLIC_DISTRICT_NAME ?? 'your area';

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
          <h1 className="text-2xl font-bold text-[#1a1a2e]">
            What&apos;s happening in {DISTRICT_NAME}
          </h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-gray-500">
            <span className="inline-block h-2 w-2 rounded-full bg-[#0f9b58] animate-pulse" />
            Live &middot; Updates every 30s
          </p>
        </div>
        <button
          onClick={() => refetch()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:border-[#0f9b58] hover:text-[#0f9b58] active:scale-95"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {/* Filter tabs */}
      <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
        {FEED_TYPES.map((type) => (
          <button
            key={type.value}
            onClick={() => setActiveType(type.value)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              activeType === type.value
                ? 'bg-[#1a1a2e] text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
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
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-white py-20 text-center">
          <div className="mb-3 text-5xl">📡</div>
          <p className="font-medium text-gray-900">Nothing here yet</p>
          <p className="mt-1 max-w-xs text-sm text-gray-500">
            {activeType === 'all'
              ? `When shops open, events go live, or notices are posted in ${DISTRICT_NAME}, they'll appear here.`
              : 'No updates in this category yet — check back soon.'}
          </p>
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
