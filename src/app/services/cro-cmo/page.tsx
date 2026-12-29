import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { Reveal, SlideReveal } from "@/components/motion/reveal";
import { MicroscopeIcon, FacilityIcon } from "@/components/content/icons";
import { getPage } from "@/lib/pages";

export const metadata: Metadata = {
  title: "CRO / CMO",
  description:
    "Dedicated custom research and manufacturing engagements, guided by a Project Management Office, from BioPharmacule.",
};

const SECTION_ICONS: Record<string, React.ReactNode> = {
  "Custom Research": <MicroscopeIcon />,
  "Custom Manufacturing": <FacilityIcon />,
};

// Puts an amber "attention" highlight around one real phrase already present
// in the section body (the concrete batch-size figure) instead of repeating
// it in a separate callout -- same sentence, just visually surfaced once.
function highlight(text: string, phrase: string) {
  const index = text.indexOf(phrase);
  if (index === -1) return text;
  return (
    <>
      {text.slice(0, index)}
      <span className="rounded bg-amber-soft px-1 font-semibold text-amber-hover">{phrase}</span>
      {text.slice(index + phrase.length)}
    </>
  );
}

export default async function CroCmoPage() {
  const page = await getPage("services/cro-cmo");
  if (!page) notFound();

  const { paragraphs = [], sections = [] } = page.content;
  const trust = paragraphs[0];

  return (
    <>
      <div className="border-b border-border bg-surface">
        <Container className="py-5 sm:py-6">
          <Reveal>
            <p className="font-mono text-xs font-semibold uppercase tracking-wide text-primary">
              Services &middot; CRO / CMO
            </p>
            <h1 className="mt-3 max-w-2xl font-serif text-4xl font-semibold leading-[1.1] tracking-tight text-ink text-balance sm:text-5xl">
              Custom research. Custom manufacturing. One partner.
            </h1>
          </Reveal>
        </Container>
      </div>

      {trust && (
        <Container className="max-w-2xl py-6 sm:py-8 text-center">
          <Reveal>
            <p className="font-serif text-xl leading-relaxed text-ink sm:text-2xl">{trust}</p>
          </Reveal>
        </Container>
      )}

      {sections.length > 0 && (
        <div className="border-y border-teal/15 bg-teal-soft/40 py-10 sm:py-14">
          <Container>
            <div className="relative grid gap-10 lg:grid-cols-2 lg:gap-16">
              <div
                className="absolute inset-y-0 left-1/2 hidden w-px -translate-x-1/2 bg-teal/25 lg:block"
                aria-hidden="true"
              />
              {sections.map((section, index) => (
                <SlideReveal key={section.title} direction={index % 2 === 0 ? "left" : "right"} delay={index * 0.1}>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-soft text-teal [&_svg]:h-5 [&_svg]:w-5">
                    {SECTION_ICONS[section.title] ?? <MicroscopeIcon />}
                  </span>
                  <h2 className="mt-3 font-serif text-2xl font-semibold text-ink">{section.title}</h2>
                  <p className="mt-3 text-base leading-relaxed text-ink-soft">
                    {section.title === "Custom Manufacturing"
                      ? highlight(section.body, "kilo to 100-kilo batches")
                      : section.body}
                  </p>
                </SlideReveal>
              ))}
            </div>
          </Container>
        </div>
      )}

      <Container className="py-8 sm:py-10">
        <Reveal className="flex flex-col items-start justify-between gap-4 rounded-lg border border-teal/25 bg-teal-soft p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-ink">Scoping a CRO or CMO engagement?</h2>
            <p className="mt-1 text-sm text-ink-soft">Tell us about the project and our team will follow up.</p>
          </div>
          <ButtonLink href="/contact" variant="primary" className="shrink-0">
            Contact us
          </ButtonLink>
        </Reveal>
      </Container>
    </>
  );
}
