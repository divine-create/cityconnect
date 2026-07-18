import Link from 'next/link';
import {
  Store,
  Stethoscope,
  Calendar,
  Home,
  Utensils,
  Truck,
  Bell,
  Package,
  Tag,
  Zap,
  Ticket,
  Building2,
  AlertTriangle,
  Construction,
} from 'lucide-react';
import { FeedEvent } from '@/lib/api';
import { timeAgo } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface FeedEventConfig {
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
  accentColor: string;
  label: string;
}

const EVENT_CONFIG: Record<string, FeedEventConfig> = {
  STORE_NOW_OPEN: {
    icon: Store,
    color: '#15803d',
    bgColor: '#dcfce7',
    accentColor: '#059669',
    label: 'Shop Open',
  },
  PRODUCT_BACK_IN_STOCK: {
    icon: Package,
    color: '#15803d',
    bgColor: '#dcfce7',
    accentColor: '#059669',
    label: 'In Stock',
  },
  FLASH_SALE_STARTED: {
    icon: Tag,
    color: '#c2410c',
    bgColor: '#ffedd5',
    accentColor: '#f97316',
    label: 'Flash Sale',
  },
  RESTAURANT_SPECIAL_TODAY: {
    icon: Utensils,
    color: '#b91c1c',
    bgColor: '#fee2e2',
    accentColor: '#ef4444',
    label: 'Food Special',
  },
  FAST_DELIVERY_AVAILABLE: {
    icon: Truck,
    color: '#0f766e',
    bgColor: '#ccfbf1',
    accentColor: '#14b8a6',
    label: 'Fast Delivery',
  },
  DOCTOR_SLOT_AVAILABLE: {
    icon: Stethoscope,
    color: '#1d4ed8',
    bgColor: '#dbeafe',
    accentColor: '#3b82f6',
    label: 'Health',
  },
  PHARMACY_NOW_OPEN: {
    icon: Building2,
    color: '#1d4ed8',
    bgColor: '#dbeafe',
    accentColor: '#3b82f6',
    label: 'Pharmacy',
  },
  PROPERTY_LISTED: {
    icon: Home,
    color: '#6d28d9',
    bgColor: '#ede9fe',
    accentColor: '#8b5cf6',
    label: 'Housing',
  },
  EVENT_CREATED: {
    icon: Calendar,
    color: '#b45309',
    bgColor: '#fef3c7',
    accentColor: '#f59e0b',
    label: 'Event',
  },
  EVENT_SELLING_FAST: {
    icon: Ticket,
    color: '#b45309',
    bgColor: '#fef3c7',
    accentColor: '#f59e0b',
    label: 'Selling Fast',
  },
  AREA_DELIVERY_ACTIVE: {
    icon: Zap,
    color: '#0f766e',
    bgColor: '#ccfbf1',
    accentColor: '#14b8a6',
    label: 'Delivery',
  },
  CITY_NOTICE: {
    icon: Bell,
    color: '#374151',
    bgColor: '#f3f4f6',
    accentColor: '#6b7280',
    label: 'Notice',
  },
  POWER_OUTAGE: {
    icon: AlertTriangle,
    color: '#b91c1c',
    bgColor: '#fee2e2',
    accentColor: '#ef4444',
    label: 'Alert',
  },
  ROAD_CLOSURE: {
    icon: Construction,
    color: '#374151',
    bgColor: '#f3f4f6',
    accentColor: '#6b7280',
    label: 'Traffic',
  },
};

const DEFAULT_CONFIG: FeedEventConfig = {
  icon: Bell,
  color: '#374151',
  bgColor: '#f3f4f6',
  accentColor: '#6b7280',
  label: 'Update',
};

function getEventHref(event: FeedEvent): string | null {
  const payload = (event as FeedEvent & { payload?: Record<string, unknown> }).payload;
  if (!payload) return null;

  switch (event.type) {
    case 'RESTAURANT_SPECIAL_TODAY':
    case 'FAST_DELIVERY_AVAILABLE':
      if (payload.restaurant_id) return `/food/${payload.restaurant_id}`;
      break;
    case 'STORE_NOW_OPEN':
    case 'PRODUCT_BACK_IN_STOCK':
    case 'FLASH_SALE_STARTED':
      if (payload.merchant_id) return `/shops/${payload.merchant_id}`;
      break;
    case 'DOCTOR_SLOT_AVAILABLE':
    case 'PHARMACY_NOW_OPEN':
      if (payload.clinic_id) return `/health/${payload.clinic_id}`;
      if (payload.pharmacy_id) return `/health/${payload.pharmacy_id}`;
      break;
    case 'PROPERTY_LISTED':
      if (payload.property_id) return `/housing/${payload.property_id}`;
      break;
    case 'EVENT_CREATED':
    case 'EVENT_SELLING_FAST':
      if (payload.event_id) return `/events/${payload.event_id}`;
      break;
    default:
      break;
  }
  return null;
}

interface FeedEventCardProps {
  event: FeedEvent;
  compact?: boolean;
}

export function FeedEventCard({ event, compact = false }: FeedEventCardProps) {
  const config = EVENT_CONFIG[event.type] ?? DEFAULT_CONFIG;
  const Icon = config.icon;
  const href = getEventHref(event);

  const cardContent = (
    <div
      className={cn(
        'group flex items-start gap-3 rounded-xl transition-all duration-200',
        compact ? 'p-3' : 'p-4',
        href && 'cursor-pointer hover:shadow-md hover:-translate-y-0.5',
      )}
      style={{
        background: 'var(--cc-card)',
        border: '1px solid var(--cc-border)',
      }}
    >
      {/* Icon bubble */}
      <div
        className={cn(
          'flex shrink-0 items-center justify-center rounded-xl transition-transform duration-200',
          compact ? 'h-9 w-9' : 'h-11 w-11',
          href && 'group-hover:scale-105',
        )}
        style={{ background: config.bgColor }}
      >
        <span style={{ color: config.accentColor, display: 'contents' }}>
          <Icon className={cn(compact ? 'h-4 w-4' : 'h-5 w-5')} />
        </span>
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center gap-2">
          <span
            className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide"
            style={{ background: config.bgColor, color: config.color }}
          >
            {config.label}
          </span>
          <span className="text-[11px]" style={{ color: 'var(--cc-text-muted)' }}>
            {timeAgo(event.createdAt)}
          </span>
        </div>
        <p
          className={cn('font-semibold leading-tight', compact ? 'text-xs' : 'text-sm')}
          style={{ color: 'var(--cc-text)' }}
        >
          {event.title}
        </p>
        {!compact && (
          <p className="mt-1 text-xs line-clamp-2" style={{ color: 'var(--cc-text-secondary)' }}>
            {event.body}
          </p>
        )}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block">
        {cardContent}
      </Link>
    );
  }

  return cardContent;
}
