import { api, getPaginated } from "@/lib/api";
import type { ListQuery } from "@/types/api";
import type { Division, DivisionPayload } from "./types";

export type DivisionListQuery = ListQuery;

export const divisionApi = {
  list: (query: DivisionListQuery) => getPaginated<Division>("/divisions", query),

  get: async (id: string) => (await api.get<Division>(`/divisions/${id}`)).data,

  create: (payload: DivisionPayload) => api.post<Division>("/divisions", payload),

  update: (id: string, payload: Partial<DivisionPayload>) =>
    api.patch<Division>(`/divisions/${id}`, payload),

  remove: (id: string) => api.delete<null>(`/divisions/${id}`),
};
