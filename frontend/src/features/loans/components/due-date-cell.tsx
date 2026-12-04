import { CalendarClockIcon, TriangleAlertIcon } from "lucide-react";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { describeDue } from "../due";

/**
 * Tanggal jatuh tempo + keterangan sisa/lewat waktu.
 * `active` = pinjaman masih berjalan (belum dikembalikan).
 */
export function DueDateCell({
  dueDate,
  active,
  showOverdueText = true,
  className,
}: {
  dueDate: string;
  active: boolean;
  /** Sembunyikan "Terlambat X hari" bila sudah ditampilkan di badge status. */
  showOverdueText?: boolean;
  className?: string;
}) {
  const due = describeDue(dueDate);
  const tone = !active
    ? "text-muted-foreground"
    : due.overdue
      ? "text-red-600 dark:text-red-400"
      : due.soon
        ? "text-amber-600 dark:text-amber-400"
        : "text-muted-foreground";
  const Icon = due.overdue ? TriangleAlertIcon : CalendarClockIcon;

  return (
    <div className={cn("flex flex-col gap-0.5", className)}>
      <span className={cn("text-sm", active && due.overdue && "font-medium", tone)}>
        {formatDate(dueDate)}
      </span>
      {active && ((due.overdue && showOverdueText) || due.soon) && (
        <span className={cn("inline-flex items-center gap-1 text-xs font-medium", tone)}>
          <Icon className="size-3" />
          {due.text}
        </span>
      )}
    </div>
  );
}
