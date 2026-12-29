import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/motion/reveal";

/**
 * Shared interior-page header. Deliberately lighter than the homepage/
 * products ColorBand treatment (no bold fill, no curved divider) so those
 * two stay visually distinct — this just brings every other page up to a
 * consistent baseline: a soft gradient wash for depth and an entrance
 * reveal, instead of a flat static bar.
 */
export function PageHeader({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="border-b border-border bg-gradient-to-br from-surface via-surface to-primary-soft/50">
      <Container className="py-3 sm:py-4">
        <Reveal>
          <p className="font-mono text-xs font-semibold uppercase tracking-wide text-primary">{eyebrow}</p>
          <h1 className="mt-0.5 font-serif text-2xl font-semibold tracking-tight text-ink text-balance sm:text-3xl">
            {title}
          </h1>
        </Reveal>
      </Container>
    </div>
  );
}
