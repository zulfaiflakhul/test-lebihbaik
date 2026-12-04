"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRightIcon, PackageOpenIcon, Undo2Icon } from "lucide-react";
import { EmptyState, ErrorState } from "@/components/common/states";
import { SearchInput } from "@/components/common/search-input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { describeDue } from "../due";
import { useLoans } from "../hooks";
import type { Loan } from "../types";
import { LoanStatusBadge } from "./loan-status-badge";

type ReturnPickerDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPick: (loan: Loan) => void;
};

export function ReturnPickerDialog({ open, onOpenChange, onPick }: ReturnPickerDialogProps) {
  const [search, setSearch] = useState("");

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setSearch("");
        onOpenChange(next);
      }}
    >
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Pilih peminjaman yang dikembalikan</DialogTitle>
          <DialogDescription>
            Cari berdasarkan nama peminjam, kode/nama aset, atau nomor peminjaman. Klik kartu untuk membuka detail peminjaman.
          </DialogDescription>
        </DialogHeader>
        <SearchInput
          value={search}
          onSearch={setSearch}
          placeholder="Mis. Budi, LPT-001, PJM-..."
          delay={300}
        />
        {open && <ActiveLoanList search={search} onPick={onPick} />}
      </DialogContent>
    </Dialog>
  );
}

function ActiveLoanList({ search, onPick }: { search: string; onPick: (loan: Loan) => void }) {
  const { data, isLoading, isError, error, refetch } = useLoans({
    status: "borrowed",
    search: search || undefined,
    sort: "due_date",
    direction: "asc",
    per_page: 8,
  });

  if (isLoading) {
    return (
      <div className="flex flex-col gap-2">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-16 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (isError) return <ErrorState error={error} onRetry={() => refetch()} />;

  const loans = data?.items ?? [];

  if (loans.length === 0) {
    return (
      <EmptyState
        className="py-6"
        icon={<PackageOpenIcon />}
        title={search ? "Tidak ada peminjaman yang cocok" : "Tidak ada aset yang sedang dipinjam"}
        description={search ? "Coba kata kunci lain." : "Semua aset sudah dikembalikan."}
      />
    );
  }

  const total = data?.pagination.total ?? loans.length;

  return (
    <div className="-mx-4 flex max-h-[min(60dvh,calc(100dvh-16rem))] flex-col gap-2 overflow-y-auto px-4">
      {loans.map((loan) => (
        <ActiveLoanCard key={loan.id} loan={loan} onPick={onPick} />
      ))}
      {total > loans.length && (
        <p className="text-center text-xs text-muted-foreground">
          Menampilkan {loans.length} dari {total} peminjaman aktif. Persempit dengan pencarian.
        </p>
      )}
    </div>
  );
}

function ActiveLoanCard({ loan, onPick }: { loan: Loan; onPick: (loan: Loan) => void }) {
  const due = describeDue(loan.due_date);

  return (
    <div
      className={cn(
        "group relative flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border bg-card p-3 transition-colors hover:bg-muted/50 sm:flex-nowrap",
        loan.is_overdue && "border-destructive/40 bg-destructive/5 hover:bg-destructive/10",
      )}
    >
      <Link
        href={`/loans/${loan.id}`}
        aria-label={`Lihat detail ${loan.loan_number}`}
        className="absolute inset-0 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      />
      <div className="flex min-w-0 basis-full flex-col gap-1 sm:basis-0 sm:flex-1">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2">
          <span className="font-medium break-words">{loan.asset?.name ?? "-"}</span>
          <span className="shrink-0 font-mono text-xs text-muted-foreground">
            {loan.asset?.code}
          </span>
        </div>
        <span className="text-xs break-words text-muted-foreground">
          {loan.borrower_name} · {loan.division.name}
        </span>
        <span
          className={cn(
            "text-xs",
            due.overdue ? "text-destructive" : "text-muted-foreground",
          )}
        >
          Jatuh tempo {formatDate(loan.due_date)}
        </span>
      </div>
      <LoanStatusBadge loan={loan} />
      <Button size="sm" className="relative" onClick={() => onPick(loan)}>
        <Undo2Icon data-icon="inline-start" />
        Kembalikan
      </Button>
      <ChevronRightIcon className="hidden size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 sm:block" />
    </div>
  );
}
