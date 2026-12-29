import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/motion/reveal";
import { siteUrl } from "@/lib/site";

async function getArticle(slug: string) {
  return prisma.article.findFirst({ where: { slug, status: "PUBLISHED" } });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return {};

  return {
    title: article.seoTitle || article.title,
    description: article.seoDescription || article.excerpt || undefined,
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  const paragraphs = article.body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt ?? undefined,
    datePublished: article.publishedAt?.toISOString(),
    dateModified: article.updatedAt.toISOString(),
    url: `${siteUrl}/resources/${article.slug}`,
  };

  return (
    <Container className="max-w-2xl py-10 sm:py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Link href="/resources" className="text-sm font-medium text-primary hover:underline">
        &larr; Resources
      </Link>

      <Reveal className="mt-4">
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
        <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">{article.title}</h1>
      </Reveal>

      <div className="mt-6 flex flex-col gap-4">
        {paragraphs.map((paragraph, index) => (
          <Reveal key={index} delay={index * 0.03}>
            <p className="whitespace-pre-wrap text-base leading-relaxed text-ink-soft">{paragraph}</p>
          </Reveal>
        ))}
      </div>
    </Container>
  );
}
