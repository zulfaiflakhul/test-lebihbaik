import { Badge } from "@/components/ui/badge";

type Variant = "secondary" | "outline" | "destructive";

function variantFor(event: string): Variant {
  if (event.endsWith(".deleted") || event === "auth.login_failed") return "destructive";
  if (event.endsWith(".created") || event === "loan.recorded") return "secondary";
  return "outline";
}

export function AuditEventBadge({ event }: { event: { value: string; label: string } }) {
  return <Badge variant={variantFor(event.value)}>{event.label}</Badge>;
}
