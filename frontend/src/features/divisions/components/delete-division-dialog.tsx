"use client";

import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { getErrorMessage } from "@/lib/api";
import { useDeleteDivision } from "../hooks";
import type { Division } from "../types";

type DeleteDivisionDialogProps = {
  division: Division | null;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
};

export function DeleteDivisionDialog({
  division,
  onOpenChange,
  onDeleted,
}: DeleteDivisionDialogProps) {
  const mutation = useDeleteDivision();

  const handleConfirm = async () => {
    if (!division) return;
    try {
      const res = await mutation.mutateAsync(division.id);
      toast.success(res.message);
      onOpenChange(false);
      onDeleted?.();
    } catch (error) {
      // 409: masih punya pengguna / riwayat peminjaman.
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <ConfirmDialog
      open={Boolean(division)}
      onOpenChange={onOpenChange}
      title="Hapus divisi?"
      description={
        division && (
          <>
            Divisi <span className="font-medium text-foreground">{division.name}</span> (
            {division.code}) akan dihapus. Divisi yang masih memiliki pengguna atau riwayat
            peminjaman tidak dapat dihapus.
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
