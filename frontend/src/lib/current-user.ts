import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { checkSession } from "@/lib/session";
import type { AuthUser } from "@/types/auth";

/**
 * Ambil user yang sedang login di Server Component.
 * Redirect ke /login bila sesi tidak valid.
 * Harus dipanggil di dalam <Suspense> (membaca cookies saat request).
 */
export async function getCurrentUser(): Promise<AuthUser> {
  const session = await checkSession(await headers());

  if (session.status !== "authenticated") {
    redirect("/login");
  }

  return session.user;
}
