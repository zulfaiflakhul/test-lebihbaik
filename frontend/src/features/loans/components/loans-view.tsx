"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { PageHeader } from "@/components/layout/page-header";
import { LoansTable } from "./loans-table";

export function LoansView() {
  const { canManageAssets } = useAuth();

  return (
    <>
      <PageHeader
        title="Peminjaman"
        description={
          canManageAssets
            ? "Catat peminjaman dan pengembalian aset."
            : "Riwayat peminjaman aset Anda."
        }
      />
      <LoansTable />
    </>
  );
}
