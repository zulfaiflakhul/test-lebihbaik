import { Badge } from "@/components/ui/badge";
import type { UserRole } from "@/types/auth";

const ROLE_VARIANT: Record<UserRole, "default" | "secondary" | "outline"> = {
  admin: "default",
  asset_manager: "secondary",
  employee: "outline",
};

export function RoleBadge({ role }: { role: { value: UserRole; label: string } }) {
  return <Badge variant={ROLE_VARIANT[role.value]}>{role.label}</Badge>;
}

export function StatusBadge({ active }: { active: boolean }) {
  return (
    <Badge variant={active ? "secondary" : "outline"} className="gap-1.5">
      <span
        aria-hidden
        className={active ? "size-1.5 rounded-full bg-foreground" : "size-1.5 rounded-full border border-muted-foreground"}
      />
      {active ? "Aktif" : "Nonaktif"}
    </Badge>
  );
}
