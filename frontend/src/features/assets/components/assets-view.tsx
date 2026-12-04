"use client";

import { CircleCheckIcon, HandshakeIcon, PackageIcon, WrenchIcon } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { StatStrip, type StatItem } from "@/components/common/stat-strip";
import { PageHeader } from "@/components/layout/page-header";
import { useDashboard } from "@/features/dashboard/hooks";
import { AssetsTable } from "./assets-table";

export function AssetsView() {
  const { data } = useDashboard();
  const status = useSearchParams().get("status");

  const items: StatItem[] = [
    {
      label: "Total aset",
      value: data?.assets.total,
      icon: PackageIcon,
      tone: "blue",
      href: "/assets",
      active: !status,
    },
    {
      label: "Tersedia",
      value: data?.assets.available,
      icon: CircleCheckIcon,
      tone: "emerald",
      href: "/assets?status=available",
      active: status === "available",
    },
    {
      label: "Sedang dipinjam",
      value: data?.assets.borrowed,
      icon: HandshakeIcon,
      tone: "amber",
      href: "/assets?status=borrowed",
      active: status === "borrowed",
    },
    {
      label: "Rusak",
      value: data?.assets.damaged,
      icon: WrenchIcon,
      tone: data && data.assets.damaged === 0 ? "neutral" : "red",
      href: "/assets?status=damaged",
      active: status === "damaged",
    },
  ];

  return (
    <>
      <PageHeader
        icon={PackageIcon}
        title="Aset"
        description="Daftar inventaris aset perusahaan beserta siapa yang sedang meminjam."
      />
      <StatStrip items={items} />
      <AssetsTable />
    </>
  );
}
