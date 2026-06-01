'use client';

import { useState } from 'react';
import { EventCard } from '@/components/EventCard';
import type { Event } from '@/lib/api';

const CATEGORIES = ['All', 'Music', 'Food', 'Tech', 'Sports', 'Arts', 'Community', 'Nightlife'];

export function EventsListings({ initialData }: { initialData: Event[] }) {
  const [category, setCategory] = useState('All');

  const filtered = category === 'All'
    ? initialData
    : initialData.filter((e) => e.category.toUpperCase() === category.toUpperCase());

  const upcomingCount = initialData.filter(
    (e) => new Date(e.starts_at) > new Date()
  ).length;

  return (
    <div>
      <div className="mb-6 flex items-center gap-4 text-sm text-gray-500">
        <span><strong className="text-gray-900">{initialData.length}</strong> events</span>
        <span className="h-1 w-1 rounded-full bg-gray-300" />
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-amber-400" />
          <strong className="text-gray-900">{upcomingCount}</strong> upcoming
        </span>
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
          <div className="mb-3 text-5xl">🎟️</div>
          <p className="font-medium text-gray-900">No events found</p>
          <p className="mt-1 text-sm text-gray-500">Try a different category</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((e) => <EventCard key={e.id} event={e} />)}
        </div>
      )}
    </div>
  );
}
