import Link from 'next/link';
import { MapPin, ArrowUpRight } from 'lucide-react';

const FOOTER_LINKS = [
  { group: 'Product', links: [{ label: 'CitiEats', href: '/food' }, { label: 'CitiMarket', href: '/shops' }, { label: 'CitiHomes', href: '/housing' }, { label: 'CitiLive', href: '/events' }, { label: 'CitiPay', href: '/wallet' }] },
  { group: 'Business', links: [{ label: 'Sell on CityConnect', href: '/business' }, { label: 'Rider Portal', href: '#' }, { label: 'Merchant Dashboard', href: '#' }, { label: 'Pricing', href: '#' }] },
  { group: 'Support', links: [{ label: 'Help Centre', href: '#' }, { label: 'Privacy Policy', href: '#' }, { label: 'Terms of Service', href: '#' }, { label: 'Contact Us', href: '#' }] },
];

export function Footer() {
  return (
    <footer
      style={{
        background: 'var(--cc-card)',
        borderTop: '1px solid var(--cc-border)',
        color: 'var(--cc-text)',
      }}
    >
      <div className="mx-auto max-w-7xl px-4 py-10">

        {/* Top row */}
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {/* Brand column */}
          <div className="col-span-2 sm:col-span-1">
            <div className="mb-3 flex items-center gap-2">
              <div
                className="flex h-9 w-9 items-center justify-center rounded-xl text-sm font-black text-white"
                style={{ background: 'linear-gradient(135deg, var(--cc-green), #34d399)' }}
              >
                CC
              </div>
              <span className="text-lg font-extrabold tracking-tight">
                City<span style={{ color: 'var(--cc-green)' }}>Connect</span>
              </span>
            </div>
            <p className="text-sm mb-3" style={{ color: 'var(--cc-text-secondary)' }}>
              Your city, connected. Order food, shop, find homes, and discover events — all in one place.
            </p>
            <div
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium"
              style={{ background: 'var(--cc-green-light)', color: 'var(--cc-green-dark)' }}
            >
              <MapPin className="h-3 w-3" />
              Live in Yaba, Lagos
              <span className="status-live inline-block ml-1" />
            </div>
          </div>

          {/* Link groups */}
          {FOOTER_LINKS.map(({ group, links }) => (
            <div key={group}>
              <p
                className="mb-3 text-xs font-bold uppercase tracking-wider"
                style={{ color: 'var(--cc-text-muted)' }}
              >
                {group}
              </p>
              <ul className="flex flex-col gap-2">
                {links.map(({ label, href }) => (
                  <li key={label}>
                    <Link
                      href={href}
                      className="group inline-flex items-center gap-1 text-sm transition-colors hover:underline"
                      style={{ color: 'var(--cc-text-secondary)' }}
                    >
                      {label}
                      {href !== '#' && href !== '/food' && href !== '/shops' && href !== '/housing' && href !== '/events' && href !== '/wallet' && href !== '/business' && (
                        <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition" />
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div
          className="mt-8 flex flex-col items-center justify-between gap-3 border-t pt-6 text-xs sm:flex-row"
          style={{ borderColor: 'var(--cc-border)', color: 'var(--cc-text-muted)' }}
        >
          <p>© {new Date().getFullYear()} CityConnect. Built for Lagos, Nigeria.</p>
          <div className="flex items-center gap-3">
            <span
              className="flex items-center gap-1.5 rounded-full px-3 py-1"
              style={{ background: 'var(--cc-surface)' }}
            >
              <span className="status-live inline-block" />
              All systems operational
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
