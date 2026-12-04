"use client";

import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { EyeIcon } from "lucide-react";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { DataTableRowActions } from "@/components/data-table/data-table-row-actions";
import { formatDateTime } from "@/lib/format";
import type { AuditLog } from "../types";
import { AuditEventBadge } from "./audit-event-badge";

export function useAuditLogColumns(onView: (log: AuditLog) => void) {
  return useMemo<ColumnDef<AuditLog>[]>(
    () => [
      {
        id: "created_at",
        accessorKey: "created_at",
        enableSorting: true,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Waktu" />,
        cell: ({ row }) => (
          <span className="text-muted-foreground">{formatDateTime(row.original.created_at)}</span>
        ),
        meta: { className: "w-44", label: "Waktu" },
      },
      {
        id: "actor",
        header: "Pelaku",
        cell: ({ row }) =>
          row.original.actor?.name ?? <span className="text-muted-foreground">-</span>,
        meta: { className: "w-40" },
      },
      {
        id: "event",
        accessorKey: "event",
        enableSorting: true,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Aksi" />,
        cell: ({ row }) => <AuditEventBadge event={row.original.event} />,
        meta: { className: "w-52", label: "Aksi", card: "title" },
      },
      {
        id: "description",
        header: "Deskripsi",
        cell: ({ row }) => <span className="line-clamp-3 break-words">{row.original.description}</span>,
        meta: { className: "min-w-64 whitespace-normal", card: "full" },
      },
      {
        id: "actions",
        header: () => <span className="sr-only">Aksi</span>,
        cell: ({ row }) => (
          <DataTableRowActions
            label={`Aksi untuk log ${row.original.event.label}`}
            actions={[
              { label: "Lihat detail", icon: EyeIcon, onSelect: () => onView(row.original) },
            ]}
          />
        ),
        meta: { className: "w-12 text-right", card: "actions" },
      },
    ],
    [onView],
  );
}
