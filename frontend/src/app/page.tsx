import { redirect } from "next/navigation";
import { HOME_PATH } from "@/lib/auth";

// Pengalihan utama dilakukan di src/proxy.ts (cek sesi ke backend).
// Ini hanya fallback; /dashboard sendiri tetap dilindungi proxy.
export default function RootPage() {
  redirect(HOME_PATH);
}
