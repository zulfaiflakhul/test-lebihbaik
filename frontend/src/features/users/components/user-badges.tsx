import { ShieldCheckIcon, UserIcon, WrenchIcon, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/auth";

const ROLE_STYLE: Record<UserRole, { variant: "default" | "secondary" | "outline"; icon: LucideIcon }> = {
  admin: { variant: "default", icon: ShieldCheckIcon },
  asset_manager: { variant: "secondary", icon: WrenchIcon },
  employee: { variant: "outline", icon: UserIcon },
};

export function RoleBadge({ role }: { role: { value: UserRole; label: string } }) {
  const { variant, icon: Icon } = ROLE_STYLE[role.value];
  return (
    <Badge variant={variant} className="gap-1">
      <Icon />
      {role.label}
    </Badge>
  );
}

export function StatusBadge({ active }: { active: boolean }) {
  return (
    <Badge variant={active ? "secondary" : "outline"} className="gap-1.5">
      <span
        aria-hidden
        className={cn("size-1.5 rounded-full", active ? "bg-emerald-500" : "bg-muted-foreground/60")}
      />
      {active ? "Aktif" : "Nonaktif"}
    </Badge>
  );
}
