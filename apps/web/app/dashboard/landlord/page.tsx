'use client';

import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { MapPin, BedDouble } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DashboardLayout } from '@/components/DashboardLayout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { housingApi } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';

function LandlordDashboardContent() {
  const districtId = process.env.NEXT_PUBLIC_DISTRICT_ID;

  const { data: properties = [], isLoading } = useQuery({
    queryKey: ['myProperties'],
    queryFn: () => housingApi.getProperties(districtId),
  });

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-[#1a1a2e]">Landlord Dashboard</h1>

      <Tabs defaultValue="properties">
        <TabsList className="mb-4">
          <TabsTrigger value="properties">My Properties</TabsTrigger>
          <TabsTrigger value="enquiries">Enquiries</TabsTrigger>
          <TabsTrigger value="add">Add Property</TabsTrigger>
        </TabsList>

        <TabsContent value="properties">
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
            </div>
          ) : properties.length === 0 ? (
            <div className="rounded-lg border bg-white py-12 text-center text-muted-foreground">
              No properties listed yet.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {properties.map((p) => (
                <Card key={p.id}>
                  <CardContent className="p-4">
                    <div className="mb-2 flex items-start justify-between gap-2">
                      <h3 className="font-semibold">{p.title}</h3>
                      <Badge variant="purple">{p.type}</Badge>
                    </div>
                    <p className="mb-1 text-sm font-bold text-[#0f9b58]">{formatCurrency(Number(p.rent_amount))}/month</p>
                    <div className="mb-2 flex gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <BedDouble className="h-3 w-3" />
                        {p.rooms} bed
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {p.address}
                      </span>
                    </div>
                    <Button size="sm" variant="outline">Edit</Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="enquiries">
          <div className="rounded-lg border bg-white py-12 text-center text-muted-foreground">
            No enquiries yet.
          </div>
        </TabsContent>

        <TabsContent value="add">
          <Card>
            <CardHeader>
              <CardTitle>Add New Property</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-sm">Property creation form — coming soon.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

const navItems = [{ href: '/dashboard/landlord', label: 'My Properties' }];

export default function LandlordDashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardLayout title="Landlord" navItems={navItems}>
        <LandlordDashboardContent />
      </DashboardLayout>
    </ProtectedRoute>
  );
}
