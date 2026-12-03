import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Asset, AssetStatus } from "../types";

const STATUS_STYLE: Record<
  AssetStatus,
  { variant: "secondary" | "outline" | "destructive"; dot: string }
> = {
  available: { variant: "secondary", dot: "bg-emerald-500" },
  borrowed: { variant: "outline", dot: "bg-amber-500" },
  damaged: { variant: "destructive", dot: "bg-destructive" },
};

export function AssetStatusBadge({ status }: { status: Asset["status"] }) {
  const style = STATUS_STYLE[status.value];
  return (
    <Badge variant={style.variant} className="gap-1.5">
      <span aria-hidden className={cn("size-1.5 rounded-full", style.dot)} />
      {status.label}
    </Badge>
  );
}
