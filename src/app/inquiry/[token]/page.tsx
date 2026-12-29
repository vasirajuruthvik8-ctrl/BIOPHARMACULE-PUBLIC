import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { Textarea } from "@/components/ui/field";
import { Honeypot } from "@/components/ui/honeypot";
import { SubmitButton } from "@/components/ui/submit-button";
import { StatusBadge } from "@/components/ui/status-badge";
import { QuoteDocument } from "@/components/content/quote-document";
import { buildQuoteDocumentItems, buildQuoteDocumentShipTo } from "@/lib/quote-document-props";
import { formatTimestamp } from "@/lib/date-filters";
import { getCompanyLetterhead } from "@/lib/settings";
import { replyToInquiryAsGuest, declineInquiryAsGuest } from "./actions";

export const metadata: Metadata = {
  title: "Your Inquiry",
  robots: { index: false, follow: false },
};

export default async function GuestInquiryPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ sent?: string; error?: string }>;
}) {
  const { token } = await params;
  const { sent, error } = await searchParams;

  const [inquiry, company] = await Promise.all([
    prisma.inquiry.findUnique({
      where: { guestAccessToken: token },
      include: {
        // A quote still pending or rejected on review isn't real yet -- see
        // the matching note in account/inquiries/page.tsx.
        messages: {
          where: { OR: [{ approvalStatus: null }, { approvalStatus: "APPROVED" }] },
          orderBy: { createdAt: "asc" },
        },
        product: true,
        items: { include: { product: true } },
        shippingAddress: true,
      },
    }),
    getCompanyLetterhead(),
  ]);

  if (!inquiry) notFound();

  const buyer = { name: inquiry.name, company: inquiry.company, email: inquiry.email };
  const reply = replyToInquiryAsGuest.bind(null, token);
  const decline = declineInquiryAsGuest.bind(null, token);
  const signupHref = `/account/signup?fromInquiry=${token}&name=${encodeURIComponent(inquiry.name)}&email=${encodeURIComponent(inquiry.email)}`;
  const documentItems = buildQuoteDocumentItems(inquiry);
  const shipTo = buildQuoteDocumentShipTo(inquiry.shippingAddress);

  return (
    <Container className="max-w-3xl py-10">
      <p className="text-xs font-semibold uppercase tracking-wide text-primary">Your inquiry</p>
      <h1 className="mt-1 font-serif text-2xl font-semibold text-ink">Hi {inquiry.name}</h1>
      <p className="mt-1 text-sm text-ink-soft">Here&rsquo;s the conversation on your inquiry to BioPharmacule.</p>

      {sent && (
        <p className="mt-4 rounded-md border border-success/30 bg-success/5 px-3 py-2 text-sm text-success">
          Sent.
        </p>
      )}
      {error && (
        <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 text-sm text-error">{error}</p>
      )}

      <div className="mt-6 rounded-md border border-border bg-bg p-3 text-sm">
        <p className="text-xs font-medium text-ink-faint">Your original message</p>
        <p className="mt-1 whitespace-pre-wrap text-ink-soft">{inquiry.message}</p>
      </div>

      {inquiry.messages.length > 0 && (
        <ul className="mt-3 flex flex-col gap-2">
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
                    href={`/quote/${msg.id}/print?token=${token}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="self-start text-xs font-medium text-primary hover:underline"
                  >
                    Open printable version
                  </Link>
                </li>
              ) : (
                <li key={msg.id} className="rounded-md border border-border bg-bg p-3 text-sm">
                  <p className="flex items-center justify-between gap-3 text-xs text-ink-faint">
                    <span className="font-medium text-ink">{msg.senderName}</span>
                    <span>{formatTimestamp(msg.createdAt)}</span>
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-ink-soft">{msg.body}</p>
                </li>
              )
            ) : (
              <li key={msg.id} className="rounded-md border border-border bg-bg p-3 text-sm">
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

      <div className="mt-4">
        {inquiry.customerResponse !== "PENDING" ? (
          <StatusBadge status={inquiry.customerResponse} />
        ) : (
          <div className="flex flex-col gap-1.5">
            <p className="text-xs text-ink-soft">Ready to move forward with what&rsquo;s been discussed?</p>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={signupHref}
                className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-hover"
              >
                Create an account to accept
              </Link>
              <form action={decline}>
                <button
                  type="submit"
                  className="rounded-md border border-primary px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary-soft"
                >
                  Decline
                </button>
              </form>
            </div>
            <p className="text-xs text-ink-faint">
              We ask for an account before accepting so we can keep a proper record of your order.
            </p>
          </div>
        )}
      </div>

      <form action={reply} className="mt-6 flex flex-col gap-2">
        <Honeypot />
        <Textarea name="body" rows={3} required maxLength={4000} placeholder="Write a reply…" />
        <SubmitButton pendingText="Sending…" className="w-fit">
          Send reply
        </SubmitButton>
      </form>
    </Container>
  );
}
