'use client';

import { useQuery } from '@tanstack/react-query';
import { CalendarDays, Clock, CheckCircle2, Stethoscope } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { DashboardLayout } from '@/components/DashboardLayout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { BusinessGuard } from '@/components/BusinessGuard';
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

  const stats = [
    { label: 'Total appointments', value: appointments.length, icon: CalendarDays, tint: 'bg-blue-50 text-blue-600' },
    { label: "Today", value: todayAppointments.length, icon: Clock, tint: 'bg-cyan-50 text-cyan-600' },
    { label: 'Completed', value: appointments.filter((a) => a.status === 'COMPLETED').length, icon: CheckCircle2, tint: 'bg-emerald-50 text-[#0f9b58]' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#1a1a2e]">Clinic Dashboard</h1>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
          <Stethoscope className="h-4 w-4 text-blue-500" />
          Today — {new Date().toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.label} className="border-gray-100">
            <CardContent className="flex items-center gap-4 p-5">
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${stat.tint}`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-[#1a1a2e]">{stat.value}</p>
                <p className="text-xs font-medium text-gray-500">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-2xl" />)}
        </div>
      ) : appointments.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white py-16 text-center">
          <div className="mb-3 text-5xl">🩺</div>
          <p className="font-semibold text-[#1a1a2e]">No appointments yet</p>
          <p className="mt-1 text-sm text-gray-500">Bookings from patients will appear here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map((appt) => (
            <Card key={appt.id} className="border-gray-100 transition-shadow hover:shadow-md">
              <CardContent className="flex items-center justify-between gap-4 p-5">
                <div>
                  <div className="mb-1.5 flex items-center gap-2">
                    <span className="font-mono text-xs text-gray-400">#{appt.id.slice(-8)}</span>
                    <Badge variant={STATUS_COLORS[appt.status] ?? 'gray'}>{appt.status}</Badge>
                  </div>
                  <p className="text-sm text-gray-700">Patient: {appt.patientId.slice(-8)}</p>
                  <p className="mt-0.5 text-xs text-gray-400">{formatDateTime(appt.createdAt)}</p>
                </div>
                {NEXT_STATUS[appt.status] && (
                  <Button size="sm" variant="outline" className="shrink-0 rounded-xl">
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
      <BusinessGuard role="clinic">
        <DashboardLayout title="Clinic" navItems={navItems}>
          <ClinicDashboardContent />
        </DashboardLayout>
      </BusinessGuard>
    </ProtectedRoute>
  );
}
