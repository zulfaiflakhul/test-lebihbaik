"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DetailItem, DetailList } from "@/components/common/detail-list";
import { formatDateTime } from "@/lib/format";
import type { AuditLog } from "../types";
import { AuditChanges } from "./audit-changes";

type AuditLogDetailDialogProps = {
  log: AuditLog | null;
  onOpenChange: (open: boolean) => void;
};

export function AuditLogDetailDialog({ log, onOpenChange }: AuditLogDetailDialogProps) {
  return (
    <Dialog open={log !== null} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        {log && (
          <>
            <DialogHeader>
              <DialogTitle>{log.event.label}</DialogTitle>
              <DialogDescription>{log.description}</DialogDescription>
            </DialogHeader>
            <div className="-mx-4 flex max-h-[min(65dvh,calc(100dvh-14rem))] flex-col gap-4 overflow-y-auto px-4 py-1">
              <DetailList>
                <DetailItem label="Waktu">{formatDateTime(log.created_at)}</DetailItem>
                <DetailItem label="Pelaku">
                  {log.actor?.name ?? <span className="text-muted-foreground">Sistem / tamu</span>}
                </DetailItem>
                <DetailItem label="Alamat IP">{log.ip_address ?? "-"}</DetailItem>
                <DetailItem label="Perangkat">
                  <span className="font-normal break-words">{log.user_agent ?? "-"}</span>
                </DetailItem>
              </DetailList>
              {log.subject.type === "loan" && (
                <Link
                  href={`/loans/${log.subject.id}`}
                  className="w-fit text-sm font-medium underline-offset-4 hover:underline"
                >
                  Buka detail peminjaman
                </Link>
              )}
              <AuditChanges old_values={log.old_values} new_values={log.new_values} />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Tutup
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
