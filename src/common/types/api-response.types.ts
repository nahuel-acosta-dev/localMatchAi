export interface ApiListMeta {
  limit: number;
  offset: number;
  total: number;
}

export interface ApiItemResponse<T> {
  data: T;
}

export interface ApiListResult<T> {
  items: T[];
  meta: ApiListMeta;
}

export interface ApiListResponse<T> {
  data: T[];
  meta: ApiListMeta;
}

export interface ApiErrorResponse {
  errorId: string;
  message: string;
  data: Record<string, unknown> | null;
}
