import { LogoutSync } from "@/components/auth/logout-sync";
import { AppHeader } from "@/components/layout/app-header";

/** Layout untuk semua halaman yang butuh login (dilindungi src/proxy.ts). */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-svh flex-1 flex-col bg-muted/30">
      <AppHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
        {children}
      </main>
      <LogoutSync />
    </div>
  );
}
