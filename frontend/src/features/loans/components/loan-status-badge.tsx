import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Loan, LoanStatus } from "../types";

const STATUS_STYLE: Record<LoanStatus, { variant: "secondary" | "outline" | "destructive"; dot: string }> = {
  pending: { variant: "outline", dot: "bg-muted-foreground" },
  borrowed: { variant: "outline", dot: "bg-amber-500" },
  return_pending: { variant: "outline", dot: "bg-amber-500" },
  returned: { variant: "secondary", dot: "bg-emerald-500" },
  rejected: { variant: "destructive", dot: "bg-destructive" },
  cancelled: { variant: "outline", dot: "bg-muted-foreground" },
};

export function LoanStatusBadge({ loan }: { loan: Pick<Loan, "status" | "is_overdue"> }) {
  const style = loan.is_overdue
    ? { variant: "destructive" as const, dot: "bg-destructive" }
    : STATUS_STYLE[loan.status.value];

  return (
    <Badge variant={style.variant} className="gap-1.5">
      <span aria-hidden className={cn("size-1.5 rounded-full", style.dot)} />
      {loan.is_overdue ? "Terlambat" : loan.status.label}
    </Badge>
  );
}
