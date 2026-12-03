import { z } from "zod";
import { USER_ROLES, type User, type UserPayload } from "./types";

const PASSWORD_MESSAGE = "Kata sandi minimal 8 karakter dan mengandung huruf serta angka.";

function isStrongPassword(value: string) {
  return value.length >= 8 && /[A-Za-z]/.test(value) && /\d/.test(value);
}

/**
 * Selaras dengan StoreUserRequest / UpdateUserRequest + UserService:
 * - password wajib saat tambah; saat ubah boleh kosong (= tidak diganti)
 * - divisi wajib untuk peran selain admin
 */
export function createUserSchema(mode: "create" | "edit") {
  return z
    .object({
      name: z
        .string()
        .trim()
        .min(1, "Nama wajib diisi.")
        .max(100, "Nama maksimal 100 karakter."),
      email: z
        .string()
        .trim()
        .min(1, "Email wajib diisi.")
        .max(255, "Email maksimal 255 karakter.")
        .pipe(z.email("Format email tidak valid.")),
      password: z.string().max(255, "Kata sandi maksimal 255 karakter."),
      role: z.enum(USER_ROLES, { error: "Peran wajib dipilih." }),
      division_id: z.string(),
      is_active: z.boolean(),
    })
    .superRefine((values, ctx) => {
      if (mode === "create" && !values.password) {
        ctx.addIssue({ code: "custom", path: ["password"], message: "Kata sandi wajib diisi." });
      } else if (values.password && !isStrongPassword(values.password)) {
        ctx.addIssue({ code: "custom", path: ["password"], message: PASSWORD_MESSAGE });
      }

      if (values.role !== "admin" && !values.division_id) {
        ctx.addIssue({
          code: "custom",
          path: ["division_id"],
          message: "Divisi wajib diisi untuk peran selain admin.",
        });
      }
    });
}

export type UserFormValues = z.infer<ReturnType<typeof createUserSchema>>;

export const USER_FORM_FIELDS = [
  "name",
  "email",
  "password",
  "role",
  "division_id",
  "is_active",
] as const;

export const EMPTY_USER_FORM: UserFormValues = {
  name: "",
  email: "",
  password: "",
  role: "employee",
  division_id: "",
  is_active: true,
};

export function userToFormValues(user: User): UserFormValues {
  return {
    name: user.name,
    email: user.email,
    password: "",
    role: user.role.value,
    division_id: user.division?.id ?? "",
    is_active: user.is_active,
  };
}

export function toUserPayload(values: UserFormValues): UserPayload {
  return {
    name: values.name.trim(),
    email: values.email.trim().toLowerCase(),
    role: values.role,
    division_id: values.division_id || null,
    is_active: values.is_active,
    // Kosong saat ubah = kata sandi tidak diganti.
    ...(values.password ? { password: values.password } : {}),
  };
}
