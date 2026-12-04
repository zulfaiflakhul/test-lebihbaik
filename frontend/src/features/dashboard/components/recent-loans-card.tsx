import Link from "next/link";
import { ArrowRightIcon, HandshakeIcon, HistoryIcon, Undo2Icon } from "lucide-react";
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
import { LoanStatusBadge } from "@/features/loans/components/loan-status-badge";
import { formatDate, formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { DashboardSummary } from "../types";

export function RecentLoansCard({
  summary,
  className,
}: {
  summary: DashboardSummary;
  className?: string;
}) {
  const loans = summary.recent_loans;

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Aktivitas peminjaman terbaru</CardTitle>
        <CardDescription>
          {summary.scope === "own" ? "Riwayat peminjaman Anda." : "Peminjaman dan pengembalian terakhir."}
        </CardDescription>
        <CardAction>
          <Button variant="ghost" size="sm" render={<Link href="/loans" />} nativeButton={false}>
            Riwayat
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col">
        {loans.length === 0 ? (
          <EmptyState
            className="flex-1 py-8"
            icon={<HistoryIcon />}
            title="Belum ada aktivitas"
            description="Peminjaman yang dicatat akan muncul di sini."
          />
        ) : (
          <ul className="flex flex-col divide-y">
            {loans.map((loan) => {
              const returned = loan.status.value === "returned";
              const Icon = returned ? Undo2Icon : HandshakeIcon;
              return (
                <li key={loan.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-full",
                      returned
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        : "bg-amber-500/10 text-amber-600 dark:text-amber-400",
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <Link
                      href={`/loans/${loan.id}`}
                      className="text-sm break-words underline-offset-4 hover:underline"
                    >
                      <span className="font-medium">{loan.borrower_name}</span>{" "}
                      {returned ? "mengembalikan" : "meminjam"}{" "}
                      <span className="font-medium">{loan.asset?.name ?? "aset"}</span>
                    </Link>
                    <span className="text-xs break-words text-muted-foreground">
                      <span className="font-mono">{loan.loan_number}</span> ·{" "}
                      {returned ? formatDateTime(loan.returned_at) : formatDate(loan.loan_date)}
                    </span>
                  </div>
                  <div className="shrink-0 pt-0.5">
                    <LoanStatusBadge loan={loan} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
