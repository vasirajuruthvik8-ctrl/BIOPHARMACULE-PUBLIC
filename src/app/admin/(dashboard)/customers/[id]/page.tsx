import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireManagerOrOwner } from "@/lib/require-owner";
import { Container } from "@/components/ui/container";
import { StatusBadge } from "@/components/ui/status-badge";
import { UNIT_LABEL } from "@/lib/units";

export const metadata: Metadata = { title: "Customer" };

export default async function AdminCustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireManagerOrOwner();
  const { id } = await params;

  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      inquiries: {
        orderBy: { createdAt: "desc" },
        include: { items: { include: { product: true } }, product: true },
      },
    },
  });

  if (!customer) notFound();

  return (
    <Container className="max-w-2xl py-10">
      <Link href="/admin/customers" className="text-xs text-ink-faint hover:text-primary">
        &larr; All customers
      </Link>

      <div className="mt-2 flex items-center justify-between">
        <h1 className="font-serif text-2xl font-semibold text-ink">{customer.name}</h1>
      </div>
      <dl className="mt-2 flex flex-col gap-1 text-sm">
        <div className="flex gap-2">
          <dt className="w-20 text-ink-faint">Email</dt>
          <dd>
            <a href={`mailto:${customer.email}`} className="text-primary hover:underline">
              {customer.email}
            </a>
          </dd>
        </div>
        {customer.company && (
          <div className="flex gap-2">
            <dt className="w-20 text-ink-faint">Company</dt>
            <dd className="text-ink-soft">{customer.company}</dd>
          </div>
        )}
        {customer.phone && (
          <div className="flex gap-2">
            <dt className="w-20 text-ink-faint">Phone</dt>
            <dd className="text-ink-soft">{customer.phone}</dd>
          </div>
        )}
      </dl>

      <h2 className="mt-8 font-serif text-lg font-semibold text-ink">
        Quote request history <span className="text-sm font-normal text-ink-faint">({customer.inquiries.length})</span>
      </h2>

      {customer.inquiries.length === 0 ? (
        <p className="mt-4 text-sm text-ink-soft">This customer hasn&rsquo;t submitted any quote requests yet.</p>
      ) : (
        <div className="mt-4 flex flex-col divide-y divide-border rounded-md border border-border">
          {customer.inquiries.map((inquiry) => (
            <Link
              key={inquiry.id}
              href={`/admin/inquiries/${inquiry.id}`}
              className="flex flex-col gap-2 p-4 transition-colors hover:bg-bg"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium text-ink">
                  {inquiry.createdAt.toLocaleDateString("en-IN", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    timeZone: "Asia/Kolkata",
                  })}
                </p>
                <StatusBadge status={inquiry.status} />
              </div>

              {inquiry.items.length > 0 ? (
                <ul className="text-sm text-ink-soft">
                  {inquiry.items.map((item) => (
                    <li key={item.id}>
                      {item.product.name} &times;{item.quantity} {UNIT_LABEL[item.unit]}
                    </li>
                  ))}
                </ul>
              ) : inquiry.product ? (
                <p className="text-sm text-ink-soft">{inquiry.product.name}</p>
              ) : null}

              <p className="line-clamp-2 text-sm text-ink-soft">{inquiry.message}</p>
            </Link>
          ))}
        </div>
      )}
    </Container>
  );
}
