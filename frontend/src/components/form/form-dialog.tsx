"use client";

import { LoadingButton } from "@/components/common/loading-button";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type FormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** id elemen <form> di dalam children; tombol submit terhubung lewat atribut form. */
  formId: string;
  submitLabel?: string;
  isSubmitting?: boolean;
  /** Nonaktifkan submit, mis. saat data awal belum dimuat. */
  submitDisabled?: boolean;
  children: React.ReactNode;
  className?: string;
};

/**
 * Kerangka dialog untuk form tambah/ubah.
 * Form di dalamnya cukup <form id={formId} onSubmit={...}>.
 * Dialog tidak bisa ditutup selama submit berlangsung.
 */
export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  formId,
  submitLabel = "Simpan",
  isSubmitting = false,
  submitDisabled = false,
  children,
  className,
}: FormDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!isSubmitting) onOpenChange(next);
      }}
    >
      <DialogContent className={className ?? "sm:max-w-lg"}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <div className="-mx-4 max-h-[65vh] overflow-y-auto px-4 py-1">{children}</div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Batal
          </Button>
          <LoadingButton
            type="submit"
            form={formId}
            loading={isSubmitting}
            disabled={submitDisabled}
            loadingText="Menyimpan..."
          >
            {submitLabel}
          </LoadingButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
