import { api, getPaginated } from "@/lib/api";
import type { ListQuery } from "@/types/api";
import type { Asset, AssetPayload, AssetStatus } from "./types";

/** Parameter IndexAssetRequest. */
export type AssetListQuery = ListQuery & {
  status?: AssetStatus | string;
  category_id?: string;
};

export const assetApi = {
  list: (query: AssetListQuery) => getPaginated<Asset>("/assets", query),

  get: async (id: string) => (await api.get<Asset>(`/assets/${id}`)).data,

  create: (payload: AssetPayload) => api.post<Asset>("/assets", payload),

  update: (id: string, payload: Partial<AssetPayload>) =>
    api.patch<Asset>(`/assets/${id}`, payload),

  remove: (id: string) => api.delete<null>(`/assets/${id}`),
};
