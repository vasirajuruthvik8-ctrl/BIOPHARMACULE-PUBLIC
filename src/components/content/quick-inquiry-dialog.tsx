"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Dialog } from "@/components/ui/dialog";
import { Label, Input, Textarea } from "@/components/ui/field";
import { Honeypot } from "@/components/ui/honeypot";
import { PhoneField } from "@/components/ui/phone-field";
import { CountryField } from "@/components/ui/country-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { Reveal } from "@/components/motion/reveal";
import { submitInquiry } from "@/app/inquiry/actions";

export function QuickInquiryDialog({
  detectedCountry,
  customer,
  triggerClassName,
}: {
  detectedCountry: string | null;
  customer: { name: string; email: string; phone: string | null; company: string | null } | null;
  triggerClassName: string;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      <button type="button" className={triggerClassName} onClick={() => setOpen(true)}>
        Quick Inquiry
      </button>

      <Dialog open={open} onClose={() => setOpen(false)} title="Quick inquiry">
        <Reveal>
          <p className="mb-2 text-sm text-ink-soft">
            Not ready to browse products yet? Send a short message and our team will follow up.
          </p>
        </Reveal>
        <form action={submitInquiry} className="flex flex-col gap-2">
          <input type="hidden" name="returnTo" value={pathname} />
          <Honeypot />

          <Reveal delay={0.05}>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="quick-name">Name</Label>
                <Input id="quick-name" name="name" required maxLength={160} defaultValue={customer?.name} />
              </div>
              <div>
                <Label htmlFor="quick-email">Email</Label>
                <Input id="quick-email" name="email" type="email" required defaultValue={customer?.email} />
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <PhoneField idPrefix="quick-" defaultValue={customer?.phone} detectedCountry={detectedCountry} />
          </Reveal>
          <Reveal delay={0.15}>
            <CountryField idPrefix="quick-" defaultValue={detectedCountry} />
          </Reveal>
          <Reveal delay={0.2}>
            <div>
              <Label htmlFor="quick-message">Message</Label>
              <Textarea id="quick-message" name="message" required rows={2} maxLength={4000} />
            </div>
          </Reveal>
          <Reveal delay={0.25}>
            <SubmitButton pendingText="Sending…" className="mt-1 w-fit">
              Send inquiry
            </SubmitButton>
          </Reveal>
        </form>
      </Dialog>
    </>
  );
}
