import type { Loan } from "@/features/loans/types";

export type DashboardSummary = {
  scope: "all" | "own";
  due_soon_days: number;
  assets: { total: number; available: number; borrowed: number; damaged: number };
  loans: {
    active: number;
    overdue: number;
    due_soon: number;
    borrowed_this_month: number;
    returned_this_month: number;
  };
  upcoming_returns: Loan[];
  recent_loans: Loan[];
  categories: { id: string; code: string; name: string; total: number; available: number }[];
};
