import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-[#1a1a2e] text-white">
      <div className="container mx-auto px-4 py-10">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0f9b58] shadow-sm shadow-[#0f9b58]/30">
                <span className="text-sm font-black text-white">CC</span>
              </div>
              <span className="text-lg font-bold tracking-tight">CityConnect</span>
            </div>
            <p className="text-sm text-white/50">Your city, connected.</p>
          </div>
          <nav className="flex gap-6 text-sm font-medium text-white/50">
            <Link href="/business" className="transition-colors hover:text-white">
              Sell on CityConnect
            </Link>
            <Link href="#" className="transition-colors hover:text-white">
              Help
            </Link>
            <Link href="#" className="transition-colors hover:text-white">
              Privacy
            </Link>
          </nav>
        </div>
        <div className="mt-8 flex flex-col items-center gap-1 border-t border-white/10 pt-6 text-center text-xs text-white/40">
          <p className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#0f9b58]" />
            Live in Yaba · Expanding across Lagos soon
          </p>
          <p>© {new Date().getFullYear()} CityConnect. Built for Lagos.</p>
        </div>
      </div>
    </footer>
  );
}
