import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { Label, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { ButtonLink } from "@/components/ui/button";
import { FilterDropdown, FilterDropdownItem } from "@/components/ui/filter-dropdown";
import { InquiryCard } from "@/components/content/inquiry-card";
import { ScrollToHash } from "@/components/content/scroll-to-hash";
import { summarizePayments, type PaymentStatus } from "@/lib/payments";
import { WHEN_OPTIONS, WHEN_LABEL, parseWhen, getDateRange } from "@/lib/date-filters";
import { getCompanyLetterhead } from "@/lib/settings";
import type { Prisma } from "@/generated/prisma/client";

export const metadata: Metadata = { title: "Your Orders" };

const PAYMENT_STATUSES: PaymentStatus[] = ["UNPAID", "PARTIAL", "PAID"];
const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  UNTRACKED: "Untracked",
  UNPAID: "Unpaid",
  PARTIAL: "Partially paid",
  PAID: "Paid",
};

type SearchParams = { when?: string; from?: string; to?: string; payment?: string };

function buildHref(current: SearchParams, overrides: Partial<SearchParams>) {
  const next = { ...current, ...overrides };
  const params = new URLSearchParams();
  if (next.when) params.set("when", next.when);
  if (next.from) params.set("from", next.from);
  if (next.to) params.set("to", next.to);
  if (next.payment) params.set("payment", next.payment);
  const qs = params.toString();
  return qs ? `/account/orders?${qs}` : "/account/orders";
}

export default async function AccountOrdersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/account/login");

  const params = await searchParams;
  const { from, to, payment } = params;
  const validWhen = parseWhen(params.when);
  const validPayment = PAYMENT_STATUSES.includes(payment as PaymentStatus) ? (payment as PaymentStatus) : undefined;
  const dateRange = getDateRange({ ...params, when: validWhen });

  const where: Prisma.InquiryWhereInput = { customerId: customer.id, status: "ORDERED" };
  if (dateRange) {
    where.createdAt = { ...(dateRange.gte ? { gte: dateRange.gte } : {}), ...(dateRange.lte ? { lte: dateRange.lte } : {}) };
  }

  const [orders, company, addresses] = await Promise.all([
    prisma.inquiry.findMany({
      where,
      include: {
        items: { include: { product: true } },
        product: true,
        payments: true,
        shippingAddress: true,
        // A quote still pending or rejected on review isn't real yet -- see
        // the matching note in account/inquiries/page.tsx.
        messages: {
          where: { OR: [{ approvalStatus: null }, { approvalStatus: "APPROVED" }] },
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    getCompanyLetterhead(),
    prisma.address.findMany({ where: { customerId: customer.id }, orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] }),
  ]);

  const filteredOrders = validPayment
    ? orders.filter((order) => summarizePayments(order.payments, order.totalAmount).status === validPayment)
    : orders;

  const hasCustomRange = Boolean(from || to);
  const hasFilters = Boolean(validWhen || hasCustomRange || validPayment);

  return (
    <Container className="py-16">
      <ScrollToHash />
      <ButtonLink href="/account" variant="secondary" className="w-fit">
        &larr; Back to account
      </ButtonLink>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-2xl font-semibold text-ink">
          Your orders <span className="text-base font-normal text-ink-faint">({filteredOrders.length})</span>
        </h1>
        {hasFilters && (
          <Link href="/account/orders" className="text-sm text-ink-soft hover:text-primary">
            Clear all filters
          </Link>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <FilterDropdown
          label={`Payment: ${validPayment ? PAYMENT_STATUS_LABEL[validPayment] : "All"}`}
          active={Boolean(validPayment)}
        >
          <FilterDropdownItem href={buildHref(params, { payment: undefined })} active={!validPayment}>
            All payment status
          </FilterDropdownItem>
          {PAYMENT_STATUSES.map((p) => (
            <FilterDropdownItem key={p} href={buildHref(params, { payment: p })} active={validPayment === p}>
              {PAYMENT_STATUS_LABEL[p]}
            </FilterDropdownItem>
          ))}
        </FilterDropdown>

        <span className="h-5 w-px bg-border" aria-hidden="true" />

        <Link
          href={buildHref(params, { when: undefined, from: undefined, to: undefined })}
          className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
            !validWhen && !hasCustomRange ? "border-primary bg-primary-soft text-primary" : "border-border text-ink-soft"
          }`}
        >
          All time
        </Link>
        {WHEN_OPTIONS.map((w) => (
          <Link
            key={w}
            href={buildHref(params, { when: w, from: undefined, to: undefined })}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
              validWhen === w && !hasCustomRange
                ? "border-primary bg-primary-soft text-primary"
                : "border-border text-ink-soft"
            }`}
          >
            {WHEN_LABEL[w]}
          </Link>
        ))}
        {hasCustomRange && (
          <span className="rounded-full border border-primary bg-primary-soft px-3 py-1.5 text-xs font-medium text-primary">
            Custom range
          </span>
        )}
      </div>

      <form action="/account/orders" className="mt-4 flex flex-wrap items-end gap-3">
        <div>
          <Label htmlFor="from" className="text-xs text-ink-faint">
            From
          </Label>
          <Input id="from" name="from" type="date" defaultValue={from ?? ""} className="w-auto" />
        </div>
        <div>
          <Label htmlFor="to" className="text-xs text-ink-faint">
            To
          </Label>
          <Input id="to" name="to" type="date" defaultValue={to ?? ""} className="w-auto" />
        </div>
        {validPayment && <input type="hidden" name="payment" value={validPayment} />}
        {validWhen && !hasCustomRange && <input type="hidden" name="when" value={validWhen} />}
        <SubmitButton variant="secondary">Apply</SubmitButton>
      </form>

      {filteredOrders.length === 0 ? (
        <p className="mt-6 text-sm text-ink-soft">
          {hasFilters ? "No orders match these filters." : "You don’t have any orders yet."}
        </p>
      ) : (
        <div className="mt-6 flex flex-col divide-y divide-teal/20 rounded-md border border-teal/30 bg-teal-soft">
          {filteredOrders.map((order) => (
            <InquiryCard key={order.id} inquiry={order} company={company} addresses={addresses} />
          ))}
        </div>
      )}
    </Container>
  );
}
