"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { ListQuery, SortDirection } from "@/types/api";

export const PER_PAGE_OPTIONS = [10, 20, 50, 100] as const;
const DEFAULT_PER_PAGE = 10;

type ParamValue = string | number | null | undefined;

export type ListParams<TFilter extends string> = Required<
  Pick<ListQuery, "page" | "per_page" | "search">
> &
  Pick<ListQuery, "sort" | "direction"> & {
    filters: Partial<Record<TFilter, string>>;
  };

const NO_FILTERS: readonly never[] = [];

/**
 * State tabel (halaman, pencarian, urutan, filter) disimpan di URL.
 * Manfaat: bisa dibagikan/di-bookmark, tombol Back berfungsi, dan state
 * tetap ada setelah reload.
 *
 * Mengubah apa pun selain `page` otomatis kembali ke halaman 1.
 *
 * @param filterKeys nama parameter filter. Gunakan konstanta di luar komponen
 *   (mis. `const FILTER_KEYS = ["role"] as const`) agar referensinya stabil.
 */
export function useListParams<TFilter extends string = never>(
  filterKeys: readonly TFilter[] = NO_FILTERS,
) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const params = useMemo<ListParams<TFilter>>(() => {
    const page = Number(searchParams.get("page"));
    const perPage = Number(searchParams.get("per_page"));
    const direction = searchParams.get("direction");

    const filters: Partial<Record<TFilter, string>> = {};
    for (const key of filterKeys) {
      const value = searchParams.get(key);
      if (value) filters[key] = value;
    }

    return {
      page: Number.isInteger(page) && page > 0 ? page : 1,
      per_page: (PER_PAGE_OPTIONS as readonly number[]).includes(perPage)
        ? perPage
        : DEFAULT_PER_PAGE,
      search: searchParams.get("search") ?? "",
      sort: searchParams.get("sort") ?? undefined,
      direction:
        direction === "asc" || direction === "desc"
          ? (direction as SortDirection)
          : undefined,
      filters,
    };
  }, [searchParams, filterKeys]);

  const setParams = useCallback(
    (patch: Record<string, ParamValue>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (value === null || value === undefined || value === "") next.delete(key);
        else next.set(key, String(value));
      }
      if (!("page" in patch)) next.delete("page");
      if (next.get("page") === "1") next.delete("page");

      const query = next.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  /** Objek siap kirim ke API index Laravel. */
  const query = useMemo(
    () => ({
      page: params.page,
      per_page: params.per_page,
      search: params.search || undefined,
      sort: params.sort,
      direction: params.sort ? params.direction ?? "asc" : undefined,
      ...params.filters,
    }),
    [params],
  );

  const hasActiveFilters =
    Boolean(params.search) || Object.keys(params.filters).length > 0;

  const resetFilters = useCallback(() => {
    const patch: Record<string, ParamValue> = { search: null };
    for (const key of filterKeys) patch[key] = null;
    setParams(patch);
  }, [setParams, filterKeys]);

  return { params, query, setParams, hasActiveFilters, resetFilters };
}
