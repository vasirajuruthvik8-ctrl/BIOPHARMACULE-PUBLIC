import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { Container } from "@/components/ui/container";
import { Label, Input } from "@/components/ui/field";
import { PhoneField } from "@/components/ui/phone-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { updateCustomerProfile } from "./actions";

export const metadata: Metadata = { title: "Profile" };

export default async function CustomerProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { saved, error } = await searchParams;
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/account/login");

  return (
    <Container className="max-w-lg py-10">
      <Link href="/account" className="text-xs text-ink-faint hover:text-primary">
        &larr; My account
      </Link>

      <h1 className="mt-2 font-serif text-2xl font-semibold text-ink">Profile</h1>
      <p className="mt-1 text-sm text-ink-soft">
        Keep this up to date — it&rsquo;s what pre-fills your quote requests.
      </p>

      {saved && (
        <p className="mt-4 rounded-md border border-success/30 bg-success/5 px-3 py-2 text-sm text-success">
          Profile updated.
        </p>
      )}
      {error && (
        <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 text-sm text-error">{error}</p>
      )}

      <form action={updateCustomerProfile} className="mt-6 flex flex-col gap-4">
        <div>
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" defaultValue={customer.name} required maxLength={160} />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" defaultValue={customer.email} required />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="company">
              Company <span className="text-ink-soft/60">(optional)</span>
            </Label>
            <Input id="company" name="company" defaultValue={customer.company ?? ""} maxLength={160} />
          </div>
          <PhoneField idPrefix="profile-" defaultValue={customer.phone} />
        </div>

        <div className="mt-2 rounded-lg border border-border bg-bg p-4">
          <p className="text-sm font-medium text-ink">Change password</p>
          <p className="mt-1 text-xs text-ink-soft">Leave blank to keep your current password.</p>
          <div className="mt-3 flex flex-col gap-3">
            <div>
              <Label htmlFor="currentPassword">Current password</Label>
              <Input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" />
            </div>
            <div>
              <Label htmlFor="newPassword">New password</Label>
              <Input id="newPassword" name="newPassword" type="password" autoComplete="new-password" minLength={8} />
            </div>
          </div>
        </div>

        <SubmitButton pendingText="Saving…" className="mt-1 w-fit">
          Save changes
        </SubmitButton>
      </form>
    </Container>
  );
}
