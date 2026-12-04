"use client";

import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { CheckIcon, CopyIcon, PrinterIcon, ScanLineIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useOrigin } from "@/hooks/use-origin";
import type { Asset } from "../types";
import { PrintLabelDialog } from "./print-label-dialog";

export function AssetQrCard({ asset }: { asset: Asset }) {
  const origin = useOrigin();
  const url = origin ? `${origin}/assets/${asset.id}` : "";
  const [printOpen, setPrintOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Gagal menyalin tautan.");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ScanLineIcon className="size-4 text-muted-foreground" />
          Label QR
        </CardTitle>
        <CardDescription>Pindai untuk langsung membuka halaman aset ini.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-3">
        <div className="rounded-xl bg-white p-3 ring-1 ring-foreground/10">
          {url ? (
            <QRCodeSVG value={url} size={148} level="M" marginSize={0} title={`QR ${asset.code}`} />
          ) : (
            <Skeleton className="size-[148px] bg-neutral-200" />
          )}
        </div>
        <span className="font-mono text-sm font-semibold tracking-wide">{asset.code}</span>
        <div className="flex w-full items-center gap-1 rounded-lg bg-muted px-2.5 py-1 text-xs text-muted-foreground">
          <span className="min-w-0 flex-1 break-all" title={url}>
            {url || "-"}
          </span>
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={copyLink}
            disabled={!url}
            aria-label="Salin tautan aset"
          >
            {copied ? <CheckIcon /> : <CopyIcon />}
          </Button>
        </div>
      </CardContent>
      <CardFooter>
        <Button variant="outline" className="w-full" onClick={() => setPrintOpen(true)} disabled={!url}>
          <PrinterIcon data-icon="inline-start" />
          Pratinjau &amp; cetak label
        </Button>
      </CardFooter>

      <PrintLabelDialog asset={asset} url={url} open={printOpen} onOpenChange={setPrintOpen} />
    </Card>
  );
}
