'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  Menu,
  Wallet,
  User,
  LogOut,
  Home,
  Utensils,
  ShoppingBag,
  Building,
  Ticket,
  Store,
  LayoutDashboard,
  Bell,
  Search,
  ChevronDown,
  X,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { BUSINESS_TYPES } from '@/lib/businessRoles';
import { useBusinessRoles } from '@/hooks/useBusinessRoles';

const navLinks = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/food', label: 'CitiEats', icon: Utensils },
  { href: '/shops', label: 'CitiMarket', icon: ShoppingBag },
  { href: '/housing', label: 'CitiHomes', icon: Building },
  { href: '/events', label: 'CitiLive', icon: Ticket },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { roles: businessRoles } = useBusinessRoles();

  return (
    <header
      className="sticky top-0 z-50 w-full"
      style={{
        background: 'var(--cc-card)',
        borderBottom: '1px solid var(--cc-border)',
        boxShadow: '0 2px 4px rgba(0,0,0,0.06)',
      }}
    >
      <div className="mx-auto flex h-[56px] max-w-7xl items-center justify-between px-4 gap-2">

        {/* ── Logo ───────────────────────────────────── */}
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl text-white font-black text-sm"
            style={{ background: 'linear-gradient(135deg, var(--cc-green), #34d399)' }}
          >
            CC
          </div>
          <span
            className="hidden text-xl font-extrabold tracking-tight lg:block"
            style={{ color: 'var(--cc-text)' }}
          >
            City<span style={{ color: 'var(--cc-green)' }}>Connect</span>
          </span>
        </Link>

        {/* ── Search bar (center-left) ───────────────── */}
        <div className="relative hidden sm:block max-w-[240px] w-full">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: 'var(--cc-text-muted)' }} />
          <input
            className="h-9 w-full rounded-full pl-9 pr-4 text-sm outline-none transition"
            style={{
              background: 'var(--cc-surface)',
              border: '1.5px solid var(--cc-border)',
              color: 'var(--cc-text)',
            }}
            placeholder="Search CityConnect..."
            onFocus={(e) => (e.currentTarget.style.borderColor = 'var(--cc-green)')}
            onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--cc-border)')}
          />
        </div>

        {/* ── Desktop nav tabs (centre) ─────────────── */}
        <nav className="hidden md:flex h-full items-end gap-1">
          {navLinks.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== '/' && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                title={label}
                className={cn(
                  'relative flex h-[56px] w-[64px] flex-col items-center justify-center rounded-none text-xs font-medium transition-all duration-150',
                  active ? 'nav-active-bar' : ''
                )}
                style={{ color: active ? 'var(--cc-green)' : 'var(--cc-text-secondary)' }}
              >
                <Icon
                  className={cn('h-5 w-5 mb-0.5 transition-transform', active && 'scale-110')}
                />
                <span className="text-[10px] font-semibold">{label.replace('Citi', '')}</span>
              </Link>
            );
          })}
        </nav>

        {/* ── Right actions ─────────────────────────── */}
        <div className="flex items-center gap-1.5">
          {isAuthenticated ? (
            <>
              {/* Wallet */}
              <Link
                href="/wallet"
                className="hidden md:flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold transition"
                style={{ background: 'var(--cc-surface)', color: 'var(--cc-text)' }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#e4e6eb')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--cc-surface)')}
              >
                <Wallet className="h-4 w-4" style={{ color: 'var(--cc-green)' }} />
                Wallet
              </Link>

              {/* Notifications */}
              <button
                className="relative flex h-9 w-9 items-center justify-center rounded-full transition"
                style={{ background: 'var(--cc-surface)', color: 'var(--cc-text)' }}
              >
                <Bell className="h-5 w-5" />
                <span
                  className="absolute right-1.5 top-1.5 flex h-2 w-2 rounded-full"
                  style={{ background: 'var(--cc-green)' }}
                />
              </button>

              {/* Avatar + dropdown */}
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-1 rounded-full p-0.5 transition focus:outline-none"
                >
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white"
                    style={{ background: 'var(--cc-green)' }}
                  >
                    {user?.phone?.slice(-2) ?? 'U'}
                  </div>
                  <ChevronDown
                    className={cn('h-3.5 w-3.5 transition-transform', profileOpen && 'rotate-180')}
                    style={{ color: 'var(--cc-text-secondary)' }}
                  />
                </button>

                {profileOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setProfileOpen(false)}
                    />
                    <div
                      className="absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-xl py-2 shadow-2xl"
                      style={{ background: 'var(--cc-card)', border: '1px solid var(--cc-border)' }}
                    >
                      {/* User info */}
                      <div className="px-4 pb-2 pt-1">
                        <div
                          className="flex items-center gap-3 rounded-lg p-2 transition"
                          style={{ background: 'var(--cc-surface)' }}
                        >
                          <div
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                            style={{ background: 'var(--cc-green)' }}
                          >
                            {user?.phone?.slice(-2) ?? 'U'}
                          </div>
                          <p className="text-sm font-semibold truncate" style={{ color: 'var(--cc-text)' }}>
                            {user?.phone ?? 'My Account'}
                          </p>
                        </div>
                      </div>

                      <div style={{ borderTop: '1px solid var(--cc-border)' }} className="my-1" />

                      {[
                        { href: '/profile', icon: User, label: 'Profile' },
                        { href: '/wallet', icon: Wallet, label: 'CitiPay Wallet' },
                        { href: '/orders', icon: ShoppingBag, label: 'My Orders' },
                      ].map(({ href, icon: Icon, label }) => (
                        <Link
                          key={href}
                          href={href}
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-3 px-4 py-2 text-sm transition"
                          style={{ color: 'var(--cc-text)' }}
                          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--cc-surface)')}
                          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                        >
                          <div
                            className="flex h-8 w-8 items-center justify-center rounded-full"
                            style={{ background: 'var(--cc-surface)' }}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          {label}
                        </Link>
                      ))}

                      {businessRoles.length > 0 && (
                        <>
                          <div style={{ borderTop: '1px solid var(--cc-border)' }} className="my-1" />
                          <p className="px-4 py-1 text-xs font-semibold" style={{ color: 'var(--cc-text-muted)' }}>
                            MY BUSINESSES
                          </p>
                          {businessRoles.map((role) => (
                            <Link
                              key={role}
                              href={BUSINESS_TYPES[role].dashboard}
                              onClick={() => setProfileOpen(false)}
                              className="flex items-center gap-3 px-4 py-2 text-sm transition"
                              style={{ color: 'var(--cc-text)' }}
                              onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--cc-surface)')}
                              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                            >
                              <div
                                className="flex h-8 w-8 items-center justify-center rounded-full"
                                style={{ background: 'var(--cc-surface)' }}
                              >
                                <LayoutDashboard className="h-4 w-4" />
                              </div>
                              {BUSINESS_TYPES[role].label}
                            </Link>
                          ))}
                        </>
                      )}

                      <Link
                        href="/business"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-3 px-4 py-2 text-sm transition"
                        style={{ color: 'var(--cc-green)' }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--cc-surface)')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                      >
                        <div
                          className="flex h-8 w-8 items-center justify-center rounded-full"
                          style={{ background: 'var(--cc-green-light)' }}
                        >
                          <Store className="h-4 w-4" style={{ color: 'var(--cc-green)' }} />
                        </div>
                        {businessRoles.length > 0 ? 'Add another business' : 'Sell on CityConnect'}
                      </Link>

                      <div style={{ borderTop: '1px solid var(--cc-border)' }} className="my-1" />

                      <button
                        onClick={() => { logout(); setProfileOpen(false); }}
                        className="flex w-full items-center gap-3 px-4 py-2 text-sm transition"
                        style={{ color: '#ef4444' }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = '#fef2f2')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                      >
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100">
                          <LogOut className="h-4 w-4" />
                        </div>
                        Log out
                      </button>
                    </div>
                  </>
                )}
              </div>
            </>
          ) : (
            <Link
              href="/auth"
              className="btn-green text-sm"
            >
              Sign in
            </Link>
          )}

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="flex h-9 w-9 items-center justify-center rounded-full transition md:hidden"
            style={{ background: 'var(--cc-surface)', color: 'var(--cc-text)' }}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* ── Mobile drawer ──────────────────────────── */}
      {mobileOpen && (
        <div
          className="md:hidden"
          style={{ background: 'var(--cc-card)', borderTop: '1px solid var(--cc-border)' }}
        >
          <nav className="flex flex-col gap-1 p-3">
            {navLinks.map(({ href, label, icon: Icon }) => {
              const active = pathname === href || (href !== '/' && pathname.startsWith(href));
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition"
                  style={{
                    background: active ? 'var(--cc-green-light)' : 'transparent',
                    color: active ? 'var(--cc-green)' : 'var(--cc-text)',
                  }}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}

            {isAuthenticated && (
              <>
                <div style={{ borderTop: '1px solid var(--cc-border)' }} className="my-2" />
                {[
                  { href: '/wallet', icon: Wallet, label: 'CitiPay Wallet' },
                  { href: '/profile', icon: User, label: 'Profile' },
                  { href: '/orders', icon: ShoppingBag, label: 'My Orders' },
                  { href: '/business', icon: Store, label: 'Sell on CityConnect' },
                ].map(({ href, icon: Icon, label }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition"
                    style={{ color: 'var(--cc-text-secondary)' }}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                ))}
                <button
                  onClick={() => { logout(); setMobileOpen(false); }}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600"
                >
                  <LogOut className="h-4 w-4" />
                  Log out
                </button>
              </>
            )}

            {!isAuthenticated && (
              <div className="mt-2 px-1">
                <Link
                  href="/auth"
                  onClick={() => setMobileOpen(false)}
                  className="btn-green flex w-full items-center justify-center text-sm"
                >
                  Sign in
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
