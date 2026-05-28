import Link from 'next/link';
import { Star, Clock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Restaurant } from '@/lib/api';

export function RestaurantCard({ restaurant }: { restaurant: Restaurant }) {
  return (
    <Link href={`/food/${restaurant.id}`}>
      <Card className="cursor-pointer overflow-hidden transition-shadow hover:shadow-md">
        <div className="flex h-40 items-center justify-center bg-gradient-to-br from-orange-100 to-red-100">
          <span className="text-5xl">🍔</span>
        </div>
        <CardContent className="p-4">
          <div className="mb-1 flex items-start justify-between gap-2">
            <h3 className="font-semibold leading-tight">{restaurant.name}</h3>
            <Badge variant={restaurant.is_open ? 'green' : 'gray'} className="shrink-0 text-xs">
              {restaurant.is_open ? 'Open' : 'Closed'}
            </Badge>
          </div>
          <p className="mb-2 text-sm text-muted-foreground">{restaurant.cuisine_type}</p>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            {restaurant.avg_rating !== undefined && (
              <span className="flex items-center gap-1">
                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                {Number(restaurant.avg_rating).toFixed(1)}
              </span>
            )}
            {restaurant.prep_time_min !== undefined && (
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {restaurant.prep_time_min} min
              </span>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
