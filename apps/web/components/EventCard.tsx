import Link from 'next/link';
import { MapPin, Calendar } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Event } from '@/lib/api';
import { formatDateTime } from '@/lib/utils';

export function EventCard({ event }: { event: Event }) {
  return (
    <Link href={`/events/${event.id}`}>
      <Card className="cursor-pointer overflow-hidden transition-shadow hover:shadow-md">
        <div className="flex h-40 items-center justify-center bg-gradient-to-br from-orange-50 to-yellow-100">
          <span className="text-5xl">🎟️</span>
        </div>
        <CardContent className="p-4">
          <div className="mb-2 flex items-start justify-between gap-2">
            <h3 className="font-semibold leading-tight">{event.title}</h3>
            <Badge variant="orange" className="shrink-0 text-xs">
              {event.category}
            </Badge>
          </div>
          <p className="mb-1 flex items-center gap-1 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            {formatDateTime(event.starts_at)}
          </p>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3" />
            {event.address}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
