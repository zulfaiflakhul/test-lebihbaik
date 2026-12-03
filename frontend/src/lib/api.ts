import { goToLogin } from "@/lib/navigation";
import { LOGIN_PATH } from "@/lib/paths";
import type {
  ApiErrorResponse,
  ApiResponse,
  ApiValidationErrors,
  Paginated,
} from "@/types/api";

/**
 * Client HTTP untuk backend Laravel (Sanctum SPA, cookie-based).
 * - Selalu mengirim cookie (credentials: "include").
 * - Untuk request yang mengubah data, memastikan cookie XSRF-TOKEN ada
 *   lalu mengirimnya sebagai header X-XSRF-TOKEN.
 * - Melempar ApiError dengan pesan dari backend bila request gagal.
 */

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api"
).replace(/\/+$/, "");

/** Origin backend tanpa prefix /api, dipakai untuk /sanctum/csrf-cookie. */
const BACKEND_ORIGIN = API_URL.replace(/\/api$/, "");

const XSRF_COOKIE = "XSRF-TOKEN";
const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

const NETWORK_ERROR_MESSAGE =
  "Tidak dapat terhubung ke server. Periksa koneksi Anda lalu coba lagi.";
const UNKNOWN_ERROR_MESSAGE =
  "Terjadi kesalahan yang tidak terduga. Silakan coba lagi.";

export class ApiError extends Error {
  readonly status: number;
  readonly errors?: ApiValidationErrors;

  constructor(message: string, status: number, errors?: ApiValidationErrors) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }

  get isValidation() {
    return this.status === 422;
  }

  get isUnauthenticated() {
    return this.status === 401;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/** Ambil pesan error yang ramah pengguna dari error apa pun. */
export function getErrorMessage(error: unknown): string {
  if (isApiError(error)) return error.message;
  return UNKNOWN_ERROR_MESSAGE;
}

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : null;
}

export async function ensureCsrfCookie(force = false): Promise<void> {
  if (!force && readCookie(XSRF_COOKIE)) return;

  try {
    await fetch(`${BACKEND_ORIGIN}/sanctum/csrf-cookie`, {
      credentials: "include",
      headers: { Accept: "application/json" },
    });
  } catch {
    throw new ApiError(NETWORK_ERROR_MESSAGE, 0);
  }
}

type RequestOptions = Omit<RequestInit, "body" | "method"> & {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  /** Jangan redirect ke /login saat 401 (mis. untuk request login itu sendiri). */
  skipAuthRedirect?: boolean;
};

let redirectingToLogin = false;

/** Sesi habis di tengah pemakaian: arahkan ke /login dan simpan halaman asal. */
function redirectToLogin() {
  if (typeof window === "undefined" || redirectingToLogin) return;
  const { pathname, search } = window.location;
  if (pathname === LOGIN_PATH) return;

  redirectingToLogin = true;
  goToLogin("expired", `${pathname}${search}`);
}

async function send(path: string, options: RequestOptions): Promise<Response> {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { method = "GET", body, headers, skipAuthRedirect, ...rest } = options;
  const isFormData = body instanceof FormData;

  const finalHeaders = new Headers(headers);
  finalHeaders.set("Accept", "application/json");
  finalHeaders.set("X-Requested-With", "XMLHttpRequest");
  if (body !== undefined && !isFormData) {
    finalHeaders.set("Content-Type", "application/json");
  }

  const xsrf = readCookie(XSRF_COOKIE);
  if (xsrf) finalHeaders.set("X-XSRF-TOKEN", xsrf);

  try {
    return await fetch(`${API_URL}${path.startsWith("/") ? path : `/${path}`}`, {
      ...rest,
      method,
      credentials: "include",
      headers: finalHeaders,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(NETWORK_ERROR_MESSAGE, 0);
  }
}

async function parseBody<T>(response: Response): Promise<T | null> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiResponse<T>> {
  const method = options.method ?? "GET";
  const isMutating = MUTATING_METHODS.has(method);

  if (isMutating) await ensureCsrfCookie();

  let response = await send(path, options);

  // Token CSRF kedaluwarsa: ambil ulang lalu coba sekali lagi.
  if (response.status === 419 && isMutating) {
    await ensureCsrfCookie(true);
    response = await send(path, options);
  }

  if (!response.ok) {
    if (response.status === 401 && !options.skipAuthRedirect) {
      redirectToLogin();
    }
    const payload = await parseBody<ApiErrorResponse>(response);
    throw new ApiError(
      payload?.message ?? UNKNOWN_ERROR_MESSAGE,
      response.status,
      payload?.errors,
    );
  }

  const payload = await parseBody<ApiResponse<T>>(response);
  if (!payload) {
    return { success: true, message: "", data: null as T };
  }
  return payload;
}

/**
 * Bangun query string dari objek; nilai kosong (undefined, null, "") dibuang.
 * buildQuery({ page: 2, search: "" }) → "?page=2"
 */
export function buildQuery(
  params: Record<string, string | number | boolean | null | undefined>,
): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}

/** GET endpoint index Laravel yang dipaginasi. */
export async function getPaginated<T>(
  path: string,
  params: Record<string, string | number | boolean | null | undefined> = {},
  options?: Omit<RequestOptions, "method" | "body">,
): Promise<Paginated<T>> {
  const res = await apiFetch<T[]>(`${path}${buildQuery(params)}`, options);
  const pagination = res.meta?.pagination ?? {
    current_page: 1,
    per_page: res.data.length,
    total: res.data.length,
    last_page: 1,
    from: res.data.length ? 1 : null,
    to: res.data.length || null,
  };
  return { items: res.data, pagination };
}

export const api = {
  get: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
    apiFetch<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    apiFetch<T>(path, { ...options, method: "POST", body }),
  put: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    apiFetch<T>(path, { ...options, method: "PUT", body }),
  patch: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    apiFetch<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
    apiFetch<T>(path, { ...options, method: "DELETE" }),
};
