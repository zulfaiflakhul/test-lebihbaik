import { LOGIN_PATH } from "@/lib/paths";
import type { LogoutReason } from "@/lib/session-config";

/**
 * Pindah ke halaman login dengan hard navigation.
 * Disengaja bukan router.replace: membuang seluruh cache router & state
 * client milik sesi lama, dan memaksa proxy mengecek ulang sesi ke backend.
 */
export function goToLogin(reason: LogoutReason, redirectPath?: string) {
  const params = new URLSearchParams({ reason });
  if (redirectPath) params.set("redirect", redirectPath);
  window.location.replace(`${LOGIN_PATH}?${params.toString()}`);
}
