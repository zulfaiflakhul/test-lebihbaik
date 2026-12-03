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
