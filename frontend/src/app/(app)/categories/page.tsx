import type { Metadata } from "next";
import { Suspense } from "react";
import { ListPageSkeleton } from "@/components/common/page-skeleton";
import { CategoriesView } from "@/features/categories/components/categories-view";

export const metadata: Metadata = {
  title: "Kategori Aset | Asset Management",
};

export default function CategoriesPage() {
  return (
    // CategoriesView membaca searchParams (state tabel di URL).
    <Suspense fallback={<ListPageSkeleton />}>
      <CategoriesView />
    </Suspense>
  );
}
