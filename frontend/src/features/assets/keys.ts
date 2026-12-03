import type { AssetListQuery } from "./api";

/** Query key aset (file terpisah agar fitur kategori bisa memakainya tanpa import melingkar). */
export const assetKeys = {
  all: ["assets"] as const,
  lists: () => [...assetKeys.all, "list"] as const,
  list: (query: AssetListQuery, categoryId?: string) =>
    [...assetKeys.lists(), categoryId ?? "all", query] as const,
  availableOptions: () => [...assetKeys.all, "available-options"] as const,
  detail: (id: string) => [...assetKeys.all, "detail", id] as const,
};
