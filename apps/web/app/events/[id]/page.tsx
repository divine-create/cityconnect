'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowLeft, Calendar, MapPin, Ticket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { eventsApi } from '@/lib/api';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';

export default function EventPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const { data: event, isLoading } = useQuery({
    queryKey: ['event', id],
    queryFn: () => eventsApi.getEvent(id),
  });

  const { data: ticketTypes = [] } = useQuery({
    queryKey: ['ticketTypes', id],
    queryFn: () => eventsApi.getTicketTypes(id),
  });

  const handleGetTicket = async (ticketTypeId: string) => {
    if (!isAuthenticated) { router.push('/auth'); return; }
    try {
      await eventsApi.purchaseTicket(ticketTypeId);
      toast.success('Ticket purchased! Check your email.');
    } catch { toast.error('Failed to purchase ticket.'); }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-8">
        <Skeleton className="mb-4 h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      <button onClick={() => router.back()} className="mb-4 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      {event && (
        <>
          {/* Cover */}
          <div className="mb-6 flex h-48 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-50 to-yellow-100 text-7xl">
            🎟️
          </div>

          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="mb-2 flex items-start justify-between gap-4">
                <h1 className="text-2xl font-bold text-[#1a1a2e]">{event.title}</h1>
                <Badge variant="orange">{event.category}</Badge>
              </div>

              <div className="mb-4 space-y-2 text-sm text-muted-foreground">
                <p className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 shrink-0" />
                  {formatDateTime(event.starts_at)}
                  {event.ends_at && ` — ${formatDateTime(event.ends_at)}`}
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0" />
                  {event.address}
                </p>
              </div>

              {event.description && (
                <p className="text-sm leading-relaxed">{event.description}</p>
              )}
            </CardContent>
          </Card>

          {/* Ticket types */}
          {ticketTypes.length > 0 && (
            <div>
              <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
                <Ticket className="h-5 w-5" />
                Tickets
              </h2>
              <div className="space-y-3">
                {ticketTypes.map((tt) => {
                  const remaining = tt.quantity - tt.sold;
                  return (
                    <Card key={tt.id}>
                      <CardContent className="flex items-center justify-between p-4">
                        <div>
                          <p className="font-medium">{tt.name}</p>
                          <p className="text-sm text-muted-foreground">{remaining} remaining</p>
                          <p className="font-bold text-[#0f9b58]">
                            {tt.price === 0 ? 'Free' : formatCurrency(tt.price)}
                          </p>
                        </div>
                        <Button
                          variant="green"
                          size="sm"
                          onClick={() => handleGetTicket(tt.id)}
                          disabled={remaining === 0}
                        >
                          {remaining === 0 ? 'Sold out' : 'Get Ticket'}
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
