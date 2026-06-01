import Link from 'next/link';
import { MapPin, ChevronRight } from 'lucide-react';
import { Clinic } from '@/lib/api';

const TYPE_EMOJIS: Record<string, string> = {
  HOSPITAL: '🏥',
  CLINIC: '🩺',
  PHARMACY: '💊',
  LABORATORY: '🔬',
};

export function ClinicCard({ clinic }: { clinic: Clinic }) {
  const emoji = TYPE_EMOJIS[clinic.type] ?? '🏥';

  return (
    <Link href={`/health/${clinic.id}`} className="group block">
      <div className="overflow-hidden rounded-2xl border bg-white shadow-sm transition-all duration-200 group-hover:-translate-y-1 group-hover:shadow-lg">
        {/* Cover */}
        <div className="gradient-health relative flex h-44 items-center justify-center overflow-hidden">
          <span className="text-6xl drop-shadow-sm transition-transform duration-200 group-hover:scale-110">
            {emoji}
          </span>
          <div className="absolute right-3 top-3">
            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
              clinic.is_open
                ? 'bg-cyan-100 text-cyan-700'
                : 'bg-gray-100 text-gray-500'
            }`}>
              <span className={`h-1.5 w-1.5 rounded-full ${clinic.is_open ? 'bg-cyan-500' : 'bg-gray-400'}`} />
              {clinic.is_open ? 'Open' : 'Closed'}
            </span>
          </div>
        </div>

        {/* Info */}
        <div className="p-4">
          <div className="mb-1 flex items-start justify-between gap-2">
            <h3 className="font-semibold leading-tight text-gray-900 transition-colors group-hover:text-blue-600">
              {clinic.name}
            </h3>
            <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-gray-300 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600" />
          </div>
          <span className="mb-3 inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-600">
            {clinic.type}
          </span>

          <p className="flex items-center gap-1.5 text-xs text-gray-400">
            <MapPin className="h-3.5 w-3.5" />
            <span className="truncate">{clinic.address}</span>
          </p>
        </div>
      </div>
    </Link>
  );
}
