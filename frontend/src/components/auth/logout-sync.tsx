"use client";

import { useEffect } from "react";
import { goToLogin } from "@/lib/navigation";
import { STORAGE_LOGOUT, type LogoutReason } from "@/lib/session-config";

/** Logout di satu tab ikut mengeluarkan tab lain yang sedang terbuka. */
export function LogoutSync() {
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_LOGOUT || !event.newValue) return;
      try {
        const { reason } = JSON.parse(event.newValue) as { reason: LogoutReason };
        goToLogin(reason);
      } catch {
        goToLogin("logout");
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return null;
}
