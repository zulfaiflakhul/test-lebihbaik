"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { ForbiddenState } from "@/components/common/states";
import type { UserRole } from "@/types/auth";

/**
 * Tampilkan children hanya untuk role tertentu.
 * Ini hanya untuk UX — otorisasi sebenarnya tetap di Policy backend.
 */
export function RoleGate({
  roles,
  children,
  fallback = <ForbiddenState />,
}: {
  roles: UserRole[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const { hasRole } = useAuth();
  return hasRole(...roles) ? children : fallback;
}
