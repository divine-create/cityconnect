import Link from 'next/link';
import { Star, Clock, ChevronRight, Flame } from 'lucide-react';
import { Restaurant } from '@/lib/api';

const CUISINE_EMOJI: Record<string, string> = {
  Nigerian: '🍲',
  Chinese: '🥢',
  Continental: '🍽️',
  'Fast Food': '🍔',
  Pizza: '🍕',
  Seafood: '🦞',
  Grill: '🔥',
  Shawarma: '🌯',
};

const CUISINE_COLOR: Record<string, string> = {
  Nigerian: '#f97316',
  Chinese: '#ef4444',
  Continental: '#6366f1',
  'Fast Food': '#f59e0b',
  Pizza: '#dc2626',
  Seafood: '#0891b2',
  Grill: '#ea580c',
  Shawarma: '#d97706',
};

export function RestaurantCard({
  restaurant,
  isNew = false,
}: {
  restaurant: Restaurant;
  isNew?: boolean;
}) {
  const emoji = CUISINE_EMOJI[restaurant.cuisine_type] ?? '🍳';
  const color = CUISINE_COLOR[restaurant.cuisine_type] ?? '#059669';
  const rating = Number(restaurant.avg_rating ?? 0);

  return (
    <Link href={`/food/${restaurant.id}`} className="group block">
      <div
        className="overflow-hidden rounded-xl transition-all duration-200 cc-card cc-card-hover"
      >
        {/* Cover */}
        <div
          className="relative flex h-40 items-center justify-center overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${color}18 0%, ${color}28 100%)`,
          }}
        >
          <span className="text-6xl drop-shadow-sm transition-transform duration-300 group-hover:scale-110">
            {emoji}
          </span>

          {/* Badges */}
          <div className="absolute left-3 top-3 flex items-center gap-2">
            {isNew && (
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold text-white shadow"
                style={{ background: 'var(--cc-green)' }}
              >
                <Flame className="h-3 w-3" /> New
              </span>
            )}
          </div>

          <div className="absolute right-3 top-3">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm"
              style={{
                background: restaurant.is_open ? '#dcfce7' : '#f1f5f9',
                color: restaurant.is_open ? '#15803d' : '#64748b',
              }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ background: restaurant.is_open ? '#22c55e' : '#94a3b8' }}
              />
              {restaurant.is_open ? 'Open' : 'Closed'}
            </span>
          </div>

          {/* Rating overlay */}
          {rating > 0 && (
            <div
              className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold shadow-sm"
              style={{ background: 'rgba(0,0,0,0.55)', color: '#fbbf24' }}
            >
              <Star className="h-3 w-3 fill-current" />
              {rating.toFixed(1)}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-3.5">
          <div className="mb-1 flex items-start justify-between gap-2">
            <h3
              className="font-bold text-sm leading-tight transition-colors group-hover:text-[var(--cc-green)]"
              style={{ color: 'var(--cc-text)' }}
            >
              {restaurant.name}
            </h3>
            <ChevronRight
              className="mt-0.5 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5"
              style={{ color: 'var(--cc-text-muted)' }}
            />
          </div>

          <div className="flex items-center justify-between">
            <span
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold"
              style={{ background: `${color}15`, color }}
            >
              {restaurant.cuisine_type}
            </span>

            {restaurant.prep_time_min !== undefined && (
              <span
                className="flex items-center gap-1 text-xs"
                style={{ color: 'var(--cc-text-secondary)' }}
              >
                <Clock className="h-3 w-3" />
                {restaurant.prep_time_min} min
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
