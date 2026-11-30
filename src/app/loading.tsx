import { BrandBadge } from '@/components/ui/brand-badge';

export default function Loading() {
  return (
    <main
      aria-busy="true"
      className="min-h-screen bg-[var(--fifthaisle-warm-cream)] px-4 py-8 text-[var(--fifthaisle-charcoal)] md:py-12"
    >
      <div className="container-shell">
        <header className="mb-8 rounded-2xl border border-[var(--fifthaisle-border)] bg-white/80 p-5 shadow-sm">
          <BrandBadge />
        </header>

        <section
          aria-label="Loading page content"
          className="grid gap-8 rounded-3xl border border-[var(--fifthaisle-border)] bg-white p-6 shadow-sm md:grid-cols-[1.2fr_0.8fr] md:p-10"
        >
          <div className="space-y-5">
            <div className="h-4 w-24 motion-safe:animate-pulse rounded bg-[var(--fifthaisle-border)]" />
            <div className="h-10 w-full max-w-xl motion-safe:animate-pulse rounded-lg bg-[var(--fifthaisle-light-grey)] md:h-14" />
            <div className="h-4 w-full max-w-lg motion-safe:animate-pulse rounded bg-[var(--fifthaisle-light-grey)]" />
            <div className="h-4 w-4/5 max-w-md motion-safe:animate-pulse rounded bg-[var(--fifthaisle-light-grey)]" />
            <div className="h-11 w-36 motion-safe:animate-pulse rounded-full bg-[var(--fifthaisle-warm-cream)]" />
          </div>

          <div className="space-y-4 rounded-2xl bg-[var(--fifthaisle-warm-cream)] p-5">
            <div className="h-4 w-32 motion-safe:animate-pulse rounded bg-[var(--fifthaisle-border)]" />
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="flex items-center gap-3 rounded-xl bg-white p-3"
              >
                <div className="size-10 shrink-0 motion-safe:animate-pulse rounded-lg bg-[var(--fifthaisle-border)]" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-2/3 motion-safe:animate-pulse rounded bg-[var(--fifthaisle-light-grey)]" />
                  <div className="h-3 w-full motion-safe:animate-pulse rounded bg-[var(--fifthaisle-light-grey)]" />
                </div>
              </div>
            ))}
          </div>
        </section>

        <div
          role="status"
          aria-live="polite"
          className="mt-6 flex items-center justify-center gap-3 text-sm font-medium text-[var(--fifthaisle-muted)]"
        >
          <span
            aria-hidden="true"
            className="size-5 motion-safe:animate-spin rounded-full border-2 border-[var(--fifthaisle-border)] border-t-[var(--fifthaisle-coral)] motion-reduce:animate-none"
          />
          Loading page content…
        </div>
      </div>
    </main>
  );
}
