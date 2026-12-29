import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { Hero } from "@/components/content/hero";
import { SectionHeading } from "@/components/content/section-heading";
import { FeatureCard } from "@/components/content/feature-card";
import { LinkCard } from "@/components/content/link-card";
import { ColorBand } from "@/components/content/color-band";
import { ProductMarquee } from "@/components/content/product-marquee";
import { Reveal, RevealGroup, SlideReveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button";
import {
  MicroscopeIcon,
  FlaskIcon,
  ScaleUpIcon,
  FacilityIcon,
  ClipboardIcon,
  ShieldIcon,
  TargetIcon,
  SparkIcon,
  TeamIcon,
} from "@/components/content/icons";
import { getPage } from "@/lib/pages";
import { getFeaturedProducts } from "@/lib/products";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Home",
};

// Keyed by title so the CMS-driven capability/value cards get a matching
// icon without hardcoding icon choices into the editable content itself.
// Falls back to a neutral molecule mark for any title that doesn't match.
const CAPABILITY_ICONS: Record<string, React.ReactNode> = {
  "Custom Research": <MicroscopeIcon />,
  "Custom Synthesis": <FlaskIcon />,
  "Scale-up": <ScaleUpIcon />,
};

const VALUE_ICONS: Record<string, React.ReactNode> = {
  Quality: <ShieldIcon />,
  "Customer-Focused Initiatives": <TargetIcon />,
  "Value-Driven Innovation": <SparkIcon />,
  Integrity: <TeamIcon />,
};

const services = [
  {
    title: "Research & Development",
    href: "/services/research-development",
    blurb:
      "Basic, process, and analytical research spanning Advanced Chemical Entities (ACE) and process innovation.",
    icon: <MicroscopeIcon />,
  },
  {
    title: "Facilities",
    href: "/services/facilities",
    blurb:
      "A state-of-the-art laboratory equipped for advanced research, process development, and scale-up.",
    icon: <FacilityIcon />,
  },
  {
    title: "CRO / CMO",
    href: "/services/cro-cmo",
    blurb:
      "Dedicated custom research and manufacturing engagements, guided by a Project Management Office.",
    icon: <FlaskIcon />,
  },
  {
    title: "Project Management",
    href: "/services/project-management",
    blurb: "End-to-end project delivery with mature supply chain capabilities and disciplined budgets.",
    icon: <ClipboardIcon />,
  },
];

export default async function HomePage() {
  const [profile, capabilities, coreValues, featuredProducts, categories] = await Promise.all([
    getPage("about/profile"),
    getPage("about/core-capabilities"),
    getPage("about/core-values"),
    getFeaturedProducts(100),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  const introParagraph = profile?.content.paragraphs?.[0];
  const capabilityCards = capabilities?.content.capabilities ?? [];
  const valueCards = coreValues?.content.values ?? [];

  return (
    <>
      <Hero
        eyebrow="Specialty Chemicals & Pharmaceutical Intermediates"
        title="Research and synthesis of rare molecules and fine chemicals, built for global biotech and pharma."
        description={
          introParagraph ??
          "BioPharmacule is a pioneer in the research and synthesis of rare molecules, specialty chemicals, and intermediates."
        }
        actions={
          <>
            <ButtonLink href="/contact" variant="onColor">
              Get in touch
            </ButtonLink>
            <ButtonLink href="/about/profile" variant="onColorOutline">
              About BioPharmacule
            </ButtonLink>
          </>
        }
      />

      <section className="py-10">
        <Container>
          <SectionHeading
            eyebrow="Core Capabilities"
            title="What we do"
            description="From custom research to full-scale manufacturing, under one roof."
          />
          <RevealGroup className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {capabilityCards.map((item, index) => (
              <SlideReveal key={item.title} direction={index % 2 === 0 ? "left" : "right"} delay={index * 0.06}>
                <FeatureCard
                  title={item.title}
                  body={item.body}
                  index={index}
                  icon={CAPABILITY_ICONS[item.title] ?? <MicroscopeIcon />}
                />
              </SlideReveal>
            ))}
          </RevealGroup>
        </Container>
      </section>

      {featuredProducts.length > 0 && (
        <ColorBand tone="primary" className="py-10 sm:py-14">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <Reveal className="max-w-2xl">
                <p className="font-mono text-xs font-semibold uppercase tracking-wide text-white/70">Catalogue</p>
                <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-white sm:text-4xl text-balance">
                  From the catalogue
                </h2>
                <p className="mt-3 text-base text-white/80">
                  A sample of the specialty chemicals and intermediates we synthesize.
                </p>
              </Reveal>
              <Link href="/products" className="mb-1 text-sm font-medium text-white hover:underline">
                Browse full catalogue &rarr;
              </Link>
            </div>
          </Container>
          <div className="mt-8">
            <ProductMarquee products={featuredProducts} />
          </div>
        </ColorBand>
      )}

      {categories.length > 0 && (
        <section className="py-10">
          <Container>
            <SectionHeading
              eyebrow="Chemistry Classes"
              title="Search by category"
              description="Every family of intermediates we work in — jump straight to one."
            />
            <RevealGroup as="ul" className="mt-8 flex flex-wrap gap-2.5">
              {categories.map((category) => (
                <Reveal key={category.id} as="li" className="list-none">
                  <Link
                    href={`/products?category=${category.slug}`}
                    className="inline-block rounded-full border border-border px-4 py-2 text-sm text-ink-soft transition-colors hover:border-primary hover:text-primary"
                  >
                    {category.name}
                  </Link>
                </Reveal>
              ))}
            </RevealGroup>
          </Container>
        </section>
      )}

      <ColorBand tone="teal" className="py-10 sm:py-14">
        <Container>
          <Reveal className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-wide text-white/70">Services</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-white sm:text-4xl text-balance">
              Where to start
            </h2>
            <p className="mt-3 text-base text-white/80">Every service we offer, one click away.</p>
          </Reveal>
          <RevealGroup className="mt-8 grid gap-5 sm:grid-cols-2">
            {services.map((service, index) => (
              <SlideReveal key={service.href} direction={index % 2 === 0 ? "left" : "right"} delay={index * 0.06}>
                <LinkCard href={service.href} title={service.title} body={service.blurb} icon={service.icon} />
              </SlideReveal>
            ))}
          </RevealGroup>
        </Container>
      </ColorBand>

      {valueCards.length > 0 && (
        <section className="py-10">
          <Container>
            <SectionHeading
              eyebrow="Core Values"
              title="What guides us"
              description="The principles behind every project we take on."
            />
            <RevealGroup className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {valueCards.map((item, index) => (
                <SlideReveal key={item.title} direction={index % 2 === 0 ? "left" : "right"} delay={index * 0.06}>
                  <FeatureCard
                    title={item.title}
                    body={item.body}
                    index={index}
                    icon={VALUE_ICONS[item.title] ?? <SparkIcon />}
                  />
                </SlideReveal>
              ))}
            </RevealGroup>
          </Container>
        </section>
      )}

      <section className="py-10">
        <Container>
          <Reveal className="flex flex-col items-start justify-between gap-6 rounded-lg border border-border bg-surface p-8 transition-shadow hover:shadow-lg sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-semibold text-ink">Have a project in mind?</h2>
              <p className="mt-2 max-w-xl text-sm text-ink-soft">
                Reach our India office directly, or send an inquiry and our team will follow up.
              </p>
            </div>
            <ButtonLink href="/contact" variant="primary">
              Contact us
            </ButtonLink>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
