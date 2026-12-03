import { z } from "zod";
import type { Category, CategoryPayload } from "./types";

/** Selaras dengan StoreCategoryRequest / UpdateCategoryRequest. */
export const categorySchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "Kode wajib diisi.")
    .max(20, "Kode maksimal 20 karakter.")
    .regex(
      /^[A-Za-z0-9_-]+$/,
      "Kode hanya boleh berisi huruf, angka, tanda hubung, dan garis bawah tanpa spasi.",
    ),
  name: z
    .string()
    .trim()
    .min(1, "Nama wajib diisi.")
    .max(100, "Nama maksimal 100 karakter."),
  description: z.string().trim().max(500, "Deskripsi maksimal 500 karakter."),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;

export const CATEGORY_FORM_FIELDS = ["code", "name", "description"] as const;

export const EMPTY_CATEGORY_FORM: CategoryFormValues = { code: "", name: "", description: "" };

export function categoryToFormValues(category: Category): CategoryFormValues {
  return {
    code: category.code,
    name: category.name,
    description: category.description ?? "",
  };
}

export function toCategoryPayload(values: CategoryFormValues): CategoryPayload {
  return {
    code: values.code.trim().toUpperCase(),
    name: values.name.trim(),
    description: values.description.trim() || null,
  };
}
