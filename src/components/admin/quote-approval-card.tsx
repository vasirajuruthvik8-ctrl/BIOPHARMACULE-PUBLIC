"use client";

import { useState } from "react";
import { Label, Input, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { ROLE_LABEL } from "@/lib/roles";
import { formatINR } from "@/lib/currency";
import { formatTimestamp } from "@/lib/date-filters";
import type { Role, ApprovalStatus } from "@/generated/prisma/client";

export type PendingQuote = {
  id: string;
  quotedAmount: number | null;
  terms: string | null;
  body: string;
  createdAt: Date;
  approvalStatus: ApprovalStatus | null;
  draftedByName: string | null;
  draftedByRole: Role | null;
  reviewedByName: string | null;
  reviewedByRole: Role | null;
  reviewedAt: Date | null;
  rejectionNote: string | null;
};

// Shown wherever a Managerial/Staff-Admin-drafted quote needs to be seen:
// read-only status for the drafter, editable approve/reject controls for
// whoever can act on it. Never renders APPROVED quotes -- those become a
// real QuoteMessageCard, since only an approved quote is "official"
// BioPharmacule correspondence.
export function QuoteApprovalCard({
  quote,
  canReview,
  approveAction,
  rejectAction,
  initialValues,
}: {
  quote: PendingQuote;
  canReview: boolean;
  approveAction?: (formData: FormData) => void | Promise<void>;
  rejectAction?: (formData: FormData) => void | Promise<void>;
  initialValues?: { quotedAmount: string; terms: string; notes: string };
}) {
  const [rejecting, setRejecting] = useState(false);
  const isPending = quote.approvalStatus === "PENDING";
  const isRejected = quote.approvalStatus === "REJECTED";

  return (
    <div
      className={`rounded-lg border p-4 ${
        isRejected ? "border-error/30 bg-error/5" : "border-warning/30 bg-warning/5"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
            isRejected ? "bg-error/15 text-error" : "bg-warning/15 text-warning"
          }`}
        >
          {isRejected ? "Rejected" : "Pending approval"}
        </span>
        <span className="text-xs text-ink-faint">{formatTimestamp(quote.createdAt)}</span>
      </div>

      <p className="mt-2 text-xs text-ink-faint">
        Drafted by <span className="font-medium text-ink">{quote.draftedByName}</span>
        {quote.draftedByRole && ` — ${ROLE_LABEL[quote.draftedByRole]}`}
      </p>

      {quote.quotedAmount != null && (
        <p className="mt-2 text-lg font-semibold text-ink">{formatINR(quote.quotedAmount)}</p>
      )}
      {quote.terms && (
        <div className="mt-1.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Payment &amp; Delivery Terms</p>
          <p className="mt-0.5 whitespace-pre-wrap text-sm text-ink-soft">{quote.terms}</p>
        </div>
      )}
      {quote.body && <p className="mt-1.5 whitespace-pre-wrap text-sm text-ink-soft">{quote.body}</p>}

      {isRejected && quote.rejectionNote && (
        <div className="mt-2 rounded-md border border-error/20 bg-surface p-2.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-error">
            Rejected by {quote.reviewedByName}
            {quote.reviewedByRole && ` (${ROLE_LABEL[quote.reviewedByRole]})`}
          </p>
          <p className="mt-0.5 text-sm text-ink-soft">{quote.rejectionNote}</p>
        </div>
      )}

      {isPending && canReview && approveAction && rejectAction && (
        <div className="mt-3 border-t border-warning/20 pt-3">
          {rejecting ? (
            <form action={rejectAction} className="flex flex-col gap-2">
              <Label htmlFor={`reason-${quote.id}`}>Reason (required, sent to the drafter)</Label>
              <Textarea
                id={`reason-${quote.id}`}
                name="reason"
                rows={2}
                required
                placeholder="e.g. This price is below our floor for this product — please re-check with the price list"
              />
              <div className="flex items-center gap-2">
                <SubmitButton pendingText="Rejecting…" variant="secondary" className="w-fit">
                  Confirm rejection
                </SubmitButton>
                <Button type="button" variant="ghost" className="w-fit" onClick={() => setRejecting(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <form action={approveAction} className="flex flex-col gap-2">
              <p className="text-xs text-ink-faint">Edit before approving if needed — this is what gets sent.</p>
              <div className="grid gap-2 sm:grid-cols-[160px_1fr]">
                <div>
                  <Label htmlFor={`quotedAmount-${quote.id}`}>Quoted amount (₹)</Label>
                  <Input
                    id={`quotedAmount-${quote.id}`}
                    name="quotedAmount"
                    type="number"
                    min={0}
                    step="0.01"
                    defaultValue={initialValues?.quotedAmount ?? quote.quotedAmount ?? ""}
                  />
                </div>
                <div>
                  <Label htmlFor={`terms-${quote.id}`}>Payment &amp; Delivery Terms</Label>
                  <Input
                    id={`terms-${quote.id}`}
                    name="terms"
                    defaultValue={initialValues?.terms ?? quote.terms ?? ""}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor={`notes-${quote.id}`}>Notes</Label>
                <Textarea
                  id={`notes-${quote.id}`}
                  name="notes"
                  rows={2}
                  defaultValue={initialValues?.notes ?? quote.body ?? ""}
                />
              </div>
              <div className="flex items-center gap-2">
                <SubmitButton pendingText="Approving…" className="w-fit">
                  Approve &amp; send
                </SubmitButton>
                <Button type="button" variant="secondary" className="w-fit" onClick={() => setRejecting(true)}>
                  Reject
                </Button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
