"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { HandshakeIcon } from "lucide-react";
import { toast } from "sonner";
import { FormCombobox, type ComboboxOption } from "@/components/form/form-combobox";
import { FormDialog } from "@/components/form/form-dialog";
import { FormField } from "@/components/form/form-field";
import { FormInput } from "@/components/form/form-input";
import { FormSelect } from "@/components/form/form-select";
import { FormSwitch } from "@/components/form/form-switch";
import { FormTextarea } from "@/components/form/form-textarea";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { AssetPicker } from "@/features/assets/components/asset-picker";
import { useDivisionOptions } from "@/features/divisions/hooks";
import { handleFormError } from "@/lib/form";
import { addDays, toDateInputValue } from "@/lib/format";
import { useBorrowers, useCreateLoan } from "../hooks";
import {
  emptyLoanForm,
  LOAN_FORM_FIELDS,
  loanSchema,
  toLoanPayload,
  type LoanFormValues,
} from "../schema";

const DUE_PRESETS = [3, 7, 14, 30] as const;

type LoanFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultAssetId?: string;
};

export function LoanFormDialog({ open, onOpenChange, defaultAssetId }: LoanFormDialogProps) {
  const formId = useId();
  const createMutation = useCreateLoan();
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

  const setDueIn = (days: number) => {
    const start = form.getValues("loan_date");
    const base = /^\d{4}-\d{2}-\d{2}$/.test(start) ? new Date(`${start}T00:00:00`) : new Date();
    form.setValue("due_date", toDateInputValue(addDays(base, days)), {
      shouldValidate: true,
      shouldDirty: true,
    });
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

  return (
    <FormDialog
      icon={HandshakeIcon}
      open={open}
      onOpenChange={onOpenChange}
      title="Catat peminjaman"
      description="Status aset otomatis menjadi Dipinjam setelah disimpan."
      formId={formId}
      isSubmitting={isSubmitting}
      className="sm:max-w-2xl"
      submitLabel="Catat peminjaman"
    >
      <form id={formId} onSubmit={onSubmit} noValidate>
        <FieldGroup>
          <FormField
            control={form.control}
            name="asset_id"
            label="Aset"
            description="Klik baris untuk memilih aset berstatus Tersedia."
          >
            {({ field, id, invalid }) => (
              <AssetPicker
                id={id}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                invalid={invalid}
                disabled={isSubmitting}
              />
            )}
          </FormField>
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
          <div className="-mt-2 flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted-foreground">Lama pinjam:</span>
            {DUE_PRESETS.map((days) => (
              <Button
                key={days}
                type="button"
                variant="outline"
                size="xs"
                disabled={isSubmitting}
                onClick={() => setDueIn(days)}
              >
                {days} hari
              </Button>
            ))}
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
