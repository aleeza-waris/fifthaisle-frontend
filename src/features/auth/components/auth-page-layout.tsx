 'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  Gift,
  Package,
  ShoppingBag,
  ShoppingBasket,
  ShoppingCart,
  Store,
  Tag,
  Truck,
} from 'lucide-react';
import type { ReactNode } from 'react';

import { useAuth } from '../auth-provider';

export function AuthPageLayout({
  children,
  showRestorationError = true,
}: {
  children: ReactNode;
  showRestorationError?: boolean;
}) {
  const { isRestoringSession, restorationError, retrySessionRestore } = useAuth();

  return (
    <main className="min-h-screen bg-[var(--fifthaisle-warm-cream)] p-4 text-[var(--fifthaisle-charcoal)] md:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl overflow-hidden rounded-3xl border border-[var(--fifthaisle-border)] bg-white shadow-sm md:grid-cols-2">
        <aside className="relative isolate hidden min-h-full flex-col gap-6 overflow-hidden bg-[var(--fifthaisle-light-grey)] p-8 md:flex lg:p-12">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
            <Tag className="absolute top-[5%] right-[14%] h-7 w-7 rotate-12 text-[var(--fifthaisle-coral)] opacity-35" strokeWidth={1.7} />
            <Gift className="absolute top-[13%] right-[6%] h-6 w-6 -rotate-6 text-[var(--fifthaisle-sage)] opacity-40" strokeWidth={1.7} />
            <ShoppingBag className="absolute top-[20%] left-[4%] h-8 w-8 -rotate-12 text-[var(--fifthaisle-yellow)] opacity-40" strokeWidth={1.7} />
            <Store className="absolute top-[27%] right-[3%] h-7 w-7 rotate-6 text-[var(--fifthaisle-coral)] opacity-30" strokeWidth={1.7} />
            <Package className="absolute top-[34%] left-[2%] h-5 w-5 rotate-6 text-[var(--fifthaisle-sage)] opacity-35" strokeWidth={1.7} />
            <ShoppingBasket className="absolute top-[40%] right-[4%] h-5 w-5 -rotate-6 text-[var(--fifthaisle-charcoal)] opacity-25" strokeWidth={1.7} />
            <ShoppingCart className="absolute top-[47%] left-[4%] h-8 w-8 rotate-12 text-[var(--fifthaisle-coral)] opacity-30" strokeWidth={1.7} />
            <Tag className="absolute top-[53%] right-[12%] h-4 w-4 -rotate-12 text-[var(--fifthaisle-yellow)] opacity-45" strokeWidth={1.7} />
            <Truck className="absolute top-[60%] left-[2%] h-6 w-6 -rotate-6 text-[var(--fifthaisle-sage)] opacity-35" strokeWidth={1.7} />
            <Store className="absolute top-[66%] right-[4%] h-5 w-5 rotate-12 text-[var(--fifthaisle-coral)] opacity-30" strokeWidth={1.7} />
            <Package className="absolute top-[73%] right-[24%] h-5 w-5 -rotate-6 text-[var(--fifthaisle-yellow)] opacity-40" strokeWidth={1.7} />
            <ShoppingBasket className="absolute top-[4%] left-[60%] h-9 w-9 rotate-6 text-[var(--fifthaisle-charcoal)] opacity-22" strokeWidth={1.7} />

            <ShoppingCart className="absolute top-[10%] left-[24%] h-5 w-5 -rotate-12 text-[var(--fifthaisle-coral)] opacity-35" strokeWidth={1.7} />
            <Package className="absolute top-[16%] left-[78%] h-5 w-5 rotate-12 text-[var(--fifthaisle-yellow)] opacity-40" strokeWidth={1.7} />
            <Gift className="absolute top-[31%] left-[15%] h-5 w-5 rotate-6 text-[var(--fifthaisle-sage)] opacity-35" strokeWidth={1.7} />
            <ShoppingBag className="absolute top-[42%] right-[18%] h-5 w-5 -rotate-6 text-[var(--fifthaisle-coral)] opacity-35" strokeWidth={1.7} />
            <Truck className="absolute top-[58%] right-[28%] h-6 w-6 rotate-6 text-[var(--fifthaisle-yellow)] opacity-40" strokeWidth={1.7} />
            <Tag className="absolute top-[75%] left-[18%] h-5 w-5 rotate-12 text-[var(--fifthaisle-sage)] opacity-40" strokeWidth={1.7} />
            <ShoppingBasket className="absolute top-[86%] right-[16%] h-9 w-9 -rotate-6 text-[var(--fifthaisle-coral)] opacity-35" strokeWidth={1.7} />
            <Store className="absolute top-[91%] left-[42%] h-5 w-5 rotate-6 text-[var(--fifthaisle-yellow)] opacity-40" strokeWidth={1.7} />
          </div>

          <Link
            href="/"
            className="relative z-10 w-fit rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fifthaisle-charcoal)]"
          >
            <Image
              src="/logo.png"
              alt="FifthAisle"
              width={150}
              height={150}
              priority
              className="h-auto w-[112px]"
            />
          </Link>

          <div className="relative z-10 flex flex-1 flex-col justify-center gap-4">
            <div className="relative isolate mx-auto w-full max-w-[500px] px-8 py-6">
              <Image
                src="/images/illustrations/auth-illustration.png"
                alt=""
                width={600}
                height={600}
                priority
                className="relative z-0 mx-auto h-auto w-full max-w-[450px]"
              />
            </div>
            <p className="max-w-sm text-2xl font-bold leading-snug">
              Everyday finds for every aisle of life.
            </p>
          </div>

          <p className="relative z-10 text-sm text-[var(--fifthaisle-muted)]">
            A thoughtful place to shop and manage your account.
          </p>
        </aside>

        <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-14">
          <div className="w-full max-w-[400px]">
            <Link href="/" className="mb-8 inline-flex rounded-lg md:hidden">
              <Image
                src="/logo.png"
                alt="FifthAisle"
                width={150}
                height={150}
                priority
                className="h-auto w-full max-w-[120px]"
              />
            </Link>
            {showRestorationError && restorationError && (
              <div className="mb-5 rounded-xl bg-red-50 p-3 text-sm text-red-800">
                <p role="alert">
                  Your previous session could not be checked. Check your connection and try
                  again. {restorationError}
                </p>
                <button
                  type="button"
                  className="mt-2 font-semibold underline disabled:opacity-60"
                  disabled={isRestoringSession}
                  onClick={() => void retrySessionRestore()}
                >
                  {isRestoringSession ? 'Retrying…' : 'Try again'}
                </button>
              </div>
            )}
            {children}
          </div>
        </section>
      </div>
    </main>
  );
}