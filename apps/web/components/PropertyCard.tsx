import Link from 'next/link';
import { MapPin, BedDouble, Bath, ChevronRight } from 'lucide-react';
import { Property } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';

const TYPE_EMOJI: Record<string, string> = {
  APARTMENT: '🏢', HOUSE: '🏠', ROOM: '🛏️', STUDIO: '🏨',
  DUPLEX: '🏘️', OFFICE: '🏢',
};

export function PropertyCard({ property }: { property: Property }) {
  const emoji = TYPE_EMOJI[property.type] ?? '🏠';

  return (
    <Link href={`/housing/${property.id}`} className="group block">
      <div className="overflow-hidden rounded-2xl border bg-white shadow-sm transition-all duration-200 group-hover:-translate-y-1 group-hover:shadow-lg">
        {/* Cover */}
        <div className="gradient-housing relative flex h-44 items-center justify-center overflow-hidden">
          <span className="text-6xl drop-shadow-sm transition-transform duration-200 group-hover:scale-110">
            {emoji}
          </span>
          <div className="absolute left-3 top-3">
            <span className="rounded-full bg-white/80 px-2.5 py-1 text-xs font-semibold text-indigo-700 backdrop-blur-sm">
              {property.type}
            </span>
          </div>
        </div>

        {/* Info */}
        <div className="p-4">
          <div className="mb-1 flex items-start justify-between gap-2">
            <h3 className="font-semibold leading-tight text-gray-900 group-hover:text-[#0f9b58] transition-colors line-clamp-2">
              {property.title}
            </h3>
            <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-gray-300 transition-transform group-hover:translate-x-0.5 group-hover:text-[#0f9b58]" />
          </div>

          <p className="mb-2 text-lg font-bold text-[#0f9b58]">
            {formatCurrency(Number(property.rent_amount))}
            <span className="text-xs font-normal text-gray-400">/month</span>
          </p>

          <div className="mb-2 flex items-center gap-3 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <BedDouble className="h-3.5 w-3.5 text-gray-400" />
              {property.rooms} bed
            </span>
            {property.bathrooms !== undefined && (
              <span className="flex items-center gap-1">
                <Bath className="h-3.5 w-3.5 text-gray-400" />
                {property.bathrooms} bath
              </span>
            )}
          </div>

          <p className="flex items-center gap-1.5 text-xs text-gray-400 truncate">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            {property.address}
          </p>
        </div>
      </div>
    </Link>
  );
}
