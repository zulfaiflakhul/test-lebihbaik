/** App\Http\Resources\Category\CategoryResource */
export type Category = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  assets_count?: number;
  available_assets_count?: number;
  created_at: string | null;
  updated_at: string | null;
};

/** CategoryRepository::SORTABLE */
export const CATEGORY_SORTABLE = ["code", "name", "created_at"] as const;

export type CategoryPayload = {
  code: string;
  name: string;
  description: string | null;
};
