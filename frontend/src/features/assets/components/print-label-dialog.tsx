"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { PrinterIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { Asset } from "../types";
import { ASSET_LABEL_SIZES, AssetLabel, type AssetLabelSize } from "./asset-label";

const COPY_OPTIONS = [1, 4, 8, 12] as const;

type PrintLabelDialogProps = {
  asset: Asset;
  url: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function PrintLabelDialog({ asset, url, open, onOpenChange }: PrintLabelDialogProps) {
  const [size, setSize] = useState<AssetLabelSize>("standard");
  const [copies, setCopies] = useState<number>(1);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader className="flex-row items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <PrinterIcon className="size-5" />
            </span>
            <div className="flex min-w-0 flex-col gap-1 pr-6">
              <DialogTitle>Cetak label aset</DialogTitle>
              <DialogDescription>
                Tempel label pada barang. Memindai QR akan membuka halaman detail {asset.code}.
              </DialogDescription>
            </div>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-2">
            <OptionGroup label="Ukuran label">
              {ASSET_LABEL_SIZES.map((option) => (
                <OptionButton
                  key={option.value}
                  active={size === option.value}
                  onClick={() => setSize(option.value)}
                >
                  {option.label}
                  <span className="text-xs opacity-70">{option.dimension}</span>
                </OptionButton>
              ))}
            </OptionGroup>
            <OptionGroup label="Jumlah salinan">
              {COPY_OPTIONS.map((value) => (
                <OptionButton key={value} active={copies === value} onClick={() => setCopies(value)}>
                  {value}
                </OptionButton>
              ))}
            </OptionGroup>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-x-3 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">Pratinjau cetak</span>
              <span>
                {copies} label · A4 · ukuran asli
              </span>
            </div>
            <div className="min-h-48 overflow-x-auto rounded-xl bg-[repeating-linear-gradient(45deg,transparent,transparent_8px,var(--muted)_8px,var(--muted)_9px)] p-4 ring-1 ring-foreground/10 sm:p-6">
              <div className="mx-auto w-fit rounded-sm shadow-lg ring-1 ring-black/5">
                <AssetLabel asset={asset} url={url} size={size} className="rounded-none" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Garis putus-putus adalah panduan potong. Untuk hasil terbaik, nonaktifkan &ldquo;Headers and
              footers&rdquo; dan atur skala ke 100% di dialog cetak browser.
            </p>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Tutup
            </Button>
            <Button onClick={() => window.print()} disabled={!url}>
              <PrinterIcon data-icon="inline-start" />
              Cetak {copies > 1 ? `${copies} label` : "label"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {open &&
        createPortal(
          <div className="print-area" aria-hidden>
            {Array.from({ length: copies }, (_, index) => (
              <AssetLabel key={index} asset={asset} url={url} size={size} />
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}

function OptionGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-2">
      <span className="text-sm font-medium">{label}</span>
      <div className="flex gap-1 rounded-lg bg-muted p-1">{children}</div>
    </div>
  );
}

function OptionButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex flex-1 flex-col items-center justify-center rounded-md px-2 py-1.5 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        active
          ? "bg-background text-foreground shadow-sm ring-1 ring-foreground/10"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}
