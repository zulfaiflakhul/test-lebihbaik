import type { CategoryListQuery } from "./api";

/** Query key kategori (file terpisah agar fitur aset bisa memakainya tanpa import melingkar). */
export const categoryKeys = {
  all: ["categories"] as const,
  lists: () => [...categoryKeys.all, "list"] as const,
  list: (query: CategoryListQuery) => [...categoryKeys.lists(), query] as const,
  options: () => [...categoryKeys.all, "options"] as const,
  detail: (id: string) => [...categoryKeys.all, "detail", id] as const,
};
