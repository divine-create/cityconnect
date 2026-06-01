'use client';

import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Calendar, MapPin, Ticket } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { eventsApi } from '@/lib/api';
import { formatDateTime } from '@/lib/utils';

const STATUS_COLOR: Record<string, 'green' | 'gray' | 'red'> = {
  VALID: 'green',
  USED: 'gray',
  CANCELLED: 'red',
};

function QRDisplay({ code }: { code: string }) {
  // Show a simple styled QR placeholder — a real implementation would use a QR library
  return (
    <div className="mx-auto flex w-fit flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-[#0f9b58]/40 bg-[#0f9b58]/5 p-5">
      <div className="grid grid-cols-7 gap-0.5 rounded-lg bg-white p-3 shadow-sm">
        {Array.from({ length: 49 }).map((_, i) => (
          <div
            key={i}
            className={`h-3 w-3 rounded-sm ${
              // deterministic pattern from QR code string
              code.charCodeAt(i % code.length) % 3 === 0 ? 'bg-[#1a1a2e]' : 'bg-transparent'
            }`}
          />
        ))}
      </div>
      <p className="font-mono text-xs text-gray-400">{code.slice(0, 16)}…</p>
    </div>
  );
}

function TicketsContent() {
  const router = useRouter();

  const { data: tickets = [], isLoading } = useQuery({
    queryKey: ['myTickets'],
    queryFn: eventsApi.getMyTickets,
  });

  const upcomingTickets = tickets.filter((t) => t.status === 'VALID');
  const pastTickets = tickets.filter((t) => t.status !== 'VALID');

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <button
        onClick={() => router.back()}
        className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-gray-500 transition-colors hover:text-[#0f9b58]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <h1 className="mb-6 flex items-center gap-2 text-2xl font-bold text-[#1a1a2e]">
        <Ticket className="h-6 w-6" />
        My Tickets
      </h1>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-48 w-full rounded-2xl" />)}
        </div>
      ) : tickets.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-white py-16 text-center">
          <div className="mb-3 text-5xl">🎟️</div>
          <p className="font-medium text-gray-900">No tickets yet</p>
          <p className="mt-1 text-sm text-gray-500">Tickets you buy will live here, ready to scan</p>
          <button
            onClick={() => router.push('/events')}
            className="mt-4 inline-flex items-center gap-1 rounded-xl bg-[#0f9b58] px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-[#0f9b58]/30 transition hover:bg-[#0e8a4f] active:scale-95"
          >
            Browse events →
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {upcomingTickets.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Upcoming
              </h2>
              <div className="space-y-4">
                {upcomingTickets.map((ticket) => {
                  const event = ticket.ticket_type?.event;
                  const ticketType = ticket.ticket_type;
                  return (
                    <div key={ticket.id} className="overflow-hidden rounded-2xl border bg-white shadow-sm transition-all duration-200 hover:shadow-lg">
                        {/* Event info — ticket stub header */}
                        <div className="relative overflow-hidden bg-[#1a1a2e] p-5 text-white">
                          <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#0f9b58]/20 blur-2xl" />
                          <div className="relative flex items-start justify-between gap-2">
                            <div>
                              <p className="text-lg font-bold leading-tight">{event?.title ?? 'Event'}</p>
                              {ticketType && (
                                <Badge variant="orange" className="mt-1.5 text-xs">
                                  {ticketType.name}
                                </Badge>
                              )}
                            </div>
                            <Badge variant={STATUS_COLOR[ticket.status] ?? 'gray'}>
                              {ticket.status}
                            </Badge>
                          </div>
                          <div className="relative mt-3 space-y-1 text-sm text-white/70">
                            {event?.starts_at && (
                              <p className="flex items-center gap-1.5">
                                <Calendar className="h-3.5 w-3.5" />
                                {formatDateTime(event.starts_at)}
                              </p>
                            )}
                            {event?.address && (
                              <p className="flex items-center gap-1.5">
                                <MapPin className="h-3.5 w-3.5" />
                                {event.address}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Perforated divider */}
                        <div className="relative h-5 bg-[#1a1a2e]">
                          <div className="absolute -left-2.5 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-gray-50" />
                          <div className="absolute -right-2.5 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-gray-50" />
                          <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-white/20" />
                        </div>

                        {/* QR code */}
                        <div className="p-5">
                          <p className="mb-3 text-center text-xs font-medium uppercase tracking-wide text-gray-400">
                            Show this QR code at the entrance
                          </p>
                          <QRDisplay code={ticket.qr_code} />
                        </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {pastTickets.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Past / Used
              </h2>
              <div className="space-y-3">
                {pastTickets.map((ticket) => {
                  const event = ticket.ticket_type?.event;
                  return (
                    <div key={ticket.id} className="flex items-center justify-between rounded-2xl border bg-white p-4 opacity-70 shadow-sm">
                        <div>
                          <p className="font-semibold text-[#1a1a2e]">{event?.title ?? 'Event'}</p>
                          <p className="text-xs text-gray-400">{formatDateTime(ticket.created_at)}</p>
                        </div>
                        <Badge variant={STATUS_COLOR[ticket.status] ?? 'gray'}>{ticket.status}</Badge>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

export default function TicketsPage() {
  return (
    <ProtectedRoute>
      <TicketsContent />
    </ProtectedRoute>
  );
}
