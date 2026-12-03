import { BoxesIcon } from "lucide-react";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-svh flex-1 flex-col items-center justify-center bg-muted/40 p-6">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <div className="flex items-center justify-center gap-2 font-medium">
          <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <BoxesIcon className="size-4" />
          </span>
          Asset Management
        </div>
        {children}
        <p className="text-center text-xs text-muted-foreground">
          Hubungi admin bila Anda belum memiliki akun.
        </p>
      </div>
    </div>
  );
}
