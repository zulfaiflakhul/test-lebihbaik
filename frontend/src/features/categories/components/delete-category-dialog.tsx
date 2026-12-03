"use client";

import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { getErrorMessage } from "@/lib/api";
import { useDeleteCategory } from "../hooks";
import type { Category } from "../types";

type DeleteCategoryDialogProps = {
  category: Category | null;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
};

export function DeleteCategoryDialog({
  category,
  onOpenChange,
  onDeleted,
}: DeleteCategoryDialogProps) {
  const mutation = useDeleteCategory();

  const handleConfirm = async () => {
    if (!category) return;
    try {
      const res = await mutation.mutateAsync(category.id);
      toast.success(res.message);
      onOpenChange(false);
      onDeleted?.();
    } catch (error) {
      // 409: kategori masih memiliki aset (termasuk yang sudah dihapus).
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <ConfirmDialog
      open={Boolean(category)}
      onOpenChange={onOpenChange}
      title="Hapus kategori?"
      description={
        category && (
          <>
            Kategori <span className="font-medium text-foreground">{category.name}</span> (
            {category.code}) akan dihapus permanen. Kategori yang pernah dipakai oleh aset tidak
            dapat dihapus.
          </>
        )
      }
      confirmLabel="Hapus"
      destructive
      loading={mutation.isPending}
      onConfirm={handleConfirm}
    />
  );
}
