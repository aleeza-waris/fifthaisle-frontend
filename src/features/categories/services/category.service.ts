import type { ApiSuccessResponse, PaginationMetadata } from '@/types/api';
import { apiEndpoints } from '@/lib/api/endpoints';
import { adminApi } from '@/features/admin-auth/services/admin-auth.service';
import type {
  Category,
  CategoryListParams,
  CreateCategoryInput,
  UpdateCategoryInput,
} from '../types/category';

export type CategoryListResult = {
  categories: Category[];
  pagination: PaginationMetadata;
};

export const categoryService = {
  async list(params: CategoryListParams): Promise<CategoryListResult> {
    const response = await adminApi.get<ApiSuccessResponse<Category[]>>(
      apiEndpoints.adminCategories.root,
      { params }
    );
    return {
      categories: response.data.data,
      pagination: response.data.pagination ?? {
        page: params.page,
        limit: params.limit,
        total: response.data.data.length,
      },
    };
  },

  async detail(id: string): Promise<Category> {
    const response = await adminApi.get<ApiSuccessResponse<Category>>(
      apiEndpoints.adminCategories.detail(id)
    );
    return response.data.data;
  },

  async create(input: CreateCategoryInput): Promise<Category> {
    const response = await adminApi.post<ApiSuccessResponse<Category>>(
      apiEndpoints.adminCategories.root,
      input
    );
    return response.data.data;
  },

  async update(id: string, input: UpdateCategoryInput): Promise<Category> {
    const response = await adminApi.patch<ApiSuccessResponse<Category>>(
      apiEndpoints.adminCategories.detail(id),
      input
    );
    return response.data.data;
  },

  async setStatus(
    id: string,
    action: 'archive' | 'restore'
  ): Promise<Category> {
    const response = await adminApi.patch<ApiSuccessResponse<Category>>(
      apiEndpoints.adminCategories.status(id),
      { action }
    );
    return response.data.data;
  },
};
