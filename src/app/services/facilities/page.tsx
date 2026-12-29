import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { Reveal, RevealGroup, SlideReveal } from "@/components/motion/reveal";
import { CornerMark } from "@/components/content/corner-mark";
import { MoleculeIcon, GearIcon, ScaleUpIcon } from "@/components/content/icons";
import { BLUEPRINT_GRID } from "@/lib/blueprint-grid";
import { getPage } from "@/lib/pages";

export const metadata: Metadata = {
  title: "Facilities",
  description:
    "A state-of-the-art laboratory equipped for advanced research, process development, and scale-up at BioPharmacule.",
};

const CAPABILITY_ICONS = [<MoleculeIcon key="mol" />, <GearIcon key="gear" />, <ScaleUpIcon key="scale" />];

export default async function FacilitiesPage() {
  const page = await getPage("services/facilities");
  if (!page) notFound();

  const { paragraphs = [], subheading, list = [] } = page.content;
  const overview = paragraphs[0];

  return (
    <>
      <div className="border-b border-border bg-surface">
        <Container className="py-5 sm:py-6">
          <Reveal>
            <p className="font-mono text-xs font-semibold uppercase tracking-wide text-primary">
              Services &middot; Facilities
            </p>
            <h1 className="mt-3 max-w-2xl font-serif text-4xl font-semibold leading-[1.1] tracking-tight text-ink text-balance sm:text-5xl">
              One facility. Research, development, and scale-up.
            </h1>
          </Reveal>
        </Container>
      </div>

      <Container className="max-w-2xl py-6 sm:py-8">
        {overview && (
          <Reveal>
            <p className="font-serif text-xl leading-relaxed text-ink sm:text-2xl">{overview}</p>
          </Reveal>
        )}
      </Container>

      {subheading && list.length > 0 && (
        <Container className="pb-8 sm:pb-10">
          <Reveal>
            <p className="font-mono text-xs font-semibold uppercase tracking-wide text-ink-faint">{subheading}</p>
          </Reveal>

          <div className="relative mt-4 overflow-hidden rounded-lg border border-border p-8 sm:p-12" style={BLUEPRINT_GRID}>
            <CornerMark className="absolute left-3 top-3 text-sapphire/40" />
            <CornerMark className="absolute right-3 top-3 rotate-90 text-sapphire/40" />
            <CornerMark className="absolute bottom-3 left-3 -rotate-90 text-sapphire/40" />
            <CornerMark className="absolute bottom-3 right-3 rotate-180 text-sapphire/40" />

            <RevealGroup stagger={0.08} className="relative grid gap-8 sm:grid-cols-3">
              {list.map((item, index) => (
                <SlideReveal key={index} direction={index % 2 === 0 ? "left" : "right"}>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-sapphire ring-1 ring-sapphire/30 [&_svg]:h-4 [&_svg]:w-4">
                    {CAPABILITY_ICONS[index % CAPABILITY_ICONS.length]}
                  </span>
                  <p className="mt-2 font-mono text-[11px] font-semibold uppercase tracking-wide text-sapphire">
                    Fig. {String(index + 1).padStart(2, "0")}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-ink">{item}</p>
                </SlideReveal>
              ))}
            </RevealGroup>
          </div>
        </Container>
      )}

      <Container className="pb-8 sm:pb-10">
        <Reveal className="flex flex-col items-start justify-between gap-4 rounded-lg border border-teal/25 bg-teal-soft p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-ink">Have a research or scale-up requirement?</h2>
            <p className="mt-1 text-sm text-ink-soft">
              See how our CRO/CMO engagements work, or reach out directly.
            </p>
          </div>
          <div className="flex shrink-0 gap-3">
            <ButtonLink href="/services/cro-cmo" variant="secondary">
              CRO / CMO
            </ButtonLink>
            <ButtonLink href="/contact" variant="primary">
              Contact us
            </ButtonLink>
          </div>
        </Reveal>
      </Container>
    </>
  );
}
