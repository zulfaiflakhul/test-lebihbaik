import { z } from "zod";
import type { DivisionPayload } from "./types";

/** Selaras dengan StoreDivisionRequest / UpdateDivisionRequest. */
export const divisionSchema = z.object({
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
});

export type DivisionFormValues = z.infer<typeof divisionSchema>;

export const DIVISION_FORM_FIELDS = ["code", "name"] as const;

export function toDivisionPayload(values: DivisionFormValues): DivisionPayload {
  return { code: values.code.trim().toUpperCase(), name: values.name.trim() };
}
