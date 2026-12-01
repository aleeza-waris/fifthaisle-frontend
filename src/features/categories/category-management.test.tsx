import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  router: { replace: vi.fn() },
  auth: {
    session: {
      accessToken: 'admin-access',
      csrfToken: 'admin-csrf',
      administrator: {
        id: 'admin-1',
        fullName: 'Admin',
        email: 'admin@example.com',
        role: 'administrator',
        permissions: ['catalog.manage'],
      },
    },
    isRestoringSession: false,
  },
  categories: [
    {
      id: '507f1f77bcf86cd799439011',
      name: 'Electronics',
      slug: 'electronics',
      parentId: null,
      status: 'active',
      seoTitle: '',
      metaDescription: '',
      sortOrder: 0,
      createdAt: '2026-12-01T00:00:00.000Z',
      updatedAt: '2026-12-01T00:00:00.000Z',
    },
  ],
  useCategories: vi.fn(),
  useAllCategories: vi.fn(),
  createMutation: {
    mutateAsync: vi.fn(),
    isPending: false,
  },
  updateMutation: {
    mutateAsync: vi.fn(),
    isPending: false,
  },
  statusMutation: {
    mutateAsync: vi.fn(),
  },
}));

vi.mock('next/navigation', () => ({
  useRouter: () => mocks.router,
}));

vi.mock('@/features/admin-auth/admin-auth-provider', () => ({
  useAdminAuth: () => mocks.auth,
}));

vi.mock('@/features/categories/hooks/use-categories', () => ({
  useCategories: (params: unknown) => mocks.useCategories(params),
  useAllCategories: () => mocks.useAllCategories(),
  useCreateCategory: () => mocks.createMutation,
  useUpdateCategory: () => mocks.updateMutation,
  useCategoryStatusMutation: () => mocks.statusMutation,
}));

import AdminCategoriesPage from '@/app/admin/categories/page';

beforeEach(() => {
  mocks.useCategories.mockReturnValue({
    data: {
      categories: mocks.categories,
      pagination: { page: 1, limit: 20, total: 1 },
    },
    isPending: false,
    isFetching: false,
    error: null,
    refetch: vi.fn(),
  });
  mocks.useAllCategories.mockReturnValue({
    data: mocks.categories,
  });
});

afterEach(() => {
  vi.clearAllMocks();
  mocks.auth.session = {
    accessToken: 'admin-access',
    csrfToken: 'admin-csrf',
    administrator: {
      id: 'admin-1',
      fullName: 'Admin',
      email: 'admin@example.com',
      role: 'administrator',
      permissions: ['catalog.manage'],
    },
  };
  mocks.auth.isRestoringSession = false;
});

describe('administrator category management', () => {
  it('renders categories and debounced search parameters', async () => {
    render(<AdminCategoriesPage />);

    expect(await screen.findByText('Electronics')).toBeInTheDocument();
    const search = screen.getByPlaceholderText('Search name or slug');
    fireEvent.change(search, { target: { value: 'electron' } });

    await waitFor(() => {
      expect(mocks.useCategories).toHaveBeenCalledWith(
        expect.objectContaining({ search: 'electron', page: 1 })
      );
    });
  });

  it('creates a category through the form', async () => {
    mocks.createMutation.mutateAsync.mockResolvedValue(mocks.categories[0]);
    render(<AdminCategoriesPage />);

    fireEvent.click(await screen.findByRole('button', { name: 'Create category' }));
    fireEvent.change(await screen.findByLabelText('Name'), {
      target: { value: 'Books & Stationery' },
    });
    const dialog = await screen.findByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Create category' }));

    await waitFor(() => {
      expect(mocks.createMutation.mutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Books & Stationery',
          parentId: null,
        })
      );
    });
  }, 15000);

  it('shows an empty category state', () => {
    mocks.useCategories.mockReturnValue({
      data: {
        categories: [],
        pagination: { page: 1, limit: 20, total: 0 },
      },
      isPending: false,
      isFetching: false,
      error: null,
      refetch: vi.fn(),
    });

    render(<AdminCategoriesPage />);

    expect(screen.getByText('No categories match these filters.')).toBeInTheDocument();
  });

  it('preserves the existing slug when editing only the name', async () => {
    mocks.updateMutation.mutateAsync.mockResolvedValue({
      ...mocks.categories[0],
      name: 'Consumer Electronics',
    });
    render(<AdminCategoriesPage />);

    fireEvent.click(
      await screen.findByRole('button', { name: 'Edit Electronics' })
    );
    const dialog = await screen.findByRole('dialog');
    const nameInput = within(dialog).getByLabelText('Name');
    fireEvent.change(nameInput, { target: { value: 'Consumer Electronics' } });
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Save changes' })
    );

    await waitFor(() => {
      expect(mocks.updateMutation.mutateAsync).toHaveBeenCalledWith({
        id: '507f1f77bcf86cd799439011',
        input: { name: 'Consumer Electronics' },
      });
    });
  }, 15000);
});
