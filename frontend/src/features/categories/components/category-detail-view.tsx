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
import { AssetsTable } from "@/features/assets/components/assets-table";
import { formatDateTime, formatNumber } from "@/lib/format";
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

  return (
    <>
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            {category.name}
            <CodeBadge code={category.code} />
          </span>
        }
        description="Detail kategori dan aset di dalamnya."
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

      <Card>
        <CardContent className="flex flex-col gap-6">
          <DetailList>
            <DetailItem label="Kode">{category.code}</DetailItem>
            <DetailItem label="Jumlah aset">{formatNumber(category.assets_count ?? 0)}</DetailItem>
            <DetailItem label="Dibuat">{formatDateTime(category.created_at)}</DetailItem>
            <DetailItem label="Terakhir diubah">{formatDateTime(category.updated_at)}</DetailItem>
          </DetailList>
          <DetailList className="md:grid-cols-1">
            <DetailItem label="Deskripsi" className="col-span-2 md:col-span-1">
              {category.description || <span className="text-muted-foreground">-</span>}
            </DetailItem>
          </DetailList>
        </CardContent>
      </Card>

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
