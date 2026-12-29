"use client";

import { useState } from "react";
import { Label, Input, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { QuoteMessageCard, type CompanyLetterhead, type QuoteBuyer } from "@/components/content/quote-message-card";
import { ROLE_LABEL } from "@/lib/roles";
import type { Role } from "@/generated/prisma/client";

// Clicking "Review & send" doesn't submit anything -- it just freezes the
// quote into a read-only, letterheaded preview so an admin sees exactly
// what the customer is about to receive before it goes out as a real email
// they can't unsee. Only "Confirm & send" actually submits. Sender name,
// role, and date come from the logged-in session -- shown here but not
// editable, so the owner's audit trail (who really sent what) can't be
// spoofed by typing a different name into a field.
export function InquiryReplyForm({
  action,
  senderName,
  senderRole,
  company,
  buyer,
  initialValues,
  needsApproval = false,
}: {
  action: (formData: FormData) => void | Promise<void>;
  senderName: string;
  senderRole: Role | null;
  company: CompanyLetterhead;
  buyer: QuoteBuyer;
  // Set only after a rejected submission -- what was just typed, so a
  // typo'd amount doesn't cost the whole composed quote.
  initialValues?: { quotedAmount: string; terms: string; notes: string };
  // Managerial Admin and Staff Admin can't send a quote directly -- it goes
  // to a Co-founder/Owner for review first.
  needsApproval?: boolean;
}) {
  const [reviewing, setReviewing] = useState(false);
  const [quotedAmount, setQuotedAmount] = useState(initialValues?.quotedAmount ?? "");
  const [terms, setTerms] = useState(initialValues?.terms ?? "");
  const [notes, setNotes] = useState(initialValues?.notes ?? "");

  const amountValue = quotedAmount.trim() ? Number(quotedAmount) : null;
  const canSend = Boolean(quotedAmount.trim() || terms.trim() || notes.trim());

  if (reviewing) {
    return (
      <form action={action} className="mt-3 flex flex-col gap-2">
        <input type="hidden" name="quotedAmount" value={quotedAmount} />
        <input type="hidden" name="terms" value={terms} />
        <input type="hidden" name="notes" value={notes} />
        <p className="text-xs font-medium text-ink-faint">
          {needsApproval
            ? "This will be sent to a Co-founder/Owner for approval before the customer sees it"
            : "This will be emailed to the customer"}
        </p>
        <QuoteMessageCard
          messageId="preview"
          senderName={senderName}
          senderRole={senderRole}
          createdAt={new Date()}
          quotedAmount={amountValue}
          terms={terms || null}
          body={notes}
          showTime={false}
          company={company}
          buyer={buyer}
        />
        <div className="flex items-center gap-2">
          <SubmitButton pendingText={needsApproval ? "Submitting…" : "Sending…"} className="w-fit">
            {needsApproval ? "Confirm & submit for approval" : "Confirm & send"}
          </SubmitButton>
          <Button type="button" variant="ghost" className="w-fit" onClick={() => setReviewing(false)}>
            Edit
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="mt-3 flex flex-col gap-2 rounded-md border border-border bg-bg p-3">
      <p className="text-xs text-ink-faint">
        Sending as <span className="font-medium text-ink">{senderName}</span>
        {senderRole && ` — ${ROLE_LABEL[senderRole]}`}
      </p>
      <div className="grid gap-2 sm:grid-cols-[160px_1fr]">
        <div>
          <Label htmlFor="quotedAmount">Quoted amount (₹)</Label>
          <Input
            id="quotedAmount"
            type="number"
            min={0}
            step="0.01"
            placeholder="Optional"
            value={quotedAmount}
            onChange={(e) => setQuotedAmount(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="terms">
            Payment &amp; Delivery Terms <span className="text-ink-soft/60">(optional)</span>
          </Label>
          <Input
            id="terms"
            value={terms}
            onChange={(e) => setTerms(e.target.value)}
            placeholder="e.g. 50% advance, balance before shipment · FOB Hyderabad"
          />
        </div>
      </div>
      <div>
        <Label htmlFor="notes">
          Notes <span className="text-ink-soft/60">(optional)</span>
        </Label>
        <Textarea
          id="notes"
          rows={3}
          maxLength={4000}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Anything else for the customer…"
        />
      </div>
      {needsApproval && (
        <p className="text-xs text-ink-faint">
          You&rsquo;ll submit this to a Co-founder or Owner for approval — it won&rsquo;t reach the customer until
          they review it.
        </p>
      )}
      <Button type="button" className="w-fit" disabled={!canSend} onClick={() => setReviewing(true)}>
        {needsApproval ? "Review & submit" : "Review & send"}
      </Button>
    </div>
  );
}
