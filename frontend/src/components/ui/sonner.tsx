"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

const Toaster = ({ ...props }: ToasterProps) => {
  const { resolvedTheme = "light" } = useTheme()

  return (
    <Sonner
      theme={resolvedTheme as ToasterProps["theme"]}
      position="top-right"
      richColors={false}
      closeButton
      duration={4000}
      offset={16}
      gap={8}
      visibleToasts={4}
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
          "--width": "360px",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast:
            "cn-toast !items-start !gap-3 !border !border-border !bg-popover !text-popover-foreground !shadow-lg !shadow-black/5",
          title: "!text-sm !font-medium !text-foreground",
          description: "!text-xs !text-muted-foreground",
          icon: "!mt-0.5 !text-foreground",
          error:
            "data-[type=error]:!border-red-200 data-[type=error]:!bg-red-50 [&_[data-title]]:!text-red-900 [&_[data-description]]:!text-red-700 [&_[data-icon]]:!text-red-600 dark:data-[type=error]:!border-red-900/60 dark:data-[type=error]:!bg-red-950 dark:[&_[data-title]]:!text-red-100 dark:[&_[data-description]]:!text-red-300 dark:[&_[data-icon]]:!text-red-400",
          success: "[&_[data-icon]]:!text-emerald-600 dark:[&_[data-icon]]:!text-emerald-400",
          warning: "[&_[data-icon]]:!text-amber-600 dark:[&_[data-icon]]:!text-amber-400",
          actionButton: "!bg-primary !text-primary-foreground !rounded-md",
          cancelButton: "!bg-muted !text-muted-foreground !rounded-md",
          closeButton:
            "!left-auto !right-0 !translate-x-1/3 !-translate-y-1/3 !border-border !bg-background !text-muted-foreground hover:!text-foreground",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
