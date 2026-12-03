"use client";

import { PageHeader } from "@/components/layout/page-header";
import { AssetsTable } from "./assets-table";

export function AssetsView() {
  return (
    <>
      <PageHeader title="Aset" description="Daftar inventaris aset perusahaan." />
      <AssetsTable />
    </>
  );
}
