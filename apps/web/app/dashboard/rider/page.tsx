'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Bike, MapPin, Package, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DashboardLayout } from '@/components/DashboardLayout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { BusinessGuard } from '@/components/BusinessGuard';
import { deliveryApi } from '@/lib/api';
import { formatCurrency, formatDateTime } from '@/lib/utils';

const JOB_STATUS_COLORS: Record<string, 'orange' | 'blue' | 'green' | 'gray'> = {
  AVAILABLE: 'orange',
  ACCEPTED: 'blue',
  PICKED_UP: 'blue',
  DELIVERED: 'green',
  CANCELLED: 'gray',
};

function RiderDashboardContent() {
  const [online, setOnline] = useState(false);
  const queryClient = useQueryClient();

  const { data: availableJobs = [], isLoading: loadingJobs } = useQuery({
    queryKey: ['availableJobs'],
    queryFn: deliveryApi.getPendingJobs,
    enabled: online,
    refetchInterval: online ? 15000 : false,
  });

  const { data: myJobs = [], isLoading: loadingMyJobs } = useQuery({
    queryKey: ['myJobs'],
    queryFn: deliveryApi.getMyJobs,
    refetchInterval: 30000,
  });

  const toggleOnline = async () => {
    try {
      await deliveryApi.setOnlineStatus(!online);
      setOnline((prev) => !prev);
      toast.success(online ? 'You are now offline' : 'You are now online!');
    } catch {
      toast.error('Failed to update status.');
    }
  };

  const acceptJob = useMutation({
    mutationFn: deliveryApi.acceptJob,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['availableJobs'] });
      queryClient.invalidateQueries({ queryKey: ['myJobs'] });
      toast.success('Job accepted!');
    },
    onError: () => toast.error('Failed to accept job.'),
  });

  const activeJob = myJobs.find((j) => ['ACCEPTED', 'PICKED_UP'].includes(j.status));

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-[#1a1a2e]">Rider Dashboard</h1>

      {/* Online/Offline toggle */}
      <Card className={`mb-6 border-2 ${online ? 'border-[#0f9b58]' : 'border-gray-200'}`}>
        <CardContent className="flex items-center justify-between p-6">
          <div className="flex items-center gap-3">
            <div className={`h-4 w-4 rounded-full ${online ? 'bg-[#0f9b58] animate-pulse' : 'bg-gray-300'}`} />
            <div>
              <p className="font-semibold">{online ? 'Online' : 'Offline'}</p>
              <p className="text-sm text-muted-foreground">
                {online ? 'You are receiving job offers' : 'Go online to start accepting jobs'}
              </p>
            </div>
          </div>
          <Button
            size="xl"
            variant={online ? 'outline' : 'green'}
            onClick={toggleOnline}
            className="min-w-32"
          >
            <Bike className="mr-2 h-5 w-5" />
            {online ? 'Go Offline' : 'Go Online'}
          </Button>
        </CardContent>
      </Card>

      {/* Active job */}
      {activeJob && (
        <Card className="mb-6 border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-base text-blue-800">Current Job</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="flex items-center gap-2 text-sm">
              <MapPin className="h-4 w-4 text-green-600" />
              <span className="font-medium">Pickup:</span> {activeJob.pickup_address}
            </p>
            <p className="flex items-center gap-2 text-sm">
              <MapPin className="h-4 w-4 text-red-500" />
              <span className="font-medium">Dropoff:</span> {activeJob.dropoff_address}
            </p>
            <p className="text-sm font-semibold text-[#0f9b58]">Fee: {formatCurrency(Number(activeJob.fee))}</p>
            <div className="flex gap-2 pt-2">
              <Button size="sm" variant="green" onClick={() => deliveryApi.updateJobStatus(activeJob.id, 'PICKED_UP')}>
                Mark Picked Up
              </Button>
              <Button size="sm" onClick={() => deliveryApi.updateJobStatus(activeJob.id, 'DELIVERED')}>
                <CheckCircle className="mr-1 h-4 w-4" />
                Mark Delivered
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="available">
        <TabsList className="mb-4">
          <TabsTrigger value="available">Available Jobs {online && `(${availableJobs.length})`}</TabsTrigger>
          <TabsTrigger value="history">My History</TabsTrigger>
        </TabsList>

        <TabsContent value="available">
          {!online ? (
            <div className="rounded-lg border bg-white py-12 text-center text-muted-foreground">
              Go online to see available jobs.
            </div>
          ) : loadingJobs ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
            </div>
          ) : availableJobs.length === 0 ? (
            <div className="rounded-lg border bg-white py-12 text-center text-muted-foreground">
              No available jobs right now. Check back soon.
            </div>
          ) : (
            <div className="space-y-3">
              {availableJobs.map((job) => (
                <Card key={job.id}>
                  <CardContent className="p-4">
                    <div className="mb-2 flex items-start justify-between">
                      <div className="space-y-1">
                        <p className="flex items-center gap-2 text-sm">
                          <MapPin className="h-4 w-4 text-green-600 shrink-0" />
                          {job.pickup_address}
                        </p>
                        <p className="flex items-center gap-2 text-sm">
                          <MapPin className="h-4 w-4 text-red-500 shrink-0" />
                          {job.dropoff_address}
                        </p>
                      </div>
                      <p className="font-bold text-[#0f9b58]">{formatCurrency(Number(job.fee))}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="green"
                      onClick={() => acceptJob.mutate(job.id)}
                      disabled={acceptJob.isPending}
                    >
                      <Package className="mr-1 h-4 w-4" />
                      Accept Job
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="history">
          {loadingMyJobs ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
            </div>
          ) : myJobs.length === 0 ? (
            <div className="rounded-lg border bg-white py-12 text-center text-muted-foreground">
              No deliveries yet.
            </div>
          ) : (
            <div className="space-y-3">
              {myJobs.map((job) => (
                <Card key={job.id}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div>
                      <Badge variant={JOB_STATUS_COLORS[job.status] ?? 'gray'} className="mb-1">
                        {job.status}
                      </Badge>
                      <p className="text-sm text-muted-foreground">{formatDateTime(job.created_at)}</p>
                    </div>
                    <p className="font-semibold text-[#0f9b58]">{formatCurrency(Number(job.fee))}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

const navItems = [{ href: '/dashboard/rider', label: 'Dashboard' }];

export default function RiderDashboardPage() {
  return (
    <ProtectedRoute>
      <BusinessGuard role="rider">
        <DashboardLayout title="Rider" navItems={navItems}>
          <RiderDashboardContent />
        </DashboardLayout>
      </BusinessGuard>
    </ProtectedRoute>
  );
}
