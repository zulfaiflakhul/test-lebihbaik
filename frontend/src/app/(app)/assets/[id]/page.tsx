import type { Metadata } from "next";
import { Suspense } from "react";
import { DetailPageSkeleton } from "@/components/common/page-skeleton";
import { AssetDetailView } from "@/features/assets/components/asset-detail-view";

export const metadata: Metadata = {
  title: "Detail Aset | Asset Management",
};

async function AssetDetail({ params }: { params: PageProps<"/assets/[id]">["params"] }) {
  const { id } = await params;
  return <AssetDetailView id={id} />;
}

export default function AssetDetailPage(props: PageProps<"/assets/[id]">) {
  return (
    <Suspense fallback={<DetailPageSkeleton />}>
      <AssetDetail params={props.params} />
    </Suspense>
  );
}
