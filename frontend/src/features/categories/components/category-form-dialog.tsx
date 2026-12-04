"use client";

import { useEffect, useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { TagsIcon } from "lucide-react";
import { toast } from "sonner";
import { FormDialog } from "@/components/form/form-dialog";
import { FormInput } from "@/components/form/form-input";
import { FormTextarea } from "@/components/form/form-textarea";
import { FieldGroup } from "@/components/ui/field";
import { handleFormError } from "@/lib/form";
import { useCreateCategory, useUpdateCategory } from "../hooks";
import {
  CATEGORY_FORM_FIELDS,
  categorySchema,
  categoryToFormValues,
  EMPTY_CATEGORY_FORM,
  toCategoryPayload,
  type CategoryFormValues,
} from "../schema";
import type { Category } from "../types";

type CategoryFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Kosong = mode tambah. */
  category?: Category | null;
};

export function CategoryFormDialog({ open, onOpenChange, category }: CategoryFormDialogProps) {
  const formId = useId();
  const isEdit = Boolean(category);
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: EMPTY_CATEGORY_FORM,
  });

  // Isi ulang form setiap kali dialog dibuka.
  useEffect(() => {
    if (open) {
      form.reset(category ? categoryToFormValues(category) : EMPTY_CATEGORY_FORM);
    }
  }, [open, category, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    const payload = toCategoryPayload(values);
    try {
      const res = category
        ? await updateMutation.mutateAsync({ id: category.id, payload })
        : await createMutation.mutateAsync(payload);
      toast.success(res.message);
      onOpenChange(false);
    } catch (error) {
      handleFormError(error, form.setError, CATEGORY_FORM_FIELDS);
    }
  });

  const isSubmitting = form.formState.isSubmitting;

  return (
    <FormDialog
      icon={TagsIcon}
      open={open}
      onOpenChange={onOpenChange}
      title={isEdit ? "Ubah kategori" : "Tambah kategori"}
      description={
        isEdit ? "Perbarui data kategori aset." : "Lengkapi data kategori aset baru."
      }
      formId={formId}
      isSubmitting={isSubmitting}
      submitLabel={isEdit ? "Simpan perubahan" : "Tambah"}
    >
      <form id={formId} onSubmit={onSubmit} noValidate>
        <FieldGroup>
          <FormInput
            control={form.control}
            name="code"
            label="Kode"
            placeholder="mis. ELK, FURN, KND"
            description="Huruf, angka, - atau _. Otomatis disimpan dalam huruf besar."
            className="[&_input]:uppercase"
            autoComplete="off"
            maxLength={20}
            disabled={isSubmitting}
          />
          <FormInput
            control={form.control}
            name="name"
            label="Nama"
            placeholder="mis. Elektronik"
            autoComplete="off"
            maxLength={100}
            disabled={isSubmitting}
          />
          <FormTextarea
            control={form.control}
            name="description"
            label="Deskripsi"
            placeholder="Keterangan singkat kategori (opsional)"
            maxLength={500}
            rows={3}
            disabled={isSubmitting}
          />
        </FieldGroup>
      </form>
    </FormDialog>
  );
}
