import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { Label, Input, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { getSetting, type CompanyOffices, type CompanyOffice } from "@/lib/settings";
import { updateOffices } from "./actions";

export const metadata: Metadata = { title: "Settings" };

function OfficeFields({ country, office }: { country: string; office?: CompanyOffice }) {
  return (
    <fieldset className="rounded-lg border border-border bg-bg p-4">
      <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-primary">{country}</legend>
      <div className="mt-2 grid gap-3">
        <div>
          <Label>Company name</Label>
          <Input name={`${country}-name`} defaultValue={office?.name} />
        </div>
        <div>
          <Label>Address (one line per row)</Label>
          <Textarea name={`${country}-address`} rows={2} defaultValue={office?.addressLines.join("\n")} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label>Phone</Label>
            <Input name={`${country}-phone`} defaultValue={office?.phone} />
          </div>
          <div>
            <Label>Mobile</Label>
            <Input name={`${country}-mobile`} defaultValue={office?.mobile} />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label>Email</Label>
            <Input name={`${country}-email`} defaultValue={office?.email} />
          </div>
          <div>
            <Label>Website</Label>
            <Input name={`${country}-website`} defaultValue={office?.website} />
          </div>
        </div>
      </div>
    </fieldset>
  );
}

export default async function AdminSettingsPage() {
  const offices = await getSetting<CompanyOffices>("company.offices");
  const india = offices?.offices.find((o) => o.country === "India");

  return (
    <Container className="max-w-2xl py-10">
      <h1 className="font-serif text-2xl font-semibold text-ink">Settings</h1>
      <p className="mt-1 text-sm text-ink-soft">Office contact details shown on the Contact page and footer.</p>

      <form action={updateOffices} className="mt-6 flex flex-col gap-5">
        <OfficeFields country="India" office={india} />
        <SubmitButton pendingText="Saving…" className="w-fit">
          Save settings
        </SubmitButton>
      </form>
    </Container>
  );
}
