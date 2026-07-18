'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  Search,
  ArrowRight,
  Zap,
  Shield,
  Clock,
  Utensils,
  ShoppingBag,
  Building,
  Ticket,
  Wallet,
  MapPin,
  ChevronRight,
  TrendingUp,
  Star,
  Users,
} from 'lucide-react';
import { FeedEventCard } from '@/components/FeedEventCard';
import { SkeletonCard } from '@/components/SkeletonCard';
import { useFeed } from '@/hooks/useFeed';

const VERTICALS = [
  {
    href: '/food',
    icon: Utensils,
    emoji: '🍔',
    label: 'CitiEats',
    desc: 'Order food & drinks',
    color: '#f97316',
    bg: '#fff7ed',
  },
  {
    href: '/shops',
    icon: ShoppingBag,
    emoji: '🛒',
    label: 'CitiMarket',
    desc: 'Shop local stores',
    color: '#8b5cf6',
    bg: '#faf5ff',
  },
  {
    href: '/housing',
    icon: Building,
    emoji: '🏠',
    label: 'CitiHomes',
    desc: 'Find your space',
    color: '#3b82f6',
    bg: '#eff6ff',
  },
  {
    href: '/events',
    icon: Ticket,
    emoji: '🎟️',
    label: 'CitiLive',
    desc: 'Discover events',
    color: '#d97706',
    bg: '#fffbeb',
  },
  {
    href: '/wallet',
    icon: Wallet,
    emoji: '💳',
    label: 'CitiPay',
    desc: 'Manage your wallet',
    color: '#059669',
    bg: '#ecfdf5',
  },
];

const STATS = [
  { value: '50+', label: 'Merchants', icon: Users },
  { value: '₦0', label: 'Sign-up fee', icon: Star },
  { value: 'T+0', label: 'Settlement', icon: Zap },
];

const FEATURES = [
  { icon: Zap, label: 'Instant settlement', desc: 'Merchants paid same day', color: '#f59e0b' },
  { icon: Shield, label: 'Secure escrow', desc: 'Funds held until confirmed', color: '#3b82f6' },
  { icon: Clock, label: 'Live order tracking', desc: 'Follow every order in real time', color: '#059669' },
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
    <div style={{ background: 'var(--cc-surface)', minHeight: '100vh' }}>

      {/* ── Hero ───────────────────────────────────────────────────── */}
      <section
        style={{
          background: 'linear-gradient(135deg, #064e3b 0%, #065f46 40%, #047857 100%)',
          position: 'relative',
          overflow: 'hidden',
        }}
        className="px-4 pb-16 pt-14"
      >
        {/* Decorative blobs */}
        <div
          className="pointer-events-none absolute"
          style={{
            top: '-80px', right: '-80px',
            width: '360px', height: '360px',
            borderRadius: '50%',
            background: 'rgba(52, 211, 153, 0.12)',
            filter: 'blur(60px)',
          }}
        />
        <div
          className="pointer-events-none absolute"
          style={{
            bottom: '-60px', left: '-60px',
            width: '280px', height: '280px',
            borderRadius: '50%',
            background: 'rgba(16, 185, 129, 0.1)',
            filter: 'blur(50px)',
          }}
        />

        <div className="relative mx-auto max-w-3xl text-center">
          {/* District badge */}
          <div
            className="mb-5 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium"
            style={{ background: 'rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(8px)' }}
          >
            <MapPin className="h-3.5 w-3.5" />
            Live in Yaba · Expanding soon
            <span className="ml-1 status-live inline-block" />
          </div>

          <h1 className="mb-4 font-extrabold leading-tight tracking-tight text-white text-balance" style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)' }}>
            Your city,{' '}
            <span
              style={{
                background: 'linear-gradient(135deg, #6ee7b7, #34d399)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              one app
            </span>
          </h1>

          <p className="mb-8 text-base leading-relaxed sm:text-lg" style={{ color: 'rgba(255,255,255,0.75)' }}>
            Order food, shop local, find homes, buy event tickets — and pay for everything
            with one wallet. Built for Lagos.
          </p>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="mx-auto mb-8 flex max-w-2xl gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: 'var(--cc-text-muted)' }} />
              <input
                className="h-12 w-full rounded-xl pl-11 pr-4 text-sm outline-none shadow-lg"
                style={{
                  background: 'white',
                  border: '2px solid transparent',
                  color: 'var(--cc-text)',
                }}
                placeholder="Search food, shops, homes, events..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onFocus={(e) => (e.currentTarget.style.borderColor = '#34d399')}
                onBlur={(e) => (e.currentTarget.style.borderColor = 'transparent')}
              />
            </div>
            <button
              type="submit"
              className="h-12 rounded-xl px-6 text-sm font-semibold text-white shadow-lg transition active:scale-95"
              style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)', border: '1.5px solid rgba(255,255,255,0.3)' }}
            >
              Search
            </button>
          </form>

          {/* CTAs */}
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/auth"
              className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold text-white shadow-lg transition active:scale-95"
              style={{ background: 'var(--cc-green)' }}
            >
              Get started free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/business"
              className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition active:scale-95"
              style={{ background: 'rgba(255,255,255,0.15)', border: '1.5px solid rgba(255,255,255,0.3)', backdropFilter: 'blur(8px)' }}
            >
              Sell on CityConnect
            </Link>
          </div>
        </div>
      </section>

      {/* ── Stats strip ────────────────────────────────────────────── */}
      <div style={{ background: 'var(--cc-card)', borderBottom: '1px solid var(--cc-border)' }}>
        <div className="mx-auto grid max-w-3xl grid-cols-3 divide-x" style={{ borderColor: 'var(--cc-border)' }}>
          {STATS.map(({ value, label, icon: Icon }) => (
            <div key={label} className="py-4 text-center">
              <div className="flex items-center justify-center gap-1.5 mb-0.5">
                <Icon className="h-4 w-4" style={{ color: 'var(--cc-green)' }} />
                <p className="text-lg font-extrabold" style={{ color: 'var(--cc-text)' }}>{value}</p>
              </div>
              <p className="text-xs font-medium" style={{ color: 'var(--cc-text-secondary)' }}>{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Main 3-column layout ───────────────────────────────────── */}
      <div className="mx-auto max-w-7xl px-4 py-6">
        <div className="flex gap-4">

          {/* Left sidebar */}
          <aside className="hidden xl:flex w-[280px] shrink-0 flex-col gap-3">
            {/* Quick nav */}
            <div className="cc-card p-3">
              <p className="cc-section-label px-2 mb-2">Quick Access</p>
              {VERTICALS.map(({ href, emoji, label, desc, color }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center gap-3 rounded-lg px-2 py-2.5 text-sm transition group"
                  style={{ color: 'var(--cc-text)' }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--cc-surface)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-lg"
                    style={{ background: `${color}15` }}
                  >
                    {emoji}
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm leading-tight">{label}</p>
                    <p className="text-xs truncate" style={{ color: 'var(--cc-text-secondary)' }}>{desc}</p>
                  </div>
                  <ChevronRight className="ml-auto h-4 w-4 opacity-0 group-hover:opacity-100 transition" style={{ color: 'var(--cc-text-muted)' }} />
                </Link>
              ))}
            </div>

            {/* Sell on CityConnect CTA */}
            <div
              className="cc-card p-4"
              style={{ background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)' }}
            >
              <p className="text-sm font-bold mb-1" style={{ color: 'var(--cc-green-dark)' }}>
                🏪 Sell on CityConnect
              </p>
              <p className="text-xs mb-3" style={{ color: '#065f46' }}>
                List your restaurant, shop or property. Zero setup fee.
              </p>
              <Link
                href="/business"
                className="flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold text-white transition active:scale-95"
                style={{ background: 'var(--cc-green)' }}
              >
                Get started <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </aside>

          {/* ── Main content ────────────────────────── */}
          <main className="flex-1 min-w-0 flex flex-col gap-5">

            {/* Category shortcuts (mobile / tablet) */}
            <div className="xl:hidden">
              <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-none">
                {VERTICALS.map(({ href, emoji, label, color }) => (
                  <Link
                    key={href}
                    href={href}
                    className="flex shrink-0 flex-col items-center gap-1.5 rounded-xl p-3 text-center cc-card cc-card-hover"
                    style={{ minWidth: '76px' }}
                  >
                    <span
                      className="flex h-11 w-11 items-center justify-center rounded-xl text-2xl"
                      style={{ background: `${color}18` }}
                    >
                      {emoji}
                    </span>
                    <span className="text-xs font-semibold" style={{ color: 'var(--cc-text)' }}>
                      {label.replace('Citi', '')}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Live Feed section */}
            <div className="cc-card overflow-hidden">
              {/* Feed header */}
              <div
                className="flex items-center justify-between px-5 py-4"
                style={{ borderBottom: '1px solid var(--cc-border)' }}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-xl"
                    style={{ background: 'var(--cc-green-light)' }}
                  >
                    <TrendingUp className="h-4 w-4" style={{ color: 'var(--cc-green)' }} />
                  </div>
                  <div>
                    <h2 className="font-bold text-[15px]" style={{ color: 'var(--cc-text)' }}>
                      What&apos;s happening in Yaba
                    </h2>
                    <p className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--cc-text-secondary)' }}>
                      <span className="status-live inline-block" />
                      Live · Updates automatically
                    </p>
                  </div>
                </div>
                <Link
                  href="/feed"
                  className="hidden sm:flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition"
                  style={{ background: 'var(--cc-surface)', color: 'var(--cc-green)' }}
                >
                  See all <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* Feed body */}
              <div className="p-4">
                {isLoading ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <SkeletonCard key={i} />
                    ))}
                  </div>
                ) : events.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div
                      className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl text-3xl"
                      style={{ background: 'var(--cc-surface)' }}
                    >
                      📡
                    </div>
                    <p className="font-semibold text-sm" style={{ color: 'var(--cc-text)' }}>
                      No activity yet
                    </p>
                    <p className="mt-1 text-sm max-w-xs" style={{ color: 'var(--cc-text-secondary)' }}>
                      Once merchants list and orders flow, live updates appear here
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {events.slice(0, 6).map((event) => (
                      <FeedEventCard key={event.id} event={event} />
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Explore section */}
            <div className="cc-card overflow-hidden">
              <div
                className="flex items-center justify-between px-5 py-4"
                style={{ borderBottom: '1px solid var(--cc-border)' }}
              >
                <h2 className="font-bold text-[15px]" style={{ color: 'var(--cc-text)' }}>
                  Explore CityConnect
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-5">
                {VERTICALS.map(({ href, emoji, label, desc, color, bg }) => (
                  <Link
                    key={href}
                    href={href}
                    className="group flex flex-col items-center rounded-xl p-4 text-center transition cc-card-hover"
                    style={{ background: bg, border: `1.5px solid ${color}22` }}
                  >
                    <span
                      className="mb-2.5 flex h-12 w-12 items-center justify-center rounded-xl text-2xl transition-transform duration-200 group-hover:scale-110"
                      style={{ background: `${color}20` }}
                    >
                      {emoji}
                    </span>
                    <p className="text-xs font-bold leading-tight" style={{ color }}>
                      {label}
                    </p>
                    <p className="mt-0.5 text-[11px]" style={{ color: 'var(--cc-text-secondary)' }}>
                      {desc}
                    </p>
                  </Link>
                ))}
              </div>
            </div>

          </main>

          {/* Right sidebar */}
          <aside className="hidden lg:flex w-[300px] shrink-0 flex-col gap-3">

            {/* Why CityConnect */}
            <div className="cc-card p-4">
              <p className="cc-section-label mb-3">Why CityConnect</p>
              <div className="flex flex-col gap-3">
                {FEATURES.map(({ icon: Icon, label, desc, color }) => (
                  <div key={label} className="flex items-start gap-3">
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                      style={{ background: `${color}18` }}
                    >
                      <Icon className="h-4 w-4" style={{ color }} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold leading-tight" style={{ color: 'var(--cc-text)' }}>
                        {label}
                      </p>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--cc-text-secondary)' }}>
                        {desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Platform stats */}
            <div className="cc-card p-4">
              <p className="cc-section-label mb-3">Platform Stats</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'Merchants', value: '50+', color: 'var(--cc-green)' },
                  { label: 'Orders today', value: '120+', color: '#f97316' },
                  { label: 'Districts', value: '5', color: '#8b5cf6' },
                  { label: 'Avg delivery', value: '30 min', color: '#3b82f6' },
                ].map(({ label, value, color }) => (
                  <div
                    key={label}
                    className="flex flex-col items-center rounded-xl p-3 text-center"
                    style={{ background: 'var(--cc-surface)' }}
                  >
                    <span className="text-xl font-extrabold" style={{ color }}>{value}</span>
                    <span className="text-[11px] font-medium mt-0.5" style={{ color: 'var(--cc-text-secondary)' }}>{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer links */}
            <div className="rounded-xl px-2 py-1">
              <div className="flex flex-wrap gap-x-3 gap-y-1">
                {['Privacy', 'Terms', 'Help', 'About', 'Business', 'Careers'].map((l) => (
                  <Link
                    key={l}
                    href="#"
                    className="text-xs transition hover:underline"
                    style={{ color: 'var(--cc-text-muted)' }}
                  >
                    {l}
                  </Link>
                ))}
              </div>
              <p className="mt-2 text-[11px]" style={{ color: 'var(--cc-text-muted)' }}>
                © 2026 CityConnect · Built for Lagos
              </p>
            </div>
          </aside>

        </div>
      </div>

      {/* ── CTA section ────────────────────────────────────────────── */}
      <section
        className="px-4 py-16 text-center"
        style={{ background: 'var(--cc-card)', borderTop: '1px solid var(--cc-border)' }}
      >
        <div className="mx-auto max-w-xl">
          <div
            className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl text-3xl"
            style={{ background: 'var(--cc-green-light)' }}
          >
            🌍
          </div>
          <h2 className="mb-3 text-2xl font-extrabold sm:text-3xl" style={{ color: 'var(--cc-text)' }}>
            Ready to connect your city?
          </h2>
          <p className="mb-7 text-sm sm:text-base" style={{ color: 'var(--cc-text-secondary)' }}>
            Sign up free and start ordering, booking, and discovering in minutes.
          </p>
          <Link
            href="/auth"
            className="inline-flex items-center gap-2 rounded-xl px-8 py-3.5 text-sm font-bold text-white shadow-lg transition active:scale-95"
            style={{ background: 'var(--cc-green)' }}
          >
            Get started — it&apos;s free
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
