import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { Reveal, RevealGroup, SlideReveal } from "@/components/motion/reveal";
import { Label, Input, Textarea } from "@/components/ui/field";
import { Honeypot } from "@/components/ui/honeypot";
import { PhoneField } from "@/components/ui/phone-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { ProductAutocompleteField } from "@/components/content/product-autocomplete-field";
import { MapPinIcon, PhoneIcon, MailIcon } from "@/components/content/icons";
import { CountryField } from "@/components/ui/country-field";
import { getSetting, type CompanyOffices } from "@/lib/settings";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { detectCountry } from "@/lib/geo";
import { combinePhone } from "@/lib/phone";
import { submitInquiry } from "@/app/inquiry/actions";

export const metadata: Metadata = {
  title: "Contact",
  description: "Reach BioPharmacule's India Office directly or send an inquiry.",
};

type SearchParams = {
  inquirySent?: string;
  inquiryError?: string;
  name?: string;
  company?: string;
  email?: string;
  phoneCountry?: string;
  phoneNumber?: string;
  country?: string;
  product?: string;
  casNumber?: string;
  quantity?: string;
  message?: string;
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const [offices, customer, detectedCountry, retry] = await Promise.all([
    getSetting<CompanyOffices>("company.offices"),
    getCurrentCustomer(),
    detectCountry(),
    searchParams,
  ]);
  const { inquirySent, inquiryError } = retry;
  // On a rejected resubmission, what was just typed wins over the logged-in
  // customer's saved profile -- losing a whole filled-out form to one bad
  // field (and silently falling back to old profile data instead of what
  // they actually typed) is exactly the bug this fixes.
  const retryPhone = retry.inquiryError
    ? combinePhone(retry.phoneCountry ?? "", retry.phoneNumber ?? "") || undefined
    : undefined;

  return (
    <Container className="py-3 sm:py-4">
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">Get in touch</p>
            <h1 className="mt-0.5 font-serif text-xl font-semibold text-ink sm:text-2xl">Contact</h1>
          </Reveal>

          <RevealGroup className="mt-2.5 flex flex-col gap-2.5">
            {offices?.offices.map((office, index) => (
              <SlideReveal
                key={office.country}
                direction="left"
                delay={index * 0.06}
                className="rounded-lg border border-border bg-surface p-3.5"
              >
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-primary">
                  <MapPinIcon className="h-3.5 w-3.5" />
                  {office.country}
                </p>
                <h2 className="mt-0.5 text-base font-semibold text-ink">{office.name}</h2>

                <div className="mt-1.5 flex flex-col gap-0.5 text-sm leading-snug text-ink-soft">
                  {office.addressLines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>

                <dl className="mt-1.5 flex flex-col gap-1 text-sm">
                  {office.phone && (
                    <div className="flex items-center gap-2">
                      <PhoneIcon className="h-3.5 w-3.5 shrink-0 text-ink-faint" />
                      <dt className="text-ink-faint">Phone</dt>
                      <dd className="text-ink-soft">{office.phone}</dd>
                    </div>
                  )}
                  {office.mobile && (
                    <div className="flex items-center gap-2">
                      <PhoneIcon className="h-3.5 w-3.5 shrink-0 text-ink-faint" />
                      <dt className="text-ink-faint">Mobile</dt>
                      <dd className="text-ink-soft">{office.mobile}</dd>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <MailIcon className="h-3.5 w-3.5 shrink-0 text-ink-faint" />
                    <dt className="text-ink-faint">Email</dt>
                    <dd>
                      <a href={`mailto:${office.email}`} className="text-primary hover:underline">
                        {office.email}
                      </a>
                    </dd>
                  </div>
                </dl>
              </SlideReveal>
            ))}
          </RevealGroup>
        </div>

        <SlideReveal direction="right" delay={0.06}>
          <h2 className="font-serif text-xl font-semibold text-ink sm:text-2xl">Send an inquiry</h2>
          <p className="mt-0.5 text-xs text-ink-soft sm:text-sm">
            Not sure who to reach out to? Send a message and our team will route it.
          </p>

          {inquirySent && (
            <p className="mt-1.5 rounded-md border border-success/30 bg-success/5 px-3 py-1.5 text-sm text-success">
              Thanks — your inquiry has been recorded. Our team will follow up by email or phone.
            </p>
          )}
          {inquiryError && (
            <p className="mt-1.5 rounded-md border border-error/30 bg-error/5 px-3 py-1.5 text-sm text-error">
              {inquiryError}
            </p>
          )}

          <form action={submitInquiry} className="mt-2 flex flex-col gap-1.5">
            <Honeypot />
            <div className="grid gap-1.5 sm:grid-cols-2">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input id="name" name="name" defaultValue={retry.name || customer?.name} required maxLength={160} />
              </div>
              <div>
                <Label htmlFor="company">Company</Label>
                <Input
                  id="company"
                  name="company"
                  defaultValue={retry.company || customer?.company || ""}
                  maxLength={160}
                />
              </div>
            </div>
            <div className="grid gap-1.5 sm:grid-cols-2">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" defaultValue={retry.email || customer?.email} required />
              </div>
              <PhoneField defaultValue={retryPhone ?? customer?.phone} detectedCountry={detectedCountry} />
            </div>
            <div className="grid gap-1.5 sm:grid-cols-2">
              <CountryField defaultValue={retry.country || detectedCountry} />
              <ProductAutocompleteField defaultValue={retry.product ?? ""} />
            </div>
            <div className="grid gap-1.5 sm:grid-cols-2">
              <div>
                <Label htmlFor="casNumber">
                  CAS number <span className="text-ink-soft/60">(optional)</span>
                </Label>
                <Input
                  id="casNumber"
                  name="casNumber"
                  placeholder="e.g. 98-80-6"
                  className="font-mono"
                  maxLength={60}
                  defaultValue={retry.casNumber ?? ""}
                />
              </div>
              <div>
                <Label htmlFor="quantity">
                  Quantity <span className="text-ink-soft/60">(optional)</span>
                </Label>
                <Input id="quantity" name="quantity" placeholder="e.g. 25 kg" maxLength={60} defaultValue={retry.quantity ?? ""} />
              </div>
            </div>
            <div>
              <Label htmlFor="message">Message</Label>
              <Textarea id="message" name="message" required rows={2} maxLength={4000} defaultValue={retry.message ?? ""} />
            </div>
            <SubmitButton pendingText="Sending…" className="mt-0.5 w-fit">
              Send inquiry
            </SubmitButton>
          </form>
        </SlideReveal>
      </div>
    </Container>
  );
}
