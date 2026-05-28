import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Merchant } from '@/lib/api';

const CATEGORY_EMOJIS: Record<string, string> = {
  SUPERMARKET: '🛒',
  PHARMACY: '💊',
  ELECTRONICS: '📱',
  FASHION: '👗',
  HARDWARE: '🔧',
  BAKERY: '🍞',
};

export function MerchantCard({ merchant }: { merchant: Merchant }) {
  return (
    <Link href={`/shops/${merchant.id}`}>
      <Card className="cursor-pointer transition-shadow hover:shadow-md">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-2xl">
              {CATEGORY_EMOJIS[merchant.category] ?? '🏪'}
            </div>
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex items-start justify-between gap-2">
                <h3 className="font-semibold leading-tight">{merchant.name}</h3>
                <Badge variant={merchant.is_open ? 'green' : 'gray'} className="shrink-0 text-xs">
                  {merchant.is_open ? 'Open' : 'Closed'}
                </Badge>
              </div>
              <Badge variant="purple" className="mb-2 text-xs">
                {merchant.category}
              </Badge>
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3" />
                {merchant.address}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
