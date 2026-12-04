"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BuildingIcon,
  CalendarDaysIcon,
  HandshakeIcon,
  PackageIcon,
  TagIcon,
  TriangleAlertIcon,
  Undo2Icon,
  UserIcon,
} from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { CodeBadge } from "@/components/common/code-badge";
import { DetailHero, HeroMeta } from "@/components/common/detail-hero";
import { InfoRow, InfoRows } from "@/components/common/detail-list";
import { DetailPageSkeleton } from "@/components/common/page-skeleton";
import { ErrorState } from "@/components/common/states";
import { AssetStatusBadge } from "@/features/assets/components/asset-status-badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, formatDateTime, initials } from "@/lib/format";
import { describeDue } from "../due";
import { useLoan } from "../hooks";
import { LoanStatusBadge } from "./loan-status-badge";
import { LoanTimeline } from "./loan-timeline";
import { ReturnLoanDialog } from "./return-loan-dialog";

const EMPTY = <span className="text-muted-foreground">-</span>;

export function LoanDetailView({ id }: { id: string }) {
  const { canManageAssets } = useAuth();
  const { data: loan, isLoading, isError, error, refetch } = useLoan(id);
  const [returnOpen, setReturnOpen] = useState(false);

  if (isLoading) return <DetailPageSkeleton />;

  if (isError || !loan) {
    return <ErrorState error={error} onRetry={() => refetch()} />;
  }

  const canReturn = canManageAssets && loan.status.value === "borrowed";
  const isReturned = loan.status.value === "returned";
  const due = describeDue(loan.due_date);
  const accent = loan.is_overdue
    ? "bg-red-500/10 text-red-600 ring-red-500/20 dark:text-red-400"
    : isReturned
      ? "bg-emerald-500/10 text-emerald-600 ring-emerald-500/20 dark:text-emerald-400"
      : "bg-amber-500/10 text-amber-600 ring-amber-500/20 dark:text-amber-400";

  return (
    <>
      <DetailHero
        icon={HandshakeIcon}
        accent={accent}
        title={<span className="font-mono text-xl sm:text-2xl">{loan.loan_number}</span>}
        badges={<LoanStatusBadge loan={loan} />}
        description={
          loan.asset ? (
            <>
              <Link href={`/assets/${loan.asset.id}`} className="font-medium text-foreground underline-offset-4 hover:underline">
                {loan.asset.name}
              </Link>{" "}
              dipinjam oleh <span className="font-medium text-foreground">{loan.borrower_name}</span>
            </>
          ) : (
            "Detail peminjaman aset."
          )
        }
        meta={
          <>
            <HeroMeta icon={BuildingIcon}>{loan.division.name}</HeroMeta>
            <HeroMeta icon={CalendarDaysIcon}>
              {formatDate(loan.loan_date)} → {formatDate(loan.due_date)}
            </HeroMeta>
          </>
        }
        actions={
          canReturn && (
            <Button onClick={() => setReturnOpen(true)}>
              <Undo2Icon data-icon="inline-start" />
              Catat pengembalian
            </Button>
          )
        }
      />

      {loan.is_overdue && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/5 p-4 text-sm"
        >
          <TriangleAlertIcon className="mt-0.5 size-5 shrink-0 text-red-600 dark:text-red-400" />
          <span>
            <span className="font-semibold text-red-700 dark:text-red-300">{due.text}.</span>{" "}
            <span className="text-muted-foreground">
              Jatuh tempo {formatDate(loan.due_date)}. Hubungi {loan.borrower_name} agar aset segera dikembalikan.
            </span>
          </span>
        </div>
      )}

      <div className="grid items-start gap-4 xl:grid-cols-3">
        <div className="flex flex-col gap-4 xl:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Rincian peminjaman</CardTitle>
              <CardDescription>Siapa meminjam, untuk apa, dan kapan.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
                <Avatar className="size-11">
                  <AvatarFallback>{initials(loan.borrower_name)}</AvatarFallback>
                </Avatar>
                <div className="flex min-w-0 flex-col">
                  <span className="font-semibold break-words">{loan.borrower_name}</span>
                  <span className="text-sm break-words text-muted-foreground">
                    {loan.division.name}
                    {loan.borrower ? " · pengguna terdaftar" : " · peminjam tamu"}
                  </span>
                </div>
              </div>
              <InfoRows>
                <InfoRow label="Tanggal pinjam" icon={CalendarDaysIcon}>
                  {formatDate(loan.loan_date)}
                </InfoRow>
                <InfoRow label="Jatuh tempo" icon={CalendarDaysIcon}>
                  {formatDate(loan.due_date)}
                </InfoRow>
                <InfoRow label="Dicatat oleh" icon={UserIcon}>
                  {loan.recorded_by?.name ?? EMPTY}
                </InfoRow>
                <InfoRow label="Dicatat pada" icon={CalendarDaysIcon}>
                  {formatDateTime(loan.created_at)}
                </InfoRow>
              </InfoRows>
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-muted-foreground">Keperluan</span>
                <p className="text-sm whitespace-pre-line">
                  {loan.purpose || <span className="text-muted-foreground">Tidak dicantumkan.</span>}
                </p>
              </div>
            </CardContent>
          </Card>

          {isReturned && (
            <Card>
              <CardHeader>
                <CardTitle>Pengembalian</CardTitle>
                <CardDescription>Kondisi aset saat dikembalikan.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <InfoRows>
                  <InfoRow label="Dikembalikan pada">{formatDateTime(loan.returned_at)}</InfoRow>
                  <InfoRow label="Kondisi barang">{loan.return_condition?.label ?? EMPTY}</InfoRow>
                  <InfoRow label="Diverifikasi oleh">{loan.returned_by?.name ?? EMPTY}</InfoRow>
                </InfoRows>
                {loan.return_notes && (
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium text-muted-foreground">Catatan</span>
                    <p className="text-sm whitespace-pre-line">{loan.return_notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Alur peminjaman</CardTitle>
            </CardHeader>
            <CardContent>
              <LoanTimeline loan={loan} />
            </CardContent>
          </Card>

          {loan.asset && (
            <Card>
              <CardHeader>
                <CardTitle>Aset</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                    <PackageIcon className="size-5" />
                  </span>
                  <div className="flex min-w-0 flex-col">
                    <Link
                      href={`/assets/${loan.asset.id}`}
                      className="font-medium break-words underline-offset-4 hover:underline"
                    >
                      {loan.asset.name}
                    </Link>
                    <CodeBadge code={loan.asset.code} className="mt-0.5 w-fit" />
                  </div>
                </div>
                <InfoRows>
                  <InfoRow label="Kategori" icon={TagIcon}>
                    {loan.asset.category?.name ?? EMPTY}
                  </InfoRow>
                  <InfoRow label="Status aset">
                    <AssetStatusBadge status={loan.asset.status} />
                  </InfoRow>
                </InfoRows>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {canManageAssets && (
        <ReturnLoanDialog
          loan={returnOpen ? loan : null}
          onOpenChange={setReturnOpen}
        />
      )}
    </>
  );
}
