import type { UserListQuery } from "./api";

/** Query key pengguna (file terpisah agar bisa dipakai fitur lain tanpa import melingkar). */
export const userKeys = {
  all: ["users"] as const,
  lists: () => [...userKeys.all, "list"] as const,
  list: (query: UserListQuery, divisionId?: string) =>
    [...userKeys.lists(), divisionId ?? "all", query] as const,
  detail: (id: string) => [...userKeys.all, "detail", id] as const,
};
