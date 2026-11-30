import Link from 'next/link';
import type { ReactNode } from 'react';

import { BrandBadge } from '@/components/ui/brand-badge';

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <main className="min-h-screen bg-[var(--fifthaisle-warm-cream)] px-4 py-8 text-[var(--fifthaisle-charcoal)] md:py-12">
      <div className="container-shell">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--fifthaisle-border)] bg-white/80 px-5 py-4 shadow-sm backdrop-blur-sm">
          <Link href="/" aria-label="FifthAisle home" className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fifthaisle-charcoal)]">
            <BrandBadge />
          </Link>
          <nav aria-label="Primary navigation" className="flex items-center gap-5 text-sm font-semibold">
            <Link href="/" className="rounded px-1 py-2 hover:text-[var(--fifthaisle-coral)]">
              Home
            </Link>
            <Link href="/login" className="rounded px-1 py-2 hover:text-[var(--fifthaisle-coral)]">
              Login
            </Link>
          </nav>
        </header>
        <div className="space-y-8">{children}</div>
      </div>
    </main>
  );
}
