"use client";

import { useEffect, useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldAlertIcon, ShieldCheckIcon, Undo2Icon } from "lucide-react";
import { toast } from "sonner";
import { FormDialog } from "@/components/form/form-dialog";
import { FormField } from "@/components/form/form-field";
import { FormTextarea } from "@/components/form/form-textarea";
import { FieldGroup } from "@/components/ui/field";
import { handleFormError } from "@/lib/form";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { describeDue } from "../due";
import { useReturnLoan } from "../hooks";
import { LoanStatusBadge } from "./loan-status-badge";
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
      icon={Undo2Icon}
      open={Boolean(loan)}
      onOpenChange={onOpenChange}
      title="Catat pengembalian"
      description="Periksa kondisi barang sebelum menyimpan."
      formId={formId}
      isSubmitting={isSubmitting}
      submitLabel="Catat pengembalian"
    >
      <form id={formId} onSubmit={onSubmit} noValidate>
        <FieldGroup>
          {loan && <LoanSummary loan={loan} />}
          <FormField
            control={form.control}
            name="return_condition"
            label="Kondisi barang"
            description="Kondisi Rusak mengubah status aset menjadi Rusak."
          >
            {({ field, id }) => (
              <div id={id} role="radiogroup" className="grid gap-2 text-foreground min-[28rem]:grid-cols-2">
                {RETURN_CONDITION_OPTIONS.map((option) => {
                  const active = field.value === option.value;
                  const damaged = option.value === "damaged";
                  const Icon = damaged ? ShieldAlertIcon : ShieldCheckIcon;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      disabled={isSubmitting}
                      onClick={() => field.onChange(option.value)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl border p-3 text-left text-sm transition-colors outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50",
                        active &&
                          (damaged
                            ? "border-destructive/50 bg-destructive/5 hover:bg-destructive/10"
                            : "border-emerald-500/50 bg-emerald-500/5 hover:bg-emerald-500/10"),
                      )}
                    >
                      <Icon
                        className={cn(
                          "size-5 shrink-0",
                          active
                            ? damaged
                              ? "text-destructive"
                              : "text-emerald-600 dark:text-emerald-400"
                            : "text-muted-foreground",
                        )}
                      />
                      <span className="flex flex-col">
                        <span className="font-medium">{option.label}</span>
                        <span className="text-xs text-muted-foreground">
                          {damaged ? "Aset ditandai Rusak" : "Aset kembali Tersedia"}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </FormField>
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

function LoanSummary({ loan }: { loan: Loan }) {
  const due = describeDue(loan.due_date);
  return (
    <div
      className={cn(
        "rounded-xl border bg-muted/30 p-3",
        loan.is_overdue && "border-destructive/40 bg-destructive/5",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="font-medium break-words">{loan.asset?.name ?? "-"}</span>
          <span className="font-mono text-xs break-all text-muted-foreground">
            {loan.asset?.code} · {loan.loan_number}
          </span>
        </div>
        <LoanStatusBadge loan={loan} />
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
        <SummaryItem label="Peminjam">{loan.borrower_name}</SummaryItem>
        <SummaryItem label="Divisi">{loan.division.name}</SummaryItem>
        <SummaryItem label="Dipinjam">{formatDate(loan.loan_date)}</SummaryItem>
        <SummaryItem label="Jatuh tempo">
          <span className={cn(due.overdue && "text-destructive")}>
            {formatDate(loan.due_date)}
          </span>
        </SummaryItem>
        {loan.purpose && (
          <SummaryItem label="Keperluan" className="col-span-2">
            {loan.purpose}
          </SummaryItem>
        )}
      </dl>
    </div>
  );
}

function SummaryItem({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col", className)}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-medium break-words">{children}</dd>
    </div>
  );
}
