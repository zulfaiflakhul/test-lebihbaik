import { QRCodeSVG } from "qrcode.react";
import { cn } from "@/lib/utils";
import type { Asset } from "../types";

export type AssetLabelSize = "small" | "standard";

export const ASSET_LABEL_SIZES: { value: AssetLabelSize; label: string; dimension: string }[] = [
  { value: "standard", label: "Standar", dimension: "70 × 35 mm" },
  { value: "small", label: "Kecil", dimension: "50 × 25 mm" },
];

const SIZE_STYLES: Record<AssetLabelSize, { width: string; height: string; qr: string }> = {
  standard: { width: "70mm", height: "35mm", qr: "27mm" },
  small: { width: "50mm", height: "25mm", qr: "19mm" },
};

type AssetLabelProps = {
  asset: Pick<Asset, "code" | "name" | "category">;
  url: string;
  size?: AssetLabelSize;
  className?: string;
};

export function AssetLabel({ asset, url, size = "standard", className }: AssetLabelProps) {
  const style = SIZE_STYLES[size];
  const isSmall = size === "small";

  return (
    <div
      className={cn(
        "asset-label flex shrink-0 items-center overflow-hidden rounded-[2mm] border border-dashed border-neutral-400 bg-white text-black",
        isSmall ? "gap-[2mm] p-[2.5mm]" : "gap-[3mm] p-[3.5mm]",
        className,
      )}
      style={{ width: style.width, height: style.height }}
    >
      <QRCodeSVG
        value={url}
        level="M"
        marginSize={0}
        bgColor="#ffffff"
        fgColor="#000000"
        title={`QR ${asset.code}`}
        style={{ width: style.qr, height: style.qr, flexShrink: 0 }}
      />
      <div className="flex min-w-0 flex-1 flex-col justify-between self-stretch">
        <span
          className={cn(
            "font-semibold tracking-[0.12em] text-neutral-500 uppercase",
            isSmall ? "text-[5pt]" : "text-[5.5pt]",
          )}
        >
          Inventaris kantor
        </span>
        <div className="flex min-w-0 flex-col gap-[0.5mm]">
          <span
            className={cn(
              "leading-tight font-semibold break-words",
              isSmall ? "line-clamp-1 text-[6.5pt]" : "line-clamp-2 text-[8pt]",
            )}
          >
            {asset.name}
          </span>
          {!isSmall && asset.category && (
            <span className="truncate text-[6pt] text-neutral-600">{asset.category.name}</span>
          )}
        </div>
        <span
          className={cn(
            "truncate border-t border-neutral-300 pt-[1mm] font-mono font-bold tracking-wide",
            isSmall ? "text-[7.5pt]" : "text-[10pt]",
          )}
        >
          {asset.code}
        </span>
      </div>
    </div>
  );
}
