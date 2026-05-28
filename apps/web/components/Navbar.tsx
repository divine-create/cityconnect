'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  Menu,
  X,
  Wallet,
  User,
  LogOut,
  Home,
  Utensils,
  Heart,
  ShoppingBag,
  Building,
  Ticket,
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

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-[#1a1a2e] text-white shadow-sm">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f9b58]">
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
                'rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-white/10',
                pathname === href ? 'bg-white/20 text-white' : 'text-white/70',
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
                  <button className="flex items-center gap-2 rounded-full focus:outline-none focus:ring-2 focus:ring-white/50">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-[#0f9b58] text-xs text-white">
                        {user?.phone?.slice(-2) ?? 'U'}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel>{user?.phone ?? 'My Account'}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/wallet">
                      <Wallet className="mr-2 h-4 w-4" />
                      Wallet
                    </Link>
                  </DropdownMenuItem>
                  {user?.role === 'MERCHANT' && (
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard/merchant">Dashboard</Link>
                    </DropdownMenuItem>
                  )}
                  {user?.role === 'CLINIC_ADMIN' && (
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard/clinic">Dashboard</Link>
                    </DropdownMenuItem>
                  )}
                  {user?.role === 'LANDLORD' && (
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard/landlord">Dashboard</Link>
                    </DropdownMenuItem>
                  )}
                  {user?.role === 'ORGANISER' && (
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard/organiser">Dashboard</Link>
                    </DropdownMenuItem>
                  )}
                  {user?.role === 'RIDER' && (
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard/rider">Dashboard</Link>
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
            <SheetContent side="left" className="w-72 bg-[#1a1a2e] text-white">
              <div className="mb-6 flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f9b58]">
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
                      'flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors hover:bg-white/10',
                      pathname === href ? 'bg-white/20' : 'text-white/70',
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                ))}
                {isAuthenticated && (
                  <Link
                    href="/wallet"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-white/70 hover:bg-white/10"
                  >
                    <Wallet className="h-4 w-4" />
                    Wallet
                  </Link>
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
