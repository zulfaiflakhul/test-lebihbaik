"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { assetKeys } from "@/features/assets/keys";
import type { Option } from "@/types/api";
import { categoryApi, type CategoryListQuery } from "./api";
import { categoryKeys } from "./keys";
import type { CategoryPayload } from "./types";

export function useCategories(query: CategoryListQuery) {
  return useQuery({
    queryKey: categoryKeys.list(query),
    queryFn: () => categoryApi.list(query),
    placeholderData: keepPreviousData,
  });
}

export function useCategory(id: string) {
  return useQuery({
    queryKey: categoryKeys.detail(id),
    queryFn: () => categoryApi.get(id),
  });
}

/**
 * Semua kategori sebagai opsi select (form & filter aset).
 * Batas API per_page = 100.
 */
export function useCategoryOptions(enabled = true) {
  return useQuery({
    queryKey: categoryKeys.options(),
    queryFn: () => categoryApi.list({ per_page: 100, sort: "name", direction: "asc" }),
    select: (result): Option[] =>
      result.items.map((category) => ({
        value: category.id,
        label: `${category.name} (${category.code})`,
      })),
    staleTime: 5 * 60_000,
    enabled,
  });
}

function useInvalidateCategories() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: categoryKeys.all }),
      // Nama kategori ikut tampil di daftar & detail aset.
      queryClient.invalidateQueries({ queryKey: assetKeys.all }),
    ]);
}

export function useCreateCategory() {
  const invalidate = useInvalidateCategories();
  return useMutation({
    mutationFn: (payload: CategoryPayload) => categoryApi.create(payload),
    onSuccess: invalidate,
  });
}

export function useUpdateCategory() {
  const invalidate = useInvalidateCategories();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<CategoryPayload> }) =>
      categoryApi.update(id, payload),
    onSuccess: invalidate,
  });
}

export function useDeleteCategory() {
  const invalidate = useInvalidateCategories();
  return useMutation({
    mutationFn: (id: string) => categoryApi.remove(id),
    onSuccess: invalidate,
  });
}
