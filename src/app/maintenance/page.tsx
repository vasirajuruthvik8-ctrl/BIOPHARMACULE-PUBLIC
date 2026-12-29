import type { Metadata } from "next";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "Down for Maintenance",
  robots: { index: false, follow: false },
};

export default function MaintenancePage() {
  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <p className="font-mono text-xs font-semibold uppercase tracking-wide text-primary">
        Scheduled maintenance
      </p>
      <h1 className="mt-2 font-serif text-3xl font-semibold text-ink">We&rsquo;ll be back shortly</h1>
      <p className="mt-3 max-w-md text-base text-ink-soft">
        BioPharmacule&rsquo;s site is undergoing brief maintenance. Please check back soon, or reach us
        directly at{" "}
        <a href="mailto:sales.india@biopharmacule.com" className="text-primary hover:underline">
          sales.india@biopharmacule.com
        </a>
        .
      </p>
    </Container>
  );
}
