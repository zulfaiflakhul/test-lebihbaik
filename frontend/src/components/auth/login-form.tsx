"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { FormInput } from "@/components/form/form-input";
import { LoadingButton } from "@/components/common/loading-button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { getErrorMessage } from "@/lib/api";
import { authApi, getSafeRedirect } from "@/lib/auth";
import { applyServerErrors } from "@/lib/form";
import { loginSchema, type LoginValues } from "@/lib/validations/auth";

const REASON_MESSAGES: Record<string, string> = {
  logout: "Anda telah keluar.",
  expired: "Sesi Anda telah berakhir. Silakan login kembali.",
};

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Alasan diarahkan ke halaman ini (lihat lib/navigation.ts).
  const reason = searchParams.get("reason");
  useEffect(() => {
    const message = reason ? REASON_MESSAGES[reason] : undefined;
    if (message) toast.info(message, { id: `login-reason-${reason}` });
  }, [reason]);

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const {
    control,
    handleSubmit,
    setError,
    resetField,
    formState: { isSubmitting },
  } = form;

  const onSubmit = handleSubmit(async (values) => {
    try {
      const res = await authApi.login(values);
      toast.success(res.message || "Login berhasil.", {
        description: `Selamat datang, ${res.data.user.name}.`,
      });
      router.replace(getSafeRedirect(searchParams.get("redirect")));
      router.refresh();
    } catch (error) {
      if (applyServerErrors(error, setError)) return;
      resetField("password");
      toast.error(getErrorMessage(error));
    }
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Masuk</CardTitle>
        <CardDescription>
          Masukkan email dan kata sandi akun Anda.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} noValidate>
          <FieldGroup>
            <FormInput
              control={control}
              name="email"
              label="Email"
              type="email"
              placeholder="nama@perusahaan.com"
              autoComplete="email"
              autoFocus
              disabled={isSubmitting}
            />
            <FormInput
              control={control}
              name="password"
              label="Kata sandi"
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
              disabled={isSubmitting}
            />
            <LoadingButton
              type="submit"
              size="lg"
              className="w-full"
              loading={isSubmitting}
              loadingText="Memproses..."
            >
              Masuk
            </LoadingButton>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
