export type PaginationMetadata = {
  page: number;
  limit: number;
  total: number;
};

export type ApiSuccessResponse<TData> = {
  data: TData;
  pagination?: PaginationMetadata;
  requestId: string;
};

export type ApiValidationDetail = {
  field?: string;
  code: string;
  message?: string;
};

export type ApiErrorBody = {
  code: string;
  message: string;
  details?: unknown;
};

export type ApiErrorResponse = {
  error: ApiErrorBody;
  requestId: string;
};

export type ApiResponse<TData> = ApiSuccessResponse<TData> | ApiErrorResponse;
