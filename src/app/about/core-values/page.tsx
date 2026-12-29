import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { Reveal, RevealGroup, SlideReveal } from "@/components/motion/reveal";
import { ShieldIcon, TargetIcon, SparkIcon, TeamIcon } from "@/components/content/icons";
import { getPage } from "@/lib/pages";

export const metadata: Metadata = {
  title: "Core Values",
  description:
    "Quality, customer-focused initiatives, value-driven innovation, and integrity — the values BioPharmacule upholds in every activity.",
};

const VALUE_ICONS: Record<string, React.ReactNode> = {
  Quality: <ShieldIcon />,
  "Customer-Focused Initiatives": <TargetIcon />,
  "Value-Driven Innovation": <SparkIcon />,
  Integrity: <TeamIcon />,
};

export default async function CoreValuesPage() {
  const page = await getPage("about/core-values");
  if (!page) notFound();

  const values = page.content.values ?? [];

  return (
    <>
      <div className="border-b border-border bg-surface">
        <Container className="py-6 sm:py-8">
          <Reveal>
            <p className="font-mono text-xs font-semibold uppercase tracking-wide text-primary">
              About BioPharmacule &middot; Core Values
            </p>
            <h1 className="mt-3 max-w-2xl font-serif text-4xl font-semibold leading-[1.1] tracking-tight text-ink text-balance sm:text-5xl">
              Four principles. No exceptions.
            </h1>
          </Reveal>
        </Container>
      </div>

      <Container className="max-w-2xl py-14 sm:py-20">
        <div className="relative border-l-2 border-primary/20 pl-10 sm:pl-14">
          <RevealGroup className="flex flex-col gap-14 sm:gap-16">
            {values.map((value, index) => (
              <SlideReveal key={value.title} direction="left" delay={index * 0.08}>
                <div className="relative">
                  <span className="absolute -left-10 top-0 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border border-primary/30 bg-primary-soft text-primary sm:-left-14 sm:h-10 sm:w-10 [&_svg]:h-4 [&_svg]:w-4 sm:[&_svg]:h-5 sm:[&_svg]:w-5">
                    {VALUE_ICONS[value.title] ?? <SparkIcon />}
                  </span>
                  <h2 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">{value.title}</h2>
                  <p className="mt-3 max-w-xl text-base leading-relaxed text-ink-soft">{value.body}</p>
                </div>
              </SlideReveal>
            ))}
          </RevealGroup>
        </div>
      </Container>
    </>
  );
}
