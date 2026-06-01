import { ShopsListings } from '@/components/ShopsListings';
import type { Merchant } from '@/lib/api';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1';
const DISTRICT = process.env.NEXT_PUBLIC_DISTRICT_ID ?? 'yaba-lagos';

async function getMerchants(): Promise<Merchant[]> {
  try {
    const res = await fetch(`${API}/commerce/merchants?district_id=${DISTRICT}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function ShopsPage() {
  const merchants = await getMerchants();

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1a1a2e]">🛒 Shops</h1>
        <p className="text-muted-foreground">Browse local merchants and stores</p>
      </div>
      <ShopsListings initialData={merchants} />
    </div>
  );
}
