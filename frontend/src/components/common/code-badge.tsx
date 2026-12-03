import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/** Kode master data (divisi, kategori, aset) dalam font monospace. */
export function CodeBadge({ code, className }: { code: string; className?: string }) {
  return (
    <Badge variant="outline" className={cn("font-mono", className)}>
      {code}
    </Badge>
  );
}
