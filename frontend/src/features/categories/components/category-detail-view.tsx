"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarPlusIcon,
  CircleCheckIcon,
  HandshakeIcon,
  PackageIcon,
  PencilIcon,
  TagsIcon,
  Trash2Icon,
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
import { AssetsTable } from "@/features/assets/components/assets-table";
import { formatDate } from "@/lib/format";
import { useCategory } from "../hooks";
import { CategoryFormDialog } from "./category-form-dialog";
import { DeleteCategoryDialog } from "./delete-category-dialog";

export function CategoryDetailView({ id }: { id: string }) {
  const router = useRouter();
  const { canManageAssets } = useAuth();
  const { data: category, isLoading, isError, error, refetch } = useCategory(id);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  if (isLoading) return <DetailPageSkeleton />;

  if (isError || !category) {
    return <ErrorState error={error} onRetry={() => refetch()} />;
  }

  const hasAssets = (category.assets_count ?? 0) > 0;

  const total = category.assets_count ?? 0;
  const available = category.available_assets_count ?? 0;

  return (
    <>
      <DetailHero
        icon={TagsIcon}
        title={category.name}
        badges={<CodeBadge code={category.code} />}
        description={category.description || "Belum ada deskripsi kategori."}
        meta={
          <>
            <HeroMeta icon={CalendarPlusIcon}>Dibuat {formatDate(category.created_at)}</HeroMeta>
            <HeroMeta icon={PencilIcon}>Diubah {formatDate(category.updated_at)}</HeroMeta>
          </>
        }
        actions={
          canManageAssets && (
            <>
              <Button variant="outline" onClick={() => setEditOpen(true)}>
                <PencilIcon data-icon="inline-start" />
                Ubah
              </Button>
              <Button
                variant="outline"
                onClick={() => setDeleteOpen(true)}
                disabled={hasAssets}
                title={
                  hasAssets ? "Kategori yang masih memiliki aset tidak dapat dihapus." : undefined
                }
              >
                <Trash2Icon data-icon="inline-start" />
                Hapus
              </Button>
            </>
          )
        }
      />

      <StatStrip
        items={[
          { label: "Total aset", value: total, icon: PackageIcon, tone: "blue" },
          { label: "Tersedia", value: available, icon: CircleCheckIcon, tone: "emerald" },
          {
            label: "Tidak tersedia",
            value: Math.max(total - available, 0),
            icon: HandshakeIcon,
            tone: "amber",
          },
        ]}
        className="lg:grid-cols-3"
      />

      <Card>
        <CardHeader>
          <CardTitle>Aset</CardTitle>
          <CardDescription>Aset yang termasuk dalam kategori ini.</CardDescription>
        </CardHeader>
        <CardContent>
          <AssetsTable categoryId={category.id} />
        </CardContent>
      </Card>

      {canManageAssets && (
        <>
          <CategoryFormDialog open={editOpen} onOpenChange={setEditOpen} category={category} />
          <DeleteCategoryDialog
            category={deleteOpen ? category : null}
            onOpenChange={setDeleteOpen}
            onDeleted={() => router.replace("/categories")}
          />
        </>
      )}
    </>
  );
}
