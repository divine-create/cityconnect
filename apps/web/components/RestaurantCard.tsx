import Link from 'next/link';
import { Star, Clock, ChevronRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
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

export function RestaurantCard({ restaurant, isNew = false }: { restaurant: Restaurant; isNew?: boolean }) {
  const emoji = CUISINE_EMOJI[restaurant.cuisine_type] ?? '🍳';

  return (
    <Link href={`/food/${restaurant.id}`} className="group block">
      <div className="overflow-hidden rounded-2xl border bg-white shadow-sm transition-all duration-200 group-hover:-translate-y-1 group-hover:shadow-lg">
        {/* Cover */}
        <div className="gradient-food relative flex h-44 items-center justify-center overflow-hidden">
          <span className="text-6xl drop-shadow-sm transition-transform duration-200 group-hover:scale-110">
            {emoji}
          </span>
          {isNew && (
            <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#0f9b58] px-2 py-0.5 text-xs font-semibold text-white shadow">
              ✨ New
            </span>
          )}
          <div className="absolute right-3 top-3">
            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
              restaurant.is_open
                ? 'bg-green-100 text-green-700'
                : 'bg-gray-100 text-gray-500'
            }`}>
              <span className={`h-1.5 w-1.5 rounded-full ${restaurant.is_open ? 'bg-green-500' : 'bg-gray-400'}`} />
              {restaurant.is_open ? 'Open' : 'Closed'}
            </span>
          </div>
        </div>

        {/* Info */}
        <div className="p-4">
          <div className="mb-1 flex items-start justify-between gap-2">
            <h3 className="font-semibold leading-tight text-gray-900 group-hover:text-[#0f9b58] transition-colors">
              {restaurant.name}
            </h3>
            <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-gray-300 transition-transform group-hover:translate-x-0.5 group-hover:text-[#0f9b58]" />
          </div>
          <p className="mb-3 text-sm text-gray-500">{restaurant.cuisine_type}</p>

          <div className="flex items-center gap-3">
            {restaurant.avg_rating !== undefined && Number(restaurant.avg_rating) > 0 && (
              <span className="flex items-center gap-1 text-xs font-medium text-amber-600">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {Number(restaurant.avg_rating).toFixed(1)}
              </span>
            )}
            {restaurant.prep_time_min !== undefined && (
              <span className="flex items-center gap-1 text-xs text-gray-400">
                <Clock className="h-3.5 w-3.5" />
                {restaurant.prep_time_min} min
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
