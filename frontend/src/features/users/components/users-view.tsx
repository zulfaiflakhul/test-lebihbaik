"use client";

import { UsersIcon } from "lucide-react";
import { RoleGate } from "@/components/auth/role-gate";
import { PageHeader } from "@/components/layout/page-header";
import { UsersTable } from "./users-table";

export function UsersView() {
  return (
    <RoleGate roles={["admin"]}>
      <PageHeader icon={UsersIcon} title="Pengguna" description="Kelola akun, peran, dan divisi pengguna." />
      <UsersTable />
    </RoleGate>
  );
}
