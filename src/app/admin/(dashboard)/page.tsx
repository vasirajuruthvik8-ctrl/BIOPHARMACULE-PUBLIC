import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = { title: "Dashboard" };

async function getStats() {
  const [productCount, pendingInquiries, categoryCount] = await Promise.all([
    prisma.product.count(),
    prisma.inquiry.count({ where: { status: "NEW" } }),
    prisma.category.count(),
  ]);
  return { productCount, pendingInquiries, categoryCount };
}

export default async function AdminDashboardPage() {
  const stats = await getStats();

  const cards = [
    { label: "Products", value: stats.productCount },
    { label: "Categories", value: stats.categoryCount },
    { label: "Pending Inquiries", value: stats.pendingInquiries },
  ];

  return (
    <Container className="py-10">
      <h1 className="font-serif text-2xl font-semibold text-ink">Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className="rounded-lg border border-border bg-surface p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">{card.label}</p>
            <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-ink">{card.value}</p>
          </div>
        ))}
      </div>
      <p className="mt-8 text-sm text-ink-soft">
        Product, category, and inquiry management are next on the build — this dashboard will fill in
        as those land.
      </p>
    </Container>
  );
}
