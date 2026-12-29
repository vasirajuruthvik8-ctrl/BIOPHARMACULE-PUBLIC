import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { Reveal, RevealGroup } from "@/components/motion/reveal";
import { CornerMark } from "@/components/content/corner-mark";
import { ClipboardIcon } from "@/components/content/icons";
import { getPage } from "@/lib/pages";

export const metadata: Metadata = {
  title: "Project Management",
  description:
    "End-to-end project delivery with mature supply chain capabilities and disciplined budgets, from BioPharmacule.",
};

export default async function ProjectManagementPage() {
  const page = await getPage("services/project-management");
  if (!page) notFound();

  const { paragraphs = [], sections = [] } = page.content;

  return (
    <>
      <div className="border-b border-border bg-surface">
        <Container className="py-5 sm:py-6">
          <Reveal>
            <p className="font-mono text-xs font-semibold uppercase tracking-wide text-primary">
              Services &middot; Project Management
            </p>
            <h1 className="mt-3 max-w-2xl font-serif text-4xl font-semibold leading-[1.1] tracking-tight text-ink text-balance sm:text-5xl">
              End-to-end delivery. Controlled execution.
            </h1>
          </Reveal>
        </Container>
      </div>

      <Container className="py-8 sm:py-10">
        <div className="relative mx-auto max-w-2xl border border-border p-8 sm:p-10">
          <CornerMark className="absolute left-3 top-3 text-sapphire/40" />
          <CornerMark className="absolute right-3 top-3 rotate-90 text-sapphire/40" />
          <CornerMark className="absolute bottom-3 left-3 -rotate-90 text-sapphire/40" />
          <CornerMark className="absolute bottom-3 right-3 rotate-180 text-sapphire/40" />

          <Reveal className="mb-6 flex justify-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sapphire-soft text-sapphire [&_svg]:h-5 [&_svg]:w-5">
              <ClipboardIcon />
            </span>
          </Reveal>

          {paragraphs.map((paragraph, index) => (
            <Reveal key={index} delay={index * 0.1}>
              <p className="text-center font-serif text-xl leading-relaxed text-ink text-balance sm:text-2xl">
                {paragraph}
              </p>
            </Reveal>
          ))}
        </div>

        {sections.length > 0 && (
          <RevealGroup className="mx-auto mt-10 flex max-w-2xl flex-col gap-8" stagger={0.12}>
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
        )}

        <Reveal className="mx-auto mt-10 flex max-w-2xl flex-col items-start justify-between gap-4 rounded-lg border border-teal/25 bg-teal-soft p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-ink">Discuss how we&rsquo;d run your project?</h2>
            <p className="mt-1 text-sm text-ink-soft">Tell us the scope and timeline, and our team will follow up.</p>
          </div>
          <ButtonLink href="/contact" variant="primary" className="shrink-0">
            Contact us
          </ButtonLink>
        </Reveal>
      </Container>
    </>
  );
}
