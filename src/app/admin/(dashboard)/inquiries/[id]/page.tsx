import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { Label, Select, Input, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { StatusBadge } from "@/components/ui/status-badge";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { InquiryReplyForm } from "@/components/admin/inquiry-reply-form";
import { QuoteDocument } from "@/components/content/quote-document";
import { QuoteApprovalCard } from "@/components/admin/quote-approval-card";
import { buildQuoteDocumentItems, buildQuoteDocumentShipTo } from "@/lib/quote-document-props";
import { summarizePayments } from "@/lib/payments";
import { formatTimestamp } from "@/lib/date-filters";
import { UNIT_LABEL } from "@/lib/units";
import { auth } from "@/lib/auth";
import { getCompanyLetterhead } from "@/lib/settings";
import { formatINR } from "@/lib/currency";
import { quoteNeedsApproval } from "@/lib/roles";
import {
  updateInquiryStatus,
  setTotalAmount,
  addPayment,
  updatePayment,
  deletePayment,
  resolveCompanyFlag,
  replyToInquiry,
  approveQuote,
  rejectQuote,
} from "../actions";

export const metadata: Metadata = { title: "Inquiry" };

export default async function AdminInquiryDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    sent?: string;
    submitted?: string;
    rejected?: string;
    error?: string;
    quotedAmount?: string;
    terms?: string;
    notes?: string;
    messageId?: string;
  }>;
}) {
  const { id } = await params;
  const {
    sent,
    submitted,
    rejected,
    error,
    quotedAmount: retryAmount,
    terms: retryTerms,
    notes: retryNotes,
    messageId: retryMessageId,
  } = await searchParams;
  // A validation error redirects back here from either the compose form
  // (no messageId) or an in-progress approval (scoped to one messageId) --
  // keep the retried values out of whichever form didn't produce the error.
  const retryValues = error ? { quotedAmount: retryAmount ?? "", terms: retryTerms ?? "", notes: retryNotes ?? "" } : undefined;
  const replyInitialValues = error && !retryMessageId ? retryValues : undefined;

  const [inquiry, session, company] = await Promise.all([
    prisma.inquiry.findUnique({
      where: { id },
      include: {
        product: true,
        items: { include: { product: true } },
        payments: true,
        shippingAddress: true,
        messages: { orderBy: { createdAt: "asc" } },
      },
    }),
    auth(),
    getCompanyLetterhead(),
  ]);

  if (!inquiry) notFound();

  const me = session?.user?.id
    ? await prisma.user.findUnique({ where: { id: session.user.id }, select: { name: true, email: true, role: true } })
    : null;
  const senderName = me ? me.name || me.email || "BioPharmacule" : "BioPharmacule";
  const buyer = { name: inquiry.name, company: inquiry.company, email: inquiry.email };

  const updateStatus = updateInquiryStatus.bind(null, inquiry.id);
  const saveTotalAmount = setTotalAmount.bind(null, inquiry.id);
  const recordPayment = addPayment.bind(null, inquiry.id);
  const dismissCompanyFlag = resolveCompanyFlag.bind(null, inquiry.id);
  const sendReply = replyToInquiry.bind(null, inquiry.id);
  const summary = summarizePayments(inquiry.payments, inquiry.totalAmount);
  const documentItems = buildQuoteDocumentItems(inquiry);
  const shipTo = buildQuoteDocumentShipTo(inquiry.shippingAddress);
  const needsApproval = quoteNeedsApproval(me?.role);
  const canReview = me?.role === "OWNER" || me?.role === "CO_FOUNDER";

  const otherCompanies = await prisma.inquiry.findMany({
    where: { email: inquiry.email, company: { not: null } },
    select: { company: true },
    distinct: ["company"],
  });
  const distinctCompanies = new Set(otherCompanies.map((row) => row.company).filter((c): c is string => Boolean(c)));
  const isFlagged = distinctCompanies.size > 1 && !inquiry.companyFlagResolvedAt;
  const otherCompanyNames = [...distinctCompanies].filter((c) => c !== inquiry.company);

  return (
    <Container className="max-w-2xl py-10">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-2xl font-semibold text-ink">{inquiry.name}</h1>
        <div className="flex items-center gap-1.5">
          <StatusBadge status={inquiry.status} />
          {inquiry.customerResponse !== "PENDING" && <StatusBadge status={inquiry.customerResponse} />}
        </div>
      </div>

      {sent && (
        <p className="mt-4 rounded-md border border-success/30 bg-success/5 px-3 py-2 text-sm text-success">
          Reply sent.
        </p>
      )}
      {submitted && (
        <p className="mt-4 rounded-md border border-warning/30 bg-warning/5 px-3 py-2 text-sm text-warning">
          Submitted for approval — a Co-founder or Owner needs to review it before it reaches the customer.
        </p>
      )}
      {rejected && (
        <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 text-sm text-error">
          Quote rejected. The drafter has been notified with your reason.
        </p>
      )}
      {error && (
        <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 text-sm text-error">{error}</p>
      )}

      <dl className="mt-4 flex flex-col gap-1.5 text-sm">
        <div className="flex gap-2">
          <dt className="w-20 text-ink-faint">Email</dt>
          <dd>
            <a href={`mailto:${inquiry.email}`} className="text-primary hover:underline">
              {inquiry.email}
            </a>
          </dd>
        </div>
        {inquiry.company && (
          <div className="flex gap-2">
            <dt className="w-20 text-ink-faint">Company</dt>
            <dd className="text-ink-soft">{inquiry.company}</dd>
          </div>
        )}
        {inquiry.phone && (
          <div className="flex gap-2">
            <dt className="w-20 text-ink-faint">Phone</dt>
            <dd className="text-ink-soft">{inquiry.phone}</dd>
          </div>
        )}
        {inquiry.country && (
          <div className="flex gap-2">
            <dt className="w-20 text-ink-faint">Country</dt>
            <dd className="text-ink-soft">{inquiry.country}</dd>
          </div>
        )}
        <div className="flex gap-2">
          <dt className="w-20 text-ink-faint">Received</dt>
          <dd className="text-ink-soft">{formatTimestamp(inquiry.createdAt)}</dd>
        </div>
        {inquiry.product && (
          <div className="flex gap-2">
            <dt className="w-20 text-ink-faint">Product</dt>
            <dd className="text-ink-soft">{inquiry.product.name}</dd>
          </div>
        )}
      </dl>

      {isFlagged && (
        <div className="mt-6 rounded-lg border border-warning/30 bg-warning/5 p-4">
          <p className="text-sm font-medium text-warning">
            &#9888; This email has also submitted inquiries under a different company name
            {otherCompanyNames.length > 0 ? `: ${otherCompanyNames.join(", ")}` : ""}.
          </p>
          <p className="mt-1 text-xs text-ink-soft">
            Could be a broker or distributor placing inquiries for different clients, or worth a closer look. Add a
            short note to confirm you&rsquo;ve reviewed it.
          </p>
          <form action={dismissCompanyFlag} className="mt-3 flex flex-col gap-2">
            <Textarea
              name="note"
              rows={2}
              required
              placeholder="e.g. Confirmed with the customer — reseller for two brands"
            />
            <SubmitButton pendingText="Saving…" variant="secondary" className="w-fit">
              Confirm &amp; dismiss
            </SubmitButton>
          </form>
        </div>
      )}

      {!isFlagged && inquiry.companyFlagNote && (
        <p className="mt-6 rounded-md border border-border bg-bg p-3 text-xs text-ink-soft">
          Reviewed by {inquiry.companyFlagResolvedBy}
          {inquiry.companyFlagResolvedAt ? ` on ${formatTimestamp(inquiry.companyFlagResolvedAt)}` : ""}:{" "}
          &ldquo;{inquiry.companyFlagNote}&rdquo;
        </p>
      )}

      {inquiry.items.length > 0 && (
        <div className="mt-6">
          <h2 className="text-sm font-semibold text-ink">Requested products</h2>
          <ul className="mt-2 flex flex-col gap-1">
            {inquiry.items.map((item) => (
              <li key={item.id} className="flex justify-between rounded-md border border-border bg-bg px-3 py-2 text-sm">
                <span className="text-ink">{item.product.name}</span>
                <span className="font-mono tabular-nums text-ink-soft">
                  &times;{item.quantity} {UNIT_LABEL[item.unit]}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6">
        <h2 className="text-sm font-semibold text-ink">Message</h2>
        <p className="mt-2 whitespace-pre-wrap rounded-md border border-border bg-bg p-3 text-sm text-ink-soft">
          {inquiry.message}
        </p>
      </div>

      <div className="mt-6">
        <h2 className="text-sm font-semibold text-ink">Conversation</h2>
        {inquiry.messages.length > 0 && (
          <ul className="mt-2 flex flex-col gap-2">
            {inquiry.messages.map((msg) =>
              msg.sender === "ADMIN" ? (
                <li key={msg.id}>
                  {msg.approvalStatus === "PENDING" || msg.approvalStatus === "REJECTED" ? (
                    <QuoteApprovalCard
                      quote={msg}
                      canReview={canReview}
                      approveAction={canReview ? approveQuote.bind(null, msg.id) : undefined}
                      rejectAction={canReview ? rejectQuote.bind(null, msg.id) : undefined}
                      initialValues={error && retryMessageId === msg.id ? retryValues : undefined}
                    />
                  ) : msg.quotedAmount != null || msg.terms ? (
                    <div className="flex flex-col gap-2">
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
                    </div>
                  ) : (
                    <div className="rounded-md border border-border bg-bg p-3 text-sm">
                      <p className="flex items-center justify-between gap-3 text-xs text-ink-faint">
                        <span className="font-medium text-ink">{msg.senderName}</span>
                        <span>{formatTimestamp(msg.createdAt)}</span>
                      </p>
                      <p className="mt-1 whitespace-pre-wrap text-ink-soft">{msg.body}</p>
                    </div>
                  )}
                </li>
              ) : (
                <li key={msg.id} className="rounded-md border border-border bg-bg p-3 text-sm">
                  <p className="flex items-center justify-between gap-3 text-xs text-ink-faint">
                    <span className="font-medium text-ink">{msg.senderName}</span>
                    <span>{formatTimestamp(msg.createdAt)}</span>
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-ink-soft">{msg.body}</p>
                </li>
              ),
            )}
          </ul>
        )}

        <InquiryReplyForm
          action={sendReply}
          senderName={senderName}
          senderRole={me?.role ?? null}
          company={company}
          buyer={buyer}
          initialValues={replyInitialValues}
          needsApproval={needsApproval}
        />
      </div>

      <form action={updateStatus} className="mt-6 flex items-end gap-3">
        <div>
          <Label htmlFor="status">Status</Label>
          <Select id="status" name="status" defaultValue={inquiry.status} className="w-auto">
            <option value="NEW">New</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="ORDERED">Ordered</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </Select>
        </div>
        <SubmitButton pendingText="Updating…">Update</SubmitButton>
      </form>

      <div className="mt-8 rounded-lg border border-border bg-surface p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink">Payment</h2>
          {summary.status !== "UNTRACKED" && <StatusBadge status={summary.status} />}
        </div>
        <p className="mt-1 text-xs text-ink-soft">
          Recorded manually by your team once an order is confirmed offline — this site doesn&rsquo;t process
          payments itself. The customer sees this on their account once the inquiry is marked Ordered.
        </p>

        <form action={saveTotalAmount} className="mt-4 flex items-end gap-3">
          <div>
            <Label htmlFor="totalAmount">
              Total order amount <span className="text-ink-soft/60">(optional)</span>
            </Label>
            <Input
              id="totalAmount"
              name="totalAmount"
              type="number"
              step="any"
              min="0"
              defaultValue={inquiry.totalAmount ?? ""}
              placeholder="e.g. 50000"
              className="w-40"
            />
          </div>
          <SubmitButton pendingText="Saving…" variant="secondary">
            Save
          </SubmitButton>
        </form>

        {summary.totalAmount != null && (
          <p className="mt-2 text-xs text-ink-soft">
            {formatINR(summary.totalPaid)} paid of {formatINR(summary.totalAmount)}
            {summary.remaining ? ` — ${formatINR(summary.remaining)} remaining` : ""}
          </p>
        )}

        {summary.labeledPayments.length > 0 && (
          <ul className="mt-4 flex flex-col gap-2">
            {summary.labeledPayments.map((payment) => {
              const editPayment = updatePayment.bind(null, inquiry.id, payment.id);
              const removePayment = deletePayment.bind(null, inquiry.id, payment.id);
              const paidAtValue = payment.paidAt.toISOString().slice(0, 10);
              return (
                <li key={payment.id} className="rounded-md border border-border bg-bg px-3 py-2 text-sm">
                  <details>
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
                      <div>
                        <p className="text-ink">
                          {payment.label} — <span className="font-mono">{formatINR(payment.amount)}</span>
                        </p>
                        <p className="text-xs text-ink-faint">
                          {payment.paidAt.toLocaleDateString("en-IN", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            timeZone: "Asia/Kolkata",
                          })}
                          {payment.note ? ` — ${payment.note}` : ""}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs font-medium text-primary">Edit</span>
                    </summary>

                    <form action={editPayment} className="mt-3 flex flex-col gap-3 border-t border-border pt-3">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <Label htmlFor={`amount-${payment.id}`}>Amount</Label>
                          <Input
                            id={`amount-${payment.id}`}
                            name="amount"
                            type="number"
                            step="any"
                            min="0.01"
                            required
                            defaultValue={payment.amount}
                          />
                        </div>
                        <div>
                          <Label htmlFor={`paidAt-${payment.id}`}>Date</Label>
                          <Input id={`paidAt-${payment.id}`} name="paidAt" type="date" defaultValue={paidAtValue} />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor={`note-${payment.id}`}>
                          Note <span className="text-ink-soft/60">(optional)</span>
                        </Label>
                        <Textarea id={`note-${payment.id}`} name="note" rows={2} defaultValue={payment.note ?? ""} />
                      </div>
                      <div className="flex items-center gap-4">
                        <SubmitButton pendingText="Saving…" variant="secondary" className="w-fit">
                          Save changes
                        </SubmitButton>
                      </div>
                    </form>

                    <form action={removePayment} className="mt-2">
                      <ConfirmSubmit message="Remove this payment entry?" className="text-xs text-error hover:underline">
                        Remove this payment entry
                      </ConfirmSubmit>
                    </form>
                  </details>
                </li>
              );
            })}
          </ul>
        )}

        <form action={recordPayment} className="mt-4 flex flex-col gap-3 border-t border-border pt-4">
          <p className="text-sm font-medium text-ink">Add a payment</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="amount">Amount</Label>
              <Input id="amount" name="amount" type="number" step="any" min="0.01" required placeholder="e.g. 15000" />
            </div>
            <div>
              <Label htmlFor="paidAt">
                Date <span className="text-ink-soft/60">(optional, defaults to today)</span>
              </Label>
              <Input id="paidAt" name="paidAt" type="date" />
            </div>
          </div>
          <div>
            <Label htmlFor="note">
              Note <span className="text-ink-soft/60">(optional)</span>
            </Label>
            <Textarea id="note" name="note" rows={2} placeholder="e.g. Paid via bank transfer, ref #1234" />
          </div>
          <SubmitButton pendingText="Adding…" className="mt-1 w-fit">
            Add payment
          </SubmitButton>
        </form>
      </div>
    </Container>
  );
}
