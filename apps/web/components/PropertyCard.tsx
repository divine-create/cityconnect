import Link from 'next/link';
import { MapPin, BedDouble, Bath } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Property } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';

export function PropertyCard({ property }: { property: Property }) {
  return (
    <Link href={`/housing/${property.id}`}>
      <Card className="cursor-pointer overflow-hidden transition-shadow hover:shadow-md">
        <div className="flex h-40 items-center justify-center bg-gradient-to-br from-purple-50 to-indigo-100">
          <span className="text-5xl">🏠</span>
        </div>
        <CardContent className="p-4">
          <div className="mb-1 flex items-start justify-between gap-2">
            <h3 className="font-semibold leading-tight">{property.title}</h3>
            <Badge variant="purple" className="shrink-0 text-xs">
              {property.type}
            </Badge>
          </div>
          <div className="mb-2 flex items-center gap-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <BedDouble className="h-3.5 w-3.5" />
              {property.rooms} bed
            </span>
            {property.bathrooms !== undefined && (
              <span className="flex items-center gap-1">
                <Bath className="h-3.5 w-3.5" />
                {property.bathrooms} bath
              </span>
            )}
          </div>
          <p className="mb-1 text-lg font-bold text-[#0f9b58]">
            {formatCurrency(Number(property.rent_amount))}
            <span className="text-sm font-normal text-muted-foreground">/month</span>
          </p>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3" />
            {property.address}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
