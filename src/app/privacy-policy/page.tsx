import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/motion/reveal";
import { getPage } from "@/lib/pages";

export const metadata: Metadata = { title: "Privacy Policy" };

export default async function PrivacyPolicyPage() {
  const page = await getPage("privacy-policy");
  if (!page) notFound();

  const paragraphs = page.content.paragraphs ?? [];

  return (
    <Container className="max-w-2xl py-10 sm:py-14">
      <Reveal>
        <h1 className="font-serif text-3xl font-semibold text-ink">{page.title}</h1>
      </Reveal>
      <div className="mt-6 flex flex-col gap-4">
        {paragraphs.map((paragraph, index) => (
          <Reveal key={index} delay={index * 0.03}>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-soft">{paragraph}</p>
          </Reveal>
        ))}
      </div>
    </Container>
  );
}
