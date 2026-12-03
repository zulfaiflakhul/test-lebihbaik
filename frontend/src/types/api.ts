/** Bentuk respons standar dari backend (App\Support\ApiResponse). */
export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  meta?: Record<string, unknown>;
};

/** Error validasi Laravel: { field: ["pesan", ...] } */
export type ApiValidationErrors = Record<string, string[]>;

export type ApiErrorResponse = {
  success: false;
  message: string;
  data: null;
  errors?: ApiValidationErrors;
};
