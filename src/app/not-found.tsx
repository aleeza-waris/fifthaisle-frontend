
import Image from 'next/image';
import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--fifthaisle-warm-cream)] px-6 py-12 text-center">
      <Image
        src="/images/illustrations/not-found-illustration.png"
        alt="An illustration representing an empty shopping aisle"
        width={420}
        height={320}
        priority
        className="mb-8 h-auto w-full max-w-[420px]"
      />

      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--fifthaisle-coral)]">
        404
      </p>

      <h1 className="mt-2 text-4xl font-black text-[var(--fifthaisle-charcoal)]">
        Oops! This aisle is empty.
      </h1>

      <p className="mt-4 max-w-md text-[var(--fifthaisle-muted)]">
        We couldn&apos;t find the page you&apos;re looking for. It may have
        moved or no longer exists.
      </p>

      <Link
        href="/"
        className="mt-8 inline-flex items-center justify-center rounded-xl bg-[var(--fifthaisle-coral)] px-6 py-3 font-semibold text-white transition-colors hover:opacity-90"
      >
        Return Home
      </Link>
    </main>
  );
}
