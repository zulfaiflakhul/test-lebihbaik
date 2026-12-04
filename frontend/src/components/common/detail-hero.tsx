import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type DetailHeroProps = {
  icon: LucideIcon;
  title: React.ReactNode;
  /** Badge di samping judul (kode, status). */
  badges?: React.ReactNode;
  description?: React.ReactNode;
  /** Info singkat di bawah judul, mis. kategori · lokasi. */
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  /** Warna aksen ikon, mengikuti status. */
  accent?: string;
  className?: string;
};

/** Kepala halaman detail: ikon besar, judul, badge, info singkat, dan aksi. */
export function DetailHero({
  icon: Icon,
  title,
  badges,
  description,
  meta,
  actions,
  accent = "bg-primary/10 text-primary ring-primary/10",
  className,
}: DetailHeroProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-xl bg-card p-4 sm:p-5 ring-1 ring-foreground/10 sm:flex-row sm:items-start sm:justify-between",
        className,
      )}
    >
      <div className="flex min-w-0 items-start gap-3 sm:gap-4">
        <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl ring-1 sm:size-14", accent)}>
          <Icon className="size-6 sm:size-7" />
        </span>
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <h1 className="text-2xl font-semibold tracking-tight break-words">{title}</h1>
            {badges}
          </div>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
          {meta && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              {meta}
            </div>
          )}
        </div>
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2 max-sm:*:flex-1">{actions}</div>
      )}
    </div>
  );
}

/** Item info singkat dengan ikon untuk `meta` DetailHero. */
export function HeroMeta({
  icon: Icon,
  children,
}: {
  icon: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon className="size-3.5 shrink-0" />
      {children}
    </span>
  );
}
