import Link from 'next/link';
import { EventsListings } from '@/components/EventsListings';
import type { Event } from '@/lib/api';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1';
const DISTRICT = process.env.NEXT_PUBLIC_DISTRICT_ID ?? 'yaba-lagos';

async function getEvents(): Promise<Event[]> {
  try {
    const res = await fetch(`${API}/events?district_id=${DISTRICT}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function EventsPage() {
  const events = await getEvents();

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1a1a2e]">🎟️ Events</h1>
          <p className="text-muted-foreground">Discover what&apos;s happening in Yaba</p>
        </div>
        <Link href="/tickets" className="inline-flex h-10 items-center justify-center rounded-xl bg-orange-50 px-4 text-sm font-medium text-orange-700 transition-colors hover:bg-orange-100">
          My Tickets
        </Link>
      </div>
      <EventsListings initialData={events} />
    </div>
  );
}
