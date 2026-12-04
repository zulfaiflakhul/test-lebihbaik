"use client";

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PER_PAGE_OPTIONS } from "@/hooks/use-list-params";
import { formatNumber } from "@/lib/format";
import type { PaginationMeta } from "@/types/api";

type DataTablePaginationProps = {
  pagination?: PaginationMeta;
  onPageChange: (page: number) => void;
  onPerPageChange: (perPage: number) => void;
  disabled?: boolean;
};

/** Navigasi halaman untuk respons ApiResponse::paginated(). */
export function DataTablePagination({
  pagination,
  onPageChange,
  onPerPageChange,
  disabled = false,
}: DataTablePaginationProps) {
  if (!pagination) return null;

  const { current_page: page, last_page: lastPage, per_page: perPage, total, from, to } =
    pagination;
  const canPrev = page > 1 && !disabled;
  const canNext = page < lastPage && !disabled;

  return (
    <div className="flex flex-col-reverse items-center justify-between gap-3 text-sm sm:flex-row">
      <p className="text-center text-muted-foreground sm:text-left" aria-live="polite">
        {total > 0
          ? `Menampilkan ${formatNumber(from)}–${formatNumber(to)} dari ${formatNumber(total)} data`
          : "Tidak ada data"}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:gap-x-6">
        <div className="flex items-center gap-2">
          <span className="hidden text-muted-foreground sm:inline">Baris per halaman</span>
          <Select
            value={String(perPage)}
            onValueChange={(value) => value && onPerPageChange(Number(value))}
            disabled={disabled}
          >
            <SelectTrigger size="sm" className="w-18" aria-label="Baris per halaman">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PER_PAGE_OPTIONS.map((option) => (
                <SelectItem key={option} value={String(option)}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <span className="whitespace-nowrap">
          Hal. {formatNumber(page)} / {formatNumber(Math.max(lastPage, 1))}
        </span>

        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            className="hidden sm:inline-flex"
            onClick={() => onPageChange(1)}
            disabled={!canPrev}
            aria-label="Halaman pertama"
          >
            <ChevronsLeftIcon />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => onPageChange(page - 1)}
            disabled={!canPrev}
            aria-label="Halaman sebelumnya"
          >
            <ChevronLeftIcon />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => onPageChange(page + 1)}
            disabled={!canNext}
            aria-label="Halaman berikutnya"
          >
            <ChevronRightIcon />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            className="hidden sm:inline-flex"
            onClick={() => onPageChange(lastPage)}
            disabled={!canNext}
            aria-label="Halaman terakhir"
          >
            <ChevronsRightIcon />
          </Button>
        </div>
      </div>
    </div>
  );
}
