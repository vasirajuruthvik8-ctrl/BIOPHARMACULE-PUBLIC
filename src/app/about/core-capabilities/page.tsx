import type { Metadata } from "next";
import { Fragment } from "react";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { Reveal, SlideReveal } from "@/components/motion/reveal";
import { MicroscopeIcon, FlaskIcon, ScaleUpIcon } from "@/components/content/icons";
import { getPage } from "@/lib/pages";

export const metadata: Metadata = {
  title: "Core Capabilities",
  description:
    "Custom research, custom synthesis, and scale-up — BioPharmacule's core capabilities for biotech and pharmaceutical partners.",
};

const CAPABILITY_ICONS: Record<string, React.ReactNode> = {
  "Custom Research": <MicroscopeIcon />,
  "Custom Synthesis": <FlaskIcon />,
  "Scale-up": <ScaleUpIcon />,
};

export default async function CoreCapabilitiesPage() {
  const page = await getPage("about/core-capabilities");
  if (!page) notFound();

  const capabilities = page.content.capabilities ?? [];

  return (
    <>
      <div className="border-b border-border bg-surface">
        <Container className="py-5 sm:py-6">
          <Reveal>
            <p className="font-mono text-xs font-semibold uppercase tracking-wide text-primary">
              About BioPharmacule &middot; Core Capabilities
            </p>
            <h1 className="mt-3 max-w-2xl font-serif text-4xl font-semibold leading-[1.1] tracking-tight text-ink text-balance sm:text-5xl">
              Research. Synthesis. Scale-up.
            </h1>
            <p className="mt-4 max-w-xl text-base text-ink-soft">
              One capability leads to the next — under one roof, with one team.
            </p>
          </Reveal>
        </Container>
      </div>

      <Container className="py-6 sm:py-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-stretch">
          {capabilities.map((cap, index) => (
            <Fragment key={cap.title}>
              <SlideReveal
                direction={index % 2 === 0 ? "left" : "right"}
                delay={index * 0.08}
                className="sm:flex-1"
              >
                <details className="group h-full rounded-lg border border-border bg-surface p-5 transition-colors open:border-teal/50 open:bg-teal-soft/40 sm:p-6">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
                    <span className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-soft text-teal [&_svg]:h-4 [&_svg]:w-4">
                        {CAPABILITY_ICONS[cap.title] ?? <FlaskIcon />}
                      </span>
                      <span className="font-serif text-lg font-semibold text-ink">{cap.title}</span>
                    </span>
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 14 14"
                      fill="none"
                      aria-hidden="true"
                      className="shrink-0 text-ink-faint transition-transform duration-200 group-open:rotate-180"
                    >
                      <path
                        d="M3 5.5 7 9l4-3.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </summary>
                  <p className="mt-3 pl-12 text-sm leading-relaxed text-ink-soft">{cap.body}</p>
                </details>
              </SlideReveal>

              {index < capabilities.length - 1 && (
                <div className="hidden shrink-0 items-center justify-center sm:flex" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="text-teal/40">
                    <path
                      d="M4 10h11m0 0l-4-4m4 4l-4 4"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              )}
            </Fragment>
          ))}
        </div>
      </Container>
    </>
  );
}
