import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * KithFind mark: a search lens with a check inside it.
 * Reads as "search, then found / verified" at any size.
 */
export function KithFindMark({
  size = 32,
  tone = "dark",
  className,
}: {
  size?: number;
  /** dark = green tile, white glyph. light = white tile, green glyph. */
  tone?: "dark" | "light";
  className?: string;
}) {
  const tile = tone === "dark" ? "#123D32" : "#FFFFFF";
  const glyph = tone === "dark" ? "#FFFFFF" : "#123D32";
  const accent = tone === "dark" ? "#8DB4E8" : "#315D9B";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="48" height="48" rx="12" fill={tile} />
      <circle cx="22" cy="22" r="10" stroke={glyph} strokeWidth="4" />
      <path
        d="M17.8 22.3 20.8 25.3 26.6 19.1"
        stroke={accent}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M29.5 29.5 36.5 36.5" stroke={glyph} strokeWidth="4.6" strokeLinecap="round" />
    </svg>
  );
}

export function KithFindWordmark({
  className,
  subtitle,
}: {
  className?: string;
  subtitle?: string;
}) {
  return (
    <span className={cn("flex flex-col leading-none", className)}>
      <span className="text-[17px] font-bold tracking-tight text-[#123D32]">
        Kith<span className="text-[#315D9B]">Find</span>
      </span>
      {subtitle ? (
        <span className="mt-1 text-[11px] font-medium text-slate-400">{subtitle}</span>
      ) : null}
    </span>
  );
}
