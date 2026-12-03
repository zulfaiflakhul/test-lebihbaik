import { z } from "zod";
import { addDays, toDateInputValue } from "@/lib/format";
import {
  RETURN_CONDITIONS,
  type LoanPayload,
  type ReturnPayload,
} from "./types";

const DEFAULT_LOAN_DAYS = 7;

export const loanSchema = z
  .object({
    asset_id: z.string().min(1, "Aset wajib dipilih."),
    is_guest: z.boolean(),
    borrower_id: z.string(),
    borrower_name: z.string().trim().max(100, "Nama peminjam maksimal 100 karakter."),
    division_id: z.string().min(1, "Divisi wajib dipilih."),
    loan_date: z.string().min(1, "Tanggal pinjam wajib diisi."),
    due_date: z.string().min(1, "Tanggal jatuh tempo wajib diisi."),
    purpose: z.string().trim().max(500, "Keperluan maksimal 500 karakter."),
  })
  .superRefine((values, ctx) => {
    if (values.is_guest && !values.borrower_name) {
      ctx.addIssue({
        code: "custom",
        path: ["borrower_name"],
        message: "Nama peminjam wajib diisi.",
      });
    }
    if (!values.is_guest && !values.borrower_id) {
      ctx.addIssue({
        code: "custom",
        path: ["borrower_id"],
        message: "Peminjam wajib dipilih.",
      });
    }
    if (values.loan_date && values.loan_date > toDateInputValue()) {
      ctx.addIssue({
        code: "custom",
        path: ["loan_date"],
        message: "Tanggal pinjam tidak boleh melebihi hari ini.",
      });
    }
    if (values.loan_date && values.due_date && values.due_date < values.loan_date) {
      ctx.addIssue({
        code: "custom",
        path: ["due_date"],
        message: "Tanggal jatuh tempo tidak boleh sebelum tanggal pinjam.",
      });
    }
  });

export type LoanFormValues = z.infer<typeof loanSchema>;

export const LOAN_FORM_FIELDS = [
  "asset_id",
  "borrower_id",
  "borrower_name",
  "division_id",
  "loan_date",
  "due_date",
  "purpose",
] as const;

export function emptyLoanForm(assetId = ""): LoanFormValues {
  const today = new Date();
  return {
    asset_id: assetId,
    is_guest: false,
    borrower_id: "",
    borrower_name: "",
    division_id: "",
    loan_date: toDateInputValue(today),
    due_date: toDateInputValue(addDays(today, DEFAULT_LOAN_DAYS)),
    purpose: "",
  };
}

export function toLoanPayload(values: LoanFormValues): LoanPayload {
  return {
    asset_id: values.asset_id,
    ...(values.is_guest
      ? { borrower_name: values.borrower_name.trim() }
      : { borrower_id: values.borrower_id }),
    division_id: values.division_id,
    loan_date: values.loan_date,
    due_date: values.due_date,
    purpose: values.purpose.trim() || null,
  };
}

export const returnSchema = z
  .object({
    return_condition: z.enum(RETURN_CONDITIONS, { error: "Kondisi barang wajib dipilih." }),
    return_notes: z.string().trim().max(1000, "Catatan maksimal 1000 karakter."),
  })
  .superRefine((values, ctx) => {
    if (values.return_condition === "damaged" && !values.return_notes) {
      ctx.addIssue({
        code: "custom",
        path: ["return_notes"],
        message: "Catatan pengembalian wajib diisi untuk menjelaskan kerusakan aset.",
      });
    }
  });

export type ReturnFormValues = z.infer<typeof returnSchema>;

export const RETURN_FORM_FIELDS = ["return_condition", "return_notes"] as const;

export const EMPTY_RETURN_FORM: ReturnFormValues = {
  return_condition: "good",
  return_notes: "",
};

export function toReturnPayload(values: ReturnFormValues): ReturnPayload {
  return {
    return_condition: values.return_condition,
    return_notes: values.return_notes.trim() || null,
  };
}
