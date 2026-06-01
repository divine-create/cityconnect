import { FoodListings } from '@/components/FoodListings';
import type { Restaurant } from '@/lib/api';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1';
const DISTRICT = process.env.NEXT_PUBLIC_DISTRICT_ID ?? 'yaba-lagos';

async function getRestaurants(): Promise<Restaurant[]> {
  try {
    const res = await fetch(`${API}/food/restaurants?district_id=${DISTRICT}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function FoodPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const restaurants = await getRestaurants();

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1a1a2e]">🍔 Food</h1>
        <p className="text-muted-foreground">Order from restaurants near you</p>
      </div>
      <FoodListings initialData={restaurants} initialSearch={searchParams.q ?? ''} />
    </div>
  );
}
