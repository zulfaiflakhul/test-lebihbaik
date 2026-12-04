"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { EyeIcon, PencilIcon, PlusIcon, TagsIcon, Trash2Icon } from "lucide-react";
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
import { Button } from "@/components/ui/button";
import { useListParams } from "@/hooks/use-list-params";
import { formatDate } from "@/lib/format";
import { AssetAvailability } from "./asset-availability";
import { useCategories } from "../hooks";
import type { Category } from "../types";
import { CategoryFormDialog } from "./category-form-dialog";
import { DeleteCategoryDialog } from "./delete-category-dialog";

export function CategoriesView() {
  const { canManageAssets } = useAuth();
  const { params, query, setParams, hasActiveFilters, resetFilters } = useListParams();
  const { data, isLoading, isFetching, isError, error, refetch } = useCategories(query);

  const [formState, setFormState] = useState<{ open: boolean; category: Category | null }>({
    open: false,
    category: null,
  });
  const [deleting, setDeleting] = useState<Category | null>(null);

  const openCreate = () => setFormState({ open: true, category: null });

  const columns = useMemo<ColumnDef<Category>[]>(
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
          <div className="flex min-w-0 flex-col">
            <Link
              href={`/categories/${row.original.id}`}
              className="truncate font-medium underline-offset-4 hover:underline"
            >
              {row.original.name}
            </Link>
            {row.original.description && (
              <span className="line-clamp-1 text-xs text-muted-foreground">
                {row.original.description}
              </span>
            )}
          </div>
        ),
      },
      {
        id: "assets_count",
        header: "Ketersediaan aset",
        cell: ({ row }) => (
          <AssetAvailability
            total={row.original.assets_count ?? 0}
            available={row.original.available_assets_count ?? 0}
          />
        ),
        meta: { className: "w-56", card: "full" },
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
                href: `/categories/${row.original.id}`,
              },
              {
                label: "Ubah",
                icon: PencilIcon,
                hidden: !canManageAssets,
                onSelect: () => setFormState({ open: true, category: row.original }),
              },
              {
                label: "Hapus",
                icon: Trash2Icon,
                destructive: true,
                hidden: !canManageAssets,
                disabled: (row.original.assets_count ?? 0) > 0,
                disabledReason: "Kategori yang masih memiliki aset tidak dapat dihapus.",
                onSelect: () => setDeleting(row.original),
              },
            ]}
          />
        ),
        meta: { className: "w-12 text-right", card: "actions" },
      },
    ],
    [canManageAssets],
  );

  return (
    <>
      <PageHeader
        icon={TagsIcon}
        title="Kategori Aset"
        description="Kelompokkan aset berdasarkan jenisnya."
        actions={
          canManageAssets && (
            <Button onClick={openCreate}>
              <PlusIcon data-icon="inline-start" />
              Tambah kategori
            </Button>
          )
        }
      />

      <div className="flex flex-col gap-4">
        <DataTableToolbar hasActiveFilters={hasActiveFilters} onReset={resetFilters}>
          <SearchInput
            value={params.search}
            onSearch={(search) => setParams({ search })}
            placeholder="Cari kode atau nama kategori..."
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
                  entity="kategori"
                  filtered={hasActiveFilters}
                  onReset={resetFilters}
                  action={
                    canManageAssets && (
                      <Button size="sm" onClick={openCreate}>
                        <PlusIcon data-icon="inline-start" />
                        Tambah kategori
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

      {canManageAssets && (
        <>
          <CategoryFormDialog
            open={formState.open}
            category={formState.category}
            onOpenChange={(open) => setFormState((state) => ({ ...state, open }))}
          />
          <DeleteCategoryDialog
            category={deleting}
            onOpenChange={(open) => !open && setDeleting(null)}
          />
        </>
      )}
    </>
  );
}
