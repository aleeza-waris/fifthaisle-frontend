export function BrandBadge() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--fifthaisle-coral)] text-lg font-black text-white">
        F
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--fifthaisle-muted)]">
          FifthAisle
        </p>
        <p className="text-sm font-medium text-[var(--fifthaisle-charcoal)]">Modern storefront</p>
      </div>
    </div>
  );
}
