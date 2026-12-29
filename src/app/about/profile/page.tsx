import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { Reveal, RevealGroup, SlideReveal } from "@/components/motion/reveal";
import { LinkCard } from "@/components/content/link-card";
import { ShieldIcon, MoleculeIcon, FacilityIcon } from "@/components/content/icons";
import { getPage } from "@/lib/pages";
import { getSetting, type CompanyAwards } from "@/lib/settings";
import { FOUNDED_YEAR } from "@/lib/site";

export const metadata: Metadata = {
  title: "Profile",
  description:
    "BioPharmacule is a pioneer in the research and synthesis of rare molecules, specialty chemicals, and intermediates for global biotech and pharmaceutical companies. Since 2007.",
};

const explore = [
  {
    href: "/about/core-values",
    title: "Core Values",
    body: "The principles that guide every project we take on.",
    icon: <ShieldIcon />,
  },
  {
    href: "/about/core-capabilities",
    title: "Core Capabilities",
    body: "Custom research, custom synthesis, and scale-up, under one roof.",
    icon: <MoleculeIcon />,
  },
  {
    href: "/services/facilities",
    title: "Facilities",
    body: "The research and development centre behind our work.",
    icon: <FacilityIcon />,
  },
];

export default async function ProfilePage() {
  const page = await getPage("about/profile");
  if (!page) notFound();

  const [foundation, environment, talent] = page.content.paragraphs ?? [];
  const awardsSetting = await getSetting<CompanyAwards>("company.awards");
  const awards = awardsSetting?.awards.filter((a) => a.name) ?? [];

  return (
    <>
      {/* Act 1 -- opener. Compact, not full-viewport: a confident statement,
          not a forced scroll before any real content appears. */}
      <div className="border-b border-border">
        <Container className="py-6 sm:py-8">
          <Reveal>
            <p className="font-mono text-xs font-semibold uppercase tracking-wide text-primary">
              About BioPharmacule &middot; Since {FOUNDED_YEAR}
            </p>
            <h1 className="mt-3 max-w-2xl font-serif text-4xl font-semibold leading-[1.1] tracking-tight text-ink text-balance sm:text-5xl">
              Research and synthesis of rare molecules.
            </h1>
          </Reveal>
        </Container>
      </div>

      {/* Act 2 -- who we are / how we operate, together, one flowing block. */}
      <Container className="max-w-3xl py-8 sm:py-10">
        {foundation && (
          <Reveal>
            <p className="font-serif text-xl leading-relaxed text-ink sm:text-2xl">{foundation}</p>
          </Reveal>
        )}
        {environment && (
          <Reveal delay={0.1} className="mt-5">
            <p className="text-base leading-relaxed text-ink-soft">{environment}</p>
          </Reveal>
        )}
      </Container>

      {/* Act 3 -- culture. The one statement given full visual weight is what
          the company does (research, synthesis, fine chemicals), not a
          supporting detail like talent development -- that stays here as a
          quieter companion line. */}
      <div className="border-y border-primary/15 bg-primary-soft/50 py-10 sm:py-14">
        <Container className="max-w-3xl">
          <Reveal>
            <p className="text-center font-serif text-2xl leading-relaxed text-ink text-balance sm:text-3xl">
              Rare molecules. Fine chemicals. Built for global biotech and pharma.
            </p>
          </Reveal>
          {talent && (
            <Reveal delay={0.12} className="mt-6">
              <p className="text-center text-sm leading-relaxed text-ink-soft">{talent}</p>
            </Reveal>
          )}
        </Container>
      </div>

      {awards.length > 0 && (
        <Container className="max-w-3xl py-10 sm:py-14">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              Awards &amp; certifications
            </p>
          </Reveal>
          <RevealGroup className="mt-4 grid gap-3 sm:grid-cols-2">
            {awards.map((award, index) => (
              <SlideReveal
                key={award.name}
                direction={index % 2 === 0 ? "left" : "right"}
                delay={index * 0.06}
                className="rounded-lg border border-border bg-surface p-4"
              >
                <p className="text-sm font-semibold text-ink">{award.name}</p>
                {(award.issuingBody || award.year) && (
                  <p className="mt-0.5 text-xs text-ink-faint">
                    {[award.issuingBody, award.year].filter(Boolean).join(" · ")}
                  </p>
                )}
                {award.fileUrl && (
                  <a
                    href={award.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1.5 inline-block text-xs font-medium text-primary hover:underline"
                  >
                    View certificate &rarr;
                  </a>
                )}
              </SlideReveal>
            ))}
          </RevealGroup>
        </Container>
      )}

      {/* Act 4 -- continue exploring, then the close. */}
      <Container className="py-14">
        <RevealGroup className="grid gap-5 sm:grid-cols-3">
          {explore.map((item, index) => (
            <SlideReveal key={item.href} direction={index % 2 === 0 ? "left" : "right"} delay={index * 0.06}>
              <LinkCard href={item.href} title={item.title} body={item.body} icon={item.icon} />
            </SlideReveal>
          ))}
        </RevealGroup>

        <Reveal className="mt-14 flex flex-col items-start justify-between gap-4 rounded-lg border border-teal/25 bg-teal-soft p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-ink">Have a molecule in mind?</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Reach our India office directly, or send an inquiry and our team will follow up.
            </p>
          </div>
          <ButtonLink href="/contact" variant="primary" className="shrink-0">
            Contact us
          </ButtonLink>
        </Reveal>
      </Container>
    </>
  );
}
