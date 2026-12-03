export type UserRole = "admin" | "asset_manager" | "employee";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: { value: UserRole; label: string };
  division?: { id: string; code: string; name: string } | null;
  is_active: boolean;
  last_login_at: string | null;
};

export type LoginPayload = {
  email: string;
  password: string;
};
