"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { FormInput } from "@/components/form/form-input";
import { LoadingButton } from "@/components/common/loading-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { FieldGroup } from "@/components/ui/field";
import { getErrorMessage } from "@/lib/api";
import { authApi, getSafeRedirect } from "@/lib/auth";
import { applyServerErrors } from "@/lib/form";
import { loginSchema, type LoginValues } from "@/lib/validations/auth";

const REASON_MESSAGES: Record<string, string> = {
  logout: "Anda telah keluar.",
  expired: "Sesi Anda telah berakhir. Silakan login kembali.",
};

const DEMO_PASSWORD = "password";

const DEMO_ACCOUNTS = [
  { label: "Admin", email: "admin@lebihbaik.test" },
  { label: "Manajer", email: "manager@lebihbaik.test" },
  { label: "Karyawan", email: "karyawan@lebihbaik.test" },
] as const;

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
    setValue,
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

  const loginAsDemo = (email: string) => {
    setValue("email", email, { shouldValidate: true });
    setValue("password", DEMO_PASSWORD, { shouldValidate: true });
    void onSubmit();
  };

  return (
    <>
      <Card>
        <CardContent className="pt-2">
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

          <div className="mt-6 flex flex-col gap-3">
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <Separator className="flex-1" />
              Masuk cepat dengan akun demo
              <Separator className="flex-1" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map((account) => (
                <Button
                  key={account.email}
                  type="button"
                  variant="outline"
                  disabled={isSubmitting}
                  onClick={() => loginAsDemo(account.email)}
                >
                  {account.label}
                </Button>
              ))}
            </div>
            <p className="text-center text-xs text-muted-foreground">
              Kata sandi semua akun demo: <code className="font-mono">{DEMO_PASSWORD}</code>
            </p>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
