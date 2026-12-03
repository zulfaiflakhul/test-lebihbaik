"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { categoryKeys } from "@/features/categories/keys";
import { assetApi, type AssetListQuery } from "./api";
import { assetKeys } from "./keys";
import type { AssetPayload } from "./types";

/**
 * Daftar aset. `categoryId` mengunci filter kategori (dipakai di detail kategori)
 * dan menimpa category_id dari URL.
 */
export function useAssets(query: AssetListQuery, categoryId?: string) {
  const finalQuery = categoryId ? { ...query, category_id: categoryId } : query;
  return useQuery({
    queryKey: assetKeys.list(finalQuery, categoryId),
    queryFn: () => assetApi.list(finalQuery),
    placeholderData: keepPreviousData,
  });
}

export function useAsset(id: string) {
  return useQuery({
    queryKey: assetKeys.detail(id),
    queryFn: () => assetApi.get(id),
  });
}

function useInvalidateAssets() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: assetKeys.all }),
      // assets_count di daftar & detail kategori ikut berubah.
      queryClient.invalidateQueries({ queryKey: categoryKeys.all }),
    ]);
}

export function useCreateAsset() {
  const invalidate = useInvalidateAssets();
  return useMutation({
    mutationFn: (payload: AssetPayload) => assetApi.create(payload),
    onSuccess: invalidate,
  });
}

export function useUpdateAsset() {
  const invalidate = useInvalidateAssets();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<AssetPayload> }) =>
      assetApi.update(id, payload),
    onSuccess: invalidate,
  });
}

export function useDeleteAsset() {
  const invalidate = useInvalidateAssets();
  return useMutation({
    mutationFn: (id: string) => assetApi.remove(id),
    onSuccess: invalidate,
  });
}
