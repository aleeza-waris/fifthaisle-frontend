export type CategoryStatus = 'active' | 'archived';

export type Category = {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  status: CategoryStatus;
  seoTitle: string;
  metaDescription: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type CategoryListParams = {
  page: number;
  limit: number;
  status?: CategoryStatus;
  parentId?: string;
  search?: string;
};

export type CreateCategoryInput = {
  name: string;
  slug?: string;
  parentId?: string | null;
  seoTitle?: string;
  metaDescription?: string;
  sortOrder?: number;
};

export type UpdateCategoryInput = Partial<CreateCategoryInput>;
