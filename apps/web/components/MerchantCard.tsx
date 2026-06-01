import Link from 'next/link';
import { MapPin, ChevronRight } from 'lucide-react';
import { Merchant } from '@/lib/api';

const CATEGORY_CONFIG: Record<string, { emoji: string; bg: string; text: string }> = {
  SUPERMARKET:   { emoji: '🛒', bg: 'bg-green-50',  text: 'text-green-700' },
  PHARMACY:      { emoji: '💊', bg: 'bg-blue-50',   text: 'text-blue-700' },
  ELECTRONICS:   { emoji: '📱', bg: 'bg-cyan-50',   text: 'text-cyan-700' },
  FASHION:       { emoji: '👗', bg: 'bg-pink-50',   text: 'text-pink-700' },
  HARDWARE:      { emoji: '🔧', bg: 'bg-orange-50', text: 'text-orange-700' },
  BAKERY:        { emoji: '🍞', bg: 'bg-amber-50',  text: 'text-amber-700' },
  RESTAURANT:    { emoji: '🍽️', bg: 'bg-red-50',    text: 'text-red-700' },
  BEAUTY:        { emoji: '💄', bg: 'bg-rose-50',   text: 'text-rose-700' },
};

export function MerchantCard({ merchant }: { merchant: Merchant }) {
  const config = CATEGORY_CONFIG[merchant.category] ?? { emoji: '🏪', bg: 'bg-gray-50', text: 'text-gray-700' };

  return (
    <Link href={`/shops/${merchant.id}`} className="group block">
      <div className="overflow-hidden rounded-2xl border bg-white shadow-sm transition-all duration-200 group-hover:-translate-y-1 group-hover:shadow-lg">
        <div className="p-5">
          <div className="flex items-start gap-4">
            {/* Icon */}
            <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${config.bg} text-3xl transition-transform duration-200 group-hover:scale-105`}>
              {config.emoji}
            </div>

            {/* Content */}
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex items-start justify-between gap-2">
                <h3 className="font-semibold leading-tight text-gray-900 group-hover:text-[#0f9b58] transition-colors">
                  {merchant.name}
                </h3>
                <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-gray-300 transition-transform group-hover:translate-x-0.5 group-hover:text-[#0f9b58]" />
              </div>

              <div className="mb-2 flex items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${config.bg} ${config.text}`}>
                  {merchant.category}
                </span>
                <span className={`flex items-center gap-1 text-xs font-medium ${merchant.is_open ? 'text-green-600' : 'text-gray-400'}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${merchant.is_open ? 'bg-green-500' : 'bg-gray-300'}`} />
                  {merchant.is_open ? 'Open' : 'Closed'}
                </span>
              </div>

              <p className="flex items-center gap-1 text-xs text-gray-400 truncate">
                <MapPin className="h-3 w-3 shrink-0" />
                {merchant.address}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
