import type { ApiResponse } from "@/types/api";
import type { AuthUser } from "@/types/auth";

/**
 * Cek sesi ke backend dari sisi server (proxy / Server Component).
 *
 * Cookie session Laravel ikut terkirim ke Next.js, lalu diteruskan ke
 * `GET /auth/me`. Origin & Referer diisi dengan origin yang SAMA dengan yang
 * dipakai browser (diambil dari header Host / X-Forwarded-*), sehingga hasil
 * cek di server selalu konsisten dengan request dari browser. Bila origin itu
 * tidak terdaftar sebagai stateful di Sanctum, server & browser sama-sama
 * dianggap tidak login — tidak ada lagi kondisi "server bilang login, browser
 * bilang 401" yang membuat logout macet.
 */

const SERVER_API_URL = (
  process.env.API_INTERNAL_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:8000/api"
).replace(/\/+$/, "");

const FALLBACK_ORIGIN = (
  process.env.FRONTEND_URL ?? "http://localhost:3000"
).replace(/\/+$/, "");

export const SESSION_COOKIE =
  process.env.SESSION_COOKIE ?? "asset-management-session";

export type SessionCheck =
  | { status: "authenticated"; user: AuthUser }
  | { status: "unauthenticated" }
  | { status: "error" };

type HeaderReader = { get(name: string): string | null };

/** Origin yang dilihat browser, mis. http://localhost:8095. */
export function resolveBrowserOrigin(headers: HeaderReader): string {
  const host =
    headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    headers.get("host");
  if (!host) return FALLBACK_ORIGIN;

  const proto =
    headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
    FALLBACK_ORIGIN.split("://")[0] ||
    "http";
  return `${proto}://${host}`;
}

export async function checkSession(headers: HeaderReader): Promise<SessionCheck> {
  const cookieHeader = headers.get("cookie");
  if (!cookieHeader || !cookieHeader.includes(`${SESSION_COOKIE}=`)) {
    return { status: "unauthenticated" };
  }

  const origin = resolveBrowserOrigin(headers);

  try {
    const res = await fetch(`${SERVER_API_URL}/auth/me`, {
      headers: {
        Accept: "application/json",
        Cookie: cookieHeader,
        Origin: origin,
        Referer: `${origin}/`,
        "X-Requested-With": "XMLHttpRequest",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });

    if (res.status === 401 || res.status === 419) {
      return { status: "unauthenticated" };
    }
    if (!res.ok) return { status: "error" };

    const body = (await res.json()) as ApiResponse<{ user: AuthUser }>;
    return { status: "authenticated", user: body.data.user };
  } catch {
    return { status: "error" };
  }
}
