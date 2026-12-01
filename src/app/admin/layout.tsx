'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, ListTree } from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect } from 'react';

import {
  AdminAuthProvider,
  useAdminAuth,
} from '@/features/admin-auth/admin-auth-provider';
import { FIFTHAISLE_THEME } from '@/lib/constants/site';

function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { isRestoringSession, session } = useAdminAuth();

  useEffect(() => {
    if (!isRestoringSession && !session) {
      router.replace('/admin/login');
    }
  }, [isRestoringSession, router, session]);

  if (isRestoringSession) {
    return <p className="p-8 text-center">Restoring administrator session…</p>;
  }
  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[var(--fifthaisle-light-grey)] text-[var(--fifthaisle-charcoal)]">
      <div className="mx-auto flex min-h-screen max-w-[1440px]">
        <aside className="hidden w-56 shrink-0 border-r border-[var(--fifthaisle-border)] bg-white p-5 md:block">
          <div className="mb-3 border-b border-[var(--fifthaisle-border)] pb-5">
            <Link
              href="/admin"
              className="block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fifthaisle-charcoal)]"
              aria-label="FifthAisle admin dashboard"
            >
              <Image
                src="/logo.png"
                alt="FifthAisle"
                width={130}
                height={130}
                priority
                className="h-auto w-[100px]"
              />
            </Link>
            <p
              className="mt-3 text-xs font-semibold uppercase tracking-[0.18em]"
              style={{ color: FIFTHAISLE_THEME.muted }}
            >
              ADMIN PANEL
            </p>
          </div>
          <nav aria-label="Administrator navigation" className="space-y-2">
            <Link
              href="/admin"
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold ${
                pathname === '/admin'
                  ? 'shadow-sm'
                  : 'hover:bg-[var(--fifthaisle-warm-cream)]'
              }`}
              style={
                pathname === '/admin'
                  ? {
                      backgroundColor: FIFTHAISLE_THEME.warmCream,
                      color: FIFTHAISLE_THEME.charcoal,
                      borderLeft: `3px solid ${FIFTHAISLE_THEME.sage}`,
                    }
                  : { color: FIFTHAISLE_THEME.charcoal }
              }
            >
              <LayoutDashboard size={17} />
              Dashboard
            </Link>
            <Link
              href="/admin/categories"
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold ${
                pathname === '/admin/categories'
                  ? 'shadow-sm'
                  : 'hover:bg-[var(--fifthaisle-warm-cream)]'
              }`}
              style={
                pathname === '/admin/categories'
                  ? {
                      backgroundColor: FIFTHAISLE_THEME.warmCream,
                      color: FIFTHAISLE_THEME.charcoal,
                      borderLeft: `3px solid ${FIFTHAISLE_THEME.sage}`,
                    }
                  : { color: FIFTHAISLE_THEME.charcoal }
              }
            >
              <ListTree size={17} />
              Categories
            </Link>
          </nav>
        </aside>
        <main className="min-w-0 flex-1 p-4 md:p-8">
          <nav
  aria-label="Mobile administrator navigation"
  className="mb-4 flex gap-2 md:hidden"
>
  <Link
    href="/admin"
    className={`rounded-lg border px-3 py-2 text-sm font-semibold ${
      pathname === '/admin'
        ? 'shadow-sm'
        : 'bg-white hover:bg-[var(--fifthaisle-warm-cream)]'
    }`}
    style={
      pathname === '/admin'
        ? {
            backgroundColor: FIFTHAISLE_THEME.warmCream,
            color: FIFTHAISLE_THEME.charcoal,
            borderTopColor: FIFTHAISLE_THEME.border,
            borderRightColor: FIFTHAISLE_THEME.border,
            borderBottomColor: FIFTHAISLE_THEME.border,
            borderLeft: `3px solid ${FIFTHAISLE_THEME.sage}`,
          }
        : {
            backgroundColor: FIFTHAISLE_THEME.white,
            color: FIFTHAISLE_THEME.charcoal,
            borderTopColor: FIFTHAISLE_THEME.border,
            borderRightColor: FIFTHAISLE_THEME.border,
            borderBottomColor: FIFTHAISLE_THEME.border,
            borderLeftColor: FIFTHAISLE_THEME.border,
          }
    }
  >
    Dashboard
  </Link>

  <Link
    href="/admin/categories"
    className={`rounded-lg border px-3 py-2 text-sm font-semibold ${
      pathname === '/admin/categories'
        ? 'shadow-sm'
        : 'bg-white hover:bg-[var(--fifthaisle-warm-cream)]'
    }`}
    style={
      pathname === '/admin/categories'
        ? {
            backgroundColor: FIFTHAISLE_THEME.warmCream,
            color: FIFTHAISLE_THEME.charcoal,
            borderTopColor: FIFTHAISLE_THEME.border,
            borderRightColor: FIFTHAISLE_THEME.border,
            borderBottomColor: FIFTHAISLE_THEME.border,
            borderLeft: `3px solid ${FIFTHAISLE_THEME.sage}`,
          }
        : {
            backgroundColor: FIFTHAISLE_THEME.white,
            color: FIFTHAISLE_THEME.charcoal,
            borderTopColor: FIFTHAISLE_THEME.border,
            borderRightColor: FIFTHAISLE_THEME.border,
            borderBottomColor: FIFTHAISLE_THEME.border,
            borderLeftColor: FIFTHAISLE_THEME.border,
          }
    }
  >
    Categories
  </Link>
</nav>
          {children}
        </main>
      </div>
    </div>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const publicAdminRoutes = [
    '/admin/login',
    '/admin/register',
    '/admin/verify',
  ];

  return (
    <AdminAuthProvider>
      {publicAdminRoutes.includes(pathname)
        ? children
        : <AdminShell>{children}</AdminShell>}
    </AdminAuthProvider>
  );
}
