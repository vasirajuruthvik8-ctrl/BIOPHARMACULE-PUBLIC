import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { Reveal, RevealGroup, SlideReveal } from "@/components/motion/reveal";

export const metadata: Metadata = {
  title: "Resources",
  description: "Articles and updates from BioPharmacule on specialty chemicals, custom synthesis, and pharmaceutical intermediates.",
};

export default async function ResourcesPage() {
  const articles = await prisma.article.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
  });

  return (
    <Container className="py-10 sm:py-14">
      <Reveal>
        <p className="font-mono text-xs font-semibold uppercase tracking-wide text-primary">Resources</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-ink">From BioPharmacule</h1>
      </Reveal>

      {articles.length === 0 ? (
        <p className="mt-8 text-sm text-ink-soft">Nothing published yet — check back soon.</p>
      ) : (
        <RevealGroup className="mt-8 grid gap-5 sm:grid-cols-2">
          {articles.map((article, index) => (
            <SlideReveal
              key={article.id}
              direction={index % 2 === 0 ? "left" : "right"}
              delay={index * 0.05}
              className="rounded-lg border border-border bg-surface p-5 transition-colors hover:border-primary/40"
            >
              <Link href={`/resources/${article.slug}`}>
                {article.publishedAt && (
                  <p className="text-xs text-ink-faint">
                    {article.publishedAt.toLocaleDateString("en-IN", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      timeZone: "Asia/Kolkata",
                    })}
                  </p>
                )}
                <h2 className="mt-1 font-serif text-lg font-semibold text-ink">{article.title}</h2>
                {article.excerpt && <p className="mt-1.5 text-sm text-ink-soft">{article.excerpt}</p>}
              </Link>
            </SlideReveal>
          ))}
        </RevealGroup>
      )}
    </Container>
  );
}
