"use client";

import { useEffect, useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PackageIcon } from "lucide-react";
import { toast } from "sonner";
import { FormDialog } from "@/components/form/form-dialog";
import { FormInput } from "@/components/form/form-input";
import { FormSelect } from "@/components/form/form-select";
import { FormTextarea } from "@/components/form/form-textarea";
import { FieldGroup, FieldSeparator } from "@/components/ui/field";
import { useCategoryOptions } from "@/features/categories/hooks";
import { handleFormError } from "@/lib/form";
import { useCreateAsset, useUpdateAsset } from "../hooks";
import {
  ASSET_FORM_FIELDS,
  assetSchema,
  assetToFormValues,
  EMPTY_ASSET_FORM,
  toAssetPayload,
  type AssetFormValues,
} from "../schema";
import { ASSET_STATUS_OPTIONS, type Asset } from "../types";

/** "Dipinjam" hanya berasal dari pencatatan peminjaman, bukan dari form aset. */
const MANUAL_STATUS_OPTIONS = ASSET_STATUS_OPTIONS.filter((option) => option.value !== "borrowed");

type AssetFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Kosong = mode tambah. */
  asset?: Asset | null;
  /** Prefill kategori saat menambah dari halaman detail kategori. */
  defaultCategoryId?: string;
};

export function AssetFormDialog({
  open,
  onOpenChange,
  asset,
  defaultCategoryId,
}: AssetFormDialogProps) {
  const formId = useId();
  const isEdit = Boolean(asset);
  const isBorrowed = asset?.status.value === "borrowed";

  const createMutation = useCreateAsset();
  const updateMutation = useUpdateAsset();
  const categories = useCategoryOptions(open);

  const form = useForm<AssetFormValues>({
    resolver: zodResolver(assetSchema),
    defaultValues: EMPTY_ASSET_FORM,
  });

  // Isi ulang form setiap kali dialog dibuka.
  useEffect(() => {
    if (!open) return;
    form.reset(
      asset
        ? assetToFormValues(asset)
        : { ...EMPTY_ASSET_FORM, category_id: defaultCategoryId ?? "" },
    );
  }, [open, asset, defaultCategoryId, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    const payload = toAssetPayload(values);
    try {
      const res = asset
        ? await updateMutation.mutateAsync({ id: asset.id, payload })
        : await createMutation.mutateAsync(payload);
      toast.success(res.message);
      onOpenChange(false);
    } catch (error) {
      // 409: status aset yang sedang dipinjam tidak dapat diubah → toast.
      handleFormError(error, form.setError, ASSET_FORM_FIELDS);
    }
  });

  const isSubmitting = form.formState.isSubmitting;

  return (
    <FormDialog
      icon={PackageIcon}
      open={open}
      onOpenChange={onOpenChange}
      title={isEdit ? "Ubah aset" : "Tambah aset"}
      description={isEdit ? "Perbarui data aset." : "Daftarkan aset baru ke inventaris."}
      formId={formId}
      isSubmitting={isSubmitting}
      submitLabel={isEdit ? "Simpan perubahan" : "Tambah"}
    >
      <form id={formId} onSubmit={onSubmit} noValidate>
        <FieldGroup>
          <FormInput
            control={form.control}
            name="code"
            label="Kode aset"
            placeholder="mis. LPT-001, INV/2026/001"
            description="Huruf, angka, -, _ atau /. Otomatis disimpan dalam huruf besar."
            className="[&_input]:uppercase"
            autoComplete="off"
            maxLength={50}
            disabled={isSubmitting}
          />
          <FormInput
            control={form.control}
            name="name"
            label="Nama barang"
            placeholder="mis. Laptop Lenovo ThinkPad T14"
            autoComplete="off"
            maxLength={150}
            disabled={isSubmitting}
          />
          <FormSelect
            control={form.control}
            name="category_id"
            label="Kategori"
            options={categories.data ?? []}
            placeholder={categories.isLoading ? "Memuat kategori..." : "Pilih kategori"}
            disabled={isSubmitting || categories.isLoading}
          />

          <FieldSeparator />

          <FormSelect
            control={form.control}
            name="status"
            label="Status"
            options={isBorrowed ? ASSET_STATUS_OPTIONS : MANUAL_STATUS_OPTIONS}
            description={
              isBorrowed
                ? "Status tidak dapat diubah selama aset dalam proses peminjaman."
                : undefined
            }
            disabled={isSubmitting}
          />
          <FormInput
            control={form.control}
            name="location"
            label="Lokasi"
            placeholder="mis. Gudang Lt. 2 (opsional)"
            autoComplete="off"
            maxLength={150}
            disabled={isSubmitting}
          />
          <FormTextarea
            control={form.control}
            name="description"
            label="Deskripsi"
            placeholder="Spesifikasi, nomor seri, atau catatan lain (opsional)"
            maxLength={1000}
            rows={3}
            disabled={isSubmitting}
          />
        </FieldGroup>
      </form>
    </FormDialog>
  );
}
