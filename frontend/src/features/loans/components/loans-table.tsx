"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { EyeIcon, PlusIcon, Undo2Icon } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { FilterSelect } from "@/components/common/filter-select";
import { SearchInput } from "@/components/common/search-input";
import { ErrorState, TableEmptyState } from "@/components/common/states";
import { DataTable } from "@/components/data-table/data-table";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { DataTablePagination } from "@/components/data-table/data-table-pagination";
import { DataTableRowActions } from "@/components/data-table/data-table-row-actions";
import { DataTableToolbar } from "@/components/data-table/data-table-toolbar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useDivisionOptions } from "@/features/divisions/hooks";
import { useListParams } from "@/hooks/use-list-params";
import { formatDate, initials } from "@/lib/format";
import { useLoans } from "../hooks";
import { LOAN_STATUS_OPTIONS, OVERDUE_OPTIONS, type Loan } from "../types";
import { DueDateCell } from "./due-date-cell";
import { LoanFormDialog } from "./loan-form-dialog";
import { LoanStatusBadge } from "./loan-status-badge";
import { ReturnLoanDialog } from "./return-loan-dialog";

const FILTER_KEYS = ["status", "overdue", "division_id"] as const;

type LoansTableProps = {
  assetId?: string;
};

export function LoansTable({ assetId }: LoansTableProps) {
  const { canManageAssets } = useAuth();
  const { params, query, setParams, hasActiveFilters, resetFilters } =
    useListParams(FILTER_KEYS);
  const { data, isLoading, isFetching, isError, error, refetch } = useLoans(query, assetId);
  const divisionOptions = useDivisionOptions(canManageAssets);

  const [formOpen, setFormOpen] = useState(false);
  const [returning, setReturning] = useState<Loan | null>(null);

  const columns = useMemo<ColumnDef<Loan>[]>(() => {
    const list: ColumnDef<Loan>[] = [
      {
        id: "loan_number",
        accessorKey: "loan_number",
        enableSorting: true,
        header: ({ column }) => <DataTableColumnHeader column={column} title="No. peminjaman" />,
        cell: ({ row }) => (
          <Link
            href={`/loans/${row.original.id}`}
            className="font-mono text-xs underline-offset-4 hover:underline"
          >
            {row.original.loan_number}
          </Link>
        ),
        meta: { className: "w-44", label: "No. peminjaman", card: "title" },
      },
    ];

    if (!assetId) {
      list.push({
        id: "asset",
        header: "Aset",
        meta: { card: "full" },
        cell: ({ row }) =>
          row.original.asset ? (
            <div className="flex min-w-0 flex-col">
              <Link
                href={`/assets/${row.original.asset.id}`}
                className="truncate font-medium underline-offset-4 hover:underline"
              >
                {row.original.asset.name}
              </Link>
              <span className="truncate text-xs text-muted-foreground">
                <span className="font-mono">{row.original.asset.code}</span>
                {row.original.asset.category && ` · ${row.original.asset.category.name}`}
              </span>
            </div>
          ) : (
            <span className="text-muted-foreground">-</span>
          ),
      });
    }

    list.push(
      {
        id: "borrower_name",
        accessorKey: "borrower_name",
        enableSorting: true,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Peminjam" />,
        meta: { label: "Peminjam", card: "full" },
        cell: ({ row }) => (
          <div className="flex min-w-0 items-center gap-2.5">
            <Avatar className="size-8">
              <AvatarFallback className="text-xs">{initials(row.original.borrower_name)}</AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-col">
              <span className="truncate font-medium">{row.original.borrower_name}</span>
              <span className="truncate text-xs text-muted-foreground">
                {row.original.division.name}
              </span>
            </div>
          </div>
        ),
      },
      {
        id: "loan_date",
        accessorKey: "loan_date",
        enableSorting: true,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Tanggal pinjam" />,
        cell: ({ row }) => (
          <span className="text-muted-foreground">{formatDate(row.original.loan_date)}</span>
        ),
        meta: { className: "w-36", label: "Tanggal pinjam" },
      },
      {
        id: "due_date",
        accessorKey: "due_date",
        enableSorting: true,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Jatuh tempo" />,
        cell: ({ row }) => (
          <DueDateCell
            dueDate={row.original.due_date}
            active={row.original.status.value === "borrowed"}
            showOverdueText={false}
          />
        ),
        meta: { className: "w-36", label: "Jatuh tempo" },
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => <LoanStatusBadge loan={row.original} />,
        meta: { className: "w-36" },
      },
      {
        id: "actions",
        header: () => <span className="sr-only">Aksi</span>,
        cell: ({ row }) => (
          <DataTableRowActions
            label={`Aksi untuk ${row.original.loan_number}`}
            actions={[
              { label: "Lihat detail", icon: EyeIcon, href: `/loans/${row.original.id}` },
              {
                label: "Catat pengembalian",
                icon: Undo2Icon,
                hidden: !canManageAssets || row.original.status.value !== "borrowed",
                onSelect: () => setReturning(row.original),
              },
            ]}
          />
        ),
        meta: { className: "w-12 text-right", card: "actions" },
      },
    );

    return list;
  }, [assetId, canManageAssets]);

  const createButton = (size?: "sm") =>
    canManageAssets &&
    !assetId && (
      <Button size={size} onClick={() => setFormOpen(true)}>
        <PlusIcon data-icon="inline-start" />
        Catat peminjaman
      </Button>
    );

  return (
    <div className="flex flex-col gap-4">
      <DataTableToolbar
        hasActiveFilters={hasActiveFilters}
        onReset={resetFilters}
        actions={createButton()}
      >
        <SearchInput
          value={params.search}
          onSearch={(search) => setParams({ search })}
          placeholder="Cari no., peminjam, atau aset..."
        />
        <FilterSelect
          label="Status"
          value={params.filters.status}
          onChange={(status) => setParams({ status })}
          options={LOAN_STATUS_OPTIONS}
        />
        <FilterSelect
          label="Keterlambatan"
          allLabel="Semua jatuh tempo"
          value={params.filters.overdue}
          onChange={(overdue) => setParams({ overdue })}
          options={OVERDUE_OPTIONS}
        />
        {canManageAssets && !assetId && (
          <FilterSelect
            label="Divisi"
            value={params.filters.division_id}
            onChange={(division_id) => setParams({ division_id })}
            options={divisionOptions.data ?? []}
            disabled={divisionOptions.isLoading}
          />
        )}
      </DataTableToolbar>

      {isError ? (
        <ErrorState error={error} onRetry={() => refetch()} />
      ) : (
        <>
          <DataTable
            columns={columns}
            data={data?.items ?? []}
            getRowId={(row) => row.id}
            rowClassName={(loan) =>
              loan.is_overdue
                ? "bg-red-500/5 hover:bg-red-500/10 [&>td:first-child]:shadow-[inset_3px_0_0_0_var(--color-red-500)]"
                : undefined
            }
            cardClassName={(loan) => (loan.is_overdue ? "border-red-500/40 bg-red-500/5" : undefined)}
            isLoading={isLoading}
            isFetching={isFetching}
            sorting={{ sort: params.sort, direction: params.direction }}
            onSortingChange={(sorting) => setParams(sorting)}
            empty={
              <TableEmptyState
                entity="peminjaman"
                filtered={hasActiveFilters}
                onReset={resetFilters}
                action={createButton("sm")}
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

      {canManageAssets && (
        <>
          <LoanFormDialog open={formOpen} onOpenChange={setFormOpen} />
          <ReturnLoanDialog
            loan={returning}
            onOpenChange={(open) => !open && setReturning(null)}
          />
        </>
      )}
    </div>
  );
}
