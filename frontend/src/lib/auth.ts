import { api } from "@/lib/api";
import { HOME_PATH, LOGIN_PATH } from "@/lib/paths";
import type { AuthUser, LoginPayload } from "@/types/auth";

export { HOME_PATH, LOGIN_PATH };

export const authApi = {
  // 401 di sini berarti kredensial salah, bukan sesi habis.
  login: (payload: LoginPayload) =>
    api.post<{ user: AuthUser }>("/auth/login", payload, {
      skipAuthRedirect: true,
    }),

  logout: () => api.post<null>("/auth/logout", undefined, { skipAuthRedirect: true }),

  me: () => api.get<{ user: AuthUser }>("/auth/me"),
};

/**
 * Validasi parameter ?redirect= agar hanya mengarah ke path internal
 * (mencegah open redirect ke domain lain).
 */
export function getSafeRedirect(value: string | null, fallback = HOME_PATH): string {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.startsWith("/\\") ||
    value === "/" ||
    value.startsWith(LOGIN_PATH)
  ) {
    return fallback;
  }
  return value;
}
