import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { EDITABLE_PAGES } from "@/lib/pages";

export const metadata: Metadata = { title: "Pages" };

export default function AdminPagesPage() {
  return (
    <Container className="max-w-2xl py-10">
      <h1 className="font-serif text-2xl font-semibold text-ink">Pages</h1>
      <p className="mt-1 text-sm text-ink-soft">
        Edit the title and body copy for the About and Services pages. Product/category data lives under
        Products and Categories instead.
      </p>

      <div className="mt-6 flex flex-col gap-2">
        {EDITABLE_PAGES.map((page) => (
          <Link
            key={page.slug}
            href={`/admin/pages/${page.slug}`}
            className="flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-3 text-sm font-medium text-ink transition-colors hover:border-primary hover:text-primary"
          >
            {page.label}
            <span aria-hidden="true">&rarr;</span>
          </Link>
        ))}
      </div>
    </Container>
  );
}
