"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { ListQuery } from "@/types/api";
import { auditLogApi } from "./api";
import { auditLogKeys } from "./keys";

/** Riwayat perubahan dan peminjaman satu aset (admin & manajer aset). */
export function useAssetAuditLogs(assetId: string, query: ListQuery) {
  return useQuery({
    queryKey: auditLogKeys.asset(assetId, query),
    queryFn: () => auditLogApi.listForAsset(assetId, query),
    placeholderData: keepPreviousData,
  });
}
