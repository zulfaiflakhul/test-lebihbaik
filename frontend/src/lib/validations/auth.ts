import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email wajib diisi.")
    .max(255, "Email maksimal 255 karakter.")
    .pipe(z.email("Format email tidak valid.")),
  password: z
    .string()
    .min(1, "Kata sandi wajib diisi.")
    .max(255, "Kata sandi maksimal 255 karakter."),
});

export type LoginValues = z.infer<typeof loginSchema>;
