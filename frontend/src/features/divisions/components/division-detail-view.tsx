"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PencilIcon, Trash2Icon } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { ErrorState } from "@/components/common/states";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { UsersTable } from "@/features/users/components/users-table";
import { formatDateTime, formatNumber } from "@/lib/format";
import { useDivision } from "../hooks";
import { DeleteDivisionDialog } from "./delete-division-dialog";
import { DivisionFormDialog } from "./division-form-dialog";

function DetailItem({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium">{children}</dd>
    </div>
  );
}

export function DivisionDetailView({ id }: { id: string }) {
  const router = useRouter();
  const { isAdmin } = useAuth();
  const { data: division, isLoading, isError, error, refetch } = useDivision(id);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
    );
  }

  if (isError || !division) {
    return <ErrorState error={error} onRetry={() => refetch()} />;
  }

  return (
    <>
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            {division.name}
            <Badge variant="outline" className="font-mono">
              {division.code}
            </Badge>
          </span>
        }
        description="Detail divisi dan pengguna di dalamnya."
        actions={
          isAdmin && (
            <>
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
        <CardContent>
          <dl className="grid grid-cols-2 gap-6 md:grid-cols-4">
            <DetailItem label="Kode">{division.code}</DetailItem>
            <DetailItem label="Jumlah pengguna">
              {formatNumber(division.users_count ?? 0)}
            </DetailItem>
            <DetailItem label="Dibuat">{formatDateTime(division.created_at)}</DetailItem>
            <DetailItem label="Terakhir diubah">{formatDateTime(division.updated_at)}</DetailItem>
          </dl>
        </CardContent>
      </Card>

      {/* Daftar pengguna hanya untuk admin (UserPolicy::viewAny). */}
      {isAdmin && (
        <Card>
          <CardHeader>
            <CardTitle>Pengguna</CardTitle>
            <CardDescription>Pengguna yang terdaftar di divisi ini.</CardDescription>
          </CardHeader>
          <CardContent>
            <UsersTable divisionId={division.id} />
          </CardContent>
        </Card>
      )}

      {isAdmin && (
        <>
          <DivisionFormDialog open={editOpen} onOpenChange={setEditOpen} division={division} />
          <DeleteDivisionDialog
            division={deleteOpen ? division : null}
            onOpenChange={setDeleteOpen}
            onDeleted={() => router.replace("/divisions")}
          />
        </>
      )}
    </>
  );
}
