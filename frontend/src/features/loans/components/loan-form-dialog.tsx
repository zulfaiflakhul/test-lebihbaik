"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { FormCombobox, type ComboboxOption } from "@/components/form/form-combobox";
import { FormDialog } from "@/components/form/form-dialog";
import { FormInput } from "@/components/form/form-input";
import { FormSelect } from "@/components/form/form-select";
import { FormSwitch } from "@/components/form/form-switch";
import { FormTextarea } from "@/components/form/form-textarea";
import { FieldGroup } from "@/components/ui/field";
import { useAvailableAssetOptions } from "@/features/assets/hooks";
import { useDivisionOptions } from "@/features/divisions/hooks";
import { handleFormError } from "@/lib/form";
import { useBorrowers, useCreateLoan } from "../hooks";
import {
  emptyLoanForm,
  LOAN_FORM_FIELDS,
  loanSchema,
  toLoanPayload,
  type LoanFormValues,
} from "../schema";

type LoanFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultAssetId?: string;
};

export function LoanFormDialog({ open, onOpenChange, defaultAssetId }: LoanFormDialogProps) {
  const formId = useId();
  const createMutation = useCreateLoan();
  const assets = useAvailableAssetOptions(open);
  const divisions = useDivisionOptions(open);
  const [borrowerSearch, setBorrowerSearch] = useState("");
  const borrowers = useBorrowers(borrowerSearch, open);

  const form = useForm<LoanFormValues>({
    resolver: zodResolver(loanSchema),
    defaultValues: emptyLoanForm(),
  });

  useEffect(() => {
    if (open) form.reset(emptyLoanForm(defaultAssetId));
  }, [open, defaultAssetId, form]);

  const isGuest = useWatch({ control: form.control, name: "is_guest" });

  const borrowerOptions = useMemo<ComboboxOption[]>(
    () =>
      borrowers.data?.items.map((borrower) => ({
        value: borrower.id,
        label: borrower.name,
        description: borrower.division?.name,
      })) ?? [],
    [borrowers.data],
  );

  const fillDivisionFromBorrower = (borrowerId: string) => {
    const divisionId = borrowers.data?.items.find((borrower) => borrower.id === borrowerId)
      ?.division?.id;
    if (divisionId) form.setValue("division_id", divisionId, { shouldValidate: true });
  };

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      const res = await createMutation.mutateAsync(toLoanPayload(values));
      toast.success(res.message);
      onOpenChange(false);
    } catch (error) {
      handleFormError(error, form.setError, LOAN_FORM_FIELDS);
    }
  });

  const isSubmitting = form.formState.isSubmitting;
  const noAssetAvailable = !assets.isLoading && (assets.data?.length ?? 0) === 0;

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Catat peminjaman"
      description="Status aset otomatis menjadi Dipinjam setelah disimpan."
      formId={formId}
      isSubmitting={isSubmitting}
      submitDisabled={noAssetAvailable}
      submitLabel="Catat peminjaman"
    >
      <form id={formId} onSubmit={onSubmit} noValidate>
        <FieldGroup>
          <FormSelect
            control={form.control}
            name="asset_id"
            label="Aset"
            options={assets.data ?? []}
            placeholder={assets.isLoading ? "Memuat aset..." : "Pilih aset tersedia"}
            description={noAssetAvailable ? "Tidak ada aset yang berstatus Tersedia." : undefined}
            disabled={isSubmitting || assets.isLoading}
          />
          {isGuest ? (
            <FormInput
              control={form.control}
              name="borrower_name"
              label="Nama peminjam"
              placeholder="Nama lengkap peminjam"
              autoComplete="off"
              maxLength={100}
              disabled={isSubmitting}
            />
          ) : (
            <FormCombobox
              control={form.control}
              name="borrower_id"
              label="Peminjam"
              options={borrowerOptions}
              onSearch={setBorrowerSearch}
              onSelect={fillDivisionFromBorrower}
              loading={borrowers.isFetching}
              placeholder="Cari nama pengguna..."
              emptyText="Pengguna tidak ditemukan."
              disabled={isSubmitting}
            />
          )}
          <FormSwitch
            control={form.control}
            name="is_guest"
            label="Peminjam bukan pengguna terdaftar"
            description="Aktifkan untuk tamu atau karyawan yang belum punya akun."
            disabled={isSubmitting}
          />
          <FormSelect
            control={form.control}
            name="division_id"
            label="Divisi"
            options={divisions.data ?? []}
            placeholder={divisions.isLoading ? "Memuat divisi..." : "Pilih divisi"}
            disabled={isSubmitting || divisions.isLoading}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
              control={form.control}
              name="loan_date"
              label="Tanggal pinjam"
              type="date"
              disabled={isSubmitting}
            />
            <FormInput
              control={form.control}
              name="due_date"
              label="Jatuh tempo"
              type="date"
              disabled={isSubmitting}
            />
          </div>
          <FormTextarea
            control={form.control}
            name="purpose"
            label="Keperluan"
            placeholder="Untuk apa aset dipinjam (opsional)"
            maxLength={500}
            rows={3}
            disabled={isSubmitting}
          />
        </FieldGroup>
      </form>
    </FormDialog>
  );
}
