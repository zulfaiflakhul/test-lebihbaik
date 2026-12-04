"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRightIcon, HandshakeIcon, Undo2Icon } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { describeDue } from "@/features/loans/due";
import { LoanStatusBadge } from "@/features/loans/components/loan-status-badge";
import { ReturnLoanDialog } from "@/features/loans/components/return-loan-dialog";
import { useLoan } from "@/features/loans/hooks";
import { formatDate, initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AssetActiveLoan } from "../types";

/** Sorotan "sedang dipinjam oleh..." di halaman detail aset. */
export function ActiveLoanCard({ loan }: { loan: AssetActiveLoan }) {
  const { canManageAssets } = useAuth();
  const [returnOpen, setReturnOpen] = useState(false);
  const loanQuery = useLoan(loan.id, returnOpen);
  const due = describeDue(loan.due_date);

  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-xl p-4 ring-1 sm:flex-row sm:items-center",
        loan.is_overdue
          ? "bg-red-500/5 ring-red-500/30"
          : "bg-amber-500/5 ring-amber-500/25",
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar className="size-11">
          <AvatarFallback>{initials(loan.borrower_name)}</AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <HandshakeIcon className="size-3.5" />
            Sedang dipinjam oleh
          </span>
          <span className="font-semibold break-words">
            {loan.borrower_name}
            <span className="font-normal text-muted-foreground"> · {loan.division_name}</span>
          </span>
          <span className="text-xs text-muted-foreground">
            Sejak {formatDate(loan.loan_date)} · jatuh tempo {formatDate(loan.due_date)}{" "}
            <span
              className={cn(
                "font-medium",
                loan.is_overdue
                  ? "text-red-600 dark:text-red-400"
                  : due.soon && "text-amber-600 dark:text-amber-400",
              )}
            >
              ({due.text.toLowerCase()})
            </span>
          </span>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <LoanStatusBadge
          loan={{
            status: { value: "borrowed", label: "Dipinjam" },
            is_overdue: loan.is_overdue,
            due_date: loan.due_date,
          }}
        />
        <Button variant="outline" size="sm" render={<Link href={`/loans/${loan.id}`} />} nativeButton={false}>
          {loan.loan_number}
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
        {canManageAssets && (
          <Button size="sm" onClick={() => setReturnOpen(true)}>
            <Undo2Icon data-icon="inline-start" />
            Catat pengembalian
          </Button>
        )}
      </div>
      {canManageAssets && (
        <ReturnLoanDialog
          loan={returnOpen && loanQuery.data ? loanQuery.data : null}
          onOpenChange={setReturnOpen}
        />
      )}
    </div>
  );
}
