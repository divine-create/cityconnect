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
    <div style={{ background: 'var(--cc-surface)', minHeight: '100vh' }}>
      {/* Page header */}
      <div style={{ background: 'var(--cc-card)', borderBottom: '1px solid var(--cc-border)' }} className="px-4 py-5">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center gap-3">
            <div
              className="flex h-11 w-11 items-center justify-center rounded-xl text-2xl"
              style={{ background: '#fff7ed' }}
            >
              🍔
            </div>
            <div>
              <h1 className="text-xl font-extrabold" style={{ color: 'var(--cc-text)' }}>
                CitiEats
              </h1>
              <p className="text-sm" style={{ color: 'var(--cc-text-secondary)' }}>
                Order food from restaurants near you in Yaba
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-6">
        <FoodListings initialData={restaurants} initialSearch={searchParams.q ?? ''} />
      </div>
    </div>
  );
}
