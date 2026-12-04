import { NextResponse, type NextRequest } from "next/server";
import { HOME_PATH, LOGIN_PATH } from "@/lib/paths";
import { checkSession } from "@/lib/session";

/** Path yang hanya boleh diakses tamu (belum login). */
const GUEST_ONLY = [LOGIN_PATH];

/**
 * - `/`            → /dashboard bila sesi valid, selain itu /login
 * - `/login`       → /dashboard bila sudah login
 * - route lainnya  → /login?redirect=<path> bila backend menyatakan unauthorized
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const session = await checkSession(request.headers);
  const authenticated = session.status === "authenticated";

  if (pathname === "/") {
    return redirectTo(request, authenticated ? HOME_PATH : LOGIN_PATH);
  }

  if (GUEST_ONLY.includes(pathname)) {
    return authenticated ? redirectTo(request, HOME_PATH) : NextResponse.next();
  }

  if (!authenticated) {
    const url = new URL(LOGIN_PATH, request.url);
    url.searchParams.set("redirect", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

function redirectTo(request: NextRequest, path: string) {
  return NextResponse.redirect(new URL(path, request.url));
}

export const config = {
  matcher: [
    // Semua halaman kecuali aset statis, file Next.js internal, dan file publik.
    "/((?!api/|sanctum/|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml)$).*)",
  ],
};
