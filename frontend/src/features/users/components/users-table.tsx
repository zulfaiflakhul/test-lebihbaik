"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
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
import { formatDateTime, initials } from "@/lib/format";
import { useUsers } from "../hooks";
import { ROLE_OPTIONS, STATUS_OPTIONS, type User } from "../types";
import { DeleteUserDialog } from "./delete-user-dialog";
import { RoleBadge, StatusBadge } from "./user-badges";
import { UserFormDialog } from "./user-form-dialog";

const FILTER_KEYS = ["role", "division_id", "is_active"] as const;

type UsersTableProps = {
  /** Kunci daftar ke satu divisi (memakai GET /divisions/{id}/users). */
  divisionId?: string;
};

/**
 * Daftar pengguna lengkap: pencarian, filter, urutan, paginasi, tambah,
 * ubah, hapus. Dipakai di halaman Pengguna dan halaman detail Divisi.
 */
export function UsersTable({ divisionId }: UsersTableProps) {
  const { user: currentUser } = useAuth();
  const { params, query, setParams, hasActiveFilters, resetFilters } =
    useListParams(FILTER_KEYS);
  const { data, isLoading, isFetching, isError, error, refetch } = useUsers(query, divisionId);
  const divisionOptions = useDivisionOptions(!divisionId);

  const [formState, setFormState] = useState<{ open: boolean; user: User | null }>({
    open: false,
    user: null,
  });
  const [deleting, setDeleting] = useState<User | null>(null);

  const openCreate = () => setFormState({ open: true, user: null });

  const columns = useMemo<ColumnDef<User>[]>(() => {
    const list: ColumnDef<User>[] = [
      {
        id: "name",
        accessorKey: "name",
        enableSorting: true,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Pengguna" />,
        meta: { label: "Pengguna", card: "title" },
        cell: ({ row }) => {
          const user = row.original;
          return (
            <div className="flex items-center gap-3">
              <Avatar className="size-8">
                <AvatarFallback className="text-xs">{initials(user.name)}</AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-col">
                <span className="truncate font-medium">
                  {user.name}
                  {user.id === currentUser.id && (
                    <span className="ml-1.5 text-xs font-normal text-muted-foreground">(Anda)</span>
                  )}
                </span>
                <span className="truncate text-xs text-muted-foreground">{user.email}</span>
              </div>
            </div>
          );
        },
      },
      {
        id: "role",
        accessorKey: "role",
        enableSorting: true,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Peran" />,
        cell: ({ row }) => <RoleBadge role={row.original.role} />,
        meta: { className: "w-36", label: "Peran" },
      },
    ];

    if (!divisionId) {
      list.push({
        id: "division",
        header: "Divisi",
        cell: ({ row }) =>
          row.original.division ? (
            row.original.division.name
          ) : (
            <span className="text-muted-foreground">-</span>
          ),
      });
    }

    list.push(
      {
        id: "is_active",
        header: "Status",
        cell: ({ row }) => <StatusBadge active={row.original.is_active} />,
        meta: { className: "w-28" },
      },
      {
        id: "last_login_at",
        accessorKey: "last_login_at",
        enableSorting: true,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Login terakhir" />,
        cell: ({ row }) => (
          <span className="text-muted-foreground">
            {formatDateTime(row.original.last_login_at, "Belum pernah")}
          </span>
        ),
        meta: { className: "w-44", label: "Login terakhir" },
      },
      {
        id: "actions",
        header: () => <span className="sr-only">Aksi</span>,
        cell: ({ row }) => {
          const isSelf = row.original.id === currentUser.id;
          return (
            <DataTableRowActions
              label={`Aksi untuk ${row.original.name}`}
              actions={[
                {
                  label: "Ubah",
                  icon: PencilIcon,
                  onSelect: () => setFormState({ open: true, user: row.original }),
                },
                {
                  label: "Hapus",
                  icon: Trash2Icon,
                  destructive: true,
                  disabled: isSelf,
                  disabledReason: "Anda tidak dapat menghapus akun sendiri.",
                  onSelect: () => setDeleting(row.original),
                },
              ]}
            />
          );
        },
        meta: { className: "w-12 text-right", card: "actions" },
      },
    );

    return list;
  }, [currentUser.id, divisionId]);

  return (
    <div className="flex flex-col gap-4">
      <DataTableToolbar
        hasActiveFilters={hasActiveFilters}
        onReset={resetFilters}
        actions={
          <Button onClick={openCreate}>
            <PlusIcon data-icon="inline-start" />
            Tambah pengguna
          </Button>
        }
      >
        <SearchInput
          value={params.search}
          onSearch={(search) => setParams({ search })}
          placeholder="Cari nama atau email..."
        />
        <FilterSelect
          label="Peran"
          value={params.filters.role}
          onChange={(role) => setParams({ role })}
          options={ROLE_OPTIONS}
        />
        {!divisionId && (
          <FilterSelect
            label="Divisi"
            value={params.filters.division_id}
            onChange={(division_id) => setParams({ division_id })}
            options={divisionOptions.data ?? []}
            disabled={divisionOptions.isLoading}
          />
        )}
        <FilterSelect
          label="Status"
          value={params.filters.is_active}
          onChange={(is_active) => setParams({ is_active })}
          options={STATUS_OPTIONS}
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
                entity="pengguna"
                filtered={hasActiveFilters}
                onReset={resetFilters}
                action={
                  <Button size="sm" onClick={openCreate}>
                    <PlusIcon data-icon="inline-start" />
                    Tambah pengguna
                  </Button>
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

      <UserFormDialog
        open={formState.open}
        user={formState.user}
        defaultDivisionId={divisionId}
        onOpenChange={(open) => setFormState((state) => ({ ...state, open }))}
      />
      <DeleteUserDialog user={deleting} onOpenChange={(open) => !open && setDeleting(null)} />
    </div>
  );
}
