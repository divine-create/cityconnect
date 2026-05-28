import {
  Store,
  Stethoscope,
  Calendar,
  Home,
  Utensils,
  Truck,
  Bell,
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
  DOCTOR_SLOT_AVAILABLE: {
    icon: Stethoscope,
    color: 'text-blue-700',
    bgColor: 'bg-blue-50 border-blue-200',
    badgeVariant: 'blue',
    label: 'Health',
  },
  EVENT_CREATED: {
    icon: Calendar,
    color: 'text-orange-700',
    bgColor: 'bg-orange-50 border-orange-200',
    badgeVariant: 'orange',
    label: 'Event',
  },
  PROPERTY_LISTED: {
    icon: Home,
    color: 'text-purple-700',
    bgColor: 'bg-purple-50 border-purple-200',
    badgeVariant: 'purple',
    label: 'Housing',
  },
  RESTAURANT_SPECIAL_TODAY: {
    icon: Utensils,
    color: 'text-red-700',
    bgColor: 'bg-red-50 border-red-200',
    badgeVariant: 'red',
    label: 'Food Special',
  },
  AREA_DELIVERY_ACTIVE: {
    icon: Truck,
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
};

const DEFAULT_CONFIG: FeedEventConfig = {
  icon: Bell,
  color: 'text-gray-700',
  bgColor: 'bg-gray-50 border-gray-200',
  badgeVariant: 'gray',
  label: 'Update',
};

interface FeedEventCardProps {
  event: FeedEvent;
  compact?: boolean;
}

export function FeedEventCard({ event, compact = false }: FeedEventCardProps) {
  const config = EVENT_CONFIG[event.type] ?? DEFAULT_CONFIG;
  const Icon = config.icon;

  return (
    <Card className={cn('border transition-shadow hover:shadow-md', config.bgColor)}>
      <CardContent className={cn('flex gap-3', compact ? 'p-4' : 'p-5')}>
        <div
          className={cn(
            'flex shrink-0 items-center justify-center rounded-full',
            compact ? 'h-8 w-8' : 'h-10 w-10',
            'bg-white shadow-sm',
          )}
        >
          <Icon className={cn(compact ? 'h-4 w-4' : 'h-5 w-5', config.color)} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center gap-2">
            <Badge variant={config.badgeVariant} className="text-xs">
              {config.label}
            </Badge>
            <span className="text-xs text-muted-foreground">{timeAgo(event.createdAt)}</span>
          </div>
          <p className={cn('font-medium', compact ? 'text-sm' : 'text-base')}>{event.title}</p>
          {!compact && (
            <p className="mt-0.5 text-sm text-muted-foreground line-clamp-2">{event.body}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
