import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { Container } from "@/components/ui/container";
import { AddressForm } from "@/components/account/address-form";
import { combinePhone } from "@/lib/phone";
import { createAddress } from "../actions";

export const metadata: Metadata = { title: "Add Address" };

type RetryParams = {
  error?: string;
  returnTo?: string;
  label?: string;
  contactName?: string;
  phoneCountry?: string;
  phoneNumber?: string;
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  isDefault?: string;
};

export default async function NewAddressPage({ searchParams }: { searchParams: Promise<RetryParams> }) {
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/account/login");

  const params = await searchParams;
  const { error, returnTo } = params;

  // Only present at all once a submission has actually been rejected --
  // pre-fills the retried form from exactly what was typed, instead of
  // making the customer start over.
  const defaults = error
    ? {
        label: params.label ?? "",
        contactName: params.contactName ?? "",
        contactPhone: combinePhone(params.phoneCountry ?? "", params.phoneNumber ?? ""),
        line1: params.line1 ?? "",
        line2: params.line2 ?? null,
        city: params.city ?? "",
        state: params.state ?? "",
        postalCode: params.postalCode ?? "",
        country: params.country ?? "",
        isDefault: params.isDefault === "1",
      }
    : undefined;

  return (
    <Container className="max-w-lg py-16">
      <h1 className="font-serif text-2xl font-semibold text-ink">Add an address</h1>
      {returnTo && (
        <p className="mt-1 text-sm text-ink-soft">You&rsquo;ll be taken back to accept your quote once this is saved.</p>
      )}

      {error && (
        <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 text-sm text-error">{error}</p>
      )}

      <AddressForm action={createAddress} defaults={defaults} submitLabel="Save address" returnTo={returnTo} />
    </Container>
  );
}
