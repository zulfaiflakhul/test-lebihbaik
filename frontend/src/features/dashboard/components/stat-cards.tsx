import Link from "next/link";
import {
  AlarmClockIcon,
  CircleCheckIcon,
  HandshakeIcon,
  WrenchIcon,
  type LucideIcon,
} from "lucide-react";
import { TONE, type Tone } from "@/components/common/stat-strip";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { DashboardSummary } from "../types";
import { percent } from "../utils";

export function StatCards({ summary }: { summary: DashboardSummary }) {
  const { assets, loans, scope, due_soon_days } = summary;
  const own = scope === "own";

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        href="/assets?status=available"
        icon={CircleCheckIcon}
        tone="emerald"
        label="Aset tersedia"
        value={assets.available}
        hint={`dari ${formatNumber(assets.total)} aset terdaftar`}
        progress={percent(assets.available, assets.total)}
      />
      <StatCard
        href="/loans?status=borrowed"
        icon={HandshakeIcon}
        tone="amber"
        label={own ? "Sedang Anda pinjam" : "Sedang dipinjam"}
        value={loans.active}
        hint={
          loans.due_soon > 0
            ? `${formatNumber(loans.due_soon)} jatuh tempo ≤ ${due_soon_days} hari`
            : "Tidak ada yang segera jatuh tempo"
        }
        progress={own ? undefined : percent(assets.borrowed, assets.total)}
      />
      <StatCard
        href="/loans?overdue=1"
        icon={AlarmClockIcon}
        tone={loans.overdue > 0 ? "red" : "neutral"}
        label="Terlambat dikembalikan"
        value={loans.overdue}
        hint={loans.overdue > 0 ? "Segera tindak lanjuti peminjam" : "Semua pengembalian tepat waktu"}
        highlight={loans.overdue > 0}
      />
      <StatCard
        href="/assets?status=damaged"
        icon={WrenchIcon}
        tone={assets.damaged > 0 ? "red" : "neutral"}
        label="Aset rusak"
        value={assets.damaged}
        hint={assets.damaged > 0 ? "Tidak bisa dipinjam sampai diperbaiki" : "Tidak ada aset rusak"}
        progress={percent(assets.damaged, assets.total)}
      />
    </div>
  );
}

function StatCard({
  href,
  icon: Icon,
  tone,
  label,
  value,
  hint,
  progress,
  highlight = false,
}: {
  href: string;
  icon: LucideIcon;
  tone: Tone;
  label: string;
  value: number;
  hint: string;
  progress?: number;
  highlight?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex flex-col gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10 transition-colors outline-none hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50",
        highlight && "bg-red-500/5 ring-red-500/30 hover:bg-red-500/10",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className={cn("flex size-8 items-center justify-center rounded-lg", TONE[tone].icon)}>
          <Icon className="size-4" />
        </span>
      </div>
      <span
        className={cn(
          "text-3xl font-semibold tracking-tight tabular-nums",
          highlight && "text-red-600 dark:text-red-400",
        )}
      >
        {formatNumber(value)}
      </span>
      {progress !== undefined && (
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div className={cn("h-full rounded-full", TONE[tone].bar)} style={{ width: `${progress}%` }} />
        </div>
      )}
      <span className="text-xs text-muted-foreground">{hint}</span>
    </Link>
  );
}
