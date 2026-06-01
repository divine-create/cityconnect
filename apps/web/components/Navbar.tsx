'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Menu,
  Wallet,
  User,
  LogOut,
  Home,
  Utensils,
  Heart,
  ShoppingBag,
  Building,
  Ticket,
  Store,
  LayoutDashboard,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { BUSINESS_TYPES, getBusinessRoles, type BusinessRole } from '@/lib/businessRoles';

const navLinks = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/food', label: 'Food', icon: Utensils },
  { href: '/health', label: 'Health', icon: Heart },
  { href: '/shops', label: 'Shops', icon: ShoppingBag },
  { href: '/housing', label: 'Housing', icon: Building },
  { href: '/events', label: 'Events', icon: Ticket },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [businessRoles, setBusinessRoles] = useState<BusinessRole[]>([]);

  // Business roles live in localStorage (set on onboarding); re-read whenever
  // auth state or route changes so a freshly-onboarded dashboard link appears.
  useEffect(() => {
    setBusinessRoles(isAuthenticated ? getBusinessRoles() : []);
  }, [isAuthenticated, pathname]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-[#1a1a2e]/95 text-white shadow-sm backdrop-blur supports-[backdrop-filter]:bg-[#1a1a2e]/80">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 transition-opacity hover:opacity-90">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0f9b58] shadow-sm shadow-[#0f9b58]/30">
            <span className="text-sm font-black text-white">CC</span>
          </div>
          <span className="text-lg font-bold tracking-tight">CityConnect</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'rounded-xl px-3.5 py-2 text-sm font-medium transition-all',
                pathname === href
                  ? 'bg-white/10 text-white shadow-sm'
                  : 'text-white/60 hover:bg-white/5 hover:text-white',
              )}
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <Link href="/wallet">
                <Button
                  variant="ghost"
                  size="sm"
                  className="hidden text-white/80 hover:bg-white/10 hover:text-white md:flex"
                >
                  <Wallet className="mr-1.5 h-4 w-4" />
                  Wallet
                </Button>
              </Link>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 rounded-full ring-offset-[#1a1a2e] transition focus:outline-none focus:ring-2 focus:ring-[#0f9b58] focus:ring-offset-2">
                    <Avatar className="h-9 w-9 ring-2 ring-white/10">
                      <AvatarFallback className="bg-[#0f9b58] text-xs font-semibold text-white">
                        {user?.phone?.slice(-2) ?? 'U'}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52 rounded-xl">
                  <DropdownMenuLabel className="truncate">{user?.phone ?? 'My Account'}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/profile">
                      <User className="mr-2 h-4 w-4" />
                      Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/wallet">
                      <Wallet className="mr-2 h-4 w-4" />
                      Wallet
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/orders">
                      <ShoppingBag className="mr-2 h-4 w-4" />
                      My Orders
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  {businessRoles.length > 0 ? (
                    <>
                      <DropdownMenuLabel className="text-xs font-normal text-gray-400">
                        My businesses
                      </DropdownMenuLabel>
                      {businessRoles.map((role) => (
                        <DropdownMenuItem key={role} asChild>
                          <Link href={BUSINESS_TYPES[role].dashboard}>
                            <LayoutDashboard className="mr-2 h-4 w-4" />
                            {BUSINESS_TYPES[role].label}
                          </Link>
                        </DropdownMenuItem>
                      ))}
                      <DropdownMenuItem asChild>
                        <Link href="/business">
                          <Store className="mr-2 h-4 w-4" />
                          Add another business
                        </Link>
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <DropdownMenuItem asChild>
                      <Link href="/business">
                        <Store className="mr-2 h-4 w-4" />
                        Sell on CityConnect
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} className="text-red-600">
                    <LogOut className="mr-2 h-4 w-4" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <Link href="/auth">
              <Button size="sm" variant="green">
                Sign in
              </Button>
            </Link>
          )}

          {/* Mobile menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/10 md:hidden"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 border-white/10 bg-[#1a1a2e] text-white">
              <div className="mb-6 flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0f9b58] shadow-sm shadow-[#0f9b58]/30">
                  <span className="text-sm font-black text-white">CC</span>
                </div>
                <span className="text-lg font-bold">CityConnect</span>
              </div>
              <nav className="flex flex-col gap-1">
                {navLinks.map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                      pathname === href
                        ? 'bg-white/10 text-white shadow-sm'
                        : 'text-white/60 hover:bg-white/5 hover:text-white',
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                ))}
                {isAuthenticated && (
                  <>
                    <div className="my-2 h-px bg-white/10" />
                    <Link
                      href="/profile"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/60 transition-all hover:bg-white/5 hover:text-white"
                    >
                      <User className="h-4 w-4" />
                      Profile
                    </Link>
                    <Link
                      href="/wallet"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/60 transition-all hover:bg-white/5 hover:text-white"
                    >
                      <Wallet className="h-4 w-4" />
                      Wallet
                    </Link>
                    <Link
                      href="/orders"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/60 transition-all hover:bg-white/5 hover:text-white"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      My Orders
                    </Link>
                    <div className="my-2 h-px bg-white/10" />
                    {businessRoles.map((role) => (
                      <Link
                        key={role}
                        href={BUSINESS_TYPES[role].dashboard}
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/60 transition-all hover:bg-white/5 hover:text-white"
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        {BUSINESS_TYPES[role].label}
                      </Link>
                    ))}
                    <Link
                      href="/business"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#0f9b58] transition-all hover:bg-white/5"
                    >
                      <Store className="h-4 w-4" />
                      {businessRoles.length > 0 ? 'Add another business' : 'Sell on CityConnect'}
                    </Link>
                  </>
                )}
              </nav>
              {!isAuthenticated && (
                <div className="mt-6">
                  <Link href="/auth" onClick={() => setMobileOpen(false)}>
                    <Button className="w-full" variant="green">
                      Sign in
                    </Button>
                  </Link>
                </div>
              )}
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
