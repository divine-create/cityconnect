'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { DashboardLayout } from '@/components/DashboardLayout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { healthApi } from '@/lib/api';
import { formatDateTime } from '@/lib/utils';

const STATUS_COLORS: Record<string, 'blue' | 'green' | 'gray' | 'red' | 'orange'> = {
  BOOKED: 'orange',
  CONFIRMED: 'blue',
  COMPLETED: 'green',
  CANCELLED: 'red',
};

const NEXT_STATUS: Record<string, string> = {
  BOOKED: 'CONFIRMED',
  CONFIRMED: 'COMPLETED',
};

function ClinicDashboardContent() {
  const { data: appointments = [], isLoading } = useQuery({
    queryKey: ['myAppointments'],
    queryFn: healthApi.getMyAppointments,
    refetchInterval: 30000,
  });

  const today = new Date().toDateString();
  const todayAppointments = appointments.filter(
    (a) => new Date(a.createdAt).toDateString() === today,
  );

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-[#1a1a2e]">Clinic Dashboard</h1>

      <div className="mb-2">
        <p className="text-sm font-medium text-muted-foreground">
          Today — {new Date().toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
        </div>
      ) : appointments.length === 0 ? (
        <div className="rounded-lg border bg-white py-12 text-center text-muted-foreground">
          No appointments yet.
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map((appt) => (
            <Card key={appt.id}>
              <CardContent className="flex items-center justify-between gap-4 p-4">
                <div>
                  <div className="mb-1 flex items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">#{appt.id.slice(-8)}</span>
                    <Badge variant={STATUS_COLORS[appt.status] ?? 'gray'}>{appt.status}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">Patient: {appt.patientId.slice(-8)}</p>
                  <p className="text-xs text-muted-foreground">{formatDateTime(appt.createdAt)}</p>
                </div>
                {NEXT_STATUS[appt.status] && (
                  <Button size="sm" variant="outline">
                    Mark {NEXT_STATUS[appt.status]}
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

const navItems = [{ href: '/dashboard/clinic', label: 'Appointments' }];

export default function ClinicDashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardLayout title="Clinic" navItems={navItems}>
        <ClinicDashboardContent />
      </DashboardLayout>
    </ProtectedRoute>
  );
}
