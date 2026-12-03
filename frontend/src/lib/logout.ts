import { authApi } from "@/lib/auth";
import { goToLogin } from "@/lib/navigation";
import { STORAGE_LOGOUT, type LogoutReason } from "@/lib/session-config";

let loggingOut = false;

/** Beri tahu tab lain bahwa sesi sudah diakhiri. */
function broadcastLogout(reason: LogoutReason) {
  try {
    localStorage.setItem(STORAGE_LOGOUT, JSON.stringify({ reason, at: Date.now() }));
  } catch {
    // localStorage tidak tersedia (mode privat ketat) — abaikan.
  }
}

/**
 * Akhiri sesi: panggil API logout, sinkronkan ke tab lain, lalu ke /login.
 * Melempar error bila backend gagal memproses (selain 401, yang berarti
 * sesi memang sudah tidak ada).
 */
export async function logout() {
  const reason: LogoutReason = "logout";
  if (loggingOut) return;
  loggingOut = true;

  try {
    await authApi.logout();
  } catch (error) {
    const alreadyLoggedOut =
      typeof error === "object" &&
      error !== null &&
      "status" in error &&
      (error.status === 401 || error.status === 419);

    if (!alreadyLoggedOut) {
      loggingOut = false;
      throw error;
    }
  }

  broadcastLogout(reason);
  goToLogin(reason);
}
