'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Search, ArrowRight, Zap, Shield, Clock } from 'lucide-react';
import { FeedEventCard } from '@/components/FeedEventCard';
import { SkeletonCard } from '@/components/SkeletonCard';
import { useFeed } from '@/hooks/useFeed';

const VERTICALS = [
  { href: '/food', icon: '🍔', label: 'CitiEats', desc: 'Order from restaurants', bg: 'from-orange-50 to-red-50', text: 'text-orange-600' },
  { href: '/health', icon: '🏥', label: 'CitiHealth', desc: 'Book appointments', bg: 'from-blue-50 to-cyan-50', text: 'text-blue-600' },
  { href: '/shops', icon: '🛒', label: 'CitiMarket', desc: 'Shop local stores', bg: 'from-purple-50 to-violet-50', text: 'text-purple-600' },
  { href: '/housing', icon: '🏠', label: 'CitiHomes', desc: 'Find your space', bg: 'from-indigo-50 to-blue-50', text: 'text-indigo-600' },
  { href: '/events', icon: '🎟️', label: 'CitiLive', desc: 'Discover events', bg: 'from-amber-50 to-orange-50', text: 'text-amber-600' },
  { href: '/wallet', icon: '💳', label: 'CitiPay', desc: 'Manage payments', bg: 'from-green-50 to-emerald-50', text: 'text-green-600' },
];

const FEATURES = [
  { icon: Zap, label: 'Instant settlement', desc: 'Merchants get paid same day' },
  { icon: Shield, label: 'Escrow protection', desc: 'Funds held until you confirm' },
  { icon: Clock, label: 'Real-time tracking', desc: 'Follow every order live' },
];

export default function HomePage() {
  const [search, setSearch] = useState('');
  const router = useRouter();
  const districtId = process.env.NEXT_PUBLIC_DISTRICT_ID;
  const { events, isLoading } = useFeed(districtId);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    router.push(q ? `/food?q=${encodeURIComponent(q)}` : '/food');
  };

  return (
    <div className="min-h-screen">
      {/* ── Hero ─────────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-[#1a1a2e] px-4 pb-24 pt-20">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#0f9b58]/10 blur-3xl" />
          <div className="absolute -bottom-16 -right-16 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />
        </div>

        <div className="relative container mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm text-white/70 backdrop-blur-sm">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#0f9b58]" />
            Live in Yaba · Expanding soon
          </div>

          <h1 className="mb-5 text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl text-balance">
            Your city,{' '}
            <span className="bg-gradient-to-r from-[#0f9b58] to-emerald-400 bg-clip-text text-transparent">
              one app
            </span>
          </h1>

          <p className="mb-10 text-lg leading-relaxed text-white/60 sm:text-xl">
            Order food, book doctors, find homes, buy event tickets — and pay for everything
            with one wallet. No app switching.
          </p>

          <form onSubmit={handleSearch} className="mx-auto mb-8 flex max-w-xl gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                className="h-14 w-full rounded-2xl border border-white/10 bg-white pl-11 pr-4 text-sm text-gray-900 shadow-lg outline-none transition placeholder:text-gray-400 focus:ring-2 focus:ring-[#0f9b58]/30"
                placeholder="Search food, doctors, homes, events..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button type="submit" className="h-14 rounded-2xl bg-[#0f9b58] px-6 text-sm font-semibold text-white shadow-lg shadow-[#0f9b58]/30 transition hover:bg-[#0e8a4f] active:scale-95">
              Search
            </button>
          </form>

          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/auth" className="inline-flex items-center gap-2 rounded-2xl bg-[#0f9b58] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#0f9b58]/30 transition hover:bg-[#0e8a4f] active:scale-95">
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/business" className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 active:scale-95">
              Sell on CityConnect
            </Link>
          </div>
        </div>
      </section>

      {/* ── Stats strip ──────────────────────────────────────────────────────── */}
      <div className="border-b bg-white">
        <div className="container mx-auto grid max-w-3xl grid-cols-3 divide-x">
          {[
            { value: '50+', label: 'Merchants' },
            { value: '₦0', label: 'Sign-up fee' },
            { value: 'T+0', label: 'Settlement' },
          ].map((s) => (
            <div key={s.label} className="py-4 text-center">
              <p className="text-xl font-bold text-[#1a1a2e]">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Verticals ────────────────────────────────────────────────────────── */}
      <section className="bg-gray-50 px-4 py-16">
        <div className="container mx-auto max-w-5xl">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-bold text-[#1a1a2e] sm:text-3xl">Everything you need, one place</h2>
            <p className="mt-2 text-gray-500">Six verticals, one wallet, one identity</p>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {VERTICALS.map(({ href, icon, label, desc, bg, text }) => (
              <Link key={href} href={href} className="group">
                <div className={`flex flex-col items-center rounded-2xl bg-gradient-to-b ${bg} border border-transparent p-5 text-center transition-all duration-200 group-hover:-translate-y-1 group-hover:border-gray-200 group-hover:shadow-lg`}>
                  <span className="mb-3 text-4xl transition-transform duration-200 group-hover:scale-110">{icon}</span>
                  <p className={`text-sm font-semibold ${text}`}>{label}</p>
                  <p className="mt-0.5 text-xs text-gray-500">{desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Why ──────────────────────────────────────────────────────────────── */}
      <section className="bg-white px-4 py-16">
        <div className="container mx-auto max-w-4xl">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-bold text-[#1a1a2e] sm:text-3xl">Built different</h2>
            <p className="mt-2 text-gray-500">Infrastructure for how African cities actually work</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            {FEATURES.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="rounded-2xl border bg-gray-50 p-6">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#0f9b58]/10">
                  <Icon className="h-5 w-5 text-[#0f9b58]" />
                </div>
                <p className="mb-1 font-semibold text-gray-900">{label}</p>
                <p className="text-sm text-gray-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Live feed ────────────────────────────────────────────────────────── */}
      <section className="bg-gray-50 px-4 py-16">
        <div className="container mx-auto max-w-5xl">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-[#1a1a2e]">What&apos;s happening in Yaba</h2>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#0f9b58]" />
                Live · Updates automatically
              </p>
            </div>
            <Link href="/feed" className="hidden items-center gap-1 text-sm font-medium text-[#0f9b58] hover:underline sm:flex">
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : events.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-white py-20 text-center">
              <div className="mb-3 text-5xl">📡</div>
              <p className="font-medium text-gray-900">No activity yet</p>
              <p className="mt-1 text-sm text-gray-500">Once merchants list and orders flow, live updates appear here</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {events.slice(0, 6).map((event) => <FeedEventCard key={event.id} event={event} />)}
            </div>
          )}
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────────────────── */}
      <section className="bg-[#1a1a2e] px-4 py-20 text-center">
        <div className="container mx-auto max-w-xl">
          <h2 className="mb-4 text-3xl font-bold text-white">Ready to connect your city?</h2>
          <p className="mb-8 text-gray-400">Sign up free and start ordering, booking, and discovering in minutes.</p>
          <Link href="/auth" className="inline-flex items-center gap-2 rounded-2xl bg-[#0f9b58] px-8 py-4 text-base font-semibold text-white shadow-lg shadow-[#0f9b58]/30 transition hover:bg-[#0e8a4f] active:scale-95">
            Get started — it&apos;s free
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
