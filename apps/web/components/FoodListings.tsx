'use client';

import { useEffect, useState } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { Search, Sparkles, Loader2 } from 'lucide-react';
import { RestaurantCard } from '@/components/RestaurantCard';
import { foodApi, type Restaurant } from '@/lib/api';

const CUISINES = ['Nigerian', 'Chinese', 'Continental', 'Fast Food', 'Grill', 'Seafood'];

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

  // Debounce the search term so dish-name lookups don't fire on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  // A single selected cuisine can be pushed to the server; multi-select is
  // refined client-side on top of the result set.
  const serverCuisine = cuisines.length === 1 ? cuisines[0] : undefined;

  const { data = initialData, isFetching } = useQuery({
    queryKey: ['food-restaurants', debounced, serverCuisine ?? ''],
    queryFn: () => foodApi.getRestaurants({ search: debounced || undefined, cuisine: serverCuisine }),
    initialData: !debounced && !serverCuisine ? initialData : undefined,
    placeholderData: keepPreviousData,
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

  const chip = (active: boolean) =>
    `flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
      active
        ? 'bg-[#0f9b58]/10 text-[#0f9b58] ring-1 ring-[#0f9b58]/30'
        : 'bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50'
    }`;

  return (
    <div>
      {/* Stats */}
      <div className="mb-6 flex items-center gap-4 text-sm text-gray-500">
        <span><strong className="text-gray-900">{data.length}</strong> restaurants</span>
        <span className="h-1 w-1 rounded-full bg-gray-300" />
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-green-500" />
          <strong className="text-gray-900">{openCount}</strong> open now
        </span>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          className="h-11 w-full rounded-xl border border-gray-200 bg-white pl-10 pr-10 text-sm shadow-sm outline-none transition focus:border-[#0f9b58] focus:ring-2 focus:ring-[#0f9b58]/10 placeholder:text-gray-400"
          placeholder="Search restaurants, cuisines or a dish (e.g. jollof)…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {isFetching && (
          <Loader2 className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-gray-300" />
        )}
      </div>

      {/* Cuisine filters (multi-select) */}
      <div className="mb-3 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => setCuisines([])}
          className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-all ${
            cuisines.length === 0
              ? 'bg-[#1a1a2e] text-white shadow-md'
              : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
          }`}
        >
          All
        </button>
        {CUISINES.map((c) => (
          <button
            key={c}
            onClick={() => toggleCuisine(c)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-all ${
              cuisines.includes(c)
                ? 'bg-[#1a1a2e] text-white shadow-md'
                : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Quick filters + sort */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <button onClick={() => setOpenOnly((v) => !v)} className={chip(openOnly)}>
          <span className={`h-2 w-2 rounded-full ${openOnly ? 'bg-green-500' : 'bg-gray-300'}`} />
          Open now
        </button>
        <button onClick={() => setTopRatedOnly((v) => !v)} className={chip(topRatedOnly)}>
          ⭐ Top rated
        </button>
        <button onClick={() => setNewOnly((v) => !v)} className={chip(newOnly)}>
          <Sparkles className="h-3.5 w-3.5" />
          New on CitiEats
        </button>
        <span className="mx-1 h-4 w-px bg-gray-200" />
        {SORTS.map((s) => (
          <button
            key={s.key}
            onClick={() => setSort(s.key)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
              sort === s.key
                ? 'bg-[#0f9b58]/10 text-[#0f9b58] ring-1 ring-[#0f9b58]/30'
                : 'bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-white py-20 text-center">
          <div className="mb-3 text-5xl">🍽️</div>
          <p className="font-medium text-gray-900">No restaurants found</p>
          <p className="mt-1 text-sm text-gray-500">
            {debounced ? `No results for "${debounced}"` : 'Try a different filter'}
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((r) => <RestaurantCard key={r.id} restaurant={r} isNew={isNew(r)} />)}
        </div>
      )}
    </div>
  );
}
