import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { DashboardSummary } from "../types";
import { percent } from "../utils";

const SEGMENTS = [
  { key: "available", label: "Tersedia", color: "bg-emerald-500" },
  { key: "borrowed", label: "Dipinjam", color: "bg-amber-500" },
  { key: "damaged", label: "Rusak", color: "bg-red-500" },
] as const;

export function AssetCompositionCard({
  summary,
  className,
}: {
  summary: DashboardSummary;
  className?: string;
}) {
  const { assets, categories } = summary;

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Komposisi aset</CardTitle>
        <CardDescription>{formatNumber(assets.total)} aset terdaftar</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-col gap-3">
          <div className="flex h-3 overflow-hidden rounded-full bg-muted">
            {SEGMENTS.map((segment) => (
              <div
                key={segment.key}
                className={segment.color}
                style={{ width: `${percent(assets[segment.key], assets.total)}%` }}
                title={`${segment.label}: ${assets[segment.key]}`}
              />
            ))}
          </div>
          <ul className="grid grid-cols-3 gap-2">
            {SEGMENTS.map((segment) => (
              <li key={segment.key}>
                <Link
                  href={`/assets?status=${segment.key}`}
                  className="flex flex-col gap-0.5 rounded-md p-1.5 -m-1.5 hover:bg-muted/60"
                >
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span aria-hidden className={cn("size-2 rounded-full", segment.color)} />
                    {segment.label}
                  </span>
                  <span className="font-semibold tabular-nums">
                    {formatNumber(assets[segment.key])}
                    <span className="ml-1 text-xs font-normal text-muted-foreground">
                      {percent(assets[segment.key], assets.total)}%
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {categories.length > 0 && (
          <div className="flex flex-col gap-3 border-t pt-4">
            <span className="text-xs font-medium text-muted-foreground">
              Ketersediaan per kategori
            </span>
            <ul className="flex flex-col gap-3">
              {categories.map((category) => (
                <li key={category.id}>
                  <Link href={`/categories/${category.id}`} className="group flex flex-col gap-1.5">
                    <span className="flex items-start justify-between gap-2 text-sm">
                      <span className="break-words group-hover:underline">{category.name}</span>
                      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                        {formatNumber(category.available)}/{formatNumber(category.total)} tersedia
                      </span>
                    </span>
                    <span className="h-1.5 overflow-hidden rounded-full bg-muted">
                      <span
                        className="block h-full rounded-full bg-emerald-500"
                        style={{ width: `${percent(category.available, category.total)}%` }}
                      />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
