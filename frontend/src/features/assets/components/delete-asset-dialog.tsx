"use client";

import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { getErrorMessage } from "@/lib/api";
import { useDeleteAsset } from "../hooks";
import type { Asset } from "../types";

type DeleteAssetDialogProps = {
  asset: Asset | null;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
};

export function DeleteAssetDialog({ asset, onOpenChange, onDeleted }: DeleteAssetDialogProps) {
  const mutation = useDeleteAsset();

  const handleConfirm = async () => {
    if (!asset) return;
    try {
      const res = await mutation.mutateAsync(asset.id);
      toast.success(res.message);
      onOpenChange(false);
      onDeleted?.();
    } catch (error) {
      // 409: aset sedang dalam proses peminjaman.
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <ConfirmDialog
      open={Boolean(asset)}
      onOpenChange={onOpenChange}
      title="Hapus aset?"
      description={
        asset && (
          <>
            Aset <span className="font-medium text-foreground">{asset.name}</span> ({asset.code})
            akan dihapus dari daftar. Riwayat peminjamannya tetap tersimpan. Aset yang sedang dalam
            proses peminjaman tidak dapat dihapus.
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
