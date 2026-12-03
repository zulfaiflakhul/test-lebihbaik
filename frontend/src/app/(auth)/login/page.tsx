import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Masuk | Asset Management",
};

export default function LoginPage() {
  return (
    // LoginForm membaca searchParams (?redirect=), jadi perlu Suspense
    // agar sisa halaman tetap bisa di-prerender (Cache Components).
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
