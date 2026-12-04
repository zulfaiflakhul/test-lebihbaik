"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRightIcon, TriangleAlertIcon } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { ErrorState } from "@/components/common/states";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { LoanFormDialog } from "@/features/loans/components/loan-form-dialog";
import { ReturnLoanDialog } from "@/features/loans/components/return-loan-dialog";
import { ReturnPickerDialog } from "@/features/loans/components/return-picker-dialog";
import type { Loan } from "@/features/loans/types";
import { formatNumber } from "@/lib/format";
import { useDashboard } from "../hooks";
import type { DashboardSummary } from "../types";
import { AssetCompositionCard } from "./asset-composition-card";
import { EmployeeNotice, QuickActions } from "./quick-actions";
import { RecentLoansCard } from "./recent-loans-card";
import { StatCards } from "./stat-cards";
import { UpcomingReturnsCard } from "./upcoming-returns-card";

const todayFormatter = new Intl.DateTimeFormat("id-ID", { dateStyle: "full" });

export function DashboardView() {
  const { user, canManageAssets } = useAuth();
  const { data, isLoading, isError, error, refetch } = useDashboard();

  const [borrowOpen, setBorrowOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [returning, setReturning] = useState<Loan | null>(null);

  const pickLoan = (loan: Loan) => {
    setPickerOpen(false);
    setReturning(loan);
  };

  return (
    <>
      <PageHeader
        title={`Halo, ${user.name}`}
        description={
          <span suppressHydrationWarning>
            {todayFormatter.format(new Date())}
            {user.division ? ` · Divisi ${user.division.name}` : ""}
          </span>
        }
        actions={data && <MonthSummary summary={data} />}
      />

      {canManageAssets ? (
        <QuickActions
          summary={data}
          onBorrow={() => setBorrowOpen(true)}
          onReturn={() => setPickerOpen(true)}
        />
      ) : (
        <EmployeeNotice />
      )}

      {isError ? (
        <ErrorState error={error} onRetry={() => refetch()} />
      ) : isLoading || !data ? (
        <DashboardSkeleton />
      ) : (
        <>
          {data.loans.overdue > 0 && <OverdueAlert count={data.loans.overdue} own={data.scope === "own"} />}
          <StatCards summary={data} />
          <div className="grid gap-4 xl:grid-cols-3">
            <UpcomingReturnsCard
              summary={data}
              onReturn={canManageAssets ? setReturning : undefined}
              className="xl:col-span-2"
            />
            <AssetCompositionCard summary={data} className="xl:row-span-2" />
            <RecentLoansCard summary={data} className="xl:col-span-2" />
          </div>
        </>
      )}

      {canManageAssets && (
        <>
          <LoanFormDialog open={borrowOpen} onOpenChange={setBorrowOpen} />
          <ReturnPickerDialog open={pickerOpen} onOpenChange={setPickerOpen} onPick={pickLoan} />
          <ReturnLoanDialog loan={returning} onOpenChange={(open) => !open && setReturning(null)} />
        </>
      )}
    </>
  );
}

function MonthSummary({ summary }: { summary: DashboardSummary }) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
      <span>Bulan ini:</span>
      <Badge variant="outline">{formatNumber(summary.loans.borrowed_this_month)} dipinjam</Badge>
      <Badge variant="outline">{formatNumber(summary.loans.returned_this_month)} dikembalikan</Badge>
    </div>
  );
}

function OverdueAlert({ count, own }: { count: number; own: boolean }) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-xl border border-red-500/30 bg-red-500/5 p-4 sm:flex-row sm:items-center"
    >
      <TriangleAlertIcon className="size-5 shrink-0 text-red-600 dark:text-red-400" />
      <p className="flex-1 text-sm">
        <span className="font-semibold text-red-700 dark:text-red-300">
          {formatNumber(count)} peminjaman terlambat dikembalikan.
        </span>{" "}
        <span className="text-muted-foreground">
          {own ? "Segera kembalikan aset ke admin." : "Hubungi peminjam agar aset segera dikembalikan."}
        </span>
      </p>
      <Button variant="outline" size="sm" render={<Link href="/loans?overdue=1" />} nativeButton={false}>
        Lihat daftar
        <ArrowRightIcon data-icon="inline-end" />
      </Button>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-36 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <Skeleton className="h-80 rounded-xl xl:col-span-2" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    </>
  );
}
