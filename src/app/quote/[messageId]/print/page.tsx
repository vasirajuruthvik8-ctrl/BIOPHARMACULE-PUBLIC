import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { Container } from "@/components/ui/container";
import { PrintButton } from "@/components/content/print-button";
import { QuoteDocument } from "@/components/content/quote-document";
import { getCompanyLetterhead } from "@/lib/settings";
import { buildQuoteDocumentItems, buildQuoteDocumentShipTo } from "@/lib/quote-document-props";

export const metadata: Metadata = { title: "Quote" };

export default async function QuotePrintPage({
  params,
  searchParams,
}: {
  params: Promise<{ messageId: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const [{ messageId }, { token }] = await Promise.all([params, searchParams]);

  const message = await prisma.inquiryMessage.findUnique({
    where: { id: messageId },
    include: {
      inquiry: {
        include: {
          product: true,
          items: { include: { product: true } },
          shippingAddress: true,
        },
      },
    },
  });

  // A PENDING or REJECTED draft isn't a real quote yet -- there's nothing to
  // print until a Co-founder/Owner approves it (or it predates the approval
  // workflow, where approvalStatus is null).
  if (!message || message.sender !== "ADMIN" || message.approvalStatus === "PENDING" || message.approvalStatus === "REJECTED") {
    notFound();
  }

  const [session, customer] = await Promise.all([auth(), getCurrentCustomer()]);
  const isAdmin = Boolean(session?.user?.id);
  const isOwningCustomer = Boolean(customer && message.inquiry.customerId === customer.id);
  const isValidGuestToken = Boolean(token && message.inquiry.guestAccessToken === token);

  if (!isAdmin && !isOwningCustomer && !isValidGuestToken) notFound();

  const company = await getCompanyLetterhead();

  const items = buildQuoteDocumentItems(message.inquiry);
  const shipTo = buildQuoteDocumentShipTo(message.inquiry.shippingAddress);

  return (
    <Container className="max-w-3xl py-10 print:py-0">
      <div className="mb-6 flex items-center justify-between print:hidden">
        <p className="text-sm text-ink-soft">This page is formatted for printing / saving as a PDF.</p>
        <PrintButton />
      </div>

      <QuoteDocument
        messageId={message.id}
        quoteReference={message.quoteReference}
        createdAt={message.createdAt}
        company={company}
        buyer={{ name: message.inquiry.name, company: message.inquiry.company, email: message.inquiry.email }}
        shipTo={shipTo}
        items={items}
        quotedAmount={message.quotedAmount}
        terms={message.terms}
        notes={message.body || null}
        storageConditions={message.inquiry.product?.storageConditions}
        senderName={message.senderName}
        senderRole={message.senderRole}
      />
    </Container>
  );
}
