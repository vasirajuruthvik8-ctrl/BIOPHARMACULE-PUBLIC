import type { ReactNode } from "react";

type Tone = "teal" | "amber" | "primary";

const TONE_BG: Record<Tone, string> = {
  teal: "bg-teal",
  amber: "bg-amber",
  primary: "bg-primary",
};

const TONE_FILL: Record<Tone, string> = {
  teal: "var(--color-teal)",
  amber: "var(--color-amber)",
  primary: "var(--color-primary)",
};

/**
 * A full-width, bold-color section with a soft curved top edge (an SVG wave
 * of the same fill, overlapping the flat-color section below it — not a
 * clip-path on the section itself, so it stays responsive at any width).
 */
export function ColorBand({
  tone,
  children,
  className = "",
}: {
  tone: Tone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`relative ${TONE_BG[tone]} text-white ${className}`}>
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-12 -translate-y-[calc(100%-1px)] overflow-hidden sm:h-16"
        aria-hidden="true"
      >
        <svg viewBox="0 0 1440 100" preserveAspectRatio="none" className="h-full w-full">
          <path d="M0,100 C480,10 960,90 1440,20 L1440,100 L0,100 Z" fill={TONE_FILL[tone]} />
        </svg>
      </div>
      {children}
    </section>
  );
}
