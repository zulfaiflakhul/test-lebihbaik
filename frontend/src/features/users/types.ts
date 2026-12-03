import type { Division } from "@/features/divisions/types";
import type { Option } from "@/types/api";
import type { UserRole } from "@/types/auth";

/** App\Http\Resources\User\UserResource */
export type User = {
  id: string;
  name: string;
  email: string;
  role: { value: UserRole; label: string };
  is_active: boolean;
  division?: Division | null;
  last_login_at: string | null;
  created_at: string | null;
  updated_at: string | null;
};

/** App\Enums\UserRole */
export const ROLE_OPTIONS: Option<UserRole>[] = [
  { value: "admin", label: "Admin" },
  { value: "asset_manager", label: "Manajer Aset" },
  { value: "employee", label: "Karyawan" },
];

export const USER_ROLES = ROLE_OPTIONS.map((option) => option.value) as [
  UserRole,
  ...UserRole[],
];

export const STATUS_OPTIONS: Option[] = [
  { value: "1", label: "Aktif" },
  { value: "0", label: "Nonaktif" },
];

/** UserRepository::SORTABLE */
export const USER_SORTABLE = ["name", "email", "role", "created_at", "last_login_at"] as const;

export type UserPayload = {
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  division_id: string | null;
  is_active: boolean;
};
