import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { Label, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { WHEN_OPTIONS, WHEN_LABEL, parseWhen, formatTimestamp } from "@/lib/date-filters";
import { getCompaniesByEmail, hasCompanyConflict } from "@/lib/company-flags";
import { INQUIRY_STATUSES as STATUSES, buildInquiryWhere, type InquirySearchParams } from "@/lib/inquiry-filters";
import { InquiriesTable } from "@/components/admin/inquiries-table";
import { bulkUpdateInquiryStatus } from "./actions";

export const metadata: Metadata = { title: "Inquiries" };

// `ref` is handled entirely on this page (a lookup-and-redirect, not a
// filter), so it's kept out of InquirySearchParams -- the CSV export and
// other consumers of that shared type never need to know about it.
type SearchParams = InquirySearchParams & { ref?: string };

// Builds an href that preserves every current filter except the ones being
// overridden -- so picking a status chip doesn't wipe out an active search,
// picking a time-period chip doesn't wipe out the status filter, etc.
function buildHref(current: SearchParams, overrides: Partial<SearchParams>) {
  const next = { ...current, ...overrides };
  const params = new URLSearchParams();
  if (next.status) params.set("status", next.status);
  if (next.when) params.set("when", next.when);
  if (next.from) params.set("from", next.from);
  if (next.to) params.set("to", next.to);
  if (next.q) params.set("q", next.q);
  if (next.company) params.set("company", next.company);
  const qs = params.toString();
  return qs ? `/admin/inquiries?${qs}` : "/admin/inquiries";
}

function buildExportHref(current: SearchParams) {
  return buildHref(current, {}).replace("/admin/inquiries", "/admin/inquiries/export");
}

export default async function AdminInquiriesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const { status, when, from, to, q, company, ref } = params;
  const validStatus = STATUSES.includes(status as (typeof STATUSES)[number]) ? status : undefined;
  const validWhen = parseWhen(when);

  let refNotFound = false;
  if (ref?.trim()) {
    const message = await prisma.inquiryMessage.findUnique({
      where: { quoteReference: ref.trim().toUpperCase() },
      select: { inquiryId: true },
    });
    if (message) redirect(`/admin/inquiries/${message.inquiryId}`);
    refNotFound = true;
  }

  const where = buildInquiryWhere(params);

  const [inquiries, companiesByEmail] = await Promise.all([
    prisma.inquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { items: true } } },
      take: 300,
    }),
    getCompaniesByEmail(),
  ]);

  const hasCustomRange = Boolean(from || to);
  const hasFilters = Boolean(validStatus || validWhen || hasCustomRange || q || company);

  return (
    <Container className="py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-2xl font-semibold text-ink">
          Inquiries <span className="text-base font-normal text-ink-faint">({inquiries.length})</span>
        </h1>
        <div className="flex items-center gap-3">
          <a href={buildExportHref(params)} className="text-sm font-medium text-primary hover:underline">
            Export CSV
          </a>
          {hasFilters && (
            <Link href="/admin/inquiries" className="text-sm text-ink-soft hover:text-primary">
              Clear all filters
            </Link>
          )}
        </div>
      </div>

      <form action="/admin/inquiries" className="mt-4 flex items-end gap-2">
        <div>
          <Label htmlFor="ref">Look up a quote by reference</Label>
          <Input id="ref" name="ref" placeholder="e.g. BP-20260829-A1B2" className="w-56" />
        </div>
        <SubmitButton variant="secondary">Find</SubmitButton>
      </form>
      {refNotFound && (
        <p className="mt-2 rounded-md border border-error/30 bg-error/5 px-3 py-2 text-sm text-error">
          No quote found with reference &ldquo;{ref}&rdquo;.
        </p>
      )}

      <form action="/admin/inquiries" className="mt-4 flex flex-wrap items-end gap-3">
        <div>
          <Label htmlFor="q">Search</Label>
          <Input id="q" name="q" placeholder="Name or email" defaultValue={q ?? ""} className="w-48" />
        </div>
        <div>
          <Label htmlFor="company">Company</Label>
          <Input id="company" name="company" placeholder="Company name" defaultValue={company ?? ""} className="w-48" />
        </div>
        <div>
          <Label htmlFor="from">From</Label>
          <Input id="from" name="from" type="date" defaultValue={from ?? ""} className="w-auto" />
        </div>
        <div>
          <Label htmlFor="to">To</Label>
          <Input id="to" name="to" type="date" defaultValue={to ?? ""} className="w-auto" />
        </div>
        {validStatus && <input type="hidden" name="status" value={validStatus} />}
        {validWhen && !hasCustomRange && <input type="hidden" name="when" value={validWhen} />}
        <SubmitButton variant="secondary">Apply</SubmitButton>
      </form>

      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          href={buildHref(params, { status: undefined })}
          className={`rounded-full border px-3 py-1 text-xs font-medium ${
            !validStatus ? "border-primary bg-primary-soft text-primary" : "border-border text-ink-soft"
          }`}
        >
          All statuses
        </Link>
        {STATUSES.map((s) => (
          <Link
            key={s}
            href={buildHref(params, { status: s })}
            className={`rounded-full border px-3 py-1 text-xs font-medium ${
              validStatus === s ? "border-primary bg-primary-soft text-primary" : "border-border text-ink-soft"
            }`}
          >
            {s.replace("_", " ")}
          </Link>
        ))}
      </div>

      <div className="mt-2 flex flex-wrap gap-2">
        <Link
          href={buildHref(params, { when: undefined, from: undefined, to: undefined })}
          className={`rounded-full border px-3 py-1 text-xs font-medium ${
            !validWhen && !hasCustomRange ? "border-primary bg-primary-soft text-primary" : "border-border text-ink-soft"
          }`}
        >
          All time
        </Link>
        {WHEN_OPTIONS.map((w) => (
          <Link
            key={w}
            href={buildHref(params, { when: w, from: undefined, to: undefined })}
            className={`rounded-full border px-3 py-1 text-xs font-medium ${
              validWhen === w && !hasCustomRange
                ? "border-primary bg-primary-soft text-primary"
                : "border-border text-ink-soft"
            }`}
          >
            {WHEN_LABEL[w]}
          </Link>
        ))}
        {hasCustomRange && (
          <span className="rounded-full border border-primary bg-primary-soft px-3 py-1 text-xs font-medium text-primary">
            Custom range
          </span>
        )}
      </div>

      {inquiries.length === 0 ? (
        <div className="mt-8 rounded-lg border border-dashed border-border-strong bg-surface p-10 text-center">
          <p className="text-sm text-ink-soft">No inquiries match these filters.</p>
        </div>
      ) : (
        <InquiriesTable
          inquiries={inquiries.map((inquiry) => ({
            id: inquiry.id,
            name: inquiry.name,
            email: inquiry.email,
            company: inquiry.company,
            country: inquiry.country,
            receivedAt: formatTimestamp(inquiry.createdAt),
            status: inquiry.status,
            itemCount: inquiry._count.items,
            flagged: hasCompanyConflict(inquiry.email, companiesByEmail) && !inquiry.companyFlagResolvedAt,
          }))}
          bulkUpdateAction={bulkUpdateInquiryStatus}
        />
      )}
    </Container>
  );
}
