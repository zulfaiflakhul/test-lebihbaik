"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PencilIcon, Trash2Icon } from "lucide-react";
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
import { UsersTable } from "@/features/users/components/users-table";
import { formatDateTime, formatNumber } from "@/lib/format";
import { useDivision } from "../hooks";
import { DeleteDivisionDialog } from "./delete-division-dialog";
import { DivisionFormDialog } from "./division-form-dialog";

export function DivisionDetailView({ id }: { id: string }) {
  const router = useRouter();
  const { isAdmin } = useAuth();
  const { data: division, isLoading, isError, error, refetch } = useDivision(id);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  if (isLoading) {
    return <DetailPageSkeleton />;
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
            <CodeBadge code={division.code} />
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
          <DetailList>
            <DetailItem label="Kode">{division.code}</DetailItem>
            <DetailItem label="Jumlah pengguna">
              {formatNumber(division.users_count ?? 0)}
            </DetailItem>
            <DetailItem label="Dibuat">{formatDateTime(division.created_at)}</DetailItem>
            <DetailItem label="Terakhir diubah">{formatDateTime(division.updated_at)}</DetailItem>
          </DetailList>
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
