/** App\Http\Resources\Division\DivisionResource */
export type Division = {
  id: string;
  code: string;
  name: string;
  users_count?: number;
  active_loans_count?: number;
  created_at: string | null;
  updated_at: string | null;
};

/** DivisionRepository::SORTABLE */
export const DIVISION_SORTABLE = ["code", "name", "created_at"] as const;
export type DivisionSort = (typeof DIVISION_SORTABLE)[number];

export type DivisionPayload = {
  code: string;
  name: string;
};
