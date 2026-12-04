import { toDateInputValue } from "@/lib/format";

const DAY_MS = 86_400_000;

/** Selisih hari kalender dari hari ini ke `date` (YYYY-MM-DD); negatif = sudah lewat. */
export function daysUntil(date: string, today: string = toDateInputValue()) {
  return Math.round((Date.parse(date) - Date.parse(today)) / DAY_MS);
}

export type DueInfo = {
  text: string;
  /** "Terlambat 3 hari" */
  short: string;
  overdue: boolean;
  /** Jatuh tempo hari ini s.d. 3 hari lagi. */
  soon: boolean;
  days: number;
};

export function describeDue(date: string): DueInfo {
  const days = daysUntil(date);
  if (days < 0) {
    const late = `Terlambat ${-days} hari`;
    return { text: late, short: late, overdue: true, soon: false, days };
  }
  if (days === 0) return { text: "Jatuh tempo hari ini", short: "Hari ini", overdue: false, soon: true, days };
  if (days === 1) return { text: "Jatuh tempo besok", short: "Besok", overdue: false, soon: true, days };
  return { text: `${days} hari lagi`, short: `${days} hari lagi`, overdue: false, soon: days <= 3, days };
}
