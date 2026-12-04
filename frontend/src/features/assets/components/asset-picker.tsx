"use client";

import { useState } from "react";
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  MapPinIcon,
  PackageIcon,
  PackageSearchIcon,
  RefreshCwIcon,
} from "lucide-react";
import { SearchInput } from "@/components/common/search-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getErrorMessage } from "@/lib/api";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAsset, useAvailableAssets } from "../hooks";
import type { Asset } from "../types";

type AssetPickerProps = {
  id?: string;
  value: string;
  onChange: (assetId: string) => void;
  onBlur?: () => void;
  disabled?: boolean;
  invalid?: boolean;
};

export function AssetPicker({ id, value, onChange, onBlur, disabled, invalid }: AssetPickerProps) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [browsing, setBrowsing] = useState(false);
  const [picked, setPicked] = useState<Asset | null>(null);

  const list = useAvailableAssets({ search, page });
  const items = list.data?.items ?? [];
  const pagination = list.data?.pagination;

  const known =
    (picked?.id === value ? picked : null) ?? items.find((asset) => asset.id === value) ?? null;
  const fallback = useAsset(value, Boolean(value) && !known);
  const selected = known ?? fallback.data ?? null;

  const select = (asset: Asset) => {
    if (disabled) return;
    setPicked(asset);
    setBrowsing(false);
    onChange(asset.id);
    onBlur?.();
  };

  const applySearch = (term: string) => {
    setSearch(term);
    setPage(1);
  };

  if (value && !browsing) {
    return (
      <div
        id={id}
        className="flex items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 p-3 text-foreground"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-background text-primary shadow-xs ring-1 ring-border">
          <PackageIcon className="size-5" />
        </span>
        {selected ? (
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-medium break-words">{selected.name}</span>
              <Badge variant="outline" className="shrink-0 font-mono">
                {selected.code}
              </Badge>
            </div>
            <span className="text-xs break-words text-muted-foreground">
              {[selected.category?.name, selected.location].filter(Boolean).join(" · ") ||
                "Tanpa kategori & lokasi"}
            </span>
          </div>
        ) : (
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-24" />
          </div>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={() => setBrowsing(true)}
        >
          <RefreshCwIcon data-icon="inline-start" />
          Ganti
        </Button>
      </div>
    );
  }

  const from = pagination?.from ?? 0;
  const to = pagination?.to ?? 0;
  const lastPage = pagination?.last_page ?? 1;

  return (
    <div
      id={id}
      className={cn(
        "flex flex-col overflow-hidden rounded-xl border bg-card text-foreground",
        invalid && "border-destructive ring-3 ring-destructive/15",
      )}
    >
      <div className="flex items-center gap-2 border-b bg-muted/40 p-2">
        <SearchInput
          value={search}
          onSearch={applySearch}
          placeholder="Cari kode, nama, atau lokasi aset..."
          className="sm:w-full"
          delay={300}
        />
        {value && (
          <Button type="button" variant="ghost" size="sm" onClick={() => setBrowsing(false)}>
            Batal
          </Button>
        )}
      </div>

      <div className="max-h-[min(18rem,45dvh)] overflow-y-auto">
        <Table>
          <TableHeader className="sticky top-0 z-10 bg-card">
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-10" />
              <TableHead className="w-24 sm:w-28">Kode</TableHead>
              <TableHead>Nama aset</TableHead>
              <TableHead className="hidden sm:table-cell">Lokasi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.isLoading &&
              Array.from({ length: 4 }, (_, index) => (
                <TableRow key={index} className="hover:bg-transparent">
                  <TableCell colSpan={4}>
                    <Skeleton className="h-8 w-full" />
                  </TableCell>
                </TableRow>
              ))}

            {list.isError && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={4} className="py-8 text-center">
                  <p className="text-sm text-destructive">{getErrorMessage(list.error)}</p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={() => list.refetch()}
                  >
                    Coba lagi
                  </Button>
                </TableCell>
              </TableRow>
            )}

            {!list.isLoading && !list.isError && items.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={4} className="py-10">
                  <div className="flex flex-col items-center gap-2 text-center text-muted-foreground">
                    <PackageSearchIcon className="size-8 opacity-60" />
                    <p className="text-sm font-medium text-foreground">
                      {search ? "Tidak ada aset yang cocok" : "Tidak ada aset tersedia"}
                    </p>
                    <p className="text-xs">
                      {search
                        ? "Coba kata kunci lain."
                        : "Semua aset sedang dipinjam atau rusak."}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            )}

            {items.map((asset) => {
              const active = asset.id === value;
              return (
                <TableRow
                  key={asset.id}
                  role="button"
                  tabIndex={disabled ? -1 : 0}
                  aria-pressed={active}
                  data-state={active ? "selected" : undefined}
                  onClick={() => select(asset)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      select(asset);
                    }
                  }}
                  className={cn(
                    "cursor-pointer outline-none focus-visible:bg-muted",
                    active && "bg-primary/5 hover:bg-primary/10",
                    disabled && "pointer-events-none opacity-60",
                  )}
                >
                  <TableCell>
                    <span
                      className={cn(
                        "flex size-4 items-center justify-center rounded-full border",
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-input",
                      )}
                    >
                      {active && <CheckIcon className="size-3" />}
                    </span>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{asset.code}</TableCell>
                  <TableCell className="max-w-0 whitespace-normal">
                    <div className="flex min-w-0 flex-col">
                      <span className="font-medium break-words">{asset.name}</span>
                      {asset.category && (
                        <span className="text-xs break-words text-muted-foreground">
                          {asset.category.name}
                        </span>
                      )}
                      {asset.location && (
                        <span className="inline-flex items-start gap-1 text-xs break-words text-muted-foreground sm:hidden">
                          <MapPinIcon className="mt-0.5 size-3 shrink-0" />
                          {asset.location}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground sm:table-cell">
                    {asset.location ? (
                      <span className="inline-flex items-center gap-1">
                        <MapPinIcon className="size-3.5" />
                        {asset.location}
                      </span>
                    ) : (
                      "-"
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {pagination && pagination.total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-x-2 border-t bg-muted/40 px-3 py-1.5">
          <span className="text-xs text-muted-foreground">
            {formatNumber(from)}–{formatNumber(to)} dari {formatNumber(pagination.total)} aset
            tersedia
          </span>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Halaman sebelumnya"
              disabled={page <= 1 || list.isFetching}
              onClick={() => setPage((current) => current - 1)}
            >
              <ChevronLeftIcon />
            </Button>
            <span className="min-w-12 text-center text-xs tabular-nums">
              {page} / {lastPage}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Halaman berikutnya"
              disabled={page >= lastPage || list.isFetching}
              onClick={() => setPage((current) => current + 1)}
            >
              <ChevronRightIcon />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
