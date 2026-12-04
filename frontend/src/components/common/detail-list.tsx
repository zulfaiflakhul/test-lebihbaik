import { cn } from "@/lib/utils";

/** Grid label–nilai untuk halaman detail. Isi dengan <DetailItem>. */
export function DetailList({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <dl className={cn("grid grid-cols-2 gap-6 md:grid-cols-4", className)}>{children}</dl>
  );
}

export function DetailItem({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1", className)}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium break-words">{children}</dd>
    </div>
  );
}

/** Daftar baris label–nilai bersekat garis, untuk kartu informasi. */
export function InfoRows({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <dl className={cn("flex flex-col divide-y", className)}>{children}</dl>;
}

export function InfoRow({
  label,
  icon: Icon,
  children,
}: {
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
      <dt className="flex shrink-0 items-center gap-2 text-sm text-muted-foreground">
        {Icon && <Icon className="size-4" />}
        {label}
      </dt>
      <dd className="min-w-0 text-right text-sm font-medium break-words">{children}</dd>
    </div>
  );
}
