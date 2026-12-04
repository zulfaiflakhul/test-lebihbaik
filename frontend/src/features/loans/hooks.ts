"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { assetKeys } from "@/features/assets/keys";
import { auditLogKeys } from "@/features/audit-logs/keys";
import { dashboardKeys } from "@/features/dashboard/keys";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { loanApi, type LoanListQuery } from "./api";
import { borrowerKeys, loanKeys } from "./keys";
import type { LoanPayload, ReturnPayload } from "./types";

export function useLoans(query: LoanListQuery, assetId?: string) {
  const finalQuery = assetId ? { ...query, asset_id: assetId } : query;
  return useQuery({
    queryKey: loanKeys.list(finalQuery, assetId),
    queryFn: () => loanApi.list(finalQuery),
    placeholderData: keepPreviousData,
  });
}

export function useBorrowers(search: string, enabled = true) {
  const term = useDebouncedValue(search.trim());
  return useQuery({
    queryKey: borrowerKeys.search(term),
    queryFn: () => loanApi.borrowers({ search: term || undefined, per_page: 20 }),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    enabled,
  });
}

export function useLoan(id: string, enabled = true) {
  return useQuery({
    queryKey: loanKeys.detail(id),
    queryFn: () => loanApi.get(id),
    enabled,
  });
}

function useInvalidateLoans() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: loanKeys.all }),
      queryClient.invalidateQueries({ queryKey: assetKeys.all }),
      queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
      queryClient.invalidateQueries({ queryKey: auditLogKeys.all }),
    ]);
}

export function useCreateLoan() {
  const invalidate = useInvalidateLoans();
  return useMutation({
    mutationFn: (payload: LoanPayload) => loanApi.create(payload),
    onSuccess: invalidate,
  });
}

export function useReturnLoan() {
  const invalidate = useInvalidateLoans();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: ReturnPayload }) =>
      loanApi.returnLoan(id, payload),
    onSuccess: invalidate,
  });
}
