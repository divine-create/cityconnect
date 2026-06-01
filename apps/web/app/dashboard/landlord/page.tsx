'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { MapPin, BedDouble, MessageSquare, Plus, Send } from 'lucide-react';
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
import { housingApi, type EnquiryWithContext } from '@/lib/api';
import { formatCurrency, formatDateTime } from '@/lib/utils';

const DISTRICT = process.env.NEXT_PUBLIC_DISTRICT_ID ?? 'yaba-lagos';

const PROPERTY_TYPES = ['APARTMENT', 'HOUSE', 'ROOM', 'STUDIO', 'DUPLEX', 'OFFICE'];

function EnquiryThread({ enquiry, onClose }: { enquiry: EnquiryWithContext; onClose: () => void }) {
  const [reply, setReply] = useState('');
  const queryClient = useQueryClient();

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['enquiryMessages', enquiry.id],
    queryFn: () => housingApi.getEnquiryMessages(enquiry.id),
    refetchInterval: 10000,
  });

  const sendMsg = useMutation({
    mutationFn: (body: string) => housingApi.sendMessage(enquiry.id, body),
    onSuccess: () => {
      setReply('');
      queryClient.invalidateQueries({ queryKey: ['enquiryMessages', enquiry.id] });
    },
    onError: () => toast.error('Failed to send message'),
  });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <button onClick={onClose} className="text-sm font-medium text-gray-500 transition-colors hover:text-[#1a1a2e]">← Back</button>
        <h3 className="font-semibold text-[#1a1a2e]">{enquiry.property?.title ?? 'Property'}</h3>
        <Badge variant="purple">{enquiry.status}</Badge>
      </div>

      <div className="max-h-96 space-y-2 overflow-y-auto rounded-2xl border border-gray-100 bg-gray-50 p-4">
        {isLoading ? (
          <Skeleton className="h-16 w-full rounded-xl" />
        ) : messages.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-500">No messages yet.</p>
        ) : (
          messages.map((m) => (
            <div key={m.id} className="rounded-xl bg-white p-3.5 shadow-sm">
              <p className="text-sm text-gray-700">{m.body}</p>
              <p className="mt-1 text-xs text-gray-400">{formatDateTime(m.created_at)}</p>
            </div>
          ))
        )}
      </div>

      <div className="flex gap-2">
        <Input
          placeholder="Type a reply..."
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && reply.trim()) sendMsg.mutate(reply.trim()); }}
        />
        <Button
          variant="green"
          size="icon"
          className="shrink-0 rounded-xl"
          onClick={() => reply.trim() && sendMsg.mutate(reply.trim())}
          disabled={!reply.trim() || sendMsg.isPending}
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function LandlordDashboardContent() {
  const queryClient = useQueryClient();
  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryWithContext | null>(null);
  const [newProperty, setNewProperty] = useState({
    title: '', type: 'APARTMENT', rooms: '', bathrooms: '', rent_amount: '', address: '', amenities: '',
  });

  const { data: properties = [], isLoading: loadingProps } = useQuery({
    queryKey: ['myProperties'],
    queryFn: housingApi.getMyProperties,
  });

  const { data: enquiries = [], isLoading: loadingEnquiries } = useQuery({
    queryKey: ['landlordEnquiries'],
    queryFn: housingApi.getLandlordEnquiries,
    refetchInterval: 15000,
  });

  const createProperty = useMutation({
    mutationFn: () =>
      housingApi.createProperty({
        title: newProperty.title,
        type: newProperty.type,
        rooms: Number(newProperty.rooms),
        bathrooms: newProperty.bathrooms ? Number(newProperty.bathrooms) : undefined,
        rent_amount: Number(newProperty.rent_amount),
        address: newProperty.address,
        district_id: DISTRICT,
        amenities: newProperty.amenities ? newProperty.amenities.split(',').map((a) => a.trim()).filter(Boolean) : [],
      }),
    onSuccess: () => {
      toast.success('Property listed!');
      setNewProperty({ title: '', type: 'APARTMENT', rooms: '', bathrooms: '', rent_amount: '', address: '', amenities: '' });
      queryClient.invalidateQueries({ queryKey: ['myProperties'] });
    },
    onError: () => toast.error('Failed to list property'),
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#1a1a2e]">Landlord Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">List properties and respond to tenant enquiries</p>
      </div>

      <Tabs defaultValue="properties">
        <TabsList className="mb-5">
          <TabsTrigger value="properties">My Properties ({properties.length})</TabsTrigger>
          <TabsTrigger value="enquiries">
            Enquiries
            {enquiries.length > 0 && (
              <span className="ml-1.5 rounded-full bg-[#0f9b58] px-1.5 py-0.5 text-xs font-semibold text-white">
                {enquiries.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="add">+ List Property</TabsTrigger>
        </TabsList>

        {/* My Properties */}
        <TabsContent value="properties">
          {loadingProps ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-2xl" />)}
            </div>
          ) : properties.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white py-16 text-center">
              <div className="mb-3 text-5xl">🏠</div>
              <p className="font-semibold text-[#1a1a2e]">No properties listed yet</p>
              <p className="mt-1 text-sm text-gray-500">Use the “+ List Property” tab to add your first listing.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {properties.map((p) => (
                <Card key={p.id} className="border-gray-100 transition-shadow hover:shadow-md">
                  <CardContent className="p-5">
                    <div className="mb-2 flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-[#1a1a2e]">{p.title}</h3>
                      <Badge variant="purple">{p.type}</Badge>
                    </div>
                    <p className="mb-2 text-base font-bold text-[#0f9b58]">
                      {formatCurrency(Number(p.rent_amount))}/month
                    </p>
                    <div className="flex gap-3 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <BedDouble className="h-3.5 w-3.5" />{p.rooms} bed
                      </span>
                      <span className="flex items-center gap-1 truncate">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />{p.address}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Enquiries */}
        <TabsContent value="enquiries">
          {selectedEnquiry ? (
            <EnquiryThread enquiry={selectedEnquiry} onClose={() => setSelectedEnquiry(null)} />
          ) : loadingEnquiries ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-2xl" />)}
            </div>
          ) : enquiries.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white py-16 text-center">
              <div className="mb-3 text-5xl">💬</div>
              <p className="font-semibold text-[#1a1a2e]">No enquiries received yet</p>
              <p className="mt-1 text-sm text-gray-500">Tenant messages about your listings will show up here.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {enquiries.map((e) => (
                <Card
                  key={e.id}
                  className="cursor-pointer border-gray-100 transition-all hover:border-[#0f9b58] hover:shadow-md"
                  onClick={() => setSelectedEnquiry(e)}
                >
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#1a1a2e]">{e.property?.title ?? 'Property'}</p>
                        {e.messages?.[0] && (
                          <p className="mt-1 truncate text-sm text-gray-500">
                            “{e.messages[0].body}”
                          </p>
                        )}
                        <p className="mt-1 text-xs text-gray-400">{formatDateTime(e.created_at)}</p>
                      </div>
                      <MessageSquare className="h-5 w-5 shrink-0 text-[#0f9b58]" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Add Property */}
        <TabsContent value="add">
          <Card className="border-gray-100">
            <CardHeader>
              <CardTitle className="text-base font-semibold text-[#1a1a2e]">List a new property</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="p-title" className="text-gray-700">Title</Label>
                  <Input id="p-title" placeholder="Modern 2-bedroom flat in Lekki" value={newProperty.title}
                    onChange={(e) => setNewProperty((p) => ({ ...p, title: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="p-type" className="text-gray-700">Type</Label>
                  <select
                    id="p-type"
                    className="flex h-11 w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-sm shadow-sm outline-none transition focus:border-[#0f9b58] focus:ring-2 focus:ring-[#0f9b58]/10"
                    value={newProperty.type}
                    onChange={(e) => setNewProperty((p) => ({ ...p, type: e.target.value }))}
                  >
                    {PROPERTY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="p-rent" className="text-gray-700">Monthly Rent (₦)</Label>
                  <Input id="p-rent" type="number" placeholder="150000" value={newProperty.rent_amount}
                    onChange={(e) => setNewProperty((p) => ({ ...p, rent_amount: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="p-rooms" className="text-gray-700">Bedrooms</Label>
                  <Input id="p-rooms" type="number" placeholder="2" value={newProperty.rooms}
                    onChange={(e) => setNewProperty((p) => ({ ...p, rooms: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="p-baths" className="text-gray-700">Bathrooms (optional)</Label>
                  <Input id="p-baths" type="number" placeholder="1" value={newProperty.bathrooms}
                    onChange={(e) => setNewProperty((p) => ({ ...p, bathrooms: e.target.value }))} />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="p-address" className="text-gray-700">Address</Label>
                  <Input id="p-address" placeholder="12 Admiralty Way, Lekki Phase 1" value={newProperty.address}
                    onChange={(e) => setNewProperty((p) => ({ ...p, address: e.target.value }))} />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="p-amenities" className="text-gray-700">Amenities (comma separated)</Label>
                  <Input id="p-amenities" placeholder="24hr power, Security, Parking, Swimming pool" value={newProperty.amenities}
                    onChange={(e) => setNewProperty((p) => ({ ...p, amenities: e.target.value }))} />
                </div>
              </div>

              <Button
                variant="green"
                className="w-full rounded-xl sm:w-auto"
                disabled={
                  !newProperty.title || !newProperty.rooms || !newProperty.rent_amount || !newProperty.address
                  || createProperty.isPending
                }
                onClick={() => createProperty.mutate()}
              >
                <Plus className="mr-1.5 h-4 w-4" />
                List Property
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

const navItems = [{ href: '/dashboard/landlord', label: 'Properties & Enquiries' }];

export default function LandlordDashboardPage() {
  return (
    <ProtectedRoute>
      <BusinessGuard role="landlord">
        <DashboardLayout title="Landlord" navItems={navItems}>
          <LandlordDashboardContent />
        </DashboardLayout>
      </BusinessGuard>
    </ProtectedRoute>
  );
}
