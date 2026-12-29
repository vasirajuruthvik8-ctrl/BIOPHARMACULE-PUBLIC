import type { Metadata } from "next";
import Link from "next/link";
import { requireManagerOrOwner } from "@/lib/require-owner";
import { Container } from "@/components/ui/container";
import { Label, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { createCustomerByAdmin } from "../actions";

export const metadata: Metadata = { title: "Add customer" };

export default async function NewCustomerPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await requireManagerOrOwner();
  const { error } = await searchParams;

  return (
    <Container className="max-w-2xl py-6 sm:py-8">
      <Link href="/admin/customers" className="text-xs text-ink-faint hover:text-primary">
        &larr; Customers
      </Link>

      <h1 className="mt-1.5 font-serif text-2xl font-semibold text-ink">Add a customer</h1>
      <p className="mt-1 text-sm text-ink-soft">
        For setting up an account on a customer&rsquo;s behalf — e.g. someone who called or emailed in
        directly. This has no admin access; it only lets them view their own quote history when logged in.
      </p>

      {error && (
        <p className="mt-3 rounded-md border border-error/30 bg-error/5 px-3 py-2 text-sm text-error">{error}</p>
      )}

      <div className="mt-4 rounded-lg border border-border bg-surface p-4">
        <form action={createCustomerByAdmin} className="flex flex-col gap-2.5">
          <div className="grid gap-2.5 sm:grid-cols-2">
            <div>
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" required />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required />
            </div>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <div>
              <Label htmlFor="company">
                Company <span className="text-ink-soft/60">(optional)</span>
              </Label>
              <Input id="company" name="company" />
            </div>
            <div>
              <Label htmlFor="phone">
                Phone <span className="text-ink-soft/60">(optional)</span>
              </Label>
              <Input id="phone" name="phone" />
            </div>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <div>
              <Label htmlFor="password">Temporary password</Label>
              <Input id="password" name="password" type="password" required minLength={8} />
            </div>
            <div>
              <Label htmlFor="currentPassword">Your password</Label>
              <Input id="currentPassword" name="currentPassword" type="password" required />
            </div>
          </div>
          <p className="text-xs text-ink-faint">Confirm it&rsquo;s you before creating this account.</p>
          <SubmitButton pendingText="Creating…" className="mt-0.5 w-fit">
            Create customer account
          </SubmitButton>
        </form>
      </div>
    </Container>
  );
}
