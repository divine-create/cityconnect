import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clinic } from '@/lib/api';

const TYPE_EMOJIS: Record<string, string> = {
  HOSPITAL: '🏥',
  CLINIC: '🩺',
  PHARMACY: '💊',
  LABORATORY: '🔬',
};

export function ClinicCard({ clinic }: { clinic: Clinic }) {
  return (
    <Link href={`/health/${clinic.id}`}>
      <Card className="cursor-pointer transition-shadow hover:shadow-md">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-2xl">
              {TYPE_EMOJIS[clinic.type] ?? '🏥'}
            </div>
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex items-start justify-between gap-2">
                <h3 className="font-semibold leading-tight">{clinic.name}</h3>
                <Badge variant={clinic.is_open ? 'green' : 'gray'} className="shrink-0 text-xs">
                  {clinic.is_open ? 'Open' : 'Closed'}
                </Badge>
              </div>
              <Badge variant="blue" className="mb-2 text-xs">
                {clinic.type}
              </Badge>
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3" />
                {clinic.address}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
