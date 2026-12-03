"use client";

import { createContext, useContext, useMemo } from "react";
import type { AuthUser, UserRole } from "@/types/auth";

type AuthContextValue = {
  user: AuthUser;
  hasRole: (...roles: UserRole[]) => boolean;
  isAdmin: boolean;
  /** Selaras dengan User::canManageAssets() di backend (admin & manajer aset). */
  canManageAssets: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Menyediakan user yang sedang login ke seluruh komponen client.
 * Nilai awal diambil di server (getCurrentUser) pada layout aplikasi.
 */
export function AuthProvider({
  user,
  children,
}: {
  user: AuthUser;
  children: React.ReactNode;
}) {
  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      hasRole: (...roles) => roles.includes(user.role.value),
      isAdmin: user.role.value === "admin",
      canManageAssets: user.role.value === "admin" || user.role.value === "asset_manager",
    }),
    [user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth harus dipakai di dalam <AuthProvider>.");
  }
  return context;
}
