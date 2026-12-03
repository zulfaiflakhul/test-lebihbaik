import type { Metadata } from "next";
import { Suspense } from "react";
import { ListPageSkeleton } from "@/components/common/page-skeleton";
import { AssetsView } from "@/features/assets/components/assets-view";

export const metadata: Metadata = {
  title: "Aset | Asset Management",
};

export default function AssetsPage() {
  return (
    // AssetsView membaca searchParams (state tabel di URL).
    <Suspense fallback={<ListPageSkeleton />}>
      <AssetsView />
    </Suspense>
  );
}
