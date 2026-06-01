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
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FeedEvent } from '@/lib/api';
import { timeAgo } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface FeedEventConfig {
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
  badgeVariant: 'green' | 'blue' | 'orange' | 'purple' | 'red' | 'teal' | 'gray';
  label: string;
}

const EVENT_CONFIG: Record<string, FeedEventConfig> = {
  STORE_NOW_OPEN: {
    icon: Store,
    color: 'text-green-700',
    bgColor: 'bg-green-50 border-green-200',
    badgeVariant: 'green',
    label: 'Shop Open',
  },
  PRODUCT_BACK_IN_STOCK: {
    icon: Package,
    color: 'text-green-700',
    bgColor: 'bg-green-50 border-green-200',
    badgeVariant: 'green',
    label: 'In Stock',
  },
  FLASH_SALE_STARTED: {
    icon: Tag,
    color: 'text-orange-700',
    bgColor: 'bg-orange-50 border-orange-200',
    badgeVariant: 'orange',
    label: 'Flash Sale',
  },
  RESTAURANT_SPECIAL_TODAY: {
    icon: Utensils,
    color: 'text-red-700',
    bgColor: 'bg-red-50 border-red-200',
    badgeVariant: 'red',
    label: 'Food Special',
  },
  FAST_DELIVERY_AVAILABLE: {
    icon: Truck,
    color: 'text-teal-700',
    bgColor: 'bg-teal-50 border-teal-200',
    badgeVariant: 'teal',
    label: 'Fast Delivery',
  },
  DOCTOR_SLOT_AVAILABLE: {
    icon: Stethoscope,
    color: 'text-blue-700',
    bgColor: 'bg-blue-50 border-blue-200',
    badgeVariant: 'blue',
    label: 'Health',
  },
  PHARMACY_NOW_OPEN: {
    icon: Building2,
    color: 'text-blue-700',
    bgColor: 'bg-blue-50 border-blue-200',
    badgeVariant: 'blue',
    label: 'Pharmacy',
  },
  PROPERTY_LISTED: {
    icon: Home,
    color: 'text-purple-700',
    bgColor: 'bg-purple-50 border-purple-200',
    badgeVariant: 'purple',
    label: 'Housing',
  },
  EVENT_CREATED: {
    icon: Calendar,
    color: 'text-orange-700',
    bgColor: 'bg-orange-50 border-orange-200',
    badgeVariant: 'orange',
    label: 'Event',
  },
  EVENT_SELLING_FAST: {
    icon: Ticket,
    color: 'text-orange-700',
    bgColor: 'bg-orange-50 border-orange-200',
    badgeVariant: 'orange',
    label: 'Selling Fast',
  },
  AREA_DELIVERY_ACTIVE: {
    icon: Zap,
    color: 'text-teal-700',
    bgColor: 'bg-teal-50 border-teal-200',
    badgeVariant: 'teal',
    label: 'Delivery',
  },
  CITY_NOTICE: {
    icon: Bell,
    color: 'text-gray-700',
    bgColor: 'bg-gray-50 border-gray-200',
    badgeVariant: 'gray',
    label: 'Notice',
  },
  POWER_OUTAGE: {
    icon: AlertTriangle,
    color: 'text-red-700',
    bgColor: 'bg-red-50 border-red-200',
    badgeVariant: 'red',
    label: 'Power',
  },
  ROAD_CLOSURE: {
    icon: Construction,
    color: 'text-gray-700',
    bgColor: 'bg-gray-50 border-gray-200',
    badgeVariant: 'gray',
    label: 'Traffic',
  },
};

const DEFAULT_CONFIG: FeedEventConfig = {
  icon: Bell,
  color: 'text-gray-700',
  bgColor: 'bg-gray-50 border-gray-200',
  badgeVariant: 'gray',
  label: 'Update',
};

/** Extract a deep-link href from the event payload where one can be derived. */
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
    <Card
      className={cn(
        'h-full border transition-all duration-200',
        config.bgColor,
        href && 'cursor-pointer hover:-translate-y-1 hover:shadow-lg',
      )}
    >
      <CardContent className={cn('flex gap-3', compact ? 'p-4' : 'p-5')}>
        <div
          className={cn(
            'flex shrink-0 items-center justify-center rounded-xl',
            compact ? 'h-9 w-9' : 'h-11 w-11',
            'bg-white shadow-sm',
          )}
        >
          <Icon className={cn(compact ? 'h-4 w-4' : 'h-5 w-5', config.color)} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex items-center gap-2">
            <Badge variant={config.badgeVariant} className="text-xs">
              {config.label}
            </Badge>
            <span className="text-xs text-muted-foreground">{timeAgo(event.createdAt)}</span>
          </div>
          <p className={cn('font-semibold leading-tight text-gray-900', compact ? 'text-sm' : 'text-base')}>
            {event.title}
          </p>
          {!compact && (
            <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{event.body}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );

  if (href) {
    return (
      <Link href={href} className="block h-full">
        {cardContent}
      </Link>
    );
  }

  return cardContent;
}
