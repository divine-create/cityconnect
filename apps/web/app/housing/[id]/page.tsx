'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowLeft, MapPin, BedDouble, Bath, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { housingApi } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';

export default function PropertyPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const { data: property, isLoading } = useQuery({
    queryKey: ['property', id],
    queryFn: () => housingApi.getProperty(id),
  });

  const handleEnquiry = async () => {
    if (!isAuthenticated) { router.push('/auth'); return; }
    if (!message.trim()) return;
    setSending(true);
    try {
      await housingApi.sendEnquiry(id, message);
      toast.success('Enquiry sent to landlord!');
      setMessage('');
    } catch { toast.error('Failed to send enquiry.'); }
    finally { setSending(false); }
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

      {property && (
        <>
          {/* Photo gallery placeholder */}
          <div className="mb-6 grid grid-cols-3 gap-2">
            <div className="col-span-2 flex h-48 items-center justify-center rounded-xl bg-gradient-to-br from-purple-50 to-indigo-100 text-5xl">🏠</div>
            <div className="flex flex-col gap-2">
              <div className="flex flex-1 items-center justify-center rounded-xl bg-gray-100 text-3xl">🪴</div>
              <div className="flex flex-1 items-center justify-center rounded-xl bg-gray-100 text-3xl">🛋️</div>
            </div>
          </div>

          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="mb-2 flex items-start justify-between gap-4">
                <h1 className="text-2xl font-bold text-[#1a1a2e]">{property.title}</h1>
                <Badge variant="purple">{property.type}</Badge>
              </div>

              <p className="mb-4 text-2xl font-bold text-[#0f9b58]">
                {formatCurrency(Number(property.rent_amount))}<span className="text-base font-normal text-muted-foreground">/month</span>
              </p>

              <div className="mb-4 flex gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <BedDouble className="h-4 w-4" />
                  {property.rooms} bedrooms
                </span>
                {property.bathrooms !== undefined && (
                  <span className="flex items-center gap-1">
                    <Bath className="h-4 w-4" />
                    {property.bathrooms} bathrooms
                  </span>
                )}
              </div>

              <p className="mb-4 flex items-center gap-1 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" />
                {property.address}
              </p>

              {property.amenities.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {property.amenities.map((a) => (
                    <Badge key={a} variant="secondary" className="text-xs">{a}</Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Enquiry */}
          <Card>
            <CardContent className="p-6">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
                <MessageSquare className="h-5 w-5" />
                Send Enquiry
              </h2>
              <textarea
                className="mb-3 w-full rounded-md border border-input bg-background p-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                rows={4}
                placeholder="I am interested in this property. Please contact me with more details..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <Button variant="green" onClick={handleEnquiry} disabled={sending || !message.trim()}>
                {sending ? 'Sending...' : 'Send Enquiry'}
              </Button>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
