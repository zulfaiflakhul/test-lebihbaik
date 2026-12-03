"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { EyeIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { CodeBadge } from "@/components/common/code-badge";
import { FilterSelect } from "@/components/common/filter-select";
import { SearchInput } from "@/components/common/search-input";
import { ErrorState, TableEmptyState } from "@/components/common/states";
import { DataTable } from "@/components/data-table/data-table";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { DataTablePagination } from "@/components/data-table/data-table-pagination";
import { DataTableRowActions } from "@/components/data-table/data-table-row-actions";
import { DataTableToolbar } from "@/components/data-table/data-table-toolbar";
import { Button } from "@/components/ui/button";
import { useCategoryOptions } from "@/features/categories/hooks";
import { useListParams } from "@/hooks/use-list-params";
import { formatDate } from "@/lib/format";
import { useAssets } from "../hooks";
import { ASSET_STATUS_OPTIONS, type Asset } from "../types";
import { AssetFormDialog } from "./asset-form-dialog";
import { AssetStatusBadge } from "./asset-status-badge";
import { DeleteAssetDialog } from "./delete-asset-dialog";

const FILTER_KEYS = ["status", "category_id"] as const;
/** Di detail kategori, filter kategori dikunci sehingga tidak dibaca dari URL. */
const LOCKED_CATEGORY_FILTER_KEYS = ["status"] as const;

type AssetsTableProps = {
  /** Kunci daftar ke satu kategori (filter category_id). */
  categoryId?: string;
};

/**
 * Daftar aset lengkap: pencarian, filter, urutan, paginasi, tambah, ubah,
 * hapus. Dipakai di halaman Aset dan halaman detail Kategori.
 */
export function AssetsTable({ categoryId }: AssetsTableProps) {
  const { canManageAssets } = useAuth();
  const { params, query, setParams, hasActiveFilters, resetFilters } = useListParams<
    (typeof FILTER_KEYS)[number]
  >(categoryId ? LOCKED_CATEGORY_FILTER_KEYS : FILTER_KEYS);
  const { data, isLoading, isFetching, isError, error, refetch } = useAssets(query, categoryId);
  const categoryOptions = useCategoryOptions(!categoryId);

  const [formState, setFormState] = useState<{ open: boolean; asset: Asset | null }>({
    open: false,
    asset: null,
  });
  const [deleting, setDeleting] = useState<Asset | null>(null);

  const openCreate = () => setFormState({ open: true, asset: null });

  const columns = useMemo<ColumnDef<Asset>[]>(() => {
    const list: ColumnDef<Asset>[] = [
      {
        id: "code",
        accessorKey: "code",
        enableSorting: true,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Kode" />,
        cell: ({ row }) => <CodeBadge code={row.original.code} />,
        meta: { className: "w-36" },
      },
      {
        id: "name",
        accessorKey: "name",
        enableSorting: true,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Nama barang" />,
        cell: ({ row }) => (
          <div className="flex min-w-0 flex-col">
            <Link
              href={`/assets/${row.original.id}`}
              className="truncate font-medium underline-offset-4 hover:underline"
            >
              {row.original.name}
            </Link>
            {row.original.location && (
              <span className="truncate text-xs text-muted-foreground">
                {row.original.location}
              </span>
            )}
          </div>
        ),
      },
    ];

    if (!categoryId) {
      list.push({
        id: "category",
        header: "Kategori",
        cell: ({ row }) =>
          row.original.category ? (
            <Link
              href={`/categories/${row.original.category.id}`}
              className="underline-offset-4 hover:underline"
            >
              {row.original.category.name}
            </Link>
          ) : (
            <span className="text-muted-foreground">-</span>
          ),
      });
    }

    list.push(
      {
        id: "status",
        accessorKey: "status",
        enableSorting: true,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
        cell: ({ row }) => <AssetStatusBadge status={row.original.status} />,
        meta: { className: "w-32" },
      },
      {
        id: "created_at",
        accessorKey: "created_at",
        enableSorting: true,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Ditambahkan" />,
        cell: ({ row }) => (
          <span className="text-muted-foreground">{formatDate(row.original.created_at)}</span>
        ),
        meta: { className: "w-36" },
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
                href: `/assets/${row.original.id}`,
              },
              {
                label: "Ubah",
                icon: PencilIcon,
                hidden: !canManageAssets,
                onSelect: () => setFormState({ open: true, asset: row.original }),
              },
              {
                label: "Hapus",
                icon: Trash2Icon,
                destructive: true,
                hidden: !canManageAssets,
                onSelect: () => setDeleting(row.original),
              },
            ]}
          />
        ),
        meta: { className: "w-12 text-right" },
      },
    );

    return list;
  }, [canManageAssets, categoryId]);

  const createButton = (size?: "sm") =>
    canManageAssets && (
      <Button size={size} onClick={openCreate}>
        <PlusIcon data-icon="inline-start" />
        Tambah aset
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
          placeholder="Cari kode atau nama aset..."
        />
        <FilterSelect
          label="Status"
          value={params.filters.status}
          onChange={(status) => setParams({ status })}
          options={ASSET_STATUS_OPTIONS}
        />
        {!categoryId && (
          <FilterSelect
            label="Kategori"
            value={params.filters.category_id}
            onChange={(category_id) => setParams({ category_id })}
            options={categoryOptions.data ?? []}
            disabled={categoryOptions.isLoading}
            className="sm:w-52"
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
            isLoading={isLoading}
            isFetching={isFetching}
            sorting={{ sort: params.sort, direction: params.direction }}
            onSortingChange={(sorting) => setParams(sorting)}
            empty={
              <TableEmptyState
                entity="aset"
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
          <AssetFormDialog
            open={formState.open}
            asset={formState.asset}
            defaultCategoryId={categoryId}
            onOpenChange={(open) => setFormState((state) => ({ ...state, open }))}
          />
          <DeleteAssetDialog
            asset={deleting}
            onOpenChange={(open) => !open && setDeleting(null)}
          />
        </>
      )}
    </div>
  );
}
