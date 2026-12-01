'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { categoryService } from '../services/category.service';
import type {
  CategoryListParams,
  CreateCategoryInput,
  UpdateCategoryInput,
} from '../types/category';

export const categoryKeys = {
  all: ['categories'] as const,
  list: (params: CategoryListParams) => ['categories', 'list', params] as const,
  detail: (id: string) => ['categories', 'detail', id] as const,
};

export function useCategories(params: CategoryListParams) {
  return useQuery({
    queryKey: categoryKeys.list(params),
    queryFn: () => categoryService.list(params),
  });
}

export function useAllCategories() {
  return useQuery({
    queryKey: [...categoryKeys.all, 'parent-options'],
    queryFn: async () => {
      const limit = 100;
      let page = 1;
      const categories = [];

      while (true) {
        const result = await categoryService.list({ page, limit });
        categories.push(...result.categories);
        if (
          result.categories.length === 0 ||
          categories.length >= result.pagination.total
        ) {
          break;
        }
        page += 1;
      }

      return categories;
    },
  });
}

export function useCategoryDetail(id: string | null) {
  return useQuery({
    queryKey: categoryKeys.detail(id ?? ''),
    queryFn: () => categoryService.detail(id as string),
    enabled: Boolean(id),
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateCategoryInput) => categoryService.create(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: categoryKeys.all });
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateCategoryInput }) =>
      categoryService.update(id, input),
    onSuccess: (_category, variables) => {
      void queryClient.invalidateQueries({ queryKey: categoryKeys.all });
      void queryClient.invalidateQueries({
        queryKey: categoryKeys.detail(variables.id),
      });
    },
  });
}

export function useCategoryStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      action,
    }: {
      id: string;
      action: 'archive' | 'restore';
    }) => categoryService.setStatus(id, action),
    onSuccess: (_category, variables) => {
      void queryClient.invalidateQueries({ queryKey: categoryKeys.all });
      void queryClient.invalidateQueries({
        queryKey: categoryKeys.detail(variables.id),
      });
    },
  });
}
