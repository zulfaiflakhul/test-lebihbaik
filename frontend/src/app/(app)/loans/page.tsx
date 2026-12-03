import type { Metadata } from "next";
import { Suspense } from "react";
import { ListPageSkeleton } from "@/components/common/page-skeleton";
import { LoansView } from "@/features/loans/components/loans-view";

export const metadata: Metadata = {
  title: "Peminjaman | Asset Management",
};

export default function LoansPage() {
  return (
    <Suspense fallback={<ListPageSkeleton />}>
      <LoansView />
    </Suspense>
  );
}
