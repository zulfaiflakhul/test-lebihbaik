"use client";

import { useEffect, useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2Icon } from "lucide-react";
import { toast } from "sonner";
import { FormDialog } from "@/components/form/form-dialog";
import { FormInput } from "@/components/form/form-input";
import { FieldGroup } from "@/components/ui/field";
import { handleFormError } from "@/lib/form";
import { useCreateDivision, useUpdateDivision } from "../hooks";
import {
  DIVISION_FORM_FIELDS,
  divisionSchema,
  toDivisionPayload,
  type DivisionFormValues,
} from "../schema";
import type { Division } from "../types";

type DivisionFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Kosong = mode tambah. */
  division?: Division | null;
};

const EMPTY: DivisionFormValues = { code: "", name: "" };

export function DivisionFormDialog({ open, onOpenChange, division }: DivisionFormDialogProps) {
  const formId = useId();
  const isEdit = Boolean(division);
  const createMutation = useCreateDivision();
  const updateMutation = useUpdateDivision();

  const form = useForm<DivisionFormValues>({
    resolver: zodResolver(divisionSchema),
    defaultValues: EMPTY,
  });

  // Isi ulang form setiap kali dialog dibuka.
  useEffect(() => {
    if (open) {
      form.reset(division ? { code: division.code, name: division.name } : EMPTY);
    }
  }, [open, division, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    const payload = toDivisionPayload(values);
    try {
      const res = division
        ? await updateMutation.mutateAsync({ id: division.id, payload })
        : await createMutation.mutateAsync(payload);
      toast.success(res.message);
      onOpenChange(false);
    } catch (error) {
      handleFormError(error, form.setError, DIVISION_FORM_FIELDS);
    }
  });

  const isSubmitting = form.formState.isSubmitting;

  return (
    <FormDialog
      icon={Building2Icon}
      open={open}
      onOpenChange={onOpenChange}
      title={isEdit ? "Ubah divisi" : "Tambah divisi"}
      description={
        isEdit ? "Perbarui kode atau nama divisi." : "Lengkapi data divisi baru."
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
            placeholder="mis. IT, FIN, HR-OPS"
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
            placeholder="mis. Teknologi Informasi"
            autoComplete="off"
            maxLength={100}
            disabled={isSubmitting}
          />
        </FieldGroup>
      </form>
    </FormDialog>
  );
}
