import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

export type Tone = "emerald" | "amber" | "red" | "blue" | "neutral";

export const TONE: Record<Tone, { icon: string; bar: string; text: string }> = {
  emerald: {
    icon: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    bar: "bg-emerald-500",
    text: "text-emerald-600 dark:text-emerald-400",
  },
  amber: {
    icon: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    bar: "bg-amber-500",
    text: "text-amber-600 dark:text-amber-400",
  },
  red: {
    icon: "bg-red-500/10 text-red-600 dark:text-red-400",
    bar: "bg-red-500",
    text: "text-red-600 dark:text-red-400",
  },
  blue: {
    icon: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    bar: "bg-blue-500",
    text: "text-blue-600 dark:text-blue-400",
  },
  neutral: {
    icon: "bg-muted text-muted-foreground",
    bar: "bg-muted-foreground",
    text: "text-muted-foreground",
  },
};

export type StatItem = {
  label: string;
  value: number | undefined;
  icon: LucideIcon;
  tone: Tone;
  /** Kartu menjadi tautan (mis. ke daftar terfilter). */
  href?: string;
  /** Kartu sedang menjadi filter aktif. */
  active?: boolean;
  hint?: string;
};

/** Deretan kartu angka ringkas di atas halaman daftar. */
export function StatStrip({ items, className }: { items: StatItem[]; className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-3 min-[28rem]:grid-cols-2 lg:grid-cols-4", className)}>
      {items.map((item) => {
        const tone = TONE[item.tone];
        const body = (
          <>
            <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-lg", tone.icon)}>
              <item.icon className="size-5" />
            </span>
            <span className="flex min-w-0 flex-col">
              {item.value === undefined ? (
                <Skeleton className="my-1 h-6 w-10" />
              ) : (
                <span className="text-xl leading-tight font-semibold tabular-nums">
                  {formatNumber(item.value)}
                </span>
              )}
              <span className="text-xs leading-snug text-muted-foreground">{item.label}</span>
            </span>
          </>
        );
        const className = cn(
          "flex items-center gap-3 rounded-xl bg-card p-3.5 ring-1 ring-foreground/10 transition-colors",
          item.href && "outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50",
          item.active && "ring-2 ring-primary/60",
        );

        return item.href ? (
          <Link key={item.label} href={item.href} className={className} aria-current={item.active}>
            {body}
          </Link>
        ) : (
          <div key={item.label} className={className}>
            {body}
          </div>
        );
      })}
    </div>
  );
}
