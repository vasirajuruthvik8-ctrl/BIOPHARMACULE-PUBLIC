"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <p className="font-mono text-xs font-semibold uppercase tracking-wide text-error">500</p>
      <h1 className="mt-2 font-serif text-3xl font-semibold text-ink">Something went wrong</h1>
      <p className="mt-3 max-w-md text-base text-ink-soft">
        An unexpected error occurred. It&rsquo;s been logged — try again, or head back to the homepage.
      </p>
      <div className="mt-6 flex gap-3">
        <Button type="button" variant="primary" onClick={() => reset()}>
          Try again
        </Button>
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-md border border-primary px-5 py-2.5 text-sm font-medium text-primary hover:bg-primary-soft"
        >
          Back to home
        </Link>
      </div>
    </Container>
  );
}
