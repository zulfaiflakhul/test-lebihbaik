import type { ListQuery } from "@/types/api";

export const auditLogKeys = {
  all: ["audit-logs"] as const,
  asset: (assetId: string, query: ListQuery) =>
    [...auditLogKeys.all, "asset", assetId, query] as const,
};
