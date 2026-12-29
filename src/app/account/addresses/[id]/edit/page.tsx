import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { AddressForm } from "@/components/account/address-form";
import { combinePhone } from "@/lib/phone";
import { updateAddress } from "../../actions";

export const metadata: Metadata = { title: "Edit Address" };

type RetryParams = {
  error?: string;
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

export default async function EditAddressPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<RetryParams>;
}) {
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/account/login");

  const [{ id }, retry] = await Promise.all([params, searchParams]);
  const address = await prisma.address.findUnique({ where: { id } });
  if (!address || address.customerId !== customer.id) notFound();

  const action = updateAddress.bind(null, id);

  // On a rejected resubmission, pre-fill from exactly what was just typed
  // rather than silently falling back to the old saved values.
  const defaults = retry.error
    ? {
        label: retry.label ?? "",
        contactName: retry.contactName ?? "",
        contactPhone: combinePhone(retry.phoneCountry ?? "", retry.phoneNumber ?? ""),
        line1: retry.line1 ?? "",
        line2: retry.line2 ?? null,
        city: retry.city ?? "",
        state: retry.state ?? "",
        postalCode: retry.postalCode ?? "",
        country: retry.country ?? "",
        isDefault: retry.isDefault === "1",
      }
    : address;

  return (
    <Container className="max-w-lg py-16">
      <h1 className="font-serif text-2xl font-semibold text-ink">Edit address</h1>

      {retry.error && (
        <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 text-sm text-error">{retry.error}</p>
      )}

      <AddressForm action={action} defaults={defaults} submitLabel="Save changes" />
    </Container>
  );
}
