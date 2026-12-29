import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Quote Request Received",
  robots: { index: false, follow: false },
};

export default function CartSuccessPage() {
  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <p className="font-mono text-xs font-semibold uppercase tracking-wide text-primary">Received</p>
      <h1 className="mt-2 font-serif text-3xl font-semibold text-ink">Quote request sent</h1>
      <p className="mt-3 max-w-md text-base text-ink-soft">
        Our team will follow up with pricing and availability shortly.
      </p>
      <ButtonLink href="/products" variant="secondary" className="mt-6">
        Continue browsing
      </ButtonLink>
    </Container>
  );
}
