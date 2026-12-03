"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HandshakeIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { CodeBadge } from "@/components/common/code-badge";
import { DetailItem, DetailList } from "@/components/common/detail-list";
import { DetailPageSkeleton } from "@/components/common/page-skeleton";
import { ErrorState } from "@/components/common/states";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { LoanFormDialog } from "@/features/loans/components/loan-form-dialog";
import { LoansTable } from "@/features/loans/components/loans-table";
import { formatDateTime } from "@/lib/format";
import { useAsset } from "../hooks";
import { AssetFormDialog } from "./asset-form-dialog";
import { AssetStatusBadge } from "./asset-status-badge";
import { DeleteAssetDialog } from "./delete-asset-dialog";

const EMPTY = <span className="text-muted-foreground">-</span>;

export function AssetDetailView({ id }: { id: string }) {
  const router = useRouter();
  const { canManageAssets } = useAuth();
  const { data: asset, isLoading, isError, error, refetch } = useAsset(id);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [loanOpen, setLoanOpen] = useState(false);

  if (isLoading) return <DetailPageSkeleton />;

  if (isError || !asset) {
    return <ErrorState error={error} onRetry={() => refetch()} />;
  }

  return (
    <>
      <PageHeader
        title={
          <span className="flex flex-wrap items-center gap-3">
            {asset.name}
            <CodeBadge code={asset.code} />
          </span>
        }
        description="Detail informasi aset."
        actions={
          canManageAssets && (
            <>
              {asset.status.value === "available" && (
                <Button onClick={() => setLoanOpen(true)}>
                  <HandshakeIcon data-icon="inline-start" />
                  Pinjamkan
                </Button>
              )}
              <Button variant="outline" onClick={() => setEditOpen(true)}>
                <PencilIcon data-icon="inline-start" />
                Ubah
              </Button>
              <Button variant="outline" onClick={() => setDeleteOpen(true)}>
                <Trash2Icon data-icon="inline-start" />
                Hapus
              </Button>
            </>
          )
        }
      />

      <Card>
        <CardContent className="flex flex-col gap-6">
          <DetailList>
            <DetailItem label="Kode aset">{asset.code}</DetailItem>
            <DetailItem label="Kategori">
              {asset.category ? (
                <Link
                  href={`/categories/${asset.category.id}`}
                  className="underline-offset-4 hover:underline"
                >
                  {asset.category.name}
                </Link>
              ) : (
                EMPTY
              )}
            </DetailItem>
            <DetailItem label="Status">
              <AssetStatusBadge status={asset.status} />
            </DetailItem>
            <DetailItem label="Lokasi">{asset.location || EMPTY}</DetailItem>
          </DetailList>

          <DetailList className="md:grid-cols-1">
            <DetailItem label="Deskripsi" className="col-span-2 md:col-span-1">
              {asset.description ? (
                <span className="font-normal whitespace-pre-line">{asset.description}</span>
              ) : (
                EMPTY
              )}
            </DetailItem>
          </DetailList>

          <Separator />

          <DetailList className="md:grid-cols-3">
            <DetailItem label="Ditambahkan oleh">{asset.created_by?.name ?? EMPTY}</DetailItem>
            <DetailItem label="Ditambahkan">{formatDateTime(asset.created_at)}</DetailItem>
            <DetailItem label="Terakhir diubah">{formatDateTime(asset.updated_at)}</DetailItem>
          </DetailList>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Riwayat peminjaman</CardTitle>
          <CardDescription>Seluruh peminjaman aset ini.</CardDescription>
        </CardHeader>
        <CardContent>
          <LoansTable assetId={asset.id} />
        </CardContent>
      </Card>

      {canManageAssets && (
        <>
          <LoanFormDialog open={loanOpen} onOpenChange={setLoanOpen} defaultAssetId={asset.id} />
          <AssetFormDialog open={editOpen} onOpenChange={setEditOpen} asset={asset} />
          <DeleteAssetDialog
            asset={deleteOpen ? asset : null}
            onOpenChange={setDeleteOpen}
            onDeleted={() => router.replace("/assets")}
          />
        </>
      )}
    </>
  );
}
