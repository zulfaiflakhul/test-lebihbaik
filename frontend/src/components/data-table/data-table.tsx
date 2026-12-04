"use client";

import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type Cell,
  type ColumnDef,
  type Row,
  type SortingState,
  type Updater,
} from "@tanstack/react-table";
import { ArrowDownIcon, ArrowUpIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

/**
 * Lebar kontainer minimum agar tabel dipakai; di bawahnya data tampil sebagai
 * kartu. Memakai container query, jadi mengikuti lebar area konten (bukan
 * layar) — mis. tabel di kolom sempit atau saat sidebar terbuka.
 * Kelas ditulis utuh agar terdeteksi Tailwind.
 */
const LAYOUT = {
  md: { table: "hidden @3xl:block", cards: "@3xl:hidden" },
  lg: { table: "hidden @4xl:block", cards: "@4xl:hidden" },
  xl: { table: "hidden @5xl:block", cards: "@5xl:hidden" },
} as const;

export type DataTableCardBreakpoint = keyof typeof LAYOUT;

const NO_SORT = "__none__";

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
  /** Kelas tambahan per kartu (tampilan layar sempit). */
  cardClassName?: (row: TData) => string | undefined;
  /** Mulai lebar kontainer berapa tabel dipakai: md ≈ 768px, lg ≈ 896px (default), xl ≈ 1024px. */
  tableFrom?: DataTableCardBreakpoint;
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
  cardClassName,
  tableFrom = "lg",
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
  const layout = LAYOUT[tableFrom];
  const rows = table.getRowModel().rows;
  const sortableColumns = table.getAllLeafColumns().filter((column) => column.getCanSort());

  return (
    <div className="@container">
      {/* Tampilan tabel (kontainer lebar). */}
      <div className={cn("overflow-hidden rounded-xl border bg-card shadow-xs", layout.table)}>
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
            ) : rows.length ? (
              rows.map((row) => (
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
                <TableCell colSpan={columnCount} className="p-0 whitespace-normal">
                  {empty ?? <DefaultEmpty />}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Tampilan kartu (kontainer sempit). */}
      <div className={cn("flex flex-col gap-3", layout.cards)}>
        {onSortingChange && sortableColumns.length > 0 && (
          <CardSortControl
            options={sortableColumns.map((column) => ({
              value: column.id,
              label: columnLabel(column.columnDef.meta?.label, column.columnDef.header, column.id),
            }))}
            sorting={sorting}
            onSortingChange={onSortingChange}
          />
        )}
        <ul
          className={cn(
            "flex flex-col gap-3 transition-opacity",
            isFetching && !isLoading && "opacity-60",
          )}
          aria-busy={isLoading || isFetching}
        >
          {isLoading ? (
            Array.from({ length: skeletonRows }).map((_, index) => (
              <li
                key={`card-skeleton-${index}`}
                className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-xs"
              >
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-1/2" />
              </li>
            ))
          ) : rows.length ? (
            rows.map((row) => (
              <DataCard key={row.id} row={row} className={cardClassName?.(row.original)} />
            ))
          ) : (
            <li className="rounded-xl border bg-card shadow-xs">{empty ?? <DefaultEmpty />}</li>
          )}
        </ul>
      </div>
    </div>
  );
}

function DefaultEmpty() {
  return <p className="py-10 text-center text-sm text-muted-foreground">Tidak ada data.</p>;
}

/** Label kolom untuk kartu: meta.label, atau header bila berupa teks, atau id kolom. */
function columnLabel(label: string | undefined, header: unknown, fallback: string) {
  if (label) return label;
  return typeof header === "string" ? header : fallback;
}

/**
 * Pengganti klik header kolom di tampilan kartu: pilih kolom urutan dan arah.
 * Memakai state urutan yang sama dengan tabel (server-side).
 */
function CardSortControl({
  options,
  sorting,
  onSortingChange,
}: {
  options: { value: string; label: string }[];
  sorting?: DataTableSort;
  onSortingChange: (sorting: DataTableSort) => void;
}) {
  const items = [{ value: NO_SORT, label: "Urutan bawaan" }, ...options];
  const current = sorting?.sort ?? NO_SORT;
  const direction = sorting?.direction ?? "asc";
  const DirectionIcon = direction === "desc" ? ArrowDownIcon : ArrowUpIcon;

  return (
    <div className="flex items-center gap-2">
      <span className="shrink-0 text-xs text-muted-foreground">Urutkan</span>
      <Select
        items={items}
        value={current}
        onValueChange={(next) =>
          onSortingChange(!next || next === NO_SORT ? {} : { sort: next, direction })
        }
      >
        <SelectTrigger className="min-w-0 flex-1" aria-label="Urutkan berdasarkan">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        variant="outline"
        size="icon"
        disabled={current === NO_SORT}
        onClick={() =>
          onSortingChange({ sort: current, direction: direction === "asc" ? "desc" : "asc" })
        }
        aria-label={direction === "asc" ? "Urut naik, ubah ke turun" : "Urut turun, ubah ke naik"}
      >
        <DirectionIcon />
      </Button>
    </div>
  );
}

/**
 * Satu baris data sebagai kartu: judul + aksi di atas, sisanya sebagai
 * pasangan label–nilai. Teks dibiarkan membungkus agar tidak terpotong.
 */
function DataCard<TData>({ row, className }: { row: Row<TData>; className?: string }) {
  const cells = row.getVisibleCells();
  const roleOf = (cell: Cell<TData, unknown>) => cell.column.columnDef.meta?.card;

  const actions = cells.find((cell) => roleOf(cell) === "actions");
  const content = cells.filter((cell) => roleOf(cell) !== "actions" && roleOf(cell) !== "hidden");
  const title = content.find((cell) => roleOf(cell) === "title") ?? content[0];
  const fields = content.filter((cell) => cell !== title);

  const render = (cell: Cell<TData, unknown>) =>
    flexRender(cell.column.columnDef.cell, cell.getContext());

  return (
    <li
      className={cn(
        "flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-xs",
        // Cell yang memakai truncate/line-clamp untuk tabel dibuka penuh di kartu.
        "[&_.truncate]:overflow-visible [&_.truncate]:text-clip [&_.truncate]:whitespace-normal [&_.truncate]:[overflow-wrap:anywhere] [&_.line-clamp-1]:line-clamp-none [&_.line-clamp-2]:line-clamp-none [&_.line-clamp-3]:line-clamp-none",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1 text-sm [overflow-wrap:anywhere]">
          {title && render(title)}
        </div>
        {actions && <div className="-mt-1.5 -mr-2 shrink-0">{render(actions)}</div>}
      </div>
      {fields.length > 0 && (
        <dl className="grid grid-cols-1 gap-x-4 gap-y-3 border-t pt-3 text-sm @sm:grid-cols-2">
          {fields.map((cell) => (
            <div
              key={cell.id}
              className={cn(
                "flex min-w-0 flex-col gap-1",
                roleOf(cell) === "full" && "@sm:col-span-2",
              )}
            >
              <dt className="text-xs text-muted-foreground">
                {columnLabel(
                  cell.column.columnDef.meta?.label,
                  cell.column.columnDef.header,
                  cell.column.id,
                )}
              </dt>
              <dd className="min-w-0 [overflow-wrap:anywhere]">{render(cell)}</dd>
            </div>
          ))}
        </dl>
      )}
    </li>
  );
}
