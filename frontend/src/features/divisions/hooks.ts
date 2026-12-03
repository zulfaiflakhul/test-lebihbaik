"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { userKeys } from "@/features/users/keys";
import type { Option } from "@/types/api";
import { divisionApi, type DivisionListQuery } from "./api";
import type { DivisionPayload } from "./types";

export const divisionKeys = {
  all: ["divisions"] as const,
  lists: () => [...divisionKeys.all, "list"] as const,
  list: (query: DivisionListQuery) => [...divisionKeys.lists(), query] as const,
  options: () => [...divisionKeys.all, "options"] as const,
  detail: (id: string) => [...divisionKeys.all, "detail", id] as const,
};

export function useDivisions(query: DivisionListQuery) {
  return useQuery({
    queryKey: divisionKeys.list(query),
    queryFn: () => divisionApi.list(query),
    // Data halaman sebelumnya tetap tampil selama halaman baru dimuat.
    placeholderData: keepPreviousData,
  });
}

export function useDivision(id: string) {
  return useQuery({
    queryKey: divisionKeys.detail(id),
    queryFn: () => divisionApi.get(id),
  });
}

/**
 * Semua divisi sebagai opsi select (dipakai form & filter pengguna).
 * Batas API per_page = 100; cukup untuk jumlah divisi perusahaan umumnya.
 */
export function useDivisionOptions(enabled = true) {
  return useQuery({
    queryKey: divisionKeys.options(),
    queryFn: () => divisionApi.list({ per_page: 100, sort: "name", direction: "asc" }),
    select: (result): Option[] =>
      result.items.map((division) => ({
        value: division.id,
        label: `${division.name} (${division.code})`,
      })),
    staleTime: 5 * 60_000,
    enabled,
  });
}

function useInvalidateDivisions() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: divisionKeys.all }),
      // Nama divisi ikut tampil di daftar pengguna.
      queryClient.invalidateQueries({ queryKey: userKeys.all }),
    ]);
}

export function useCreateDivision() {
  const invalidate = useInvalidateDivisions();
  return useMutation({
    mutationFn: (payload: DivisionPayload) => divisionApi.create(payload),
    onSuccess: invalidate,
  });
}

export function useUpdateDivision() {
  const invalidate = useInvalidateDivisions();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<DivisionPayload> }) =>
      divisionApi.update(id, payload),
    onSuccess: invalidate,
  });
}

export function useDeleteDivision() {
  const invalidate = useInvalidateDivisions();
  return useMutation({
    mutationFn: (id: string) => divisionApi.remove(id),
    onSuccess: invalidate,
  });
}
