"use client";

import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

type DataTableToolbarProps = {
  /** Pencarian & filter. */
  children: React.ReactNode;
  /** Tombol di kanan, mis. "Tambah". */
  actions?: React.ReactNode;
  hasActiveFilters?: boolean;
  onReset?: () => void;
};

/** Baris di atas tabel: filter di kiri, aksi di kanan. */
export function DataTableToolbar({
  children,
  actions,
  hasActiveFilters,
  onReset,
}: DataTableToolbarProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        {children}
        {hasActiveFilters && onReset && (
          <Button variant="ghost" onClick={onReset} className="self-start sm:self-auto">
            Reset
            <XIcon data-icon="inline-end" />
          </Button>
        )}
      </div>
      {actions && (
        <div className="flex items-center gap-2 max-sm:[&>*]:flex-1">{actions}</div>
      )}
    </div>
  );
}
