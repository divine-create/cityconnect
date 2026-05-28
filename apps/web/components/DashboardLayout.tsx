'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface NavItem {
  href: string;
  label: string;
  icon?: ReactNode;
}

interface DashboardLayoutProps {
  title: string;
  navItems: NavItem[];
  children: ReactNode;
}

export function DashboardLayout({ title, navItems, children }: DashboardLayoutProps) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="hidden w-56 shrink-0 border-r bg-white md:block">
        <div className="flex h-16 items-center border-b px-4">
          <span className="font-semibold text-[#1a1a2e]">{title}</span>
        </div>
        <nav className="p-3">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-2 rounded-md px-3 py-2.5 text-sm font-medium transition-colors',
                pathname === item.href
                  ? 'bg-[#1a1a2e] text-white'
                  : 'text-muted-foreground hover:bg-muted',
              )}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        <div className="container mx-auto max-w-5xl px-4 py-8">{children}</div>
      </main>
    </div>
  );
}
