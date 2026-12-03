import { Suspense } from "react";
import Link from "next/link";
import { BoxesIcon } from "lucide-react";
import { UserMenu } from "@/components/layout/user-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/current-user";
import { HOME_PATH } from "@/lib/auth";

async function CurrentUserMenu() {
  const user = await getCurrentUser();
  return <UserMenu user={user} />;
}

export function AppHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href={HOME_PATH} className="flex items-center gap-2 text-sm font-medium">
          <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <BoxesIcon className="size-4" />
          </span>
          Asset Management
        </Link>
        <Suspense fallback={<Skeleton className="h-9 w-32" />}>
          <CurrentUserMenu />
        </Suspense>
      </div>
    </header>
  );
}
