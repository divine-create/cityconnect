'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowLeft, MapPin, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { healthApi } from '@/lib/api';
import { formatDateTime } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';

export default function ClinicPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [booking, setBooking] = useState(false);

  const { data: clinic, isLoading } = useQuery({
    queryKey: ['clinic', id],
    queryFn: () => healthApi.getClinic(id),
  });

  const { data: doctors = [] } = useQuery({
    queryKey: ['doctors', id],
    queryFn: () => healthApi.getDoctors(id),
  });

  const { data: slots = [] } = useQuery({
    queryKey: ['slots', id],
    queryFn: () => healthApi.getSlots(id),
  });

  const availableSlots = slots.filter((s) => !s.is_booked && !s.isBooked);

  const handleBook = async () => {
    if (!isAuthenticated) {
      router.push('/auth');
      return;
    }
    if (!selectedSlot) return;
    setBooking(true);
    try {
      await healthApi.bookAppointment(selectedSlot);
      toast.success('Appointment booked successfully!');
      setSelectedSlot(null);
    } catch {
      toast.error('Failed to book appointment. Please try again.');
    } finally {
      setBooking(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-8">
        <Skeleton className="mb-4 h-8 w-48" />
        <Skeleton className="mb-6 h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      <button onClick={() => router.back()} className="mb-4 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      {clinic && (
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold text-[#1a1a2e]">{clinic.name}</h1>
                <div className="mt-1 flex gap-2">
                  <Badge variant="blue">{clinic.type}</Badge>
                  <Badge variant={clinic.is_open ? 'green' : 'gray'}>
                    {clinic.is_open ? 'Open' : 'Closed'}
                  </Badge>
                </div>
                <p className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  {clinic.address}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Doctors */}
      {doctors.length > 0 && (
        <div className="mb-8">
          <h2 className="mb-3 text-lg font-semibold">Our Doctors</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {doctors.map((doctor) => (
              <Card key={doctor.id}>
                <CardContent className="p-4">
                  <p className="font-medium">{doctor.name}</p>
                  <p className="text-sm text-muted-foreground">{doctor.specialty}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Available slots */}
      <div>
        <h2 className="mb-3 text-lg font-semibold">
          <Calendar className="mr-2 inline h-5 w-5" />
          Available Slots
        </h2>
        {availableSlots.length === 0 ? (
          <p className="text-muted-foreground">No available slots at the moment.</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {availableSlots.map((slot) => (
              <button
                key={slot.id}
                onClick={() => setSelectedSlot(slot.id === selectedSlot ? null : slot.id)}
                className={`rounded-lg border p-3 text-left text-sm transition-colors ${
                  selectedSlot === slot.id
                    ? 'border-[#0f9b58] bg-green-50 font-medium text-[#0f9b58]'
                    : 'bg-white hover:border-[#0f9b58]/50'
                }`}
              >
                {formatDateTime(slot.start_time ?? slot.startTime)} — {formatDateTime(slot.end_time ?? slot.endTime)}
              </button>
            ))}
          </div>
        )}

        {selectedSlot && (
          <div className="mt-4">
            <Button variant="green" onClick={handleBook} disabled={booking} className="w-full sm:w-auto">
              {booking ? 'Booking...' : 'Book Appointment'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
