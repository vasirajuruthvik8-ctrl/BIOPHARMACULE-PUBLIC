import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { QuoteApprovalCard } from "@/components/admin/quote-approval-card";
import { requireCoFounderOrOwner } from "@/lib/require-owner";
import { approveQuote, rejectQuote } from "../inquiries/actions";

export const metadata: Metadata = { title: "Pending Approvals" };

export default async function AdminApprovalsPage() {
  await requireCoFounderOrOwner();

  const pending = await prisma.inquiryMessage.findMany({
    where: { approvalStatus: "PENDING" },
    include: { inquiry: { select: { id: true, name: true, company: true } } },
    orderBy: { createdAt: "asc" },
  });

  return (
    <Container className="max-w-2xl py-10">
      <h1 className="font-serif text-2xl font-semibold text-ink">Pending Approvals</h1>
      <p className="mt-1 text-sm text-ink-soft">
        Quotes drafted by Managerial or Staff Admin, waiting on a Co-founder or Owner before they reach the customer.
      </p>

      {pending.length === 0 ? (
        <p className="mt-6 text-sm text-ink-soft">Nothing waiting on you right now.</p>
      ) : (
        <ul className="mt-6 flex flex-col gap-4">
          {pending.map((msg) => (
            <li key={msg.id}>
              <Link
                href={`/admin/inquiries/${msg.inquiryId}`}
                className="text-sm font-medium text-primary hover:underline"
              >
                {msg.inquiry.name}
                {msg.inquiry.company ? ` — ${msg.inquiry.company}` : ""}
              </Link>
              <div className="mt-1.5">
                <QuoteApprovalCard
                  quote={msg}
                  canReview
                  approveAction={approveQuote.bind(null, msg.id)}
                  rejectAction={rejectQuote.bind(null, msg.id)}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
}
