import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

/** "3 / 8 tersedia" + bar kecil; menandai kategori yang kehabisan stok. */
export function AssetAvailability({
  total,
  available,
  className,
}: {
  total: number;
  available: number;
  className?: string;
}) {
  if (total === 0) {
    return <span className="text-sm text-muted-foreground">Belum ada aset</span>;
  }

  const ratio = Math.round((available / total) * 100);
  const empty = available === 0;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <span className="text-sm">
        <span className={cn("font-semibold tabular-nums", empty && "text-red-600 dark:text-red-400")}>
          {formatNumber(available)}
        </span>
        <span className="text-muted-foreground"> / {formatNumber(total)} tersedia</span>
        {empty && <span className="ml-1.5 text-xs font-medium text-red-600 dark:text-red-400">Habis</span>}
      </span>
      <span className="h-1.5 overflow-hidden rounded-full bg-muted">
        <span
          className={cn("block h-full rounded-full", empty ? "bg-red-500" : ratio < 30 ? "bg-amber-500" : "bg-emerald-500")}
          style={{ width: `${ratio}%` }}
        />
      </span>
    </div>
  );
}
