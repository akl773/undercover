"use client";

import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  className?: string;
  narrow?: boolean;
}

export function Screen({ children, className = "", narrow }: Props) {
  return (
    <div
      className={[
        "mx-auto flex min-h-full w-full flex-col px-5 pb-10 pt-8 sm:px-6",
        narrow ? "max-w-md" : "max-w-lg",
        className,
      ].join(" ")}
    >
      {children}
    </div>
  );
}

export function BrandMark({ small }: { small?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div
        className={[
          "relative flex items-center justify-center rounded-full border-2 border-[var(--gold)] bg-[var(--ink-elevated)]",
          small ? "h-9 w-9" : "h-12 w-12",
        ].join(" ")}
        aria-hidden
      >
        <span
          className={[
            "absolute rounded-full bg-[var(--gold)]",
            small ? "h-2 w-2" : "h-2.5 w-2.5",
          ].join(" ")}
        />
        <span
          className={[
            "absolute bottom-[28%] h-[3px] w-[55%] rounded-sm bg-[var(--ink-red)]",
          ].join(" ")}
        />
      </div>
      <div>
        <p
          className={[
            "font-[family-name:var(--font-display)] uppercase tracking-[0.22em] text-[var(--gold)]",
            small ? "text-sm" : "text-base",
          ].join(" ")}
        >
          Undercover
        </p>
        {!small && (
          <p className="text-xs tracking-wide text-[var(--muted)]">
            Civilians · Undercover · Mr. White
          </p>
        )}
      </div>
    </div>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={[
        "rounded-2xl border border-[var(--line)] bg-[var(--ink-elevated)]/80 p-5 shadow-[0_20px_50px_rgba(0,0,0,0.35)] backdrop-blur-sm",
        className,
      ].join(" ")}
    >
      {children}
    </div>
  );
}

export function PhaseLabel({ children }: { children: ReactNode }) {
  return (
    <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--gold)]">
      {children}
    </p>
  );
}
