"use client";

import { useEffect, useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { FormDialog } from "@/components/form/form-dialog";
import { FormSelect } from "@/components/form/form-select";
import { FormTextarea } from "@/components/form/form-textarea";
import { FieldGroup } from "@/components/ui/field";
import { handleFormError } from "@/lib/form";
import { useReturnLoan } from "../hooks";
import {
  EMPTY_RETURN_FORM,
  RETURN_FORM_FIELDS,
  returnSchema,
  toReturnPayload,
  type ReturnFormValues,
} from "../schema";
import { RETURN_CONDITION_OPTIONS, type Loan } from "../types";

type ReturnLoanDialogProps = {
  loan: Loan | null;
  onOpenChange: (open: boolean) => void;
};

export function ReturnLoanDialog({ loan, onOpenChange }: ReturnLoanDialogProps) {
  const formId = useId();
  const returnMutation = useReturnLoan();

  const form = useForm<ReturnFormValues>({
    resolver: zodResolver(returnSchema),
    defaultValues: EMPTY_RETURN_FORM,
  });

  useEffect(() => {
    if (loan) form.reset(EMPTY_RETURN_FORM);
  }, [loan, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    if (!loan) return;
    try {
      const res = await returnMutation.mutateAsync({
        id: loan.id,
        payload: toReturnPayload(values),
      });
      toast.success(res.message);
      onOpenChange(false);
    } catch (error) {
      handleFormError(error, form.setError, RETURN_FORM_FIELDS);
    }
  });

  const isSubmitting = form.formState.isSubmitting;

  return (
    <FormDialog
      open={Boolean(loan)}
      onOpenChange={onOpenChange}
      title="Catat pengembalian"
      description={
        loan && (
          <>
            {loan.asset?.name} ({loan.asset?.code}) dipinjam oleh{" "}
            <span className="font-medium text-foreground">{loan.borrower_name}</span>.
          </>
        )
      }
      formId={formId}
      isSubmitting={isSubmitting}
      submitLabel="Catat pengembalian"
    >
      <form id={formId} onSubmit={onSubmit} noValidate>
        <FieldGroup>
          <FormSelect
            control={form.control}
            name="return_condition"
            label="Kondisi barang"
            options={RETURN_CONDITION_OPTIONS}
            description="Kondisi Rusak mengubah status aset menjadi Rusak."
            disabled={isSubmitting}
          />
          <FormTextarea
            control={form.control}
            name="return_notes"
            label="Catatan"
            placeholder="Wajib diisi bila barang rusak"
            maxLength={1000}
            rows={3}
            disabled={isSubmitting}
          />
        </FieldGroup>
      </form>
    </FormDialog>
  );
}
