import type { Metadata } from "next";
import { Suspense } from "react";
import { DetailPageSkeleton } from "@/components/common/page-skeleton";
import { LoanDetailView } from "@/features/loans/components/loan-detail-view";

export const metadata: Metadata = {
  title: "Detail Peminjaman | Asset Management",
};

async function LoanDetail({ params }: { params: PageProps<"/loans/[id]">["params"] }) {
  const { id } = await params;
  return <LoanDetailView id={id} />;
}

export default function LoanDetailPage(props: PageProps<"/loans/[id]">) {
  return (
    <Suspense fallback={<DetailPageSkeleton />}>
      <LoanDetail params={props.params} />
    </Suspense>
  );
}
