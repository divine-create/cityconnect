import Link from 'next/link';
import { HousingListings } from '@/components/HousingListings';
import type { Property } from '@/lib/api';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1';
const DISTRICT = process.env.NEXT_PUBLIC_DISTRICT_ID ?? 'yaba-lagos';

async function getProperties(): Promise<Property[]> {
  try {
    const res = await fetch(`${API}/housing/properties?district_id=${DISTRICT}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function HousingPage() {
  const properties = await getProperties();

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1a1a2e]">🏠 Housing</h1>
          <p className="text-muted-foreground">Find your next home in Yaba</p>
        </div>
        <Link href="/housing/enquiries" className="inline-flex h-10 items-center justify-center rounded-xl bg-purple-50 px-4 text-sm font-medium text-purple-700 transition-colors hover:bg-purple-100">
          My Enquiries
        </Link>
      </div>
      <HousingListings initialData={properties} />
    </div>
  );
}
