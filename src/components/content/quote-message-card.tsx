import Image from "next/image";
import { formatINR } from "@/lib/currency";
import { formatTimestamp } from "@/lib/date-filters";
import { ROLE_LABEL } from "@/lib/roles";
import { quoteReference, quoteValidUntil } from "@/lib/quote-reference";
import type { Role } from "@/generated/prisma/client";

export type CompanyLetterhead = {
  name: string;
  website?: string;
  phone?: string;
  email?: string;
};

export type QuoteBuyer = {
  name: string;
  company: string | null;
  email: string;
};

function formatDate(date: Date) {
  return date.toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric", timeZone: "Asia/Kolkata" });
}

// The compact letterheaded rendering of a single ADMIN reply, used inline in
// conversation threads (dashboard, guest page, account pages). The full
// printable/PDF document lives separately as QuoteDocument -- a real A4
// business record with Bill To/Ship To and line items, not a chat bubble.
// Customer-sent messages never use this -- they render as plain text, so a
// quote reading as official BioPharmacule correspondence is visually
// unmistakable from a customer's own words.
export function QuoteMessageCard({
  messageId,
  quoteReference: storedReference,
  senderName,
  senderRole,
  createdAt,
  quotedAmount,
  terms,
  body,
  showTime,
  company,
  buyer,
}: {
  messageId: string;
  // The persisted, searchable reference. Falls back to recomputing one
  // (same deterministic formula) only for the compose-time preview, where
  // no real row exists yet, or for messages sent before this column existed.
  quoteReference?: string | null;
  senderName: string;
  senderRole: Role | null;
  createdAt: Date;
  quotedAmount: number | null;
  terms: string | null;
  body: string;
  showTime: boolean;
  company: CompanyLetterhead;
  buyer: QuoteBuyer;
}) {
  const date = showTime ? formatTimestamp(createdAt) : formatDate(createdAt);
  const reference = storedReference ?? quoteReference(messageId, createdAt);
  const validUntil = quoteValidUntil(createdAt);

  return (
    <div className="rounded-lg border border-primary/25 bg-primary-soft/30 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-primary/20 pb-3">
        <Image src="/logo.png" alt={company.name} width={1600} height={320} className="h-6 w-auto" />
        <div className="text-right text-xs text-ink-faint">
          <p>
            Quote <span className="font-mono">{reference}</span>
          </p>
          <p>{date}</p>
        </div>
      </div>

      <div className="mt-3">
        <p className="text-sm font-semibold text-ink">
          {senderName}
          {senderRole && <span className="font-normal text-ink-faint"> — {ROLE_LABEL[senderRole]}</span>}
        </p>
        <p className="text-xs text-ink-faint">
          {buyer.name}
          {buyer.company ? ` · ${buyer.company}` : ""}
        </p>
      </div>

      {quotedAmount != null && (
        <p className="mt-2 text-lg font-semibold text-primary">Quoted amount: {formatINR(quotedAmount)}</p>
      )}

      {terms && (
        <div className="mt-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Payment &amp; Delivery Terms</p>
          <p className="mt-0.5 whitespace-pre-wrap text-xs text-ink-soft">{terms}</p>
        </div>
      )}

      {body && <p className="mt-2 whitespace-pre-wrap text-sm text-ink-soft">{body}</p>}

      <p className="mt-2 text-[11px] text-ink-faint">Valid until {formatDate(validUntil)}</p>

      <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 border-t border-primary/20 pt-2 text-xs text-ink-faint">
        <span>{company.name}</span>
        {company.website && <span>{company.website}</span>}
        {company.phone && <span>{company.phone}</span>}
        {company.email && <span>{company.email}</span>}
      </div>
    </div>
  );
}
