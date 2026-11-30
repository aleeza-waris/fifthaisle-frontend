import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { AxiosHeaders, type AxiosResponse } from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';

import apiClient from '@/lib/api/axios';
import type { ApiSuccessResponse } from '@/types/api';
import { ApiHealthCheck } from './api-health-check';

type HealthData = {
  api: { name: string; status: string };
  database: { connected: boolean; status: string; name: string | null };
  timestamp: string;
};

function createHealthResponse(): AxiosResponse<ApiSuccessResponse<HealthData>> {
  return {
    data: {
      data: {
        api: { name: 'FifthAisle API', status: 'online' },
        database: { connected: true, status: 'connected', name: 'fifthaisle' },
        timestamp: '2026-01-01T00:00:00.000Z',
      },
      requestId: 'req-health',
    },
    status: 200,
    statusText: 'OK',
    headers: new AxiosHeaders(),
    config: { headers: new AxiosHeaders() },
  };
}

function renderHealthCheck() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <ApiHealthCheck />
    </QueryClientProvider>
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ApiHealthCheck', () => {
  it('renders the healthy backend response from the shared API client', async () => {
    vi.spyOn(apiClient, 'get').mockResolvedValue(createHealthResponse());
    renderHealthCheck();

    expect(await screen.findByText('API online; MongoDB connected.')).toBeInTheDocument();
  });

  it('shows a friendly message when the backend request fails', async () => {
    vi.spyOn(apiClient, 'get').mockRejectedValue(new Error('private connection detail'));
    renderHealthCheck();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      "We couldn't confirm a healthy backend"
    );
    expect(screen.queryByText('private connection detail')).not.toBeInTheDocument();
  });
});
