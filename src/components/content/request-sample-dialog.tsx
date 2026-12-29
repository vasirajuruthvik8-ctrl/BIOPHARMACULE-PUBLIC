"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Label, Input, Textarea } from "@/components/ui/field";
import { Honeypot } from "@/components/ui/honeypot";
import { PhoneField } from "@/components/ui/phone-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { Button } from "@/components/ui/button";
import { submitInquiry } from "@/app/inquiry/actions";
import { combinePhone } from "@/lib/phone";

export function RequestSampleDialog({
  productId,
  name,
  casNumber,
  returnTo,
  customer,
  detectedCountry,
  retry,
}: {
  productId: string;
  name: string;
  casNumber: string | null;
  returnTo: string;
  customer: { name: string; email: string; phone: string | null; company: string | null } | null;
  detectedCountry: string | null;
  retry?: { name?: string; company?: string; email?: string; phoneCountry?: string; phoneNumber?: string; message?: string };
}) {
  // A rejected submission reopens the dialog with what was just typed still
  // in it, rather than leaving the visitor to notice the page's error
  // banner and re-click "Request a sample" only to find a blank form again.
  const [open, setOpen] = useState(Boolean(retry));
  const retryPhone = retry ? combinePhone(retry.phoneCountry ?? "", retry.phoneNumber ?? "") || undefined : undefined;

  return (
    <>
      <Button type="button" variant="secondary" className="w-full" onClick={() => setOpen(true)}>
        Request a sample
      </Button>

      <Dialog open={open} onClose={() => setOpen(false)} title="Request a sample">
        <form action={submitInquiry} className="flex flex-col gap-2">
          <input type="hidden" name="productId" value={productId} />
          <input type="hidden" name="product" value={name} />
          {casNumber && <input type="hidden" name="casNumber" value={casNumber} />}
          <input type="hidden" name="returnTo" value={returnTo} />
          <Honeypot />

          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <Label htmlFor="sample-name">Name</Label>
              <Input id="sample-name" name="name" required maxLength={160} defaultValue={retry?.name || customer?.name} />
            </div>
            <div>
              <Label htmlFor="sample-company">Company</Label>
              <Input
                id="sample-company"
                name="company"
                maxLength={160}
                defaultValue={retry?.company || customer?.company || ""}
              />
            </div>
          </div>
          <div>
            <Label htmlFor="sample-email">Email</Label>
            <Input id="sample-email" name="email" type="email" required defaultValue={retry?.email || customer?.email} />
          </div>
          <PhoneField idPrefix="sample-" defaultValue={retryPhone ?? customer?.phone} detectedCountry={detectedCountry} />
          <div>
            <Label htmlFor="sample-message">Message</Label>
            <Textarea
              id="sample-message"
              name="message"
              required
              rows={3}
              maxLength={4000}
              defaultValue={retry?.message || `Please send a sample of ${name} for evaluation.`}
            />
          </div>
          <SubmitButton pendingText="Sending…" className="mt-1 w-fit">
            Send sample request
          </SubmitButton>
        </form>
      </Dialog>
    </>
  );
}
