"use client";

import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { getErrorMessage } from "@/lib/api";
import { useDeleteUser } from "../hooks";
import type { User } from "../types";

type DeleteUserDialogProps = {
  user: User | null;
  onOpenChange: (open: boolean) => void;
};

export function DeleteUserDialog({ user, onOpenChange }: DeleteUserDialogProps) {
  const mutation = useDeleteUser();

  const handleConfirm = async () => {
    if (!user) return;
    try {
      const res = await mutation.mutateAsync(user.id);
      toast.success(res.message);
      onOpenChange(false);
    } catch (error) {
      // 409: punya riwayat aset/peminjaman → sarankan nonaktifkan.
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <ConfirmDialog
      open={Boolean(user)}
      onOpenChange={onOpenChange}
      title="Hapus pengguna?"
      description={
        user && (
          <>
            Akun <span className="font-medium text-foreground">{user.name}</span> ({user.email})
            akan dihapus permanen. Pengguna yang memiliki riwayat aset atau peminjaman tidak dapat
            dihapus — nonaktifkan akunnya sebagai gantinya.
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
