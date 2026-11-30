'use client';

import { useQuery } from '@tanstack/react-query';

import apiClient from '@/lib/api/axios';
import { apiEndpoints } from '@/lib/api/endpoints';
import { ApiClientError } from '@/lib/api/api-error';
import { API_ERROR_CODES } from '@/lib/constants/api';
import type { ApiSuccessResponse } from '@/types/api';

type HealthData = {
  api: {
    name: string;
    status: string;
  };
  database: {
    connected: boolean;
    status: string;
    name: string | null;
  };
  timestamp: string;
};

export function ApiHealthCheck() {
  const { data, isError, isFetching, isPending, refetch } = useQuery({
    queryKey: ['api-health'],
    queryFn: async () => {
      const response = await apiClient.get<ApiSuccessResponse<HealthData>>(apiEndpoints.health);
      const health = response.data.data;

      if (!health.database.connected) {
        throw new ApiClientError({
          message: 'Backend reported that the database is unavailable.',
          code: API_ERROR_CODES.requestFailed,
          statusCode: 503,
          requestId: response.data.requestId,
        });
      }

      return health;
    },
    retry: false,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  return (
    <section
      aria-labelledby="backend-health-title"
      className="rounded-2xl border border-[var(--fifthaisle-border)] bg-white p-6 shadow-sm"
    >
      <h2
        id="backend-health-title"
        className="text-lg font-bold text-[var(--fifthaisle-charcoal)]"
      >
        Backend connectivity
      </h2>

      {(isPending || isFetching) && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 flex items-center gap-3 text-sm text-[var(--fifthaisle-muted)]"
        >
          <span
            aria-hidden="true"
            className="size-5 motion-safe:animate-spin rounded-full border-2 border-[var(--fifthaisle-border)] border-t-[var(--fifthaisle-coral)] motion-reduce:animate-none"
          />
          Checking the backend connection…
        </div>
      )}

      {!isPending && !isFetching && isError && (
        <div role="alert" className="mt-4">
          <p className="text-sm leading-6 text-[var(--fifthaisle-muted)]">
            We couldn&apos;t confirm a healthy backend. Check that the backend is running and MongoDB
            is connected, then try again.
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 rounded-full bg-[var(--fifthaisle-coral)] px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fifthaisle-charcoal)]"
          >
            Try again
          </button>
        </div>
      )}

      {!isPending && !isFetching && !isError && data && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 flex items-center gap-3 text-sm font-medium text-[var(--fifthaisle-charcoal)]"
        >
          <span
            aria-hidden="true"
            className="size-3 shrink-0 rounded-full bg-[var(--fifthaisle-sage)]"
          />
          <span>
            API {data.api.status}; MongoDB {data.database.status}.
          </span>
        </div>
      )}
    </section>
  );
}
