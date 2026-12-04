"use client";

import { AlarmClockIcon, CalendarClockIcon, HandshakeIcon, HistoryIcon, Undo2Icon } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth/auth-provider";
import { StatStrip, type StatItem } from "@/components/common/stat-strip";
import { PageHeader } from "@/components/layout/page-header";
import { useDashboard } from "@/features/dashboard/hooks";
import { LoansTable } from "./loans-table";

export function LoansView() {
  const { canManageAssets } = useAuth();
  const { data } = useDashboard();
  const searchParams = useSearchParams();
  const status = searchParams.get("status");
  const overdue = searchParams.get("overdue") === "1";

  const items: StatItem[] = [
    {
      label: canManageAssets ? "Sedang dipinjam" : "Sedang Anda pinjam",
      value: data?.loans.active,
      icon: HandshakeIcon,
      tone: "amber",
      href: "/loans?status=borrowed",
      active: status === "borrowed" && !overdue,
    },
    {
      label: "Terlambat dikembalikan",
      value: data?.loans.overdue,
      icon: AlarmClockIcon,
      tone: data && data.loans.overdue === 0 ? "neutral" : "red",
      href: "/loans?overdue=1",
      active: overdue,
    },
    {
      label: `Jatuh tempo ≤ ${data?.due_soon_days ?? 3} hari`,
      value: data?.loans.due_soon,
      icon: CalendarClockIcon,
      tone: "blue",
      href: "/loans?status=borrowed&sort=due_date&direction=asc",
    },
    {
      label: "Dikembalikan bulan ini",
      value: data?.loans.returned_this_month,
      icon: Undo2Icon,
      tone: "emerald",
      href: "/loans?status=returned&sort=returned_at&direction=desc",
      active: status === "returned",
    },
  ];

  return (
    <>
      <PageHeader
        icon={HistoryIcon}
        title="Peminjaman"
        description={
          canManageAssets
            ? "Catat peminjaman dan pengembalian aset, pantau yang terlambat."
            : "Riwayat peminjaman aset Anda."
        }
      />
      <StatStrip items={items} />
      <LoansTable />
    </>
  );
}
