"use client";

import Link from "next/link";
import { MoreHorizontalIcon, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type RowAction = {
  label: string;
  icon?: LucideIcon;
  /** Salah satu: navigasi (href) atau aksi (onSelect). */
  href?: string;
  onSelect?: () => void;
  destructive?: boolean;
  disabled?: boolean;
  /** Alasan aksi dinonaktifkan, ditampilkan sebagai title. */
  disabledReason?: string;
  hidden?: boolean;
};

/** Menu "⋯" di ujung baris tabel. Aksi destruktif otomatis dipisah ke bawah. */
export function DataTableRowActions({
  actions,
  label = "Aksi",
}: {
  actions: RowAction[];
  label?: string;
}) {
  const visible = actions.filter((action) => !action.hidden);
  if (visible.length === 0) return null;

  const regular = visible.filter((action) => !action.destructive);
  const destructive = visible.filter((action) => action.destructive);

  const renderItem = (action: RowAction) => (
    <DropdownMenuItem
      key={action.label}
      onClick={action.onSelect}
      render={action.href ? <Link href={action.href} /> : undefined}
      disabled={action.disabled}
      title={action.disabled ? action.disabledReason : undefined}
      variant={action.destructive ? "destructive" : "default"}
    >
      {action.icon && <action.icon />}
      {action.label}
    </DropdownMenuItem>
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" size="icon-sm" aria-label={label}>
            <MoreHorizontalIcon />
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="w-44">
        {regular.map(renderItem)}
        {regular.length > 0 && destructive.length > 0 && <DropdownMenuSeparator />}
        {destructive.map(renderItem)}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
