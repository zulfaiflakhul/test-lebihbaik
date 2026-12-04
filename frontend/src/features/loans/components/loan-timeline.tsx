import { CheckIcon, CircleDashedIcon, FlagIcon, HandshakeIcon, TriangleAlertIcon } from "lucide-react";
import { formatDate, formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { describeDue } from "../due";
import type { Loan } from "../types";

type Step = {
  key: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  detail: React.ReactNode;
  state: "done" | "current" | "pending" | "late";
};

function buildSteps(loan: Loan): Step[] {
  const returned = loan.status.value === "returned";
  const due = describeDue(loan.due_date);

  return [
    {
      key: "borrowed",
      icon: HandshakeIcon,
      title: "Dipinjam",
      detail: (
        <>
          {formatDate(loan.loan_date)}
          {loan.recorded_by && ` · dicatat oleh ${loan.recorded_by.name}`}
        </>
      ),
      state: "done",
    },
    {
      key: "due",
      icon: loan.is_overdue ? TriangleAlertIcon : FlagIcon,
      title: "Jatuh tempo",
      detail: (
        <>
          {formatDate(loan.due_date)}
          {!returned && ` · ${due.text.toLowerCase()}`}
        </>
      ),
      state: returned ? "done" : loan.is_overdue ? "late" : "current",
    },
    returned
      ? {
          key: "returned",
          icon: CheckIcon,
          title: "Dikembalikan",
          detail: (
            <>
              {formatDateTime(loan.returned_at)}
              {loan.return_condition && ` · kondisi ${loan.return_condition.label.toLowerCase()}`}
              {loan.returned_by && ` · diverifikasi ${loan.returned_by.name}`}
            </>
          ),
          state: "done",
        }
      : {
          key: "returned",
          icon: CircleDashedIcon,
          title: "Menunggu pengembalian",
          detail: "Belum dikembalikan",
          state: "pending",
        },
  ];
}

const STATE_STYLE: Record<Step["state"], { dot: string; title: string }> = {
  done: { dot: "bg-emerald-500 text-white", title: "" },
  current: { dot: "bg-amber-500 text-white", title: "" },
  late: { dot: "bg-red-500 text-white", title: "text-red-600 dark:text-red-400" },
  pending: { dot: "bg-muted text-muted-foreground", title: "text-muted-foreground" },
};

/** Alur hidup satu peminjaman: dipinjam → jatuh tempo → dikembalikan. */
export function LoanTimeline({ loan }: { loan: Loan }) {
  const steps = buildSteps(loan);

  return (
    <ol className="flex flex-col">
      {steps.map((step, index) => (
        <li key={step.key} className="relative flex gap-3 pb-6 last:pb-0">
          {index < steps.length - 1 && (
            <span aria-hidden className="absolute top-8 bottom-0 left-4 w-px -translate-x-1/2 bg-border" />
          )}
          <span
            className={cn(
              "z-10 flex size-8 shrink-0 items-center justify-center rounded-full",
              STATE_STYLE[step.state].dot,
            )}
          >
            <step.icon className="size-4" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5 pt-0.5">
            <span className={cn("text-sm font-medium", STATE_STYLE[step.state].title)}>
              {step.title}
            </span>
            <span className="text-xs text-muted-foreground">{step.detail}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}
