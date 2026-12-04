"use client";

import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
  type Updater,
} from "@tanstack/react-table";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { SortDirection } from "@/types/api";
import { cn } from "@/lib/utils";

export type DataTableSort = { sort?: string; direction?: SortDirection };

type DataTableProps<TData> = {
  columns: ColumnDef<TData, unknown>[];
  data: TData[];
  /** Data pertama kali dimuat → tampilkan skeleton. */
  isLoading?: boolean;
  /** Memuat ulang di belakang layar (data lama tetap tampil). */
  isFetching?: boolean;
  /** Urutan dikontrol dari luar (server-side sorting). */
  sorting?: DataTableSort;
  onSortingChange?: (sorting: DataTableSort) => void;
  /** Konten saat data kosong. */
  empty?: React.ReactNode;
  getRowId?: (row: TData) => string;
  skeletonRows?: number;
  /** Kelas tambahan per baris, mis. untuk menyorot baris terlambat. */
  rowClassName?: (row: TData) => string | undefined;
};

/**
 * Tabel generik berbasis TanStack Table untuk data yang dipaginasi &
 * diurutkan di server. Kolom yang bisa diurutkan cukup diberi
 * `enableSorting: true` dan header <DataTableColumnHeader>.
 */
export function DataTable<TData>({
  columns,
  data,
  isLoading = false,
  isFetching = false,
  sorting,
  onSortingChange,
  empty,
  getRowId,
  skeletonRows = 5,
  rowClassName,
}: DataTableProps<TData>) {
  const sortingState: SortingState = sorting?.sort
    ? [{ id: sorting.sort, desc: sorting.direction === "desc" }]
    : [];

  const handleSortingChange = (updater: Updater<SortingState>) => {
    const next = typeof updater === "function" ? updater(sortingState) : updater;
    const first = next[0];
    onSortingChange?.(
      first ? { sort: first.id, direction: first.desc ? "desc" : "asc" } : {},
    );
  };

  // TanStack Table belum kompatibel dengan React Compiler memoization; aman di sini.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns,
    getRowId,
    getCoreRowModel: getCoreRowModel(),
    manualSorting: true,
    manualPagination: true,
    enableMultiSort: false,
    defaultColumn: { enableSorting: false },
    state: { sorting: sortingState },
    onSortingChange: handleSortingChange,
  });

  const columnCount = table.getVisibleLeafColumns().length;

  return (
    <div className="overflow-hidden rounded-xl border bg-card shadow-xs">
      <Table>
        <TableHeader className="bg-muted/40 [&_th]:text-xs [&_th]:font-medium [&_th]:tracking-wide [&_th]:text-muted-foreground">
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id} className="hover:bg-transparent">
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  className={cn("h-10", header.column.columnDef.meta?.className)}
                >
                  {header.isPlaceholder
                    ? null
                    : flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody
          className={cn("transition-opacity", isFetching && !isLoading && "opacity-60")}
          aria-busy={isLoading || isFetching}
        >
          {isLoading ? (
            Array.from({ length: skeletonRows }).map((_, rowIndex) => (
              <TableRow key={`skeleton-${rowIndex}`} className="hover:bg-transparent">
                {Array.from({ length: columnCount }).map((__, cellIndex) => (
                  <TableCell key={cellIndex}>
                    <Skeleton className="h-5 w-full max-w-40" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id} className={rowClassName?.(row.original)}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cell.column.columnDef.meta?.className}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={columnCount} className="p-0">
                {empty ?? (
                  <p className="py-10 text-center text-sm text-muted-foreground">
                    Tidak ada data.
                  </p>
                )}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
