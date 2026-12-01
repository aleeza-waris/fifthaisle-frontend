
'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { App, ConfigProvider } from 'antd';
import { useState } from 'react';

import { FIFTHAISLE_THEME } from '@/lib/constants/site';
import { AuthProvider } from '@/features/auth/auth-provider';

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
          mutations: {
            retry: false,
          },
        },
      })
  );

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: FIFTHAISLE_THEME.coral,
          colorBgBase: FIFTHAISLE_THEME.white,
          colorTextBase: FIFTHAISLE_THEME.charcoal,
          borderRadius: 8,
        },
      }}
    >
      <App>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>{children}</AuthProvider>
        </QueryClientProvider>
      </App>
    </ConfigProvider>
  );
}
