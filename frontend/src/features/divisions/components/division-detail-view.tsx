"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2Icon,
  CalendarPlusIcon,
  HandshakeIcon,
  PencilIcon,
  Trash2Icon,
  UsersIcon,
} from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { CodeBadge } from "@/components/common/code-badge";
import { DetailHero, HeroMeta } from "@/components/common/detail-hero";
import { StatStrip } from "@/components/common/stat-strip";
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
import { UsersTable } from "@/features/users/components/users-table";
import { formatDate } from "@/lib/format";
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

  const activeLoans = division.active_loans_count ?? 0;

  return (
    <>
      <DetailHero
        icon={Building2Icon}
        title={division.name}
        badges={<CodeBadge code={division.code} />}
        description="Anggota divisi dan peminjaman aset yang sedang berjalan."
        meta={
          <>
            <HeroMeta icon={CalendarPlusIcon}>Dibuat {formatDate(division.created_at)}</HeroMeta>
            <HeroMeta icon={PencilIcon}>Diubah {formatDate(division.updated_at)}</HeroMeta>
          </>
        }
        actions={
          <>
            <Button variant="outline" render={<Link href={`/loans?division_id=${division.id}`} />} nativeButton={false}>
              <HandshakeIcon data-icon="inline-start" />
              Peminjaman divisi
            </Button>
            {isAdmin && (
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
            )}
          </>
        }
      />

      <StatStrip
        items={[
          { label: "Pengguna", value: division.users_count ?? 0, icon: UsersIcon, tone: "blue" },
          {
            label: "Aset sedang dipinjam",
            value: activeLoans,
            icon: HandshakeIcon,
            tone: activeLoans > 0 ? "amber" : "neutral",
            href: `/loans?status=borrowed&division_id=${division.id}`,
          },
        ]}
        className="lg:grid-cols-2"
      />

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
