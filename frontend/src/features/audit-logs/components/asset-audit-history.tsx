"use client";

import { useState } from "react";
import { ErrorState, TableEmptyState } from "@/components/common/states";
import { DataTable } from "@/components/data-table/data-table";
import { DataTablePagination } from "@/components/data-table/data-table-pagination";
import { useAssetAuditLogs } from "../hooks";
import type { AuditLog } from "../types";
import { useAuditLogColumns } from "./audit-log-columns";
import { AuditLogDetailDialog } from "./audit-log-detail-dialog";

/** Riwayat perubahan satu aset. State paging lokal agar tidak bentrok dengan tabel lain di halaman. */
export function AssetAuditHistory({ assetId }: { assetId: string }) {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [selected, setSelected] = useState<AuditLog | null>(null);
  const columns = useAuditLogColumns(setSelected);
  const { data, isLoading, isFetching, isError, error, refetch } = useAssetAuditLogs(
    assetId,
    { page, per_page: perPage },
  );

  if (isError) return <ErrorState error={error} onRetry={() => refetch()} />;

  return (
    <div className="flex flex-col gap-4">
      <DataTable
        columns={columns}
        data={data?.items ?? []}
        getRowId={(row) => row.id}
        isLoading={isLoading}
        isFetching={isFetching}
        empty={<TableEmptyState entity="riwayat perubahan" filtered={false} />}
      />
      <DataTablePagination
        pagination={data?.pagination}
        onPageChange={setPage}
        onPerPageChange={(next) => {
          setPerPage(next);
          setPage(1);
        }}
        disabled={isFetching}
      />
      <AuditLogDetailDialog log={selected} onOpenChange={(open) => !open && setSelected(null)} />
    </div>
  );
}
