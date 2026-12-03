"use client";

import { useState } from "react";
import Link from "next/link";
import { Undo2Icon } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { CodeBadge } from "@/components/common/code-badge";
import { DetailItem, DetailList } from "@/components/common/detail-list";
import { DetailPageSkeleton } from "@/components/common/page-skeleton";
import { ErrorState } from "@/components/common/states";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatDate, formatDateTime } from "@/lib/format";
import { useLoan } from "../hooks";
import { LoanStatusBadge } from "./loan-status-badge";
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

  return (
    <>
      <PageHeader
        title={
          <span className="flex flex-wrap items-center gap-3">
            {loan.loan_number}
            <LoanStatusBadge loan={loan} />
          </span>
        }
        description="Detail peminjaman aset."
        actions={
          canReturn && (
            <Button onClick={() => setReturnOpen(true)}>
              <Undo2Icon data-icon="inline-start" />
              Catat pengembalian
            </Button>
          )
        }
      />

      <Card>
        <CardContent className="flex flex-col gap-6">
          <DetailList>
            <DetailItem label="Aset">
              {loan.asset ? (
                <Link
                  href={`/assets/${loan.asset.id}`}
                  className="underline-offset-4 hover:underline"
                >
                  {loan.asset.name}
                </Link>
              ) : (
                EMPTY
              )}
            </DetailItem>
            <DetailItem label="Kode aset">
              {loan.asset ? <CodeBadge code={loan.asset.code} /> : EMPTY}
            </DetailItem>
            <DetailItem label="Peminjam">{loan.borrower_name}</DetailItem>
            <DetailItem label="Divisi">{loan.division.name}</DetailItem>
          </DetailList>

          <DetailList>
            <DetailItem label="Tanggal pinjam">{formatDate(loan.loan_date)}</DetailItem>
            <DetailItem label="Jatuh tempo">{formatDate(loan.due_date)}</DetailItem>
            <DetailItem label="Dicatat oleh">{loan.recorded_by?.name ?? EMPTY}</DetailItem>
            <DetailItem label="Dicatat pada">{formatDateTime(loan.created_at)}</DetailItem>
          </DetailList>

          <DetailList className="md:grid-cols-1">
            <DetailItem label="Keperluan" className="col-span-2 md:col-span-1">
              {loan.purpose ? (
                <span className="font-normal whitespace-pre-line">{loan.purpose}</span>
              ) : (
                EMPTY
              )}
            </DetailItem>
          </DetailList>

          {isReturned && (
            <>
              <Separator />
              <DetailList>
                <DetailItem label="Dikembalikan pada">{formatDateTime(loan.returned_at)}</DetailItem>
                <DetailItem label="Kondisi barang">{loan.return_condition?.label ?? EMPTY}</DetailItem>
                <DetailItem label="Diverifikasi oleh">{loan.returned_by?.name ?? EMPTY}</DetailItem>
                <DetailItem label="Catatan">
                  {loan.return_notes ? (
                    <span className="font-normal whitespace-pre-line">{loan.return_notes}</span>
                  ) : (
                    EMPTY
                  )}
                </DetailItem>
              </DetailList>
            </>
          )}
        </CardContent>
      </Card>

      {canManageAssets && (
        <ReturnLoanDialog
          loan={returnOpen ? loan : null}
          onOpenChange={setReturnOpen}
        />
      )}
    </>
  );
}
