'use client';

import Image from 'next/image';
import Link from 'next/link';

type RouteErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function Error({ reset }: RouteErrorProps) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--fifthaisle-warm-cream)] px-6 py-12 text-center text-[var(--fifthaisle-charcoal)]">
      <Image
        src="/images/illustrations/error-illustration.png"
        alt="Friendly illustration representing a temporary problem"
        width={480}
        height={360}
        priority
        className="mb-8 h-auto w-full max-w-[420px]"
      />

      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--fifthaisle-coral)]">
        Something went wrong
      </p>

      <h1 className="mt-2 text-3xl font-black md:text-4xl">We couldn&apos;t load this page.</h1>

      <p className="mt-4 max-w-md text-[var(--fifthaisle-muted)]">
        Please try again. If the problem continues, return to the home page and try again later.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center justify-center rounded-xl bg-[var(--fifthaisle-coral)] px-6 py-3 font-semibold text-white transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fifthaisle-charcoal)]"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-xl border border-[var(--fifthaisle-border)] bg-white px-6 py-3 font-semibold text-[var(--fifthaisle-charcoal)] transition-colors hover:border-[var(--fifthaisle-coral)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fifthaisle-charcoal)]"
        >
          Return home
        </Link>
      </div>
    </main>
  );
}
