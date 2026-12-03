import { z } from "zod";
import { ASSET_STATUSES, type Asset, type AssetPayload } from "./types";

/** Selaras dengan StoreAssetRequest / UpdateAssetRequest. */
export const assetSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "Kode aset wajib diisi.")
    .max(50, "Kode aset maksimal 50 karakter.")
    .regex(
      /^[A-Za-z0-9_/-]+$/,
      "Kode aset hanya boleh berisi huruf, angka, tanda hubung, garis bawah, dan garis miring tanpa spasi.",
    ),
  name: z
    .string()
    .trim()
    .min(1, "Nama barang wajib diisi.")
    .max(150, "Nama barang maksimal 150 karakter."),
  category_id: z.string().min(1, "Kategori wajib dipilih."),
  status: z.enum(ASSET_STATUSES, { error: "Status wajib dipilih." }),
  location: z.string().trim().max(150, "Lokasi maksimal 150 karakter."),
  description: z.string().trim().max(1000, "Deskripsi maksimal 1000 karakter."),
});

export type AssetFormValues = z.infer<typeof assetSchema>;

export const ASSET_FORM_FIELDS = [
  "code",
  "name",
  "category_id",
  "status",
  "location",
  "description",
] as const;

export const EMPTY_ASSET_FORM: AssetFormValues = {
  code: "",
  name: "",
  category_id: "",
  status: "available",
  location: "",
  description: "",
};

export function assetToFormValues(asset: Asset): AssetFormValues {
  return {
    code: asset.code,
    name: asset.name,
    category_id: asset.category?.id ?? "",
    status: asset.status.value,
    location: asset.location ?? "",
    description: asset.description ?? "",
  };
}

export function toAssetPayload(values: AssetFormValues): AssetPayload {
  return {
    code: values.code.trim().toUpperCase(),
    name: values.name.trim(),
    category_id: values.category_id,
    status: values.status,
    location: values.location.trim() || null,
    description: values.description.trim() || null,
  };
}
