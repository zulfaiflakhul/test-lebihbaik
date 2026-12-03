import type { Metadata } from "next";
import { Suspense } from "react";
import { ListPageSkeleton } from "@/components/common/page-skeleton";
import { DivisionsView } from "@/features/divisions/components/divisions-view";

export const metadata: Metadata = {
  title: "Divisi | Asset Management",
};

export default function DivisionsPage() {
  return (
    // DivisionsView membaca searchParams (state tabel di URL).
    <Suspense fallback={<ListPageSkeleton />}>
      <DivisionsView />
    </Suspense>
  );
}
