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
import { InquiryCard, CUSTOMER_STATUS_LABEL } from "@/components/content/inquiry-card";
import { ScrollToHash } from "@/components/content/scroll-to-hash";
import { WHEN_OPTIONS, WHEN_LABEL, parseWhen, getDateRange } from "@/lib/date-filters";
import { getCompanyLetterhead } from "@/lib/settings";
import type { Prisma } from "@/generated/prisma/client";

export const metadata: Metadata = { title: "Your Quote Requests" };

const STATUSES = ["NEW", "IN_PROGRESS", "ORDERED", "RESOLVED", "CLOSED"] as const;

type SearchParams = { status?: string; when?: string; from?: string; to?: string; sent?: string; error?: string };

function buildHref(current: SearchParams, overrides: Partial<SearchParams>) {
  const next = { ...current, ...overrides };
  const params = new URLSearchParams();
  if (next.status) params.set("status", next.status);
  if (next.when) params.set("when", next.when);
  if (next.from) params.set("from", next.from);
  if (next.to) params.set("to", next.to);
  const qs = params.toString();
  return qs ? `/account/inquiries?${qs}` : "/account/inquiries";
}

export default async function AccountInquiriesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/account/login");

  const params = await searchParams;
  const { from, to, sent, error } = params;
  const validStatus = STATUSES.includes(params.status as (typeof STATUSES)[number]) ? params.status : undefined;
  const validWhen = parseWhen(params.when);
  const dateRange = getDateRange({ ...params, when: validWhen });

  const where: Prisma.InquiryWhereInput = { customerId: customer.id };
  if (validStatus) where.status = validStatus as (typeof STATUSES)[number];
  if (dateRange) {
    where.createdAt = { ...(dateRange.gte ? { gte: dateRange.gte } : {}), ...(dateRange.lte ? { lte: dateRange.lte } : {}) };
  }

  const [inquiries, company, addresses] = await Promise.all([
    prisma.inquiry.findMany({
      where,
      include: {
        items: { include: { product: true } },
        product: true,
        payments: true,
        shippingAddress: true,
        // A quote still pending or rejected on review isn't real yet -- the
        // customer only ever sees one that's been approved (or predates the
        // approval workflow, where approvalStatus is null). Spelled out as
        // an explicit OR rather than a NOT/in filter so it can't accidentally
        // exclude the null (pre-workflow) rows too.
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

  const hasCustomRange = Boolean(from || to);
  const hasFilters = Boolean(validStatus || validWhen || hasCustomRange);

  return (
    <Container className="py-16">
      <ScrollToHash />
      <ButtonLink href="/account" variant="secondary" className="w-fit">
        &larr; Back to account
      </ButtonLink>

      {sent && (
        <p className="mt-4 rounded-md border border-success/30 bg-success/5 px-3 py-2 text-sm text-success">
          Sent.
        </p>
      )}
      {error && (
        <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 text-sm text-error">{error}</p>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-2xl font-semibold text-ink">
          Quote requests <span className="text-base font-normal text-ink-faint">({inquiries.length})</span>
        </h1>
        {hasFilters && (
          <Link href="/account/inquiries" className="text-sm text-ink-soft hover:text-primary">
            Clear all filters
          </Link>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <FilterDropdown label={`Status: ${validStatus ? CUSTOMER_STATUS_LABEL[validStatus] : "All"}`} active={Boolean(validStatus)}>
          <FilterDropdownItem href={buildHref(params, { status: undefined })} active={!validStatus}>
            All statuses
          </FilterDropdownItem>
          {STATUSES.map((s) => (
            <FilterDropdownItem key={s} href={buildHref(params, { status: s })} active={validStatus === s}>
              {CUSTOMER_STATUS_LABEL[s]}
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

      <form action="/account/inquiries" className="mt-4 flex flex-wrap items-end gap-3">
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
        {validStatus && <input type="hidden" name="status" value={validStatus} />}
        {validWhen && !hasCustomRange && <input type="hidden" name="when" value={validWhen} />}
        <SubmitButton variant="secondary">Apply</SubmitButton>
      </form>

      {inquiries.length === 0 ? (
        <p className="mt-6 text-sm text-ink-soft">
          {hasFilters ? "No quote requests match these filters." : "You haven’t submitted any quote requests yet."}
        </p>
      ) : (
        <div className="mt-6 flex flex-col divide-y divide-border rounded-md border border-border">
          {inquiries.map((inquiry) => (
            <InquiryCard key={inquiry.id} inquiry={inquiry} company={company} addresses={addresses} />
          ))}
        </div>
      )}
    </Container>
  );
}
