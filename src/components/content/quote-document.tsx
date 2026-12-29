import Image from "next/image";
import { formatINR } from "@/lib/currency";
import { ROLE_LABEL } from "@/lib/roles";
import { quoteReference as computeQuoteReference, quoteValidUntil } from "@/lib/quote-reference";
import { siteUrl } from "@/lib/site";
import type { Role } from "@/generated/prisma/client";

function formatDate(date: Date) {
  return date.toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric", timeZone: "Asia/Kolkata" });
}

export type QuoteDocumentCompany = {
  name: string;
  website?: string;
  phone?: string;
  email?: string;
  addressLines: string[];
};

export type QuoteDocumentParty = {
  name: string;
  company: string | null;
  email: string;
};

export type QuoteDocumentShipTo = {
  label: string;
  contactName: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

export type QuoteDocumentItem = {
  name: string;
  note?: string;
};

// The actual A4 quotation document -- what a customer receives as a real
// business record, distinct from QuoteMessageCard's compact inline rendering
// used in conversation threads. Bill To/Ship To are separate blocks because
// a customer's billing contact and delivery site are routinely different
// companies/addresses in B2B chemical distribution.
export function QuoteDocument({
  messageId,
  quoteReference: storedReference,
  createdAt,
  company,
  buyer,
  shipTo,
  items,
  quotedAmount,
  terms,
  notes,
  storageConditions,
  senderName,
  senderRole,
}: {
  messageId: string;
  quoteReference?: string | null;
  createdAt: Date;
  company: QuoteDocumentCompany;
  buyer: QuoteDocumentParty;
  shipTo: QuoteDocumentShipTo | null;
  items: QuoteDocumentItem[];
  quotedAmount: number | null;
  terms: string | null;
  notes: string | null;
  storageConditions?: string | null;
  senderName: string;
  senderRole: Role | null;
}) {
  const reference = storedReference ?? computeQuoteReference(messageId, createdAt);
  const validUntil = quoteValidUntil(createdAt);
  const lineItems = items.length > 0 ? items : [{ name: "Products & services as discussed" }];

  return (
    <div className="mx-auto w-full max-w-[210mm] border border-border bg-surface p-8 text-sm text-ink shadow-sm print:max-w-none print:border-0 print:p-0 print:shadow-none sm:p-12">
      <div className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-primary pb-5">
        <div>
          <Image src="/logo.png" alt={company.name} width={1600} height={320} className="h-9 w-auto" />
          <div className="mt-3 flex flex-col gap-0.5 text-xs text-ink-soft">
            {company.addressLines.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
            {company.phone && <p>{company.phone}</p>}
            {company.email && <p>{company.email}</p>}
            {company.website && <p>{company.website}</p>}
          </div>
        </div>
        <div className="text-right">
          <p className="font-serif text-2xl font-bold text-primary">Quotation</p>
          <dl className="mt-3 flex flex-col gap-1 font-mono text-xs">
            <div className="flex justify-end gap-2">
              <dt className="text-ink-faint">Reference</dt>
              <dd className="font-medium text-ink">{reference}</dd>
            </div>
            <div className="flex justify-end gap-2">
              <dt className="text-ink-faint">Date</dt>
              <dd className="font-medium text-ink">{formatDate(createdAt)}</dd>
            </div>
            <div className="flex justify-end gap-2">
              <dt className="text-ink-faint">Valid until</dt>
              <dd className="font-medium text-teal">{formatDate(validUntil)}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-wide text-primary">Bill To</p>
          <p className="mt-1.5 font-medium text-ink">{buyer.name}</p>
          {buyer.company && <p className="text-ink-soft">{buyer.company}</p>}
          <p className="text-ink-soft">{buyer.email}</p>
        </div>
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-wide text-primary">Ship To</p>
          {shipTo ? (
            <>
              <p className="mt-1.5 font-medium text-ink">
                {shipTo.contactName} <span className="font-normal text-ink-faint">— {shipTo.label}</span>
              </p>
              <p className="text-ink-soft">
                {shipTo.line1}
                {shipTo.line2 ? `, ${shipTo.line2}` : ""}
              </p>
              <p className="text-ink-soft">
                {shipTo.city}, {shipTo.state} {shipTo.postalCode}
              </p>
              <p className="text-ink-soft">{shipTo.country}</p>
            </>
          ) : (
            <p className="mt-1.5 italic text-ink-faint">To be confirmed once this quote is accepted.</p>
          )}
        </div>
      </div>

      <table className="mt-8 w-full border-collapse text-sm">
        <thead>
          <tr>
            <th className="bg-primary px-3.5 py-2.5 text-left font-mono text-[11px] font-medium uppercase tracking-wide text-white">
              Description
            </th>
            <th className="bg-primary px-3.5 py-2.5 text-right font-mono text-[11px] font-medium uppercase tracking-wide text-white">
              Amount
            </th>
          </tr>
        </thead>
        <tbody>
          {lineItems.map((item, i) => (
            <tr key={i} className="border-b border-border">
              <td className="px-3.5 py-3 align-top">
                <p className="font-medium text-ink">{item.name}</p>
                {item.note && <p className="mt-0.5 text-xs text-ink-faint">{item.note}</p>}
              </td>
              <td className="px-3.5 py-3 text-right align-top font-mono tabular-nums text-ink-soft">
                {i === 0 && quotedAmount != null ? formatINR(quotedAmount) : ""}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {quotedAmount != null && (
        <div className="mt-1 flex justify-end">
          <div className="w-64 rounded-md bg-teal-soft px-3.5 py-2.5">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-teal">Total</span>
              <span className="font-mono text-lg font-semibold tabular-nums text-teal">{formatINR(quotedAmount)}</span>
            </div>
          </div>
        </div>
      )}

      <div className="mt-7 flex flex-col gap-4">
        {terms && (
          <div className="rounded-md border border-teal/25 border-l-[3px] border-l-teal bg-teal-soft/60 px-3.5 py-2.5">
            <p className="font-mono text-[11px] font-medium uppercase tracking-wide text-teal">Payment &amp; Delivery Terms</p>
            <p className="mt-0.5 whitespace-pre-wrap text-ink">{terms}</p>
          </div>
        )}
        {storageConditions && (
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-wide text-ink-faint">
              Storage &amp; Transport Conditions
            </p>
            <p className="mt-0.5 text-ink-soft">{storageConditions}</p>
          </div>
        )}
        {notes && (
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-wide text-ink-faint">Notes</p>
            <p className="mt-0.5 whitespace-pre-wrap text-ink-soft">{notes}</p>
          </div>
        )}
      </div>

      <p className="mt-6 border-t border-border pt-3.5 text-xs text-ink-faint">
        Subject to our <a href="/terms" className="text-primary underline">Terms &amp; Conditions</a> ({siteUrl}/terms). This
        quotation is not a tax invoice.
      </p>

      <div className="mt-10 grid gap-8 sm:grid-cols-2">
        <div className="border-t border-border-strong pt-2">
          <p className="text-xs text-ink-faint">Customer signature</p>
        </div>
        <div className="border-t border-border-strong pt-2">
          <p className="text-xs text-ink-faint">Authorized signatory</p>
          <p className="mt-0.5 font-medium text-ink">{senderName}</p>
          {senderRole && <p className="text-xs text-ink-soft">{ROLE_LABEL[senderRole]}, {company.name}</p>}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-x-4 gap-y-1 border-t border-border pt-3 text-[11px] text-ink-faint">
        <span>{company.name}</span>
        {company.website && <span>{company.website}</span>}
        {company.phone && <span>{company.phone}</span>}
        {company.email && <span>{company.email}</span>}
      </div>
    </div>
  );
}
