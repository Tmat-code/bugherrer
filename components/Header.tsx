import Link from 'next/link';
import { SITE } from '@/lib/config';
import { garageFeedbackUrl } from '@/lib/garage-links';

export default function Header({ lukket = false, garage = '' }: { lukket?: boolean; garage?: string }) {
  return (
    <header className="sticky top-0 z-40 border-b-4 border-hjelm-500 bg-asfalt-900 text-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="flex items-center gap-2 font-black tracking-tight">
          <span className="text-2xl" aria-hidden>🛠️</span>
          <span className="text-lg sm:text-xl">
            {SITE.name}
          </span>
        </Link>
        <nav className="flex flex-wrap items-center gap-1.5 text-sm sm:gap-2">
          <Link href="/links" className="rounded px-3 py-1.5 hover:bg-asfalt-700">
            🔗 Links
          </Link>
          <Link href="/tjekliste" className="rounded px-3 py-1.5 hover:bg-asfalt-700">
            📋 Tjekliste
          </Link>
          {lukket ? (
            // P83: lukket for nye meldinger - knappen peger videre til garagen.
            <a href={garageFeedbackUrl(garage)} className="btn-primary !py-1.5 !px-3 text-sm">
              Meld på garagen →
            </a>
          ) : (
            <Link href="/opret" className="btn-primary !py-1.5 !px-3 text-sm">
              + Meld ind
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
