import { api, getPaginated } from "@/lib/api";
import type { ListQuery } from "@/types/api";
import type { Borrower, Loan, LoanPayload, LoanStatus, ReturnPayload } from "./types";

export type LoanListQuery = ListQuery & {
  status?: LoanStatus | string;
  division_id?: string;
  asset_id?: string;
  overdue?: string;
};

export const loanApi = {
  list: (query: LoanListQuery) => getPaginated<Loan>("/loans", query),

  get: async (id: string) => (await api.get<Loan>(`/loans/${id}`)).data,

  borrowers: (query: ListQuery) => getPaginated<Borrower>("/borrowers", query),

  create: (payload: LoanPayload) => api.post<Loan>("/loans", payload),

  returnLoan: (id: string, payload: ReturnPayload) =>
    api.post<Loan>(`/loans/${id}/return`, payload),
};
