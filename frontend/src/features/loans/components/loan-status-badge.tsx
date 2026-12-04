import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { describeDue } from "../due";
import type { Loan, LoanStatus } from "../types";

const STATUS_STYLE: Record<LoanStatus, { variant: "secondary" | "outline" | "destructive"; dot: string }> = {
  pending: { variant: "outline", dot: "bg-muted-foreground" },
  borrowed: { variant: "outline", dot: "bg-amber-500" },
  return_pending: { variant: "outline", dot: "bg-amber-500" },
  returned: { variant: "secondary", dot: "bg-emerald-500" },
  rejected: { variant: "destructive", dot: "bg-destructive" },
  cancelled: { variant: "outline", dot: "bg-muted-foreground" },
};

/** Badge status; pinjaman terlambat tampil merah dengan lama keterlambatan. */
export function LoanStatusBadge({
  loan,
}: {
  loan: Pick<Loan, "status" | "is_overdue"> & Partial<Pick<Loan, "due_date">>;
}) {
  if (loan.is_overdue) {
    return (
      <Badge variant="destructive" className="gap-1.5">
        <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-destructive" />
        {loan.due_date ? describeDue(loan.due_date).short : "Terlambat"}
      </Badge>
    );
  }

  const style = STATUS_STYLE[loan.status.value];

  return (
    <Badge variant={style.variant} className="gap-1.5">
      <span aria-hidden className={cn("size-1.5 rounded-full", style.dot)} />
      {loan.status.label}
    </Badge>
  );
}
