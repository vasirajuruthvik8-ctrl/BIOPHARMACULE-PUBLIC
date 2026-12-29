import Link from "next/link";
import { StatusBadge } from "@/components/ui/status-badge";
import { ReorderButton } from "@/components/content/reorder-button";
import { Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { QuoteDocument, type QuoteDocumentCompany } from "@/components/content/quote-document";
import { buildQuoteDocumentItems, buildQuoteDocumentShipTo } from "@/lib/quote-document-props";
import { AcceptQuoteControls } from "@/components/account/accept-quote-controls";
import { summarizePayments } from "@/lib/payments";
import { formatINR } from "@/lib/currency";
import { UNIT_LABEL } from "@/lib/units";
import { formatTimestamp } from "@/lib/date-filters";
import { replyToInquiryAsCustomer, acceptInquiry, declineInquiry } from "@/app/account/inquiries/actions";
import type { Prisma, Address } from "@/generated/prisma/client";

// Friendlier customer-facing wording than the raw admin status vocabulary.
export const CUSTOMER_STATUS_LABEL: Record<string, string> = {
  NEW: "Received",
  IN_PROGRESS: "In progress",
  ORDERED: "Ordered",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
};

export type InquiryWithItems = Prisma.InquiryGetPayload<{
  include: {
    items: { include: { product: true } };
    product: true;
    payments: true;
    messages: true;
    shippingAddress: true;
  };
}>;

export function InquiryCard({
  inquiry,
  company,
  addresses,
}: {
  inquiry: InquiryWithItems;
  company: QuoteDocumentCompany;
  addresses: Address[];
}) {
  const buyer = { name: inquiry.name, company: inquiry.company, email: inquiry.email };
  const showPayment = inquiry.status === "ORDERED";
  const summary = showPayment ? summarizePayments(inquiry.payments, inquiry.totalAmount) : null;
  const sendReply = replyToInquiryAsCustomer.bind(null, inquiry.id);
  const accept = acceptInquiry.bind(null, inquiry.id);
  const decline = declineInquiry.bind(null, inquiry.id);
  const latestAdminQuote = [...inquiry.messages]
    .reverse()
    .find((msg) => msg.sender === "ADMIN" && (msg.quotedAmount != null || msg.terms));
  const latestQuote = latestAdminQuote
    ? { reference: latestAdminQuote.quoteReference, amount: latestAdminQuote.quotedAmount, terms: latestAdminQuote.terms }
    : null;
  const documentItems = buildQuoteDocumentItems(inquiry);
  const shipTo = buildQuoteDocumentShipTo(inquiry.shippingAddress);

  return (
    <div id={`inquiry-${inquiry.id}`} className="flex scroll-mt-24 flex-col gap-2 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-ink">
          {inquiry.createdAt.toLocaleDateString("en-IN", {
            year: "numeric",
            month: "long",
            day: "numeric",
            timeZone: "Asia/Kolkata",
          })}
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status={inquiry.status} label={CUSTOMER_STATUS_LABEL[inquiry.status]} />
          {summary && summary.status !== "UNTRACKED" && <StatusBadge status={summary.status} />}
          {inquiry.status === "ORDERED" && (
            <Link
              href={`/account/orders/${inquiry.id}/print`}
              className="text-xs font-medium text-primary hover:underline"
            >
              Print / Save as PDF
            </Link>
          )}
        </div>
      </div>

      {inquiry.items.length > 0 ? (
        <ul className="text-sm text-ink-soft">
          {inquiry.items.map((item) => (
            <li key={item.id}>
              {item.product.name} × {item.quantity} {UNIT_LABEL[item.unit]}
            </li>
          ))}
        </ul>
      ) : inquiry.product ? (
        <p className="text-sm text-ink-soft">{inquiry.product.name}</p>
      ) : null}

      <p className="text-sm text-ink-soft">{inquiry.message}</p>

      <details id={`conversation-${inquiry.id}`} className="rounded-md border border-border bg-bg px-3 py-2">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-ink [&::-webkit-details-marker]:hidden">
          <span className="flex items-center gap-2">
            Conversation
            {inquiry.messages.length > 0 && (
              <span className="text-xs font-normal text-ink-faint">({inquiry.messages.length})</span>
            )}
          </span>
          <span className="text-xs font-medium text-primary">View</span>
        </summary>

        <div className="mt-3 flex flex-col gap-3 border-t border-border pt-3">
          {inquiry.customerResponse !== "PENDING" ? (
            <StatusBadge status={inquiry.customerResponse} />
          ) : (
            <AcceptQuoteControls
              inquiryId={inquiry.id}
              addresses={addresses}
              latestQuote={latestQuote}
              acceptAction={accept}
              declineAction={decline}
            />
          )}

          {inquiry.messages.length > 0 && (
            <ul className="flex flex-col gap-2">
              {inquiry.messages.map((msg) =>
                msg.sender === "ADMIN" ? (
                  msg.quotedAmount != null || msg.terms ? (
                    <li key={msg.id} className="flex flex-col gap-2">
                      <QuoteDocument
                        messageId={msg.id}
                        quoteReference={msg.quoteReference}
                        createdAt={msg.createdAt}
                        company={company}
                        buyer={buyer}
                        shipTo={shipTo}
                        items={documentItems}
                        quotedAmount={msg.quotedAmount}
                        terms={msg.terms}
                        notes={msg.body || null}
                        storageConditions={inquiry.product?.storageConditions}
                        senderName={msg.senderName}
                        senderRole={msg.senderRole}
                      />
                      <Link
                        href={`/quote/${msg.id}/print`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="self-start text-xs font-medium text-primary hover:underline"
                      >
                        Open printable version
                      </Link>
                    </li>
                  ) : (
                    <li key={msg.id} className="rounded-md border border-border bg-surface p-2.5 text-sm">
                      <p className="flex items-center justify-between gap-3 text-xs text-ink-faint">
                        <span className="font-medium text-ink">{msg.senderName}</span>
                        <span>{formatTimestamp(msg.createdAt)}</span>
                      </p>
                      <p className="mt-1 whitespace-pre-wrap text-ink-soft">{msg.body}</p>
                    </li>
                  )
                ) : (
                  <li key={msg.id} className="rounded-md border border-border bg-surface p-2.5 text-sm">
                    <p className="flex items-center justify-between gap-3 text-xs text-ink-faint">
                      <span className="font-medium text-ink">You</span>
                      <span>{formatTimestamp(msg.createdAt)}</span>
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-ink-soft">{msg.body}</p>
                  </li>
                ),
              )}
            </ul>
          )}

          <form action={sendReply} className="flex flex-col gap-2">
            <Textarea name="body" rows={2} required maxLength={4000} placeholder="Write a reply…" />
            <SubmitButton pendingText="Sending…" variant="secondary" className="w-fit">
              Send reply
            </SubmitButton>
          </form>
        </div>
      </details>

      {summary && summary.totalAmount != null && (
        <div className="rounded-md border border-teal/20 bg-surface p-3">
          <p className="text-xs font-medium text-ink">
            {formatINR(summary.totalPaid)} paid of {formatINR(summary.totalAmount)}
            {summary.remaining ? ` — ${formatINR(summary.remaining)} remaining` : ""}
          </p>
          {summary.labeledPayments.length > 0 && (
            <ul className="mt-1.5 flex flex-col gap-0.5">
              {summary.labeledPayments.map((payment) => (
                <li key={payment.id} className="text-xs text-ink-faint">
                  {payment.label}: {formatINR(payment.amount)} —{" "}
                  {payment.paidAt.toLocaleDateString("en-IN", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                    timeZone: "Asia/Kolkata",
                  })}
                  {payment.note ? ` (${payment.note})` : ""}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {inquiry.items.length > 0 && (
        <div className="mt-1">
          <ReorderButton
            items={inquiry.items.map((item) => ({
              productId: item.productId,
              name: item.product.name,
              slug: item.product.slug,
              quantity: item.quantity,
              unit: item.unit,
            }))}
          />
        </div>
      )}
    </div>
  );
}
