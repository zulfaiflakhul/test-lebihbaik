/** Bentuk respons standar dari backend (App\Support\ApiResponse). */
export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  meta?: { pagination?: PaginationMeta } & Record<string, unknown>;
};

/** Error validasi Laravel: { field: ["pesan", ...] } */
export type ApiValidationErrors = Record<string, string[]>;

export type ApiErrorResponse = {
  success: false;
  message: string;
  data: null;
  errors?: ApiValidationErrors;
};

/** meta.pagination dari ApiResponse::paginated(). */
export type PaginationMeta = {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number | null;
  to: number | null;
};

export type Paginated<T> = {
  items: T[];
  pagination: PaginationMeta;
};

export type SortDirection = "asc" | "desc";

/** Parameter umum endpoint index (App\Http\Requests\IndexRequest). */
export type ListQuery = {
  page?: number;
  per_page?: number;
  search?: string;
  sort?: string;
  direction?: SortDirection;
};

export type Option<V extends string = string> = {
  value: V;
  label: string;
};
