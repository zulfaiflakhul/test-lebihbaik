"use client";

import Link from "next/link";
import { ArrowRightIcon, HandshakeIcon, PackageSearchIcon, Undo2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { DashboardSummary } from "../types";

type QuickActionsProps = {
  summary: DashboardSummary | undefined;
  onBorrow: () => void;
  onReturn: () => void;
};

export function QuickActions({ summary, onBorrow, onReturn }: QuickActionsProps) {
  const available = summary?.assets.available ?? 0;
  const active = summary?.loans.active ?? 0;
  const overdue = summary?.loans.overdue ?? 0;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <ActionTile
        icon={HandshakeIcon}
        title="Catat Peminjaman"
        description={
          summary === undefined ? null : available > 0
            ? `${formatNumber(available)} aset tersedia siap dipinjam`
            : "Belum ada aset berstatus Tersedia"
        }
        onClick={onBorrow}
        disabled={summary !== undefined && available === 0}
        primary
      />
      <ActionTile
        icon={Undo2Icon}
        title="Catat Pengembalian"
        description={
          summary === undefined ? null : active > 0 ? (
            <>
              {formatNumber(active)} aset sedang dipinjam
              {overdue > 0 && (
                <span className="font-medium text-red-600 dark:text-red-400">
                  {" "}· {formatNumber(overdue)} terlambat
                </span>
              )}
            </>
          ) : (
            "Tidak ada aset yang sedang dipinjam"
          )
        }
        onClick={onReturn}
        disabled={summary !== undefined && active === 0}
      />
    </div>
  );
}

function ActionTile({
  icon: Icon,
  title,
  description,
  onClick,
  disabled,
  primary = false,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "group flex min-h-28 items-center gap-4 rounded-xl p-5 text-left transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60 sm:p-6",
        primary
          ? "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90"
          : "bg-card text-card-foreground ring-1 ring-foreground/15 hover:bg-muted/60",
      )}
    >
      <span
        className={cn(
          "flex size-14 shrink-0 items-center justify-center rounded-xl",
          primary ? "bg-primary-foreground/15" : "bg-muted",
        )}
      >
        <Icon className="size-7" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-lg font-semibold tracking-tight sm:text-xl">{title}</span>
        <span className={cn("text-sm", primary ? "text-primary-foreground/75" : "text-muted-foreground")}>
          {description ?? <Skeleton className="h-4 w-44" />}
        </span>
      </span>
      <ArrowRightIcon className="size-5 shrink-0 opacity-60 transition-transform group-enabled:group-hover:translate-x-1 group-enabled:group-hover:opacity-100" />
    </button>
  );
}

export function EmployeeNotice() {
  return (
    <div className="flex flex-col gap-4 rounded-xl bg-card p-5 ring-1 ring-foreground/10 sm:flex-row sm:items-center sm:p-6">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-muted">
        <PackageSearchIcon className="size-6" />
      </span>
      <div className="flex flex-1 flex-col gap-1">
        <p className="font-semibold">Ingin meminjam aset?</p>
        <p className="text-sm text-muted-foreground">
          Cek aset yang tersedia, lalu hubungi admin atau manajer aset untuk mencatat peminjaman.
        </p>
      </div>
      <Button variant="outline" render={<Link href="/assets?status=available" />} nativeButton={false}>
        Lihat aset tersedia
        <ArrowRightIcon data-icon="inline-end" />
      </Button>
    </div>
  );
}
