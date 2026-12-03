import type { Metadata } from "next";
import { Suspense } from "react";
import { ListPageSkeleton } from "@/components/common/page-skeleton";
import { UsersView } from "@/features/users/components/users-view";

export const metadata: Metadata = {
  title: "Pengguna | Asset Management",
};

export default function UsersPage() {
  return (
    <Suspense fallback={<ListPageSkeleton />}>
      <UsersView />
    </Suspense>
  );
}
