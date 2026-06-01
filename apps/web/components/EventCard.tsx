import Link from 'next/link';
import { MapPin, Calendar, ChevronRight } from 'lucide-react';
import { Event } from '@/lib/api';
import { formatDateTime } from '@/lib/utils';

const CATEGORY_COLORS: Record<string, string> = {
  MUSIC:     'bg-purple-100 text-purple-700',
  SPORTS:    'bg-blue-100 text-blue-700',
  FOOD:      'bg-orange-100 text-orange-700',
  TECH:      'bg-cyan-100 text-cyan-700',
  ARTS:      'bg-pink-100 text-pink-700',
  COMMUNITY: 'bg-green-100 text-green-700',
  NIGHTLIFE: 'bg-violet-100 text-violet-700',
  RELIGIOUS: 'bg-amber-100 text-amber-700',
  OTHER:     'bg-gray-100 text-gray-700',
};

const CATEGORY_EMOJI: Record<string, string> = {
  MUSIC: '🎵', SPORTS: '⚽', FOOD: '🍽️', TECH: '💻',
  ARTS: '🎨', COMMUNITY: '🤝', NIGHTLIFE: '🎉', RELIGIOUS: '🙏', OTHER: '🎟️',
};

export function EventCard({ event }: { event: Event }) {
  const colorClass = CATEGORY_COLORS[event.category] ?? CATEGORY_COLORS.OTHER;
  const emoji = CATEGORY_EMOJI[event.category] ?? '🎟️';

  return (
    <Link href={`/events/${event.id}`} className="group block">
      <div className="overflow-hidden rounded-2xl border bg-white shadow-sm transition-all duration-200 group-hover:-translate-y-1 group-hover:shadow-lg">
        {/* Cover */}
        <div className="gradient-events relative flex h-44 items-center justify-center overflow-hidden">
          <span className="text-6xl drop-shadow-sm transition-transform duration-200 group-hover:scale-110">
            {emoji}
          </span>
          <div className="absolute left-3 top-3">
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${colorClass}`}>
              {event.category}
            </span>
          </div>
          {event.is_free && (
            <div className="absolute right-3 top-3">
              <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700">
                Free
              </span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-4">
          <div className="mb-2 flex items-start justify-between gap-2">
            <h3 className="font-semibold leading-tight text-gray-900 group-hover:text-[#0f9b58] transition-colors line-clamp-2">
              {event.title}
            </h3>
            <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-gray-300 transition-transform group-hover:translate-x-0.5 group-hover:text-[#0f9b58]" />
          </div>
          <div className="space-y-1">
            <p className="flex items-center gap-1.5 text-xs text-gray-500">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-[#0f9b58]" />
              {formatDateTime(event.starts_at)}
            </p>
            <p className="flex items-center gap-1.5 text-xs text-gray-500 truncate">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-gray-400" />
              {event.address}
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
}
