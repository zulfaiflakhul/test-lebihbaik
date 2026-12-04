"use client";

import type { LucideIcon } from "lucide-react";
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
  /** Ikon di samping judul. */
  icon?: LucideIcon;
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
  icon: Icon,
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
        <DialogHeader className="flex-row items-start gap-3">
          {Icon && (
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon className="size-5" />
            </span>
          )}
          <div className="flex min-w-0 flex-col gap-1.5 pr-6">
            <DialogTitle className="text-base">{title}</DialogTitle>
            {description && <DialogDescription>{description}</DialogDescription>}
          </div>
        </DialogHeader>
        <div className="-mx-4 max-h-[min(65dvh,calc(100dvh-14rem))] overflow-y-auto px-4 py-1">{children}</div>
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
