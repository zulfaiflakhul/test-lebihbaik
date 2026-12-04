"use client";

import Link from "next/link";
import { ArrowRightIcon, CalendarCheck2Icon, Undo2Icon } from "lucide-react";
import { EmptyState } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Loan } from "@/features/loans/types";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { DashboardSummary } from "../types";
import { describeDue } from "@/features/loans/due";

type UpcomingReturnsCardProps = {
  summary: DashboardSummary;
  onReturn?: (loan: Loan) => void;
  className?: string;
};

export function UpcomingReturnsCard({ summary, onReturn, className }: UpcomingReturnsCardProps) {
  const loans = summary.upcoming_returns;
  const pending = summary.loans.overdue + summary.loans.due_soon;

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Perlu dikembalikan</CardTitle>
        <CardDescription>
          Terlambat atau jatuh tempo dalam {summary.due_soon_days} hari ke depan.
        </CardDescription>
        <CardAction>
          <Button variant="ghost" size="sm" render={<Link href="/loans?status=borrowed&sort=due_date&direction=asc" />} nativeButton={false}>
            Semua
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col">
        {loans.length === 0 ? (
          <EmptyState
            className="flex-1 py-8"
            icon={<CalendarCheck2Icon />}
            title="Tidak ada yang mendesak"
            description="Belum ada peminjaman yang terlambat atau segera jatuh tempo."
          />
        ) : (
          <ul className="flex flex-col divide-y">
            {loans.map((loan) => {
              const due = describeDue(loan.due_date);
              return (
                <li
                  key={loan.id}
                  className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3 first:pt-0 last:pb-0"
                >
                  <span
                    aria-hidden
                    className={cn(
                      "min-h-10 w-1 shrink-0 self-stretch rounded-full",
                      due.overdue ? "bg-red-500" : "bg-amber-500",
                    )}
                  />
                  <div className="flex min-w-0 flex-1 basis-44 flex-col gap-0.5">
                    <Link
                      href={`/loans/${loan.id}`}
                      className="font-medium break-words underline-offset-4 hover:underline"
                    >
                      {loan.asset?.name ?? "-"}{" "}
                      <span className="font-mono text-xs font-normal text-muted-foreground">
                        {loan.asset?.code}
                      </span>
                    </Link>
                    <span className="text-xs break-words text-muted-foreground">
                      {loan.borrower_name} · {loan.division.name}
                    </span>
                  </div>
                  <div className="ml-4 flex flex-col gap-0.5 sm:ml-0 sm:items-end sm:text-right">
                    <span
                      className={cn(
                        "text-xs font-medium",
                        due.overdue ? "text-red-600 dark:text-red-400" : "text-amber-600 dark:text-amber-400",
                      )}
                    >
                      {due.text}
                    </span>
                    <span className="text-xs text-muted-foreground">{formatDate(loan.due_date)}</span>
                  </div>
                  {onReturn && (
                    <Button size="sm" variant="outline" onClick={() => onReturn(loan)}>
                      <Undo2Icon data-icon="inline-start" />
                      Kembalikan
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {pending > loans.length && (
          <p className="pt-3 text-xs text-muted-foreground">
            +{pending - loans.length} peminjaman lain perlu perhatian.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
