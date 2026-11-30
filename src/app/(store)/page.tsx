import { ShieldCheck, Store, Truck } from 'lucide-react';

import { AppShell } from '@/components/layout/app-shell';
import { ApiHealthCheck } from '@/components/ui/api-health-check';

const highlights = [
  { icon: Store, title: 'Storefront foundation', text: 'Next.js App Router + shared storefront structure.' },
  { icon: Truck, title: 'Delivery-ready infrastructure', text: 'API connectivity and frontend foundation ready for integration.' },
  { icon: ShieldCheck, title: 'Secure-by-default setup', text: 'Shared config and environment rules prepared for Phase 1.' },
];

export default function StoreHomePage() {
  return (
    <AppShell>
      <section className="grid gap-8 rounded-3xl border border-[var(--fifthaisle-border)] bg-white p-8 shadow-sm md:grid-cols-[1.2fr_0.8fr] md:p-12">
        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[var(--fifthaisle-coral)]">
            FifthAisle
          </p>
          <h1 className="mb-4 text-4xl font-black tracking-tight md:text-6xl">
            A strong storefront foundation built for expansion.
          </h1>
          <p className="max-w-xl text-base leading-7 text-[var(--fifthaisle-muted)] md:text-lg">
            This shared Next.js foundation provides environment setup, API communication, design tokens,
            and testing groundwork for the platform.
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--fifthaisle-border)] bg-[var(--fifthaisle-warm-cream)] p-6">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--fifthaisle-muted)]">
            Included foundation
          </p>
          <ul className="space-y-4">
            {highlights.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-3 rounded-xl bg-white p-3 shadow-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--fifthaisle-coral)] text-white">
                  <Icon size={18} />
                </div>
                <div>
                  <p className="font-semibold">{title}</p>
                  <p className="text-sm text-[var(--fifthaisle-muted)]">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ApiHealthCheck />
    </AppShell>
  );
}
