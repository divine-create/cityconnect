'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Search, ArrowRight, Utensils, Heart, ShoppingBag, Building, Ticket, Wallet, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FeedEventCard } from '@/components/FeedEventCard';
import { SkeletonCard } from '@/components/SkeletonCard';
import { useFeed } from '@/hooks/useFeed';

const QUICK_ACCESS = [
  { href: '/food', icon: '🍔', label: 'Food', desc: 'Order from restaurants', color: 'from-orange-50 to-red-50' },
  { href: '/health', icon: '🏥', label: 'Health', desc: 'Book appointments', color: 'from-blue-50 to-cyan-50' },
  { href: '/shops', icon: '🛒', label: 'Shops', desc: 'Browse local stores', color: 'from-purple-50 to-violet-50' },
  { href: '/housing', icon: '🏠', label: 'Housing', desc: 'Find your space', color: 'from-indigo-50 to-blue-50' },
  { href: '/events', icon: '🎟️', label: 'Events', desc: 'Discover what\'s on', color: 'from-yellow-50 to-orange-50' },
  { href: '/wallet', icon: '👛', label: 'Wallet', desc: 'Manage payments', color: 'from-green-50 to-emerald-50' },
];

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const districtId = process.env.NEXT_PUBLIC_DISTRICT_ID;
  const { events, isLoading, refetch } = useFeed(districtId);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // MVP: search is decorative — future: route to /search?q=...
  };

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-navy to-brand-dark px-4 py-20 text-white">
        <div className="container mx-auto max-w-3xl text-center">
          <h1 className="mb-4 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            Everything in Yaba,{' '}
            <span className="text-[#0f9b58]">one app</span>
          </h1>
          <p className="mb-8 text-lg text-white/70 sm:text-xl">
            Order food, book doctors, find homes, discover events — all in one place
          </p>

          <form onSubmit={handleSearch} className="mx-auto mb-6 flex max-w-xl gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="h-14 pl-10 text-base text-foreground"
                placeholder="Search food, doctors, stores, events..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button type="submit" size="xl" variant="green">
              Search
            </Button>
          </form>

          <div className="flex justify-center gap-3">
            <Link href="/auth">
              <Button size="lg" variant="green">
                Get Started
              </Button>
            </Link>
            <a href="#explore">
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10">
                Explore
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <div className="border-y bg-white py-3 text-center text-sm text-muted-foreground">
        50+ merchants · 20+ restaurants · 10+ clinics · <span className="font-semibold text-[#0f9b58]">Live in Yaba</span>
      </div>

      {/* Quick access */}
      <section id="explore" className="bg-background px-4 py-12">
        <div className="container mx-auto">
          <h2 className="mb-6 text-2xl font-bold text-[#1a1a2e]">Explore CityConnect</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {QUICK_ACCESS.map(({ href, icon, label, desc, color }) => (
              <Link key={href} href={href}>
                <div className={`flex h-full flex-col items-center justify-center rounded-2xl bg-gradient-to-br ${color} border p-5 text-center transition-shadow hover:shadow-md`}>
                  <span className="mb-2 text-4xl">{icon}</span>
                  <p className="font-semibold text-[#1a1a2e]">{label}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* City feed */}
      <section className="bg-muted/30 px-4 py-12">
        <div className="container mx-auto">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-[#1a1a2e]">What&apos;s happening in Yaba</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-[#0f9b58]" />
                Live · Updates every 30s
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => refetch()} className="gap-1.5">
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
          </div>

          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : events.length === 0 ? (
            <div className="rounded-lg border bg-white py-12 text-center">
              <p className="text-muted-foreground">No events yet. Check back soon!</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {events.slice(0, 9).map((event) => (
                <FeedEventCard key={event.id} event={event} />
              ))}
            </div>
          )}

          {events.length > 9 && (
            <div className="mt-6 text-center">
              <Link href="/feed">
                <Button variant="outline">
                  View all updates
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
