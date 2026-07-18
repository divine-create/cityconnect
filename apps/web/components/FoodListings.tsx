'use client';

import { useEffect, useState } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { Search, Sparkles, Loader2, SlidersHorizontal } from 'lucide-react';
import { RestaurantCard } from '@/components/RestaurantCard';
import { foodApi, type Restaurant } from '@/lib/api';

const CUISINES = ['Nigerian', 'Chinese', 'Continental', 'Fast Food', 'Grill', 'Seafood'];

const CUISINE_EMOJI: Record<string, string> = {
  Nigerian: '🍲',
  Chinese: '🥢',
  Continental: '🍽️',
  'Fast Food': '🍔',
  Grill: '🔥',
  Seafood: '🦞',
};

type SortKey = 'recommended' | 'rating' | 'fastest';
const SORTS: { key: SortKey; label: string }[] = [
  { key: 'recommended', label: 'Recommended' },
  { key: 'rating', label: 'Top rated' },
  { key: 'fastest', label: 'Fastest' },
];

const NEW_WINDOW_DAYS = 14;
const isNew = (r: Restaurant) =>
  !!r.created_at && Date.now() - new Date(r.created_at).getTime() < NEW_WINDOW_DAYS * 86_400_000;

export function FoodListings({
  initialData,
  initialSearch = '',
}: {
  initialData: Restaurant[];
  initialSearch?: string;
}) {
  const [search, setSearch] = useState(initialSearch);
  const [debounced, setDebounced] = useState(initialSearch);
  const [cuisines, setCuisines] = useState<string[]>([]);
  const [openOnly, setOpenOnly] = useState(false);
  const [topRatedOnly, setTopRatedOnly] = useState(false);
  const [newOnly, setNewOnly] = useState(false);
  const [sort, setSort] = useState<SortKey>('recommended');

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  const serverCuisine = cuisines.length === 1 ? cuisines[0] : undefined;

  const { data = initialData, isFetching } = useQuery({
    queryKey: ['food-restaurants', debounced, serverCuisine ?? ''],
    queryFn: () => foodApi.getRestaurants({ search: debounced || undefined, cuisine: serverCuisine }),
    initialData: !debounced && !serverCuisine ? initialData : undefined,
    placeholderData: keepPreviousData,
    staleTime: 0,
    refetchOnMount: 'always',
  });

  const filtered = data
    .filter((r) => {
      const matchCuisine =
        cuisines.length === 0 ||
        cuisines.some((c) => r.cuisine_type?.toLowerCase().includes(c.toLowerCase()));
      const matchOpen = !openOnly || r.is_open;
      const matchTop = !topRatedOnly || (r.avg_rating ?? 0) >= 4;
      const matchNew = !newOnly || isNew(r);
      return matchCuisine && matchOpen && matchTop && matchNew;
    })
    .sort((a, b) => {
      if (sort === 'rating') return (b.avg_rating ?? 0) - (a.avg_rating ?? 0);
      if (sort === 'fastest') return (a.prep_time_min ?? 999) - (b.prep_time_min ?? 999);
      if (a.is_open !== b.is_open) return a.is_open ? -1 : 1;
      return (b.avg_rating ?? 0) - (a.avg_rating ?? 0);
    });

  const openCount = data.filter((r) => r.is_open).length;

  const toggleCuisine = (c: string) =>
    setCuisines((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));

  return (
    <div>
      {/* Stats row */}
      <div className="mb-5 flex items-center gap-3">
        <div
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm"
          style={{ background: 'var(--cc-card)', border: '1px solid var(--cc-border)' }}
        >
          <span className="font-bold" style={{ color: 'var(--cc-text)' }}>{data.length}</span>
          <span style={{ color: 'var(--cc-text-secondary)' }}>restaurants</span>
        </div>
        <div
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm"
          style={{ background: '#dcfce7', border: '1px solid #bbf7d0' }}
        >
          <span className="status-live inline-block" />
          <span className="font-bold" style={{ color: '#15803d' }}>{openCount}</span>
          <span style={{ color: '#15803d' }}>open now</span>
        </div>
        {isFetching && (
          <Loader2 className="h-4 w-4 animate-spin" style={{ color: 'var(--cc-text-muted)' }} />
        )}
      </div>

      {/* Search bar */}
      <div className="relative mb-4">
        <Search
          className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
          style={{ color: 'var(--cc-text-muted)' }}
        />
        <input
          className="h-11 w-full rounded-xl pl-11 pr-10 text-sm outline-none transition"
          style={{
            background: 'var(--cc-card)',
            border: '1.5px solid var(--cc-border)',
            color: 'var(--cc-text)',
          }}
          placeholder="Search restaurants, cuisines or a dish (e.g. jollof)…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onFocus={(e) => (e.currentTarget.style.borderColor = 'var(--cc-green)')}
          onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--cc-border)')}
        />
      </div>

      {/* Cuisine chips */}
      <div className="mb-3 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => setCuisines([])}
          className="cc-chip shrink-0"
          style={
            cuisines.length === 0
              ? { background: 'var(--cc-green)', color: 'white', borderColor: 'var(--cc-green)' }
              : {}
          }
        >
          All
        </button>
        {CUISINES.map((c) => (
          <button
            key={c}
            onClick={() => toggleCuisine(c)}
            className="cc-chip shrink-0"
            style={
              cuisines.includes(c)
                ? { background: 'var(--cc-green)', color: 'white', borderColor: 'var(--cc-green)' }
                : {}
            }
          >
            {CUISINE_EMOJI[c] ?? '🍴'} {c}
          </button>
        ))}
      </div>

      {/* Quick filters + sort */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <div
          className="flex items-center gap-1.5 rounded-full px-1 py-1 text-xs"
          style={{ background: 'var(--cc-card)', border: '1px solid var(--cc-border)' }}
        >
          <SlidersHorizontal className="ml-2 h-3 w-3" style={{ color: 'var(--cc-text-muted)' }} />
          <button
            onClick={() => setOpenOnly((v) => !v)}
            className="flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition"
            style={openOnly ? { background: 'var(--cc-green)', color: 'white' } : { color: 'var(--cc-text-secondary)' }}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: openOnly ? 'rgba(255,255,255,0.8)' : '#22c55e' }}
            />
            Open now
          </button>
          <button
            onClick={() => setTopRatedOnly((v) => !v)}
            className="rounded-full px-3 py-1 text-xs font-medium transition"
            style={topRatedOnly ? { background: 'var(--cc-green)', color: 'white' } : { color: 'var(--cc-text-secondary)' }}
          >
            ⭐ Top rated
          </button>
          <button
            onClick={() => setNewOnly((v) => !v)}
            className="flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition mr-1"
            style={newOnly ? { background: 'var(--cc-green)', color: 'white' } : { color: 'var(--cc-text-secondary)' }}
          >
            <Sparkles className="h-3 w-3" /> New
          </button>
        </div>

        <div
          className="flex items-center rounded-full px-1 py-1"
          style={{ background: 'var(--cc-card)', border: '1px solid var(--cc-border)' }}
        >
          {SORTS.map((s) => (
            <button
              key={s.key}
              onClick={() => setSort(s.key)}
              className="rounded-full px-3 py-1 text-xs font-medium transition"
              style={
                sort === s.key
                  ? { background: 'var(--cc-green)', color: 'white' }
                  : { color: 'var(--cc-text-secondary)' }
              }
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center rounded-2xl py-20 text-center"
          style={{ background: 'var(--cc-card)', border: '1.5px dashed var(--cc-border)' }}
        >
          <div
            className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl text-3xl"
            style={{ background: 'var(--cc-surface)' }}
          >
            🍽️
          </div>
          <p className="font-semibold text-sm" style={{ color: 'var(--cc-text)' }}>
            No restaurants found
          </p>
          <p className="mt-1 text-sm" style={{ color: 'var(--cc-text-secondary)' }}>
            {debounced ? `No results for "${debounced}"` : 'Try a different filter'}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((r) => (
            <RestaurantCard key={r.id} restaurant={r} isNew={isNew(r)} />
          ))}
        </div>
      )}
    </div>
  );
}
