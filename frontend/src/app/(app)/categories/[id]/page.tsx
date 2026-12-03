import type { Metadata } from "next";
import { Suspense } from "react";
import { DetailPageSkeleton } from "@/components/common/page-skeleton";
import { CategoryDetailView } from "@/features/categories/components/category-detail-view";

export const metadata: Metadata = {
  title: "Detail Kategori | Asset Management",
};

async function CategoryDetail({ params }: { params: PageProps<"/categories/[id]">["params"] }) {
  const { id } = await params;
  return <CategoryDetailView id={id} />;
}

export default function CategoryDetailPage(props: PageProps<"/categories/[id]">) {
  return (
    <Suspense fallback={<DetailPageSkeleton />}>
      <CategoryDetail params={props.params} />
    </Suspense>
  );
}
