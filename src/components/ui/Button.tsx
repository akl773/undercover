"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { playSfx, type SfxKind } from "@/lib/sfx";

type Variant = "primary" | "secondary" | "danger" | "ghost" | "gold";

const variants: Record<Variant, string> = {
  primary:
    "bg-[var(--ink-red)] text-[var(--paper)] hover:bg-[#a83232] shadow-[0_4px_0_#5c1a1a] active:translate-y-0.5 active:shadow-[0_2px_0_#5c1a1a]",
  secondary:
    "bg-[var(--ink-elevated)] text-[var(--paper)] border border-[var(--line)] hover:border-[var(--gold)] hover:text-[var(--gold)]",
  danger:
    "bg-transparent text-[var(--ink-red)] border border-[var(--ink-red)]/50 hover:bg-[var(--ink-red)]/10",
  ghost:
    "bg-transparent text-[var(--muted)] hover:text-[var(--paper)] underline-offset-4 hover:underline",
  gold: "bg-[var(--gold)] text-[var(--ink)] hover:bg-[#f0d56a] shadow-[0_4px_0_#8a7020] active:translate-y-0.5 active:shadow-[0_2px_0_#8a7020] font-semibold",
};

const defaultSfx: Record<Variant, SfxKind> = {
  primary: "tap",
  secondary: "soft",
  danger: "danger",
  ghost: "soft",
  gold: "confirm",
};

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  children: ReactNode;
  fullWidth?: boolean;
  /** Override click sound; pass null to silence */
  sfx?: SfxKind | null;
}

export function Button({
  variant = "primary",
  children,
  fullWidth,
  className = "",
  type = "button",
  sfx,
  onClick,
  ...rest
}: Props) {
  return (
    <button
      type={type}
      className={[
        "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-base font-medium tracking-wide transition-all duration-150 disabled:opacity-40 disabled:pointer-events-none",
        variants[variant],
        fullWidth ? "w-full" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      onClick={(e) => {
        if (sfx !== null) {
          playSfx(sfx ?? defaultSfx[variant]);
        }
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </button>
  );
}
