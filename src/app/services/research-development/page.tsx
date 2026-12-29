import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { Reveal, RevealGroup, SlideReveal } from "@/components/motion/reveal";
import { MicroscopeIcon, GearIcon, BeakerIcon, ScaleUpIcon } from "@/components/content/icons";
import { BLUEPRINT_GRID } from "@/lib/blueprint-grid";
import { getPage } from "@/lib/pages";

export const metadata: Metadata = {
  title: "Research & Development",
  description:
    "Basic, process, and analytical research spanning Advanced Chemical Entities (ACE) and process innovation at BioPharmacule.",
};

// Named directly from the existing R&D team paragraph's own words ("...a
// broad portfolio spanning basic research, process research, analytical
// research, and scale-up activities") -- not invented.
const DISCIPLINES = [
  { label: "Basic Research", icon: <MicroscopeIcon /> },
  { label: "Process Research", icon: <GearIcon /> },
  { label: "Analytical Research", icon: <BeakerIcon /> },
  { label: "Scale-up", icon: <ScaleUpIcon /> },
];

export default async function ResearchDevelopmentPage() {
  const page = await getPage("services/research-development");
  if (!page) notFound();

  const { paragraphs = [], sections = [] } = page.content;
  const [mission, team, advisory] = paragraphs;

  return (
    <>
      <div className="border-b border-border bg-surface">
        <Container className="py-6 sm:py-8">
          <Reveal>
            <p className="font-mono text-xs font-semibold uppercase tracking-wide text-primary">
              Services &middot; Research &amp; Development
            </p>
            <h1 className="mt-3 max-w-2xl font-serif text-4xl font-semibold leading-[1.1] tracking-tight text-ink text-balance sm:text-5xl">
              Four disciplines. One research portfolio.
            </h1>
          </Reveal>
        </Container>
      </div>

      <Container className="max-w-2xl py-6 sm:py-8">
        {mission && (
          <Reveal>
            <p className="font-serif text-xl leading-relaxed text-ink sm:text-2xl">{mission}</p>
          </Reveal>
        )}
      </Container>

      <Container className="pb-14">
        <div className="relative overflow-hidden rounded-lg border border-border p-8 sm:p-10" style={BLUEPRINT_GRID}>
          <RevealGroup stagger={0.06} className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {DISCIPLINES.map((discipline, index) => (
              <SlideReveal key={discipline.label} direction={index % 2 === 0 ? "left" : "right"}>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sapphire-soft text-sapphire [&_svg]:h-4 [&_svg]:w-4">
                  {discipline.icon}
                </span>
                <p className="mt-2.5 font-serif text-lg font-semibold leading-snug text-ink">{discipline.label}</p>
              </SlideReveal>
            ))}
          </RevealGroup>
        </div>
      </Container>

      {sections.length > 0 && (
        <Container className="pb-14">
          <RevealGroup className="flex flex-col gap-8" stagger={0.12}>
            {sections.map((section, index) => (
              <Reveal key={section.title}>
                <span className="font-mono text-xs text-ink-faint tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h2 className="mt-1 text-lg font-semibold text-ink">{section.title}</h2>
                <p className="mt-2 text-base leading-relaxed text-ink-soft">{section.body}</p>
              </Reveal>
            ))}
          </RevealGroup>
        </Container>
      )}

      {(team || advisory) && (
        <div className="border-t border-sapphire/15 bg-sapphire-soft/40 py-10 sm:py-14">
          <Container className="max-w-2xl">
            {team && (
              <Reveal>
                <p className="text-center font-serif text-xl leading-relaxed text-ink text-balance sm:text-2xl">
                  &ldquo;{team}&rdquo;
                </p>
              </Reveal>
            )}
            {advisory && (
              <Reveal delay={0.1} className="mt-6">
                <p className="text-center text-sm leading-relaxed text-ink-soft">{advisory}</p>
              </Reveal>
            )}
          </Container>
        </div>
      )}
    </>
  );
}
