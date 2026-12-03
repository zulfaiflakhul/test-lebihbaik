import type { LoanListQuery } from "./api";

export const borrowerKeys = {
  all: ["borrowers"] as const,
  search: (term: string) => [...borrowerKeys.all, term] as const,
};

export const loanKeys = {
  all: ["loans"] as const,
  lists: () => [...loanKeys.all, "list"] as const,
  list: (query: LoanListQuery, assetId?: string) =>
    [...loanKeys.lists(), assetId ?? "all", query] as const,
  detail: (id: string) => [...loanKeys.all, "detail", id] as const,
};
