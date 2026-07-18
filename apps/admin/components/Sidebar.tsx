'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAdminAuth } from '../hooks/useAdminAuth';
import {
  LayoutDashboard,
  Users,
  Store,
  UtensilsCrossed,
  Bike,
  Building2,
  Ticket,
  ReceiptText,
  Map,
  Wallet,
  Megaphone,
  LogOut,
  Settings,
} from 'lucide-react';
import { cn } from '../lib/utils';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/users', label: 'Users', icon: Users },
  { href: '/merchants', label: 'Merchants', icon: Store },
  { href: '/restaurants', label: 'Restaurants', icon: UtensilsCrossed },
  { href: '/riders', label: 'Riders', icon: Bike },
  { href: '/landlords', label: 'Landlords', icon: Building2 },
  { href: '/events', label: 'Events', icon: Ticket },
  { href: '/orders', label: 'Orders', icon: ReceiptText },
  { href: '/deliveries', label: 'Deliveries', icon: Map },
  { href: '/finance', label: 'Finance', icon: Wallet },
  { href: '/feed', label: 'CitiFeed', icon: Megaphone },
  { href: '/districts', label: 'Districts', icon: Map },
];

export function Sidebar() {
  const pathname = usePathname();
  const { admin, logout } = useAdminAuth();

  if (!admin) return null;

  return (
    <div className="flex h-screen w-64 flex-col border-r border-gray-200 bg-white">
      <div className="flex h-16 items-center border-b border-gray-200 px-6">
        <span className="text-xl font-black tracking-tight">
          City<span className="text-green-600">Connect</span> <span className="text-gray-400">Ops</span>
        </span>
      </div>

      <div className="flex-1 overflow-y-auto py-4">
        <nav className="space-y-1 px-3">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-black text-white'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
                )}
              >
                <Icon className={cn('h-5 w-5', isActive ? 'text-white' : 'text-gray-400')} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-gray-200 p-4">
        <div className="mb-4 flex items-center gap-3 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 font-bold text-gray-700">
            {admin.name.charAt(0)}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="truncate text-sm font-semibold text-gray-900">{admin.name}</p>
            <p className="truncate text-xs text-gray-500">{admin.role}</p>
          </div>
        </div>
        
        {admin.role === 'SUPER_ADMIN' && (
          <Link
            href="/settings"
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
          >
            <Settings className="h-5 w-5 text-gray-400" />
            Settings
          </Link>
        )}

        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
        >
          <LogOut className="h-5 w-5 text-red-500" />
          Logout
        </button>
      </div>
    </div>
  );
}
