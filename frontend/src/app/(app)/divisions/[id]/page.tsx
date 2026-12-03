import type { Metadata } from "next";
import { Suspense } from "react";
import { ListPageSkeleton } from "@/components/common/page-skeleton";
import { DivisionDetailView } from "@/features/divisions/components/division-detail-view";

export const metadata: Metadata = {
  title: "Detail Divisi | Asset Management",
};

async function DivisionDetail({ params }: { params: PageProps<"/divisions/[id]">["params"] }) {
  const { id } = await params;
  return <DivisionDetailView id={id} />;
}

export default function DivisionDetailPage(props: PageProps<"/divisions/[id]">) {
  return (
    <Suspense fallback={<ListPageSkeleton />}>
      <DivisionDetail params={props.params} />
    </Suspense>
  );
}
