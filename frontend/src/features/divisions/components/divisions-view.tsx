"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Building2Icon,
  EyeIcon,
  HandshakeIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
  UsersIcon,
} from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { CodeBadge } from "@/components/common/code-badge";
import { SearchInput } from "@/components/common/search-input";
import { ErrorState, TableEmptyState } from "@/components/common/states";
import { DataTable } from "@/components/data-table/data-table";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { DataTablePagination } from "@/components/data-table/data-table-pagination";
import { DataTableRowActions } from "@/components/data-table/data-table-row-actions";
import { DataTableToolbar } from "@/components/data-table/data-table-toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useListParams } from "@/hooks/use-list-params";
import { formatDate, formatNumber } from "@/lib/format";
import { useDivisions } from "../hooks";
import type { Division } from "../types";
import { DeleteDivisionDialog } from "./delete-division-dialog";
import { DivisionFormDialog } from "./division-form-dialog";

export function DivisionsView() {
  const { isAdmin } = useAuth();
  const { params, query, setParams, hasActiveFilters, resetFilters } = useListParams();
  const { data, isLoading, isFetching, isError, error, refetch } = useDivisions(query);

  const [formState, setFormState] = useState<{ open: boolean; division: Division | null }>({
    open: false,
    division: null,
  });
  const [deleting, setDeleting] = useState<Division | null>(null);

  const openCreate = () => setFormState({ open: true, division: null });

  const columns = useMemo<ColumnDef<Division>[]>(
    () => [
      {
        id: "code",
        accessorKey: "code",
        enableSorting: true,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Kode" />,
        cell: ({ row }) => <CodeBadge code={row.original.code} />,
        meta: { className: "w-32", label: "Kode" },
      },
      {
        id: "name",
        accessorKey: "name",
        enableSorting: true,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Nama" />,
        meta: { label: "Nama", card: "title" },
        cell: ({ row }) => (
          <Link
            href={`/divisions/${row.original.id}`}
            className="font-medium underline-offset-4 hover:underline"
          >
            {row.original.name}
          </Link>
        ),
      },
      {
        id: "users_count",
        header: "Pengguna",
        cell: ({ row }) => (
          <span className="inline-flex items-center gap-1.5 text-sm">
            <UsersIcon className="size-3.5 text-muted-foreground" />
            {formatNumber(row.original.users_count ?? 0)}
          </span>
        ),
        meta: { className: "w-32" },
      },
      {
        id: "active_loans_count",
        header: "Pinjaman aktif",
        cell: ({ row }) => {
          const count = row.original.active_loans_count ?? 0;
          return count > 0 ? (
            <Link href={`/loans?status=borrowed&division_id=${row.original.id}`}>
              <Badge variant="outline" className="gap-1.5 hover:bg-muted">
                <HandshakeIcon className="text-amber-500" />
                {formatNumber(count)} aset dipinjam
              </Badge>
            </Link>
          ) : (
            <span className="text-sm text-muted-foreground">Tidak ada</span>
          );
        },
        meta: { className: "w-48" },
      },
      {
        id: "created_at",
        accessorKey: "created_at",
        enableSorting: true,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Dibuat" />,
        cell: ({ row }) => (
          <span className="text-muted-foreground">{formatDate(row.original.created_at)}</span>
        ),
        meta: { className: "w-40", label: "Dibuat" },
      },
      {
        id: "actions",
        header: () => <span className="sr-only">Aksi</span>,
        cell: ({ row }) => (
          <DataTableRowActions
            label={`Aksi untuk ${row.original.name}`}
            actions={[
              {
                label: "Lihat detail",
                icon: EyeIcon,
                href: `/divisions/${row.original.id}`,
              },
              {
                label: "Ubah",
                icon: PencilIcon,
                hidden: !isAdmin,
                onSelect: () => setFormState({ open: true, division: row.original }),
              },
              {
                label: "Hapus",
                icon: Trash2Icon,
                destructive: true,
                hidden: !isAdmin,
                onSelect: () => setDeleting(row.original),
              },
            ]}
          />
        ),
        meta: { className: "w-12 text-right", card: "actions" },
      },
    ],
    [isAdmin],
  );

  return (
    <>
      <PageHeader
        icon={Building2Icon}
        title="Divisi"
        description="Kelola daftar divisi perusahaan."
        actions={
          isAdmin && (
            <Button onClick={openCreate}>
              <PlusIcon data-icon="inline-start" />
              Tambah divisi
            </Button>
          )
        }
      />

      <div className="flex flex-col gap-4">
        <DataTableToolbar hasActiveFilters={hasActiveFilters} onReset={resetFilters}>
          <SearchInput
            value={params.search}
            onSearch={(search) => setParams({ search })}
            placeholder="Cari kode atau nama divisi..."
          />
        </DataTableToolbar>

        {isError ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : (
          <>
            <DataTable
              columns={columns}
              data={data?.items ?? []}
              getRowId={(row) => row.id}
              isLoading={isLoading}
              isFetching={isFetching}
              sorting={{ sort: params.sort, direction: params.direction }}
              onSortingChange={(sorting) => setParams(sorting)}
              empty={
                <TableEmptyState
                  entity="divisi"
                  filtered={hasActiveFilters}
                  onReset={resetFilters}
                  action={
                    isAdmin && (
                      <Button size="sm" onClick={openCreate}>
                        <PlusIcon data-icon="inline-start" />
                        Tambah divisi
                      </Button>
                    )
                  }
                />
              }
            />
            <DataTablePagination
              pagination={data?.pagination}
              onPageChange={(page) => setParams({ page })}
              onPerPageChange={(per_page) => setParams({ per_page })}
              disabled={isFetching}
            />
          </>
        )}
      </div>

      {isAdmin && (
        <>
          <DivisionFormDialog
            open={formState.open}
            division={formState.division}
            onOpenChange={(open) => setFormState((state) => ({ ...state, open }))}
          />
          <DeleteDivisionDialog
            division={deleting}
            onOpenChange={(open) => !open && setDeleting(null)}
          />
        </>
      )}
    </>
  );
}
