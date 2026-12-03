/**
 * Batas waktu sesi ditangani backend (SESSION_LIFETIME, sliding/idle):
 * sesi berakhir bila tidak ada request ke API selama SESSION_LIFETIME menit.
 * Frontend cukup bereaksi saat backend membalas 401 (lib/api.ts) dan saat
 * navigasi halaman (proxy.ts).
 */

/** Kunci localStorage untuk memberi tahu tab lain bahwa user sudah logout. */
export const STORAGE_LOGOUT = "session:logout";

export type LogoutReason = "logout" | "expired";
