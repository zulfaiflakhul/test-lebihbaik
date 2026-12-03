import { api, getPaginated } from "@/lib/api";
import type { ListQuery } from "@/types/api";
import type { UserRole } from "@/types/auth";
import type { User, UserPayload } from "./types";

/** Parameter IndexUserRequest. */
export type UserListQuery = ListQuery & {
  role?: UserRole | string;
  division_id?: string;
  /** "1" | "0" */
  is_active?: string;
};

export const userApi = {
  list: (query: UserListQuery) => getPaginated<User>("/users", query),

  /** GET /divisions/{id}/users — filter division_id dikunci di server. */
  listByDivision: (divisionId: string, query: UserListQuery) =>
    getPaginated<User>(`/divisions/${divisionId}/users`, query),

  get: async (id: string) => (await api.get<User>(`/users/${id}`)).data,

  create: (payload: UserPayload) => api.post<User>("/users", payload),

  update: (id: string, payload: Partial<UserPayload>) =>
    api.patch<User>(`/users/${id}`, payload),

  remove: (id: string) => api.delete<null>(`/users/${id}`),
};
