import { getPaginated } from "@/lib/api";
import type { ListQuery } from "@/types/api";
import type { AuditLog } from "./types";

export const auditLogApi = {
  listForAsset: (assetId: string, query: ListQuery) =>
    getPaginated<AuditLog>(`/assets/${assetId}/audit-logs`, query),
};
