import { api, getPaginated } from "@/lib/api";
import type { ListQuery } from "@/types/api";
import type { Category, CategoryPayload } from "./types";

/** Parameter IndexCategoryRequest. */
export type CategoryListQuery = ListQuery;

export const categoryApi = {
  list: (query: CategoryListQuery) => getPaginated<Category>("/categories", query),

  get: async (id: string) => (await api.get<Category>(`/categories/${id}`)).data,

  create: (payload: CategoryPayload) => api.post<Category>("/categories", payload),

  update: (id: string, payload: Partial<CategoryPayload>) =>
    api.patch<Category>(`/categories/${id}`, payload),

  remove: (id: string) => api.delete<null>(`/categories/${id}`),
};
