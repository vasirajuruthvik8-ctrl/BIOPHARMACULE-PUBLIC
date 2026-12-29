import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { deleteAddress } from "./actions";

export const metadata: Metadata = { title: "Your Addresses" };

export default async function AddressesPage() {
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/account/login");

  const addresses = await prisma.address.findMany({
    where: { customerId: customer.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });

  return (
    <Container className="py-16">
      <ButtonLink href="/account" variant="secondary" className="w-fit">
        &larr; Back to account
      </ButtonLink>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-2xl font-semibold text-ink">
          Your addresses <span className="text-base font-normal text-ink-faint">({addresses.length})</span>
        </h1>
        <ButtonLink href="/account/addresses/new" variant="primary">
          Add address
        </ButtonLink>
      </div>
      <p className="mt-1 text-sm text-ink-soft">
        Saved here for reuse — you&rsquo;ll pick one whenever you accept a quote.
      </p>

      {addresses.length === 0 ? (
        <div className="mt-8 rounded-lg border border-dashed border-border-strong bg-surface p-10 text-center">
          <p className="text-sm text-ink-soft">No addresses saved yet.</p>
          <ButtonLink href="/account/addresses/new" variant="secondary" className="mt-4">
            Add your first address
          </ButtonLink>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {addresses.map((address) => (
            <div key={address.id} className="rounded-lg border border-border bg-surface p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="font-medium text-ink">{address.label}</p>
                {address.isDefault && (
                  <span className="rounded-full border border-primary/30 bg-primary-soft px-2 py-0.5 text-xs font-medium text-primary">
                    Default
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-ink-soft">{address.contactName}</p>
              <p className="text-sm text-ink-soft">{address.contactPhone}</p>
              <p className="mt-1 text-sm text-ink-soft">
                {address.line1}
                {address.line2 ? `, ${address.line2}` : ""}
              </p>
              <p className="text-sm text-ink-soft">
                {address.city}, {address.state} {address.postalCode}
              </p>
              <p className="text-sm text-ink-soft">{address.country}</p>

              <div className="mt-3 flex items-center gap-3 border-t border-border pt-3">
                <ButtonLink href={`/account/addresses/${address.id}/edit`} variant="secondary" className="w-fit px-3 py-1.5 text-xs">
                  Edit
                </ButtonLink>
                <form action={deleteAddress.bind(null, address.id)}>
                  <ConfirmSubmit
                    message={`Delete "${address.label}"? This can't be undone.`}
                    className="text-xs text-error hover:underline"
                  >
                    Delete
                  </ConfirmSubmit>
                </form>
              </div>
            </div>
          ))}
        </div>
      )}
    </Container>
  );
}
