import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type PageHeaderProps = {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Ikon halaman, tampil dalam kotak di kiri judul. */
  icon?: LucideIcon;
  /** Tombol aksi di kanan judul, mis. "Tambah Aset". */
  actions?: React.ReactNode;
  className?: string;
};

/** Judul halaman standar untuk semua halaman di dalam aplikasi. */
export function PageHeader({ title, description, icon: Icon, actions, className }: PageHeaderProps) {
  return (
    <div className={cn("flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between", className)}>
      <div className="flex min-w-0 items-center gap-3.5">
        {Icon && (
          <span className="hidden size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/10 sm:flex">
            <Icon className="size-5" />
          </span>
        )}
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2 max-sm:*:flex-1">{actions}</div>
      )}
    </div>
  );
}
