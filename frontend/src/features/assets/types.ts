import type { Category } from "@/features/categories/types";
import type { Option } from "@/types/api";

/** App\Enums\AssetStatus */
export type AssetStatus = "available" | "borrowed" | "damaged";

export const ASSET_STATUS_OPTIONS: Option<AssetStatus>[] = [
  { value: "available", label: "Tersedia" },
  { value: "borrowed", label: "Dipinjam" },
  { value: "damaged", label: "Rusak" },
];

export const ASSET_STATUSES = ASSET_STATUS_OPTIONS.map((option) => option.value) as [
  AssetStatus,
  ...AssetStatus[],
];

/** App\Http\Resources\Asset\AssetResource */
export type Asset = {
  id: string;
  code: string;
  name: string;
  category?: Category | null;
  status: { value: AssetStatus; label: string };
  location: string | null;
  description: string | null;
  /** Hanya dimuat di detail / setelah tambah & ubah. */
  created_by?: { id: string; name: string } | null;
  created_at: string | null;
  updated_at: string | null;
};

/** AssetRepository::SORTABLE */
export const ASSET_SORTABLE = ["code", "name", "status", "created_at"] as const;

export type AssetPayload = {
  code: string;
  name: string;
  category_id: string;
  status: AssetStatus;
  location: string | null;
  description: string | null;
};
