import type { Asset } from "@/features/assets/types";
import type { Option } from "@/types/api";

export type LoanStatus =
  | "pending"
  | "borrowed"
  | "return_pending"
  | "returned"
  | "rejected"
  | "cancelled";

export type ReturnCondition = "good" | "damaged";

type Person = { id: string; name: string };

export type Loan = {
  id: string;
  loan_number: string;
  asset?: Asset | null;
  borrower?: Person | null;
  borrower_name: string;
  division: { id: string; name: string; code?: string | null };
  status: { value: LoanStatus; label: string };
  is_overdue: boolean;
  loan_date: string;
  due_date: string;
  purpose: string | null;
  recorded_by?: Person | null;
  returned_at: string | null;
  return_condition: { value: string; label: string } | null;
  return_notes: string | null;
  returned_by?: Person | null;
  created_at: string | null;
  updated_at: string | null;
};

export type Borrower = {
  id: string;
  name: string;
  division: { id: string; code: string; name: string } | null;
};

export const LOAN_STATUS_OPTIONS: Option<LoanStatus>[] = [
  { value: "borrowed", label: "Dipinjam" },
  { value: "returned", label: "Dikembalikan" },
];

export const OVERDUE_OPTIONS: Option[] = [{ value: "1", label: "Terlambat" }];

export const RETURN_CONDITION_OPTIONS: Option<ReturnCondition>[] = [
  { value: "good", label: "Baik" },
  { value: "damaged", label: "Rusak" },
];

export const RETURN_CONDITIONS = RETURN_CONDITION_OPTIONS.map((option) => option.value) as [
  ReturnCondition,
  ...ReturnCondition[],
];

export const LOAN_SORTABLE = [
  "loan_number",
  "borrower_name",
  "loan_date",
  "due_date",
  "returned_at",
  "created_at",
] as const;

export type LoanPayload = {
  asset_id: string;
  borrower_id?: string;
  borrower_name?: string;
  division_id: string;
  loan_date: string;
  due_date: string;
  purpose: string | null;
};

export type ReturnPayload = {
  return_condition: ReturnCondition;
  return_notes: string | null;
};
