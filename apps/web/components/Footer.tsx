import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t bg-[#1a1a2e] text-white">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded bg-[#0f9b58]">
                <span className="text-xs font-black text-white">CC</span>
              </div>
              <span className="font-bold">CityConnect</span>
            </div>
            <p className="text-sm text-white/60">Your city, connected.</p>
          </div>
          <nav className="flex gap-6 text-sm text-white/60">
            <Link href="#" className="hover:text-white">
              About
            </Link>
            <Link href="#" className="hover:text-white">
              Help
            </Link>
            <Link href="#" className="hover:text-white">
              Privacy
            </Link>
          </nav>
        </div>
        <div className="mt-6 border-t border-white/10 pt-4 text-center text-xs text-white/40">
          © {new Date().getFullYear()} CityConnect. Built for Lagos.
        </div>
      </div>
    </footer>
  );
}
