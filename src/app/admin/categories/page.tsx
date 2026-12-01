
'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { App, Button, Input, Pagination, Select } from 'antd';
import { Plus, Search } from 'lucide-react';

import { normalizeApiError } from '@/lib/api/api-error';
import { useAdminAuth } from '@/features/admin-auth/admin-auth-provider';
import { CategoryForm } from '@/features/categories/components/category-form';
import { CategoryTable } from '@/features/categories/components/category-table';
import {
  useAllCategories,
  useCategories,
  useCreateCategory,
  useUpdateCategory,
  useCategoryStatusMutation,
} from '@/features/categories/hooks/use-categories';
import type {
  Category,
  CategoryStatus,
  UpdateCategoryInput,
} from '@/features/categories/types/category';
import type { CategoryFormValues } from '@/features/categories/schemas/category.schema';

function getDescendantIds(categories: Category[], categoryId: string) {
  const excluded = new Set([categoryId]);
  let added = true;

  while (added) {
    added = false;

    categories.forEach((category) => {
      if (
        category.parentId &&
        excluded.has(category.parentId) &&
        !excluded.has(category.id)
      ) {
        excluded.add(category.id);
        added = true;
      }
    });
  }

  return excluded;
}

export default function AdminCategoriesPage() {
  const { message, modal } = App.useApp();
  const router = useRouter();
  const { isRestoringSession, session } = useAdminAuth();

  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<CategoryStatus | undefined>();
  const [parentId, setParentId] = useState<string | undefined>();
  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (!isRestoringSession && !session) {
      router.replace('/admin/login');
    }
  }, [isRestoringSession, router, session]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const categoriesQuery = useCategories({
    page,
    limit,
    status,
    parentId,
    search: search || undefined,
  });

  const allCategoriesQuery = useAllCategories();
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const statusMutation = useCategoryStatusMutation();

  const allCategories = useMemo(
    () => allCategoriesQuery.data ?? [],
    [allCategoriesQuery.data]
  );

  const categoryNames = useMemo(
    () => new Map(allCategories.map((category) => [category.id, category.name])),
    [allCategories]
  );

  const parentOptions = useMemo(() => {
    if (!editingCategory) {
      return allCategories
        .filter((category) => category.status === 'active')
        .map((category) => ({
          label: category.name,
          value: category.id,
        }));
    }

    const excluded = getDescendantIds(allCategories, editingCategory.id);

    return allCategories
      .filter(
        (category) =>
          category.status === 'active' &&
          !excluded.has(category.id)
      )
      .map((category) => ({
        label: category.name,
        value: category.id,
      }));
  }, [allCategories, editingCategory]);

  function openCreate() {
    setEditingCategory(null);
    setServerError(null);
    setFormOpen(true);
  }

  function openEdit(category: Category) {
    setEditingCategory(category);
    setServerError(null);
    setFormOpen(true);
  }

  function cleanOptionalText(value: string | undefined) {
    const trimmed = value?.trim();
    return trimmed ? trimmed : '';
  }

  async function submitCategory(values: CategoryFormValues) {
    setServerError(null);

    const slug =
      typeof values.slug === 'string' && values.slug.trim()
        ? values.slug.trim()
        : undefined;

    const sortOrder =
      values.sortOrder === '' || values.sortOrder === undefined
        ? undefined
        : typeof values.sortOrder === 'number'
          ? values.sortOrder
          : Number(values.sortOrder);

    try {
      if (!editingCategory) {
        await createMutation.mutateAsync({
          name: values.name.trim(),
          ...(slug ? { slug } : {}),
          parentId: values.parentId ?? null,
          seoTitle: cleanOptionalText(values.seoTitle),
          metaDescription: cleanOptionalText(values.metaDescription),
          ...(sortOrder !== undefined ? { sortOrder } : {}),
        });

        message.success('Category created.');
      } else {
        const input: UpdateCategoryInput = {};

        if (values.name.trim() !== editingCategory.name) {
          input.name = values.name.trim();
        }

        if (slug && slug !== editingCategory.slug) {
          input.slug = slug;
        }

        if ((values.parentId ?? null) !== (editingCategory.parentId ?? null)) {
          input.parentId = values.parentId ?? null;
        }

        if (
          cleanOptionalText(values.seoTitle) !==
          (editingCategory.seoTitle ?? '')
        ) {
          input.seoTitle = cleanOptionalText(values.seoTitle);
        }

        if (
          cleanOptionalText(values.metaDescription) !==
          (editingCategory.metaDescription ?? '')
        ) {
          input.metaDescription = cleanOptionalText(values.metaDescription);
        }

        if (
          sortOrder !== undefined &&
          sortOrder !== editingCategory.sortOrder
        ) {
          input.sortOrder = sortOrder;
        }

        if (Object.keys(input).length === 0) {
          setServerError('Change at least one field before saving.');
          return;
        }

        await updateMutation.mutateAsync({
          id: editingCategory.id,
          input,
        });

        message.success('Category updated.');
      }

      setFormOpen(false);
      setEditingCategory(null);
    } catch (error) {
      setServerError(normalizeApiError(error).message);
    }
  }

  function changeStatus(category: Category) {
    const archive = category.status === 'active';

    modal.confirm({
      title: archive ? `Archive ${category.name}?` : `Restore ${category.name}?`,
      content: archive
        ? 'Archived categories remain stored and can be restored later.'
        : 'Restore this category if its parent is active.',
      okText: archive ? 'Archive' : 'Restore',
      okButtonProps: { danger: archive },
      onOk: async () => {
        try {
          await statusMutation.mutateAsync({
            id: category.id,
            action: archive ? 'archive' : 'restore',
          });

          message.success(
            archive ? 'Category archived.' : 'Category restored.'
          );
        } catch (error) {
          message.error(normalizeApiError(error).message);
          throw error;
        }
      },
    });
  }

  if (isRestoringSession) {
    return <p className="p-8 text-center">Restoring administrator session…</p>;
  }

  if (!session) {
    return null;
  }

  const listError = categoriesQuery.error
    ? normalizeApiError(categoriesQuery.error).message
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[var(--fifthaisle-coral)]">
            Catalog management
          </p>
          <h1 className="text-3xl font-black">Categories</h1>
          <p className="mt-2 text-sm text-[var(--fifthaisle-muted)]">
            Create and organize the category hierarchy.
          </p>
        </div>

        <Button type="primary" icon={<Plus size={16} />} onClick={openCreate}>
          Create category
        </Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <Input
          allowClear
          prefix={<Search size={16} />}
          placeholder="Search name or slug"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          className="max-w-sm"
        />

        <Select
          allowClear
          value={status}
          placeholder="Status"
          options={[
            { label: 'Active', value: 'active' },
            { label: 'Archived', value: 'archived' },
          ]}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        />

        <Select
          allowClear
          value={parentId}
          placeholder="Parent"
          options={[
            { label: 'Top level', value: 'root' },
            ...allCategories.map((category) => ({
              label: category.name,
              value: category.id,
            })),
          ]}
          onChange={(value) => {
            setParentId(value);
            setPage(1);
          }}
        />
      </div>

      {listError ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-800"
        >
          <p>{listError}</p>
          <Button
            className="mt-3"
            onClick={() => void categoriesQuery.refetch()}
          >
            Try again
          </Button>
        </div>
      ) : (
        <CategoryTable
          categories={categoriesQuery.data?.categories ?? []}
          loading={categoriesQuery.isPending || categoriesQuery.isFetching}
          parentNames={categoryNames}
          onEdit={openEdit}
          onStatusChange={changeStatus}
        />
      )}

      {categoriesQuery.data?.pagination && (
        <div className="flex justify-end">
          <Pagination
            current={categoriesQuery.data.pagination.page}
            pageSize={categoriesQuery.data.pagination.limit}
            total={categoriesQuery.data.pagination.total}
            showSizeChanger={false}
            onChange={(nextPage) => setPage(nextPage)}
          />
        </div>
      )}

      <CategoryForm
        key={editingCategory?.id ?? 'create-category'}
        open={formOpen}
        category={editingCategory}
        parentOptions={parentOptions}
        submitting={createMutation.isPending || updateMutation.isPending}
        serverError={serverError}
        onClose={() => {
          setFormOpen(false);
          setEditingCategory(null);
          setServerError(null);
        }}
        onSubmit={submitCategory}
      />
    </div>
  );
}
