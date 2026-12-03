"use client";

import { InboxIcon, RefreshCwIcon, SearchXIcon, ShieldAlertIcon, TriangleAlertIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { getErrorMessage, isApiError } from "@/lib/api";
import { cn } from "@/lib/utils";

type StateProps = {
  title: string;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
};

/** Pesan kosong/umum dengan ikon, judul, deskripsi, dan aksi opsional. */
export function EmptyState({ title, description, icon, action, className }: StateProps) {
  return (
    <Empty className={cn("py-10", className)}>
      <EmptyHeader>
        <EmptyMedia variant="icon">{icon ?? <InboxIcon />}</EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        {description && <EmptyDescription>{description}</EmptyDescription>}
      </EmptyHeader>
      {action && <EmptyContent>{action}</EmptyContent>}
    </Empty>
  );
}

/** State kosong untuk tabel; membedakan "belum ada data" dan "filter tanpa hasil". */
export function TableEmptyState({
  entity,
  filtered,
  onReset,
  action,
}: {
  /** Nama data, mis. "divisi". */
  entity: string;
  filtered: boolean;
  onReset?: () => void;
  action?: React.ReactNode;
}) {
  return filtered ? (
    <EmptyState
      icon={<SearchXIcon />}
      title={`Tidak ada ${entity} yang cocok`}
      description="Coba ubah kata kunci atau filter pencarian."
      action={
        onReset && (
          <Button variant="outline" size="sm" onClick={onReset}>
            Reset filter
          </Button>
        )
      }
    />
  ) : (
    <EmptyState title={`Belum ada ${entity}`} action={action} />
  );
}

/** Tampilan saat request gagal; 403 ditampilkan sebagai akses ditolak. */
export function ErrorState({
  error,
  onRetry,
  className,
}: {
  error: unknown;
  onRetry?: () => void;
  className?: string;
}) {
  const forbidden = isApiError(error) && error.status === 403;
  const notFound = isApiError(error) && error.status === 404;

  return (
    <EmptyState
      className={cn("rounded-lg border bg-background", className)}
      icon={forbidden ? <ShieldAlertIcon /> : <TriangleAlertIcon />}
      title={
        forbidden ? "Akses ditolak" : notFound ? "Data tidak ditemukan" : "Gagal memuat data"
      }
      description={getErrorMessage(error)}
      action={
        onRetry &&
        !forbidden &&
        !notFound && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RefreshCwIcon data-icon="inline-start" />
            Coba lagi
          </Button>
        )
      }
    />
  );
}

/** Untuk halaman yang role pengguna tidak berhak membukanya. */
export function ForbiddenState() {
  return (
    <EmptyState
      className="rounded-lg border bg-background"
      icon={<ShieldAlertIcon />}
      title="Akses ditolak"
      description="Anda tidak memiliki akses ke halaman ini."
    />
  );
}
