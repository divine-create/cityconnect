'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Calendar, Ticket, QrCode } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DashboardLayout } from '@/components/DashboardLayout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { eventsApi } from '@/lib/api';
import { formatDateTime } from '@/lib/utils';

function OrganiserDashboardContent() {
  const [qrCode, setQrCode] = useState('');
  const [scanning, setScanning] = useState(false);
  const districtId = process.env.NEXT_PUBLIC_DISTRICT_ID;

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['myEvents'],
    queryFn: () => eventsApi.getEvents(districtId),
  });

  const handleScan = async () => {
    if (!qrCode.trim()) return;
    setScanning(true);
    try {
      await eventsApi.scanTicket(qrCode);
      toast.success('Ticket validated!');
      setQrCode('');
    } catch {
      toast.error('Invalid or already used ticket.');
    } finally {
      setScanning(false);
    }
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-[#1a1a2e]">Organiser Dashboard</h1>

      <Tabs defaultValue="events">
        <TabsList className="mb-4">
          <TabsTrigger value="events">My Events</TabsTrigger>
          <TabsTrigger value="scanner">QR Scanner</TabsTrigger>
          <TabsTrigger value="create">Create Event</TabsTrigger>
        </TabsList>

        <TabsContent value="events">
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
            </div>
          ) : events.length === 0 ? (
            <div className="rounded-lg border bg-white py-12 text-center text-muted-foreground">
              No events yet.
            </div>
          ) : (
            <div className="space-y-3">
              {events.map((event) => (
                <Card key={event.id}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div>
                      <div className="mb-1 flex items-center gap-2">
                        <h3 className="font-semibold">{event.title}</h3>
                        <Badge variant="orange">{event.category}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        <Calendar className="mr-1 inline h-3 w-3" />
                        {formatDateTime(event.starts_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Ticket className="h-4 w-4" />
                      <span>View tickets</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="scanner">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <QrCode className="h-5 w-5" />
                Scan Ticket QR Code
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="qrCode">QR Code</Label>
                <Input
                  id="qrCode"
                  placeholder="Paste or type QR code..."
                  value={qrCode}
                  onChange={(e) => setQrCode(e.target.value)}
                />
              </div>
              <Button variant="green" onClick={handleScan} disabled={scanning || !qrCode.trim()}>
                {scanning ? 'Validating...' : 'Validate Ticket'}
              </Button>
              <p className="text-xs text-muted-foreground">
                In a real app, this would use the device camera for QR scanning.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="create">
          <Card>
            <CardHeader>
              <CardTitle>Create Event</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Event creation form — coming soon.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

const navItems = [{ href: '/dashboard/organiser', label: 'My Events' }];

export default function OrganiserDashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardLayout title="Organiser" navItems={navItems}>
        <OrganiserDashboardContent />
      </DashboardLayout>
    </ProtectedRoute>
  );
}
