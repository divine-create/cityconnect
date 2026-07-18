'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { ArrowLeft, MessageSquare, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { housingApi, type EnquiryWithContext } from '@/lib/api';
import { formatDateTime } from '@/lib/utils';

function EnquiriesList() {
  const router = useRouter();
  const { data: enquiries = [], isLoading } = useQuery<EnquiryWithContext[]>({
    queryKey: ['myEnquiries'],
    queryFn: housingApi.getMyEnquiries,
    refetchInterval: 15000,
  });

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-8 space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  if (enquiries.length === 0) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="mb-3 text-5xl">📫</div>
        <p className="font-medium text-gray-900">No enquiries yet</p>
        <p className="mt-1 text-sm text-gray-500">Reach out to landlords to see your messages here.</p>
        <Button variant="green" className="mt-6 rounded-xl" onClick={() => router.push('/housing')}>
          Browse housing
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      <button
        onClick={() => router.push('/housing')}
        className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-gray-500 transition-colors hover:text-[#0f9b58]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to housing
      </button>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1a1a2e]">My Enquiries</h1>
        <p className="text-sm text-muted-foreground">Messages with property landlords</p>
      </div>

      <div className="space-y-4">
        {enquiries.map((enq) => (
          <Card 
            key={enq.id} 
            className="cursor-pointer border-gray-100 transition-colors hover:border-[#0f9b58]/30 hover:bg-[#0f9b58]/5"
            onClick={() => router.push(`/housing/enquiries/${enq.id}`)}
          >
            <CardContent className="flex items-center justify-between p-5">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                  <Home className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-semibold text-[#1a1a2e]">{enq.property?.title ?? 'Unknown Property'}</p>
                  <p className="text-xs text-gray-500">{formatDateTime(enq.created_at)}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={enq.status === 'OPEN' ? 'green' : 'gray'}>
                  {enq.status}
                </Badge>
                <MessageSquare className="h-4 w-4 text-gray-400" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function ConsumerEnquiriesPage() {
  return (
    <ProtectedRoute>
      <EnquiriesList />
    </ProtectedRoute>
  );
}
