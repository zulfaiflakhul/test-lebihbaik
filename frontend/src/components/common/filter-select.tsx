"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { Option } from "@/types/api";

const ALL = "__all__";

type FilterSelectProps = {
  /** Label untuk screen reader & teks opsi "semua". */
  label: string;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  options: Option[];
  /** Teks opsi tanpa filter, default "Semua <label>". */
  allLabel?: string;
  className?: string;
  disabled?: boolean;
};

/** Select untuk toolbar filter tabel, dengan opsi "Semua" untuk menghapus filter. */
export function FilterSelect({
  label,
  value,
  onChange,
  options,
  allLabel,
  className,
  disabled,
}: FilterSelectProps) {
  const allText = allLabel ?? `Semua ${label.toLowerCase()}`;
  const items = [{ value: ALL, label: allText }, ...options];

  return (
    <Select
      items={items}
      value={value ?? ALL}
      onValueChange={(next) => onChange(!next || next === ALL ? undefined : next)}
      disabled={disabled}
    >
      <SelectTrigger className={cn("w-full sm:w-44", className)} aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
