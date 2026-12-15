"use client";

import type { ReactNode } from "react";
import { Check, Copy, X } from "@/components/shared/site-icons";
import type { CopyStatus } from "@/lib/use-copy";
import { cn } from "@/lib/utils";

/** Swap the pixel glyphs immediately when reduced motion is active. */
export function CopyStatusIcon({
  status,
  className,
  idleIcon,
}: {
  status: CopyStatus;
  /** Extra classes for the glyph box. Size defaults to the shared icon size. */
  className?: string;
  /** Glyph shown while idle. Defaults to the copy icon. */
  idleIcon?: ReactNode;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn("relative inline-flex size-3.5 shrink-0", className)}
    >
      <span
        className={cn(
          "absolute inset-0 inline-flex items-center justify-center motion-safe:transition-[opacity,transform] motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none",
          status === "idle"
            ? "opacity-100 scale-100 rotate-0"
            : "pointer-events-none opacity-0 scale-70",
        )}
      >
        {idleIcon ?? <Copy className="size-full" />}
      </span>
      <span
        className={cn(
          "absolute inset-0 inline-flex items-center justify-center text-green-500 motion-safe:transition-[opacity,transform] motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none",
          status === "copied"
            ? "opacity-100 scale-100 rotate-0"
            : "pointer-events-none opacity-0 scale-50 -rotate-12",
        )}
      >
        <Check className="size-full" />
      </span>
      <span
        className={cn(
          "absolute inset-0 inline-flex items-center justify-center text-destructive motion-safe:transition-[opacity,transform] motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none",
          status === "error"
            ? "opacity-100 scale-100 rotate-0"
            : "pointer-events-none opacity-0 scale-50 -rotate-12",
        )}
      >
        <X className="size-full" />
      </span>
    </span>
  );
}
