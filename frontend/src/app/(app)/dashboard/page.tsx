import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/current-user";

export const metadata: Metadata = {
  title: "Dashboard | Asset Management",
};

async function WelcomeCard() {
  const user = await getCurrentUser();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <CardTitle>Halo, {user.name}</CardTitle>
          <Badge variant="secondary">{user.role.label}</Badge>
        </div>
        <CardDescription>
          {user.division ? `Divisi ${user.division.name}. ` : ""}
          Anda berhasil masuk ke sistem manajemen aset.
        </CardDescription>
      </CardHeader>
    </Card>
  );
}

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Dashboard" description="Ringkasan aktivitas aset dan peminjaman." />
      <Suspense fallback={<Skeleton className="h-24 w-full rounded-xl" />}>
        <WelcomeCard />
      </Suspense>
    </>
  );
}
