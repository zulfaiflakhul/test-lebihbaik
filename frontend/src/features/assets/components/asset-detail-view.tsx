"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarcodeIcon,
  CalendarPlusIcon,
  CircleDotIcon,
  HandshakeIcon,
  HistoryIcon,
  MapPinIcon,
  PackageIcon,
  PencilIcon,
  TagIcon,
  Trash2Icon,
  UserIcon,
  WrenchIcon,
} from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { CodeBadge } from "@/components/common/code-badge";
import { DetailHero, HeroMeta } from "@/components/common/detail-hero";
import { InfoRow, InfoRows } from "@/components/common/detail-list";
import { DetailPageSkeleton } from "@/components/common/page-skeleton";
import { ErrorState } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AssetAuditHistory } from "@/features/audit-logs/components/asset-audit-history";
import { LoanFormDialog } from "@/features/loans/components/loan-form-dialog";
import { LoansTable } from "@/features/loans/components/loans-table";
import { formatDate, formatDateTime } from "@/lib/format";
import { useAsset } from "../hooks";
import { ActiveLoanCard } from "./active-loan-card";
import { AssetFormDialog } from "./asset-form-dialog";
import { AssetQrCard } from "./asset-qr-card";
import { AssetStatusBadge } from "./asset-status-badge";
import { DeleteAssetDialog } from "./delete-asset-dialog";

const EMPTY = <span className="text-muted-foreground">-</span>;

const STATUS_ACCENT = {
  available: "bg-emerald-500/10 text-emerald-600 ring-emerald-500/20 dark:text-emerald-400",
  borrowed: "bg-amber-500/10 text-amber-600 ring-amber-500/20 dark:text-amber-400",
  damaged: "bg-red-500/10 text-red-600 ring-red-500/20 dark:text-red-400",
} as const;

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

  const accent = STATUS_ACCENT[asset.status.value];

  return (
    <>
      <DetailHero
        icon={PackageIcon}
        accent={accent}
        title={asset.name}
        badges={
          <>
            <CodeBadge code={asset.code} />
            <AssetStatusBadge status={asset.status} />
          </>
        }
        meta={
          <>
            {asset.category && (
              <HeroMeta icon={TagIcon}>
                <Link
                  href={`/categories/${asset.category.id}`}
                  className="underline-offset-4 hover:underline"
                >
                  {asset.category.name}
                </Link>
              </HeroMeta>
            )}
            {asset.location && <HeroMeta icon={MapPinIcon}>{asset.location}</HeroMeta>}
            <HeroMeta icon={CalendarPlusIcon}>Ditambahkan {formatDate(asset.created_at)}</HeroMeta>
          </>
        }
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

      {asset.active_loan && <ActiveLoanCard loan={asset.active_loan} />}

      {asset.status.value === "damaged" && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/5 p-4 text-sm"
        >
          <WrenchIcon className="mt-0.5 size-5 shrink-0 text-red-600 dark:text-red-400" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <span>
              <span className="font-semibold text-red-700 dark:text-red-300">Aset ini rusak</span>{" "}
              <span className="text-muted-foreground">
                dan tidak bisa dipinjam sampai statusnya diubah menjadi Tersedia.
              </span>
            </span>
            {asset.damage ? (
              <div className="flex flex-col gap-1 rounded-lg border border-red-500/20 bg-background/60 p-3">
                <span className="text-xs font-medium text-muted-foreground">Catatan kerusakan</span>
                <p className="font-medium break-words whitespace-pre-line">
                  {asset.damage.notes || "Tidak ada catatan."}
                </p>
                <span className="text-xs text-muted-foreground">
                  Dilaporkan saat pengembalian oleh {asset.damage.reported_by} ·{" "}
                  {formatDateTime(asset.damage.reported_at)} ·{" "}
                  <Link
                    href={`/loans/${asset.damage.loan_id}`}
                    className="font-medium text-foreground underline-offset-4 hover:underline"
                  >
                    {asset.damage.loan_number}
                  </Link>
                </span>
              </div>
            ) : (
              <span className="text-xs text-muted-foreground">
                Belum ada catatan kerusakan dari pengembalian.
              </span>
            )}
          </div>
        </div>
      )}

      <div className="grid items-start gap-4 xl:grid-cols-3">
        <Tabs defaultValue="loans" className="xl:col-span-2">
          <TabsList variant="line">
            <TabsTrigger value="loans">
              <HandshakeIcon />
              <span className="sm:hidden">Peminjaman</span>
              <span className="hidden sm:inline">Riwayat peminjaman</span>
            </TabsTrigger>
            {canManageAssets && (
              <TabsTrigger value="audit">
                <HistoryIcon />
                <span className="sm:hidden">Perubahan</span>
                <span className="hidden sm:inline">Riwayat perubahan</span>
              </TabsTrigger>
            )}
          </TabsList>
          <TabsContent value="loans">
            <Card>
              <CardHeader>
                <CardTitle>Riwayat peminjaman</CardTitle>
                <CardDescription>Seluruh peminjaman aset ini, terbaru di atas.</CardDescription>
              </CardHeader>
              <CardContent>
                <LoansTable assetId={asset.id} />
              </CardContent>
            </Card>
          </TabsContent>
          {canManageAssets && (
            <TabsContent value="audit">
              <Card>
                <CardHeader>
                  <CardTitle>Riwayat perubahan</CardTitle>
                  <CardDescription>
                    Perubahan data, status, serta siapa yang meminjam dan mengembalikan aset ini.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <AssetAuditHistory assetId={asset.id} />
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>

        <div className="flex flex-col gap-4">
          <AssetQrCard asset={asset} />

          <Card>
            <CardHeader>
              <CardTitle>Informasi aset</CardTitle>
            </CardHeader>
            <CardContent>
              <InfoRows>
                <InfoRow label="Kode aset" icon={BarcodeIcon}>
                  <span className="font-mono">{asset.code}</span>
                </InfoRow>
                <InfoRow label="Kategori" icon={TagIcon}>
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
                </InfoRow>
                <InfoRow label="Status" icon={CircleDotIcon}>
                  <AssetStatusBadge status={asset.status} />
                </InfoRow>
                <InfoRow label="Lokasi" icon={MapPinIcon}>
                  {asset.location || EMPTY}
                </InfoRow>
              </InfoRows>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Deskripsi</CardTitle>
            </CardHeader>
            <CardContent>
              {asset.description ? (
                <p className="text-sm whitespace-pre-line">{asset.description}</p>
              ) : (
                <p className="text-sm text-muted-foreground">Belum ada deskripsi.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Jejak data</CardTitle>
            </CardHeader>
            <CardContent>
              <InfoRows>
                <InfoRow label="Ditambahkan oleh" icon={UserIcon}>
                  {asset.created_by?.name ?? EMPTY}
                </InfoRow>
                <InfoRow label="Ditambahkan" icon={CalendarPlusIcon}>
                  {formatDateTime(asset.created_at)}
                </InfoRow>
                <InfoRow label="Terakhir diubah" icon={PencilIcon}>
                  {formatDateTime(asset.updated_at)}
                </InfoRow>
              </InfoRows>
            </CardContent>
          </Card>
        </div>
      </div>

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
