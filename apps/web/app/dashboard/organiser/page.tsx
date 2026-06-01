'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Calendar, Ticket, QrCode, Plus, CheckCircle, XCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DashboardLayout } from '@/components/DashboardLayout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { BusinessGuard } from '@/components/BusinessGuard';
import { eventsApi, type Event } from '@/lib/api';
import { formatDateTime, formatCurrency } from '@/lib/utils';

const DISTRICT = process.env.NEXT_PUBLIC_DISTRICT_ID ?? 'yaba-lagos';

const EVENT_CATEGORIES = ['MUSIC', 'SPORTS', 'FOOD', 'TECH', 'ARTS', 'COMMUNITY', 'NIGHTLIFE', 'RELIGIOUS', 'OTHER'];

function EventDetail({ event, onBack }: { event: Event; onBack: () => void }) {
  const queryClient = useQueryClient();
  const [newTier, setNewTier] = useState({ name: '', price: '', quantity: '' });
  const [qrCode, setQrCode] = useState('');
  const [scanResult, setScanResult] = useState<'valid' | 'invalid' | null>(null);

  const { data: attendees = [] } = useQuery({
    queryKey: ['eventAttendees', event.id],
    queryFn: () => eventsApi.getEventAttendees(event.id),
    refetchInterval: 15000,
  });

  const { data: ticketTypes = [] } = useQuery({
    queryKey: ['ticketTypes', event.id],
    queryFn: () => eventsApi.getTicketTypes(event.id),
  });

  const addTier = useMutation({
    mutationFn: () =>
      eventsApi.addTicketType(event.id, {
        name: newTier.name,
        price: Number(newTier.price),
        quantity: Number(newTier.quantity),
      }),
    onSuccess: () => {
      toast.success('Ticket tier added');
      setNewTier({ name: '', price: '', quantity: '' });
      queryClient.invalidateQueries({ queryKey: ['ticketTypes', event.id] });
    },
    onError: () => toast.error('Failed to add ticket tier'),
  });

  const publish = useMutation({
    mutationFn: () => eventsApi.publishEvent(event.id),
    onSuccess: () => {
      toast.success('Event published!');
      queryClient.invalidateQueries({ queryKey: ['myEvents'] });
    },
    onError: () => toast.error('Failed to publish event'),
  });

  const handleScan = async () => {
    if (!qrCode.trim()) return;
    try {
      await eventsApi.scanTicket(qrCode.trim());
      setScanResult('valid');
      toast.success('Ticket valid — entry granted!');
      setQrCode('');
      queryClient.invalidateQueries({ queryKey: ['eventAttendees', event.id] });
    } catch {
      setScanResult('invalid');
      toast.error('Invalid or already used ticket');
    }
    setTimeout(() => setScanResult(null), 3000);
  };

  const totalSold = ticketTypes.reduce((s, t) => s + t.sold, 0);
  const totalRevenue = ticketTypes.reduce((s, t) => s + (t.sold * t.price), 0);

  return (
    <div className="space-y-5">
      <button onClick={onBack} className="text-sm font-medium text-gray-500 transition-colors hover:text-[#1a1a2e]">← Back to events</button>

      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[#1a1a2e]">{event.title}</h2>
          <p className="mt-0.5 text-sm text-gray-500">{formatDateTime(event.starts_at)} · {event.address}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={event.is_published ? 'green' : 'orange'}>
            {event.is_published ? 'Published' : 'Draft'}
          </Badge>
          {!event.is_published && (
            <Button size="sm" variant="green" className="rounded-xl" onClick={() => publish.mutate()} disabled={publish.isPending}>
              Publish
            </Button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {[
          { label: 'Tickets Sold', value: totalSold },
          { label: 'Checked In', value: attendees.filter((a) => a.status === 'USED').length },
          { label: 'Revenue', value: formatCurrency(totalRevenue) },
        ].map((s) => (
          <Card key={s.label} className="border-gray-100">
            <CardContent className="p-4 text-center">
              <p className="text-xl font-bold text-[#1a1a2e]">{s.value}</p>
              <p className="mt-0.5 text-xs font-medium text-gray-500">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="tiers">
        <TabsList>
          <TabsTrigger value="tiers">Ticket Tiers</TabsTrigger>
          <TabsTrigger value="scanner">QR Scanner</TabsTrigger>
        </TabsList>

        <TabsContent value="tiers" className="space-y-3">
          {ticketTypes.map((tt) => (
            <Card key={tt.id} className="border-gray-100">
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="font-semibold text-[#1a1a2e]">{tt.name}</p>
                  <p className="text-sm text-gray-500">{tt.sold}/{tt.quantity} sold</p>
                </div>
                <p className="text-base font-bold text-[#0f9b58]">{tt.price === 0 ? 'Free' : formatCurrency(tt.price)}</p>
              </CardContent>
            </Card>
          ))}

          <Card className="border-gray-100">
            <CardHeader><CardTitle className="text-sm font-semibold text-[#1a1a2e]">Add Ticket Tier</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label className="text-gray-700">Name</Label>
                  <Input placeholder="General Admission" value={newTier.name}
                    onChange={(e) => setNewTier((p) => ({ ...p, name: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-gray-700">Price (₦, 0 = free)</Label>
                  <Input type="number" placeholder="5000" value={newTier.price}
                    onChange={(e) => setNewTier((p) => ({ ...p, price: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-gray-700">Capacity</Label>
                  <Input type="number" placeholder="200" value={newTier.quantity}
                    onChange={(e) => setNewTier((p) => ({ ...p, quantity: e.target.value }))} />
                </div>
              </div>
              <Button size="sm" variant="green" className="rounded-xl"
                disabled={!newTier.name || !newTier.price || !newTier.quantity || addTier.isPending}
                onClick={() => addTier.mutate()}>
                <Plus className="mr-1 h-4 w-4" />Add Tier
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scanner">
          <Card className="border-gray-100">
            <CardContent className="space-y-4 p-5">
              <p className="text-sm text-gray-500">
                {attendees.length} tickets scanned of {totalSold} sold
              </p>

              <div className="flex gap-2">
                <Input
                  placeholder="Paste attendee QR code..."
                  value={qrCode}
                  onChange={(e) => setQrCode(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleScan(); }}
                />
                <Button variant="green" className="shrink-0 rounded-xl" onClick={handleScan} disabled={!qrCode.trim()}>
                  <QrCode className="mr-1 h-4 w-4" />Scan
                </Button>
              </div>

              {scanResult === 'valid' && (
                <div className="flex items-center gap-2 rounded-xl bg-green-50 p-3.5 text-green-700">
                  <CheckCircle className="h-5 w-5" />
                  <span className="font-medium">Valid ticket — entry granted</span>
                </div>
              )}
              {scanResult === 'invalid' && (
                <div className="flex items-center gap-2 rounded-xl bg-red-50 p-3.5 text-red-700">
                  <XCircle className="h-5 w-5" />
                  <span className="font-medium">Invalid or already used ticket</span>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function OrganiserDashboardContent() {
  const queryClient = useQueryClient();
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [newEvent, setNewEvent] = useState({
    title: '', description: '', category: 'MUSIC',
    address: '', starts_at: '', ends_at: '',
  });

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['myEvents'],
    queryFn: eventsApi.getMyEvents,
  });

  const createEvent = useMutation({
    mutationFn: () =>
      eventsApi.createEvent({
        title: newEvent.title,
        description: newEvent.description || undefined,
        category: newEvent.category,
        address: newEvent.address,
        district_id: DISTRICT,
        starts_at: new Date(newEvent.starts_at).toISOString(),
        ends_at: newEvent.ends_at ? new Date(newEvent.ends_at).toISOString() : undefined,
      }),
    onSuccess: () => {
      toast.success('Event created! Add ticket tiers and publish it.');
      setNewEvent({ title: '', description: '', category: 'MUSIC', address: '', starts_at: '', ends_at: '' });
      queryClient.invalidateQueries({ queryKey: ['myEvents'] });
    },
    onError: () => toast.error('Failed to create event'),
  });

  if (selectedEvent) {
    return <EventDetail event={selectedEvent} onBack={() => setSelectedEvent(null)} />;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#1a1a2e]">Organiser Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">Create events, sell tickets, and check guests in</p>
      </div>

      <Tabs defaultValue="events">
        <TabsList className="mb-5">
          <TabsTrigger value="events">My Events ({events.length})</TabsTrigger>
          <TabsTrigger value="create">+ Create Event</TabsTrigger>
        </TabsList>

        <TabsContent value="events">
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-2xl" />)}
            </div>
          ) : events.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white py-16 text-center">
              <div className="mb-3 text-5xl">🎟️</div>
              <p className="font-semibold text-[#1a1a2e]">No events yet</p>
              <p className="mt-1 text-sm text-gray-500">Create your first event to start selling tickets.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {events.map((event) => (
                <Card
                  key={event.id}
                  className="cursor-pointer border-gray-100 transition-all hover:border-[#0f9b58] hover:shadow-md"
                  onClick={() => setSelectedEvent(event)}
                >
                  <CardContent className="flex items-center justify-between p-5">
                    <div>
                      <div className="mb-1 flex items-center gap-2">
                        <h3 className="font-semibold text-[#1a1a2e]">{event.title}</h3>
                        <Badge variant="orange">{event.category}</Badge>
                        {event.is_published && <Badge variant="green">Live</Badge>}
                      </div>
                      <p className="text-xs text-gray-500">
                        <Calendar className="mr-1 inline h-3.5 w-3.5" />
                        {formatDateTime(event.starts_at)}
                      </p>
                    </div>
                    <Ticket className="h-5 w-5 text-[#0f9b58]" />
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="create">
          <Card className="border-gray-100">
            <CardHeader><CardTitle className="text-base font-semibold text-[#1a1a2e]">Create a new event</CardTitle></CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label className="text-gray-700">Event Title</Label>
                  <Input placeholder="Afrobeats Night at Landmark" value={newEvent.title}
                    onChange={(e) => setNewEvent((p) => ({ ...p, title: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-gray-700">Category</Label>
                  <select
                    className="flex h-11 w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-sm shadow-sm outline-none transition focus:border-[#0f9b58] focus:ring-2 focus:ring-[#0f9b58]/10"
                    value={newEvent.category}
                    onChange={(e) => setNewEvent((p) => ({ ...p, category: e.target.value }))}
                  >
                    {EVENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-gray-700">Venue / Address</Label>
                  <Input placeholder="Landmark Event Centre, VI" value={newEvent.address}
                    onChange={(e) => setNewEvent((p) => ({ ...p, address: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-gray-700">Start Date & Time</Label>
                  <Input type="datetime-local" value={newEvent.starts_at}
                    onChange={(e) => setNewEvent((p) => ({ ...p, starts_at: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-gray-700">End Date & Time (optional)</Label>
                  <Input type="datetime-local" value={newEvent.ends_at}
                    onChange={(e) => setNewEvent((p) => ({ ...p, ends_at: e.target.value }))} />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label className="text-gray-700">Description (optional)</Label>
                  <Input placeholder="What's the event about?" value={newEvent.description}
                    onChange={(e) => setNewEvent((p) => ({ ...p, description: e.target.value }))} />
                </div>
              </div>
              <Button
                variant="green"
                className="w-full rounded-xl sm:w-auto"
                disabled={!newEvent.title || !newEvent.address || !newEvent.starts_at || createEvent.isPending}
                onClick={() => createEvent.mutate()}
              >
                <Plus className="mr-1.5 h-4 w-4" />
                Create Event
              </Button>
              <p className="text-xs text-gray-500">
                After creating, open the event to add ticket tiers and publish.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

const navItems = [{ href: '/dashboard/organiser', label: 'Events' }];

export default function OrganiserDashboardPage() {
  return (
    <ProtectedRoute>
      <BusinessGuard role="organiser">
        <DashboardLayout title="Organiser" navItems={navItems}>
          <OrganiserDashboardContent />
        </DashboardLayout>
      </BusinessGuard>
    </ProtectedRoute>
  );
}
